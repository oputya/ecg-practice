/*
 * Conservative source-surface classification for the atlas body meshes.
 *
 * This module intentionally creates no geometry.  It returns masks over the
 * original body index/vertex buffers so a later, separately reviewed stage
 * can fit relief or materials to source surfaces without changing topology.
 * Classification is not an endocardial reconstruction and is not clinical
 * validation.  In particular, an inward normal is evidence, not proof of a
 * lumen; open atlas seams and missing walls are reported rather than filled.
 */

const EPS = 1e-10;
const DEFAULTS = {
  boundaryUncertainRings: 2,
  boundaryExcludedRings: 1,
  minimumConfidence: 0.58,
  minimumArea: 1e-10,
  outflowBoundaryFraction: 0.38
};

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0]
];
const length = a => Math.hypot(a[0], a[1], a[2]);
const unit = a => { const d = length(a); return d > EPS ? mul(a, 1 / d) : [0, 0, 0]; };
const clamp01 = x => Math.max(0, Math.min(1, x));

function position(vertices, i) { const k = i * 12; return [vertices[k], vertices[k + 1], vertices[k + 2]]; }
function normal(vertices, i) { const k = i * 12 + 3; return unit([vertices[k], vertices[k + 1], vertices[k + 2]]); }
function key(a, b) { return a < b ? a + ':' + b : b + ':' + a; }

function structureRange(structure, layer) {
  const first = Number.isInteger(structure.indexStart) ? structure.indexStart : 0;
  const count = Number.isInteger(structure.triangles) ? structure.triangles * 3 : 0;
  const vertexFirst = Number.isInteger(structure.vertexStart) ? structure.vertexStart : 0;
  const vertexCount = Number.isInteger(structure.vertices) ? structure.vertices : 0;
  return {
    first,
    last: Math.min(layer.indices.length, first + count),
    vertexFirst,
    vertexLast: Math.min(layer.vertices.length / 12, vertexFirst + vertexCount)
  };
}

function makeTriangleRecord(vertices, indices, offset) {
  const ia = indices[offset], ib = indices[offset + 1], ic = indices[offset + 2];
  const a = position(vertices, ia), b = position(vertices, ib), c = position(vertices, ic);
  const areaVector = cross(sub(b, a), sub(c, a));
  const area2 = length(areaVector);
  const centroid = mul(add(add(a, b), c), 1 / 3);
  const sourceNormal = unit(add(add(normal(vertices, ia), normal(vertices, ib)), normal(vertices, ic)));
  return { ia, ib, ic, centroid, geometricNormal: unit(areaVector), sourceNormal, area2 };
}

function addEdge(edges, a, b, triangle) {
  const k = key(a, b);
  let edge = edges.get(k);
  if (!edge) { edge = { a, b, triangles: [] }; edges.set(k, edge); }
  edge.triangles.push(triangle);
}

function componentData(triangles, adjacency) {
  const component = new Int32Array(triangles.length); component.fill(-1);
  const components = [];
  for (let root = 0; root < triangles.length; root++) {
    if (component[root] >= 0) continue;
    const id = components.length, queue = [root]; component[root] = id;
    const item = { triangles: [], area: 0, inward: 0, inwardArea: 0, score: 0 };
    for (let q = 0; q < queue.length; q++) {
      const t = queue[q]; item.triangles.push(t); item.area += triangles[t].area2;
      item.inward += triangles[t].inwardEvidence;
      item.inwardArea += triangles[t].inwardEvidence ? triangles[t].area2 : 0;
      item.score += triangles[t].normalScore;
      for (const n of adjacency[t]) if (component[n] < 0) { component[n] = id; queue.push(n); }
    }
    components.push(item);
  }
  return { component, components };
}

function inferBoundaryRings(vertexIds, vertexAdj, edges, options) {
  const boundaryVertices = new Set();
  for (const edge of edges.values()) if (edge.triangles.length === 1) {
    boundaryVertices.add(edge.a); boundaryVertices.add(edge.b);
  }
  const distance = new Int16Array(vertexAdj.length); distance.fill(-1);
  const queue = [];
  for (const v of boundaryVertices) { distance[v] = 0; queue.push(v); }
  for (let q = 0; q < queue.length; q++) {
    const v = queue[q];
    if (distance[v] >= options.boundaryUncertainRings) continue;
    for (const n of vertexAdj[v]) if (distance[n] < 0) {
      distance[n] = distance[v] + 1; queue.push(n);
    }
  }
  return { boundaryVertices, distance };
}

function classifyStructure(anatomy, structure, layer, options, masks) {
  const range = structureRange(structure, layer);
  const triangles = [], edges = new Map(), vertexIds = new Set();
  for (let offset = range.first; offset + 2 < range.last; offset += 3) {
    const t = makeTriangleRecord(layer.vertices, layer.indices, offset);
    t.globalTriangle = offset / 3; t.normalScore = 0; t.inwardEvidence = 0;
    triangles.push(t); vertexIds.add(t.ia); vertexIds.add(t.ib); vertexIds.add(t.ic);
  }
  const ids = Array.from(vertexIds), vertexAdj = Array.from({ length: layer.vertices.length / 12 }, () => []);
  const localEdges = new Map();
  triangles.forEach((t, i) => {
    for (const [a, b] of [[t.ia, t.ib], [t.ib, t.ic], [t.ic, t.ia]]) addEdge(localEdges, a, b, i);
  });
  const adjacency = triangles.map(() => []);
  for (const edge of localEdges.values()) {
    vertexAdj[edge.a].push(edge.b); vertexAdj[edge.b].push(edge.a);
    for (let i = 0; i < edge.triangles.length; i++) for (let j = i + 1; j < edge.triangles.length; j++) {
      adjacency[edge.triangles[i]].push(edge.triangles[j]); adjacency[edge.triangles[j]].push(edge.triangles[i]);
    }
  }
  // A chamber center is a geometric reference only.  It is deliberately
  // combined with face winding and source normals to avoid trusting normals
  // at an annular seam or on a folded surface.
  const center = anatomy.centers && anatomy.centers[structure.chamber] ? anatomy.centers[structure.chamber] : [0, 0, 0];
  for (const t of triangles) {
    const towardLumen = unit(sub(center, t.centroid));
    const sourceEvidence = dot(t.sourceNormal, towardLumen);
    const geometricEvidence = dot(t.geometricNormal, towardLumen);
    t.normalScore = (sourceEvidence + geometricEvidence) * 0.5;
    t.inwardEvidence = sourceEvidence > 0.05 && geometricEvidence > -0.25 ? 1 : 0;
  }
  const components = componentData(triangles, adjacency);
  // Rank by the actual area of faces carrying inward evidence.  Multiplying
  // total area by an inward-face count fraction assumes equal tessellation;
  // one component with many tiny faces can otherwise outrank a larger,
  // genuinely supported surface.
  const componentScore = components.components.map(c => c.inwardArea);
  const selectedComponent = componentScore.reduce((best, score, i) => score > componentScore[best] ? i : best, 0);
  const boundary = inferBoundaryRings(ids, vertexAdj, localEdges, options);
  const outflowBoundary = new Set();
  // Ventricular outlets are represented by source openings, not by a guessed
  // valve disk.  Treat the most cranial boundary cluster as outflow only when
  // it is clearly separated from the other rim; otherwise retain uncertainty.
  if (structure.chamber === 2 || structure.chamber === 3) {
    const ys = Array.from(boundary.boundaryVertices, v => position(layer.vertices, v)[1]);
    if (ys.length) {
      const min = Math.min(...ys), max = Math.max(...ys), span = max - min;
      if (span > 1e-5) for (const v of boundary.boundaryVertices) {
        const y = position(layer.vertices, v)[1];
        if (y >= max - span * options.outflowBoundaryFraction) outflowBoundary.add(v);
      }
    }
  }
  const diagnostics = {
    structure: structure.name,
    chamber: structure.chamber,
    sourceTriangles: triangles.length,
    sourceVertices: ids.length,
    selectedComponent,
    componentCount: components.components.length,
    boundaryEdges: 0,
    nonManifoldEdges: 0,
    degenerateTriangles: 0,
    inwardNormalTriangles: 0,
    excludedValveRimTriangles: 0,
    excludedOutflowTriangles: 0,
    uncertainSeamTriangles: 0,
    acceptedWithoutInwardEvidence: 0,
    acceptedWithoutInwardEvidenceArea: 0,
    componentMetrics: components.components.map((c, i) => ({
      index: i, triangleCount: c.triangles.length, area: c.area * 0.5,
      inwardTriangleCount: c.inward, inwardSupportedArea: c.inwardArea * 0.5,
      score: componentScore[i] * 0.5
    })),
    limitations: [
      'Source normals and a chamber-center test classify candidates; they do not prove luminal identity.',
      'Open boundaries are treated as conservative valve/seam or outlet evidence, not repaired.',
      'Outflow is inferred from the cranial extent of ventricular boundary vertices and may be wrong when the source opening is incomplete.'
    ]
  };
  for (const edge of localEdges.values()) {
    if (edge.triangles.length === 1) diagnostics.boundaryEdges++;
    if (edge.triangles.length > 2) diagnostics.nonManifoldEdges++;
  }
  const vertexSupport = new Float64Array(layer.vertices.length / 12);
  const vertexIncidentArea = new Float64Array(layer.vertices.length / 12);
  for (let i = 0; i < triangles.length; i++) {
    const t = triangles[i];
    if (t.area2 <= options.minimumArea) diagnostics.degenerateTriangles++;
    if (t.inwardEvidence) diagnostics.inwardNormalTriangles++;
    const boundaryDistance = Math.min(boundary.distance[t.ia] < 0 ? 999 : boundary.distance[t.ia], boundary.distance[t.ib] < 0 ? 999 : boundary.distance[t.ib], boundary.distance[t.ic] < 0 ? 999 : boundary.distance[t.ic]);
    const rim = boundaryDistance <= options.boundaryExcludedRings;
    const seam = boundaryDistance <= options.boundaryUncertainRings;
    const outlet = outflowBoundary.has(t.ia) || outflowBoundary.has(t.ib) || outflowBoundary.has(t.ic);
    const componentOk = components.component[i] === selectedComponent;
    const normalConfidence = clamp01((t.normalScore + 1) * 0.5);
    let confidence = normalConfidence * (componentOk ? 1 : 0.25);
    if (seam) confidence *= 0.42;
    if (outlet) confidence *= 0.15;
    // Confidence averages two normals, so a strong one can hide contrary
    // evidence from the other. Require the existing inward-evidence predicate
    // as well; its tolerances are shared with component support, not widened.
    const accepted = componentOk && t.inwardEvidence && !rim && !outlet && t.area2 > options.minimumArea && confidence >= options.minimumConfidence;
    masks.triangleMask[t.globalTriangle] = accepted ? 1 : 0;
    masks.triangleConfidence[t.globalTriangle] = confidence;
    const area = t.area2 * 0.5;
    for (const v of [t.ia, t.ib, t.ic]) {
      vertexIncidentArea[v] += area;
      if (accepted) vertexSupport[v] += area * confidence;
      if (accepted) masks.vertexMask[v] = 1;
    }
    if (rim) diagnostics.excludedValveRimTriangles++;
    if (outlet) diagnostics.excludedOutflowTriangles++;
    if (!rim && seam) diagnostics.uncertainSeamTriangles++;
    if (accepted && !t.inwardEvidence) {
      diagnostics.acceptedWithoutInwardEvidence++;
      diagnostics.acceptedWithoutInwardEvidenceArea += area;
    }
  }
  for (const v of ids) {
    // Area-weighted accepted support attenuates shared boundary vertices rather
    // than promoting them to the strongest neighbouring face score.
    const denominator = vertexIncidentArea[v];
    masks.vertexConfidence[v] = denominator > 0 ? clamp01(vertexSupport[v] / denominator) : 0;
    // Apply the existing conservative confidence threshold as a smooth fade;
    // unsupported/exterior-only vertices remain exactly zero.
    masks.vertexWeight[v] = masks.vertexConfidence[v] >= options.minimumConfidence
      ? clamp01((masks.vertexConfidence[v] - options.minimumConfidence) / (1 - options.minimumConfidence)) : 0;
  }
  return { diagnostics, boundaryVertices: boundary.boundaryVertices, outflowBoundary };
}

/**
 * Analyze source body surfaces without mutating anatomy.
 *
 * @param {object} anatomy result of loadAnatomy(), with meshes.body and
 * metadata.structures and top-level centers.
 * @param {object} [options] conservative thresholds; see DEFAULTS.
 * @returns masks over body vertices and body triangles, per-structure reports,
 * and diagnostics. Uint8Array masks are source-index aligned.
 */
export function analyzeEndocardium(anatomy, options = {}) {
  if (!anatomy || !anatomy.meshes || !anatomy.meshes.body || !anatomy.metadata) {
    throw new TypeError('analyzeEndocardium requires loaded anatomy with body mesh and metadata.');
  }
  const layer = anatomy.meshes.body;
  if (!layer.vertices || !layer.indices || layer.vertices.length % 12 !== 0 || layer.indices.length % 3 !== 0) {
    throw new TypeError('Body mesh must contain stride-12 vertices and triangle indices.');
  }
  const config = { ...DEFAULTS, ...options };
  const vertexCount = layer.vertices.length / 12, triangleCount = layer.indices.length / 3;
  const masks = {
    vertexMask: new Uint8Array(vertexCount),
    triangleMask: new Uint8Array(triangleCount),
    vertexConfidence: new Float32Array(vertexCount),
    vertexWeight: new Float32Array(vertexCount),
    triangleConfidence: new Float32Array(triangleCount)
  };
  const structures = (anatomy.metadata.structures || []).filter(s => s.layer === 'body' && s.chamber >= 0 && s.chamber <= 3);
  const reports = structures.map(s => classifyStructure(anatomy, s, layer, config, masks));
  const diagnostics = {
    source: anatomy.metadata.source || null,
    stride: 12,
    vertexCount,
    triangleCount,
    analyzedStructures: structures.map(s => s.name),
    acceptedVertices: masks.vertexMask.reduce((n, x) => n + x, 0),
    acceptedTriangles: masks.triangleMask.reduce((n, x) => n + x, 0),
    limitations: [
      'This is classification of the supplied atlas surface, not reconstruction of trabeculae or histology.',
      'Papillary muscles, missing wall portions, source seams and valve apparatus cannot be resolved reliably from chamber fields alone.',
      'No clinical, patient-specific, or histological validation is implied; inspect every accepted region before fitting relief or materials.',
      'The returned arrays are new masks only. anatomy.meshes.body vertices and indices remain untouched, preserving deformation and conduction registration.'
    ],
    structures: reports.map(r => r.diagnostics)
  };
  return {
    version: 1,
    kind: 'conservative source endocardial candidate analysis',
    source: { layer: 'body', stride: 12, indexType: 'Uint32Array' },
    masks,
    patches: reports.map(r => ({ name: r.diagnostics.structure, chamber: r.diagnostics.chamber, boundaryVertices: r.boundaryVertices.size, outflowBoundaryVertices: r.outflowBoundary.size })),
    diagnostics
  };
}

export { DEFAULTS as endocardiumAnalysisDefaults };



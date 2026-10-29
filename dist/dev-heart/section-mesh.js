import earcut from './earcut.js';
import polygonClipping from './polygon-clipping.js';

// Build a cap from the actual triangle/plane intersection, rather than from a
// projected screen-space outline.  The returned vertices deliberately have
// chamber/path == -1: the cap is already in deformed world space.
export function buildSectionMesh(mesh, plane, positions = null, options = {}) {
  const tolerance = Math.max(Number(options.tolerance ?? 1e-6), 1e-8);
  const seamTolerance = Math.max(Number(options.seamTolerance ?? .001), tolerance);
  const planeTolerance=Math.max(Number(options.planeTolerance??1e-7),1e-10);
  const v = mesh.vertices;
  const indices = mesh.indices;
  if (!v || !indices || v.length % 12 || !plane || plane.length < 4) throw new Error('Invalid section mesh');
  const count = v.length / 12;
  if (positions && (positions.length < count * 3 || positions.length % 3)) throw new Error('Invalid section positions');

  let nx = +plane[0], ny = +plane[1], nz = +plane[2];
  const nl = Math.hypot(nx, ny, nz);
  if (!(nl > 0) || !Number.isFinite(nl)) throw new Error('Invalid section plane normal');
  nx /= nl; ny /= nl; nz /= nl;
  const offset = +plane[3] / nl;
  const n = [nx, ny, nz];
  // A deterministic orthonormal basis whose handedness is x cross y == n.
  const a = Math.abs(ny) < .9 ? [0, 1, 0] : [1, 0, 0];
  let x = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]];
  const xl = Math.hypot(...x); x = x.map(q => q / xl);
  const y = [n[1] * x[2] - n[2] * x[1], n[2] * x[0] - n[0] * x[2], n[0] * x[1] - n[1] * x[0]];
  const origin = n.map(q => q * offset);
  const point = i => positions ? [positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]] : [v[i * 12], v[i * 12 + 1], v[i * 12 + 2]];
  const signed = p => p[0] * nx + p[1] * ny + p[2] * nz - offset;
  const distances=new Float64Array(count);for(let i=0;i<count;i++){const stride=positions?3:12,buffer=positions??v;distances[i]=buffer[i*stride]*nx+buffer[i*stride+1]*ny+buffer[i*stride+2]*nz-offset;}
  const project = p => [p[0] * x[0] + p[1] * x[1] + p[2] * x[2], p[0] * y[0] + p[1] * y[1] + p[2] * y[2]];
  const lift = q => [origin[0] + x[0] * q[0] + y[0] * q[1], origin[1] + x[1] * q[0] + y[1] * q[1], origin[2] + x[2] * q[0] + y[2] * q[1]];

  // Spatial hash welding is intentionally followed by a Euclidean check in
  // neighbouring cells. This prevents cell-boundary cracks without O(n^2).
  const cell = tolerance, nodes = [], buckets = new Map();
  const nodeFor = q => {
    const ix = Math.floor(q[0] / cell), iy = Math.floor(q[1] / cell);
    let best = -1, bestD = tolerance * tolerance;
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      const list = buckets.get(`${ix + dx},${iy + dy}`); if (!list) continue;
      for (const id of list) { const d = (nodes[id][0] - q[0]) ** 2 + (nodes[id][1] - q[1]) ** 2; if (d <= bestD) { best = id; bestD = d; } }
    }
    if (best >= 0) return best;
    best = nodes.length; nodes.push(q);
    const key = `${ix},${iy}`; let list = buckets.get(key); if (!list) buckets.set(key, list = []); list.push(best); return best;
  };
  const edges = [], edgeKeys = new Set();
  const addSegment = (p, q) => {
    const a = nodeFor(project(p)), b = nodeFor(project(q));
    if (a === b) return;
    const key = a < b ? `${a}:${b}` : `${b}:${a}`;
    if (!edgeKeys.has(key)) { edgeKeys.add(key); edges.push([a, b]); }
  };
  const same = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2 <= planeTolerance * planeTolerance;

  for (let t = 0; t + 2 < indices.length; t += 3) {
    const da=distances[indices[t]],db=distances[indices[t+1]],dc=distances[indices[t+2]];
    if(da>planeTolerance&&db>planeTolerance&&dc>planeTolerance||da< -planeTolerance&&db< -planeTolerance&&dc< -planeTolerance)continue;
    const ids = [indices[t], indices[t + 1], indices[t + 2]];
    const ps = ids.map(point), ds = ps.map(signed), cuts = [];
    for (let e = 0; e < 3; e++) {
      const j = (e + 1) % 3, da = ds[e], db = ds[j], pa = ps[e], pb = ps[j];
      const oa = Math.abs(da) <= planeTolerance, ob = Math.abs(db) <= planeTolerance;
      if (oa && ob) { cuts.push(pa, pb); }
      else if (oa) cuts.push(pa);
      else if (ob) cuts.push(pb);
      else if ((da < 0) !== (db < 0)) { const f = da / (da - db); cuts.push([pa[0] + (pb[0] - pa[0]) * f, pa[1] + (pb[1] - pa[1]) * f, pa[2] + (pb[2] - pa[2]) * f]); }
    }
    const unique = [];
    for (const p of cuts) if (!unique.some(q => same(p, q))) unique.push(p);
    // A coplanar source triangle contributes no boundary segment. For all
    // other cases the intersection is a single segment after deduplication.
    if (unique.length === 2) addSegment(unique[0], unique[1]);
  }

  const adjacency = Array.from({ length: nodes.length }, () => []);
  edges.forEach((e, id) => { adjacency[e[0]].push([e[1], id]); adjacency[e[1]].push([e[0], id]); });
  // Repair only mutually nearest OPEN endpoints within the atlas precision.
  // Broad welding of every contour vertex collapses short valid segments and
  // creates degree-three spurs. Never join a gap to an interior contour point.
  const removedEdges=new Set();let precisionRemovedSpurs=0;
  // An atlas seam may contain a microscopic dangling sliver at a junction.
  // Remove only terminal chains shorter than the seam precision, never a
  // complete open contour or a resolved wall/cavity boundary.
  for(let pass=0;pass<4;pass++){
   let changed=false;
   for(let root=0;root<nodes.length;root++)if(adjacency[root].length===1){
    let u=root,previous=-1,length=0;const chain=[];
    while(adjacency[u].length<=2){const next=adjacency[u].find(([w])=>w!==previous);if(!next)break;const [w,id]=next;length+=Math.hypot(nodes[u][0]-nodes[w][0],nodes[u][1]-nodes[w][1]);chain.push(id);previous=u;u=w;if(length>seamTolerance)break;}
    if(length<=seamTolerance&&adjacency[u].length>2){for(const id of chain){const [v,w]=edges[id];adjacency[v]=adjacency[v].filter(e=>e[1]!==id);adjacency[w]=adjacency[w].filter(e=>e[1]!==id);removedEdges.add(id);}precisionRemovedSpurs++;changed=true;}
   }
   if(!changed)break;
  }
  let repairedSeams=0;
  for(let pass=0;pass<4;pass++){
   const ends=nodes.map((_,i)=>i).filter(i=>adjacency[i].length===1),nearestEnd=new Map();
   for(const a of ends){let best=-1,distance=seamTolerance*seamTolerance;for(const b of ends)if(a!==b){const d=(nodes[a][0]-nodes[b][0])**2+(nodes[a][1]-nodes[b][1])**2;if(d<distance){distance=d;best=b;}}if(best>=0)nearestEnd.set(a,best);}
   let added=0;for(const [a,b] of nearestEnd)if(a<b&&nearestEnd.get(b)===a){const id=edges.length;edges.push([a,b]);adjacency[a].push([b,id]);adjacency[b].push([a,id]);repairedSeams++;added++;}if(!added)break;
  }
  const seen = new Uint8Array(edges.length), contours = [], ambiguous = new Set();
  for(const id of removedEdges)seen[id]=1;
  // First identify connected components. A junction is unresolved topology,
  // not permission to choose an arbitrary pair of incident edges.
  const componentOf = new Int32Array(nodes.length); componentOf.fill(-1); let componentCount = 0;
  for (let start = 0; start < nodes.length; start++) if (componentOf[start] < 0 && adjacency[start].length) {
    const stack = [start], component = []; componentOf[start] = componentCount;
    while (stack.length) { const u = stack.pop(); component.push(u); for (const [w] of adjacency[u]) if (componentOf[w] < 0) { componentOf[w] = componentCount; stack.push(w); } }
    if (component.some(u => adjacency[u].length > 2)) ambiguous.add(componentCount);
    componentCount++;
  }
  let openChains = 0;
  for (let e0 = 0; e0 < edges.length; e0++) if (!seen[e0]) {
    const startNode = edges[e0][0], comp = componentOf[startNode];
    if (ambiguous.has(comp)) { // consume the component, while retaining its diagnostic.
      const stack = [startNode]; while (stack.length) { const u = stack.pop(); for (const [w, ei] of adjacency[u]) { if (!seen[ei]) { seen[ei] = 1; stack.push(w); } } }
      continue;
    }
    const degreeOne = adjacency[startNode].length === 1;
    if (degreeOne) openChains++;
    const ring = [], used = []; let u = startNode, incoming = -1;
    while (true) {
      ring.push(nodes[u]); let next = null;
      for (const [w, ei] of adjacency[u]) if (ei !== incoming && !seen[ei]) { next = [w, ei]; break; }
      if (!next) break;
      seen[next[1]] = 1; used.push(next[1]); incoming = next[1]; u = next[0];
      if (u === startNode) break;
    }
    if (u === startNode && ring.length >= 3) contours.push(ring);
  }
  // Components with an endpoint can be traversed from the first edge above;
  // count each such component once, rather than once per endpoint.
  const openComponentSet = new Set();
  for (let i = 0; i < nodes.length; i++) if (adjacency[i].length === 1) openComponentSet.add(componentOf[i]);
  openChains = openComponentSet.size;

  const clean = ring => {
    const out = [];
    for (const q of ring) if (!out.length || (q[0] - out[out.length - 1][0]) ** 2 + (q[1] - out[out.length - 1][1]) ** 2 > tolerance * tolerance) out.push(q);
    if (out.length > 1 && (out[0][0] - out[out.length - 1][0]) ** 2 + (out[0][1] - out[out.length - 1][1]) ** 2 <= tolerance * tolerance) out.pop();
    let changed = true;
    while (changed && out.length >= 3) { changed = false; for (let i = 0; i < out.length; i++) { const a = out[(i + out.length - 1) % out.length], b = out[i], c = out[(i + 1) % out.length]; const cross = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]); if (Math.abs(cross) <= tolerance * Math.max(tolerance, Math.hypot(c[0] - a[0], c[1] - a[1]))) { out.splice(i, 1); changed = true; break; } } }
    return out;
  };
  const rings = contours.map(clean).filter(r => r.length >= 3);
  const area = r => { let s = 0; for (let i = 0; i < r.length; i++) { const q = r[i], z = r[(i + 1) % r.length]; s += q[0] * z[1] - z[0] * q[1]; } return s / 2; };
  const scale = rings.reduce((m, r) => Math.max(m, ...r.flatMap(q => q.map(Math.abs))), 1);
  // This is deliberately much smaller than the welding tolerance. A contour
  // which is merely close to another contour is not a touching contour.
  const boundaryEpsilon = Math.max(1e-10, planeTolerance * 10, scale * 1e-12);
  const cross = (a, b, p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
  const onSegment = (p, a, b) => {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return Math.abs(cross(a, b, p)) <= boundaryEpsilon * length &&
      p[0] >= Math.min(a[0], b[0]) - boundaryEpsilon && p[0] <= Math.max(a[0], b[0]) + boundaryEpsilon &&
      p[1] >= Math.min(a[1], b[1]) - boundaryEpsilon && p[1] <= Math.max(a[1], b[1]) + boundaryEpsilon;
  };
  const segmentsIntersect = (a, b, c, d) => {
    if(Math.max(a[0],b[0])+boundaryEpsilon<Math.min(c[0],d[0])||Math.max(c[0],d[0])+boundaryEpsilon<Math.min(a[0],b[0])||Math.max(a[1],b[1])+boundaryEpsilon<Math.min(c[1],d[1])||Math.max(c[1],d[1])+boundaryEpsilon<Math.min(a[1],b[1]))return false;
    const ab = cross(a, b, c), ab2 = cross(a, b, d), cd = cross(c, d, a), cd2 = cross(c, d, b);
    if (onSegment(c, a, b) || onSegment(d, a, b) || onSegment(a, c, d) || onSegment(b, c, d)) return true;
    const ea=boundaryEpsilon*Math.hypot(b[0]-a[0],b[1]-a[1]),eb=boundaryEpsilon*Math.hypot(d[0]-c[0],d[1]-c[1]);
    return (ab>ea&&ab2< -ea||ab< -ea&&ab2>ea)&&(cd>eb&&cd2< -eb||cd< -eb&&cd2>eb);
  };
  const boundaryTouches = (a, b) => {
    for (let i = 0; i < a.length; i++) {
      const an = a[(i + 1) % a.length];
      for (let j = 0; j < b.length; j++) if (segmentsIntersect(a[i], an, b[j], b[(j + 1) % b.length])) return true;
    }
    return false;
  };
  const pip = (p, r) => { let inside = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside; } return inside; };
  const strictlyInside = (p, r) => !r.some((a, i) => onSegment(p, a, r[(i + 1) % r.length])) && pip(p, r);
  const representative = r => {
    const signedArea = area(r); let cx = 0, cy = 0;
    for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length], z = a[0] * b[1] - b[0] * a[1]; cx += (a[0] + b[0]) * z; cy += (a[1] + b[1]) * z; }
    const candidates = [];
    if (Math.abs(signedArea) > 1e-18) candidates.push([cx / (6 * signedArea), cy / (6 * signedArea)]);
    candidates.push(r.reduce((p, q) => [p[0] + q[0] / r.length, p[1] + q[1] / r.length], [0, 0]));
    const inset = Math.max(boundaryEpsilon * 4, scale * 1e-8);
    for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length], dx = b[0] - a[0], dy = b[1] - a[1], length = Math.hypot(dx, dy); if (!length) continue; const sign = signedArea >= 0 ? 1 : -1; candidates.push([(a[0] + b[0]) / 2 - sign * dy / length * inset, (a[1] + b[1]) / 2 + sign * dx / length * inset]); }
    return candidates.find(p => strictlyInside(p, r)) || null;
  };
  // Intersections and point contacts do not define a shell/hole relation.
  // Refusing to triangulate is safer than manufacturing a parent cycle or
  // filling an ambiguous lumen.
  const ambiguousIntersections = [];
  for (let i = 0; i < rings.length; i++) for (let j = i + 1; j < rings.length; j++) if (boundaryTouches(rings[i], rings[j])) ambiguousIntersections.push([i, j]);
  const parents = rings.map(() => -1);
  for (let i = 0; i < rings.length; i++) {
    const childArea = Math.abs(area(rings[i])), representativePoint = representative(rings[i]);
    if (!representativePoint) continue;
    const candidates = [];
    for (let j = 0; j < rings.length; j++) {
      const parentArea = Math.abs(area(rings[j]));
      if (i !== j && parentArea > childArea && strictlyInside(representativePoint, rings[j])) candidates.push([parentArea, j]);
    }
    candidates.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    if (candidates.length) parents[i] = candidates[0][1];
  }
  const depth = i => { let d = 0, p = parents[i], guard = 0; while (p >= 0 && guard++ < rings.length) { d++; p = parents[p]; } return d; };
  const outV = [], outI = [], addPolygon = (outer, holes) => {
    const flat = [...outer.flat()], holeIndices = [], ringsForMap = [outer]; for (const h of holes) { holeIndices.push(flat.length / 2); flat.push(...h.flat()); ringsForMap.push(h); }
    const local = earcut(flat, holeIndices, 2), base = outV.length / 12; for (let k = 0; k < flat.length; k += 2) { const p = lift([flat[k], flat[k + 1]]); outV.push(p[0], p[1], p[2], nx, ny, nz, .38, .074, .065, -1, -1, 0); }
    for (let k = 0; k < local.length; k += 3) { let ia = local[k], ib = local[k + 1], ic = local[k + 2]; const pa = [flat[ia * 2], flat[ia * 2 + 1]], pb = [flat[ib * 2], flat[ib * 2 + 1]], pc = [flat[ic * 2], flat[ic * 2 + 1]]; if ((pb[0] - pa[0]) * (pc[1] - pa[1]) - (pb[1] - pa[1]) * (pc[0] - pa[0]) < 0) [ib, ic] = [ic, ib]; outI.push(base + ia, base + ib, base + ic); }
  };
  let resolvedIntersectionCount=0,booleanError=null,outputHoleCount=0;
  if(ambiguousIntersections.length){
   // Atlas wall contours can overlap at segmented anatomical junctions.
   // Subtract actual lumen polygons, then union tissue pieces. This retains
   // cavities while resolving crossings instead of hiding the complete cap.
   try{
    const pieces=[];
    for(let i=0;i<rings.length;i++)if(depth(i)%2===0){const holes=rings.filter((_,j)=>parents[j]===i&&depth(j)===depth(i)+1);const piece=holes.length?polygonClipping.difference([rings[i]],...holes.map(r=>[r])):[[rings[i]]];pieces.push(...piece);}
    const polygons=pieces.length?polygonClipping.union(...pieces.map(p=>[p])):[];
    for(const polygon of polygons){addPolygon(polygon[0],polygon.slice(1));outputHoleCount+=polygon.length-1;}resolvedIntersectionCount=ambiguousIntersections.length;
   }catch(error){outV.length=0;outI.length=0;booleanError=String(error.message||error);}
  }else for(let i=0;i<rings.length;i++)if(depth(i)%2===0){const holes=rings.filter((_,j)=>parents[j]===i&&depth(j)===depth(i)+1);addPolygon(rings[i],holes);outputHoleCount+=holes.length;}

  // A closed loop cannot safely be treated as tissue while another boundary
  // is unresolved: the open chain may be part of its lumen. Enforce this in
  // the builder, not only in current rendering callers.
  if (openChains || ambiguous.size || booleanError) { outV.length = 0; outI.length = 0; }
  const contourArea = rings.reduce((s, r) => s + Math.abs(area(r)), 0);
  let filledArea = 0;
  for (let k = 0; k + 2 < outI.length; k += 3) {
    const ia = outI[k] * 12, ib = outI[k + 1] * 12, ic = outI[k + 2] * 12;
    const ax = outV[ib] - outV[ia], ay = outV[ib + 1] - outV[ia + 1], az = outV[ib + 2] - outV[ia + 2];
    const bx = outV[ic] - outV[ia], by = outV[ic + 1] - outV[ia + 1], bz = outV[ic + 2] - outV[ia + 2];
    filledArea += .5 * Math.hypot(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx);
  }
  return { vertices: new Float32Array(outV), indices: new Uint32Array(outI), diagnostics: { ...(options.debug?{rings,ambiguousIntersections}:{}), closedLoopCount: rings.length, resolvedIntersectionCount, outputHoleCount, booleanError, openChainCount: openChains, openEnds:nodes.filter((_,i)=>adjacency[i].length===1).map(lift), holeCount: rings.filter((_, i) => depth(i) % 2 === 1).length, ambiguousJunctionCount: ambiguous.size, ambiguousIntersectionCount: ambiguousIntersections.length, repairedSeams, precisionRemovedSpurs, contourArea, filledArea, segmentCount: edges.length, area: filledArea } };
}


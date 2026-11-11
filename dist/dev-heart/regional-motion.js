import {TISSUE_SCENARIOS, tissueScenarioSample} from './tissue-scenarios.js';

// This is simplified selected-scenario hypokinesis/akinesis, not pressure/strain-driven FEM.
// It does not infer infarct electrical scar or viability, and it does not infer regional
// mechanical dysfunction from an ECG. The selected tissue scenario is an explicit teaching input.
const MASK_EXTENSION = 0.12;
const SCENARIO_REDUCTION = Object.freeze({ischemia: 0.5, injury: 0.7, necrosis: 1});
const finite3 = value => value && Number.isFinite(value[0]) && Number.isFinite(value[1]) && Number.isFinite(value[2]);
const smoothstep = value => {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
};

function validateField(field) {
  if (!field || typeof field.sample !== 'function') throw new TypeError('field.sample must be a function');
}

function validateScenario(scenario) {
  if (typeof scenario !== 'string' || (scenario !== 'lvh' && scenario !== 'lvh' && !Object.hasOwn(TISSUE_SCENARIOS, scenario))) {
    throw new RangeError('Unknown tissue scenario');
  }
}

/**
 * Return the educational regional mechanical suppression weight at a source-space point.
 * The mask uses the same LV field and sector frame as tissueOverlayAt, rather than ECG data.
 */
export function regionalMotionWeight(point, field, scenario) {
  if (!finite3(point)) throw new TypeError('point must be a finite 3-vector');
  validateField(field);
  validateScenario(scenario);
  if (scenario === 'normal' || scenario === 'lvh') return 0;

  const wall = field.sample(point);
  if (!wall || wall.valid !== true) return 0;
  if (![wall.wallDepth, wall.angle, wall.axial].every(Number.isFinite)) {
    throw new TypeError('field.sample returned non-finite wall coordinates');
  }
  if (!Number.isFinite(wall.wallThickness) || wall.wallThickness<=0) return 0;
  const support = wall.support === undefined ? 1 : wall.support;
  if (!Number.isFinite(support) || support < 0) throw new TypeError('field.sample returned invalid support');
  if (!Number.isFinite(field.sectorAngle ?? 0)) throw new TypeError('field.sectorAngle must be finite');

  // Clamp only the narrow attached-surface extension before sampling the tissue scenario.
  // This keeps coronary/conduction surfaces just beyond either wall boundary continuous,
  // while distant blood space and outer tissues remain outside the mask.
  const clampedDepth = Math.max(0, Math.min(1, wall.wallDepth));
  const sample = {...wall, wallDepth: clampedDepth};
  const scenarioSample = tissueScenarioSample(sample, scenario, {
    severity: field.tissueSeverity ?? 1,
    angle: field.sectorAngle ?? 0,
    width: Math.PI / 2,
    axial: 0.5,
    height: 0.5,
    depth: scenario === 'ischemia' ? 0.45 : scenario === 'injury' ? 0.65 : 1,
  });
  const distanceBeyondWall = (wall.wallDepth < 0 ? -wall.wallDepth : wall.wallDepth > 1 ? wall.wallDepth - 1 : 0)*wall.wallThickness;
  const attachmentFade = 1 - smoothstep(distanceBeyondWall / MASK_EXTENSION);
  const reduction = SCENARIO_REDUCTION[scenario];
  return Math.max(0, Math.min(1, scenarioSample.weight * support * attachmentFade * reduction));
}

/** Return one immutable-source-safe weight per stride-12 vertex. */
export function createRegionalWeights(vertices, field, scenario) {
  validateField(field);
  validateScenario(scenario);
  if (!vertices || typeof vertices.length !== 'number' || vertices.length % 12 !== 0) {
    throw new TypeError('vertices must contain stride-12 records');
  }
  const weights = new Float32Array(vertices.length / 12);
  for (let offset = 0, index = 0; offset < vertices.length; offset += 12, index++) {
    const point = [vertices[offset], vertices[offset + 1], vertices[offset + 2]];
    if (!finite3(point)) throw new TypeError('vertices contain a non-finite position');
    weights[index] = regionalMotionWeight(point, field, scenario);
  }
  return weights;
}

/** Blend active contraction with a passive whole-heart translation without world anchoring. */
export function applyRegionalMotion(point, activePosition, passiveDelta, weight, out) {
  if (!finite3(point) || !finite3(activePosition) || !finite3(passiveDelta)) {
    throw new TypeError('point, activePosition, and passiveDelta must be finite 3-vectors');
  }
  if (!Number.isFinite(weight)) throw new TypeError('weight must be finite');
  if (out !== undefined && (!out || out.length < 3)) throw new TypeError('out must be a 3-vector');
  const w = Math.max(0, Math.min(1, weight));
  const result = out || [0, 0, 0];
  // Read every input before writing so an output alias is safe. At weight 1 the active
  // contraction is suppressed, but passive translation is retained for attached tissue.
  const x = activePosition[0] * (1 - w) + (point[0] + passiveDelta[0]) * w;
  const y = activePosition[1] * (1 - w) + (point[1] + passiveDelta[1]) * w;
  const z = activePosition[2] * (1 - w) + (point[2] + passiveDelta[2]) * w;
  result[0] = x; result[1] = y; result[2] = z;
  return result;
}

export const REGIONAL_MOTION_GLSL = `
void applyRegionalMotion(inout vec3 position, inout vec3 normal, vec3 rest, vec3 restNormal, float weight, vec3 passiveDelta) {
  float w = clamp(weight, 0.0, 1.0);
  position = mix(position, rest + passiveDelta, w);
  vec3 mixedNormal = mix(normal, restNormal, w);
  float normalLength = length(mixedNormal);
  normal = normalLength > 0.000001 ? mixedNormal / normalLength : restNormal;
}
`;


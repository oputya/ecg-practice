// Preserve source data separately; the active library uses reviewed representative replacements.
import {clinicalRecords as sourceRecords,clinicalSignals as sourceSignals} from './clinical-source.js';
import {reviewedClinicalRecords,reviewedClinicalSignals,clinicalReplacements} from './clinical-reviewed.js';
export const clinicalRecords=sourceRecords.map(record=>clinicalReplacements[record.id]?reviewedClinicalRecords.find(r=>r.id===clinicalReplacements[record.id]):record);
export const clinicalSignals={...Object.fromEntries(Object.entries(sourceSignals).filter(([id])=>!clinicalReplacements[id])),...reviewedClinicalSignals};

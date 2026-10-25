"""Build visually selected replacements from original WFDB files; never filter ADC samples."""
import csv,json,struct,re,hashlib,ast
from pathlib import Path
root=Path(__file__).resolve().parents[1];source=root.parent/'source-review/ptb-xl'
selection=json.loads((root/'tools/clinical-curation.json').read_text(encoding='utf-8'))
metadata={r['ecg_id']:r for r in csv.DictReader((source/'ptbxl_database.csv').open(encoding='utf-8'))}
base=root/'dist/clinical-source.js'
if not base.exists():
 original=(root/'dist/clinical.js').read_bytes();assert b'export const clinicalRecords=[' in original,'Missing original source module';base.write_bytes(original)
records=[];signals={};replacements={}
for item in selection:
 ident=item['id'];row=metadata[str(int(ident))];codes=ast.literal_eval(row['scp_codes']);assert row['validated_by_human']=='True' and codes[item['code']]>=80
 families=item.get('quizFamilies',[item['quizFamily']]);assert isinstance(families,list) and families and item['quizFamily'] in families and len(set(families))==len(families) and all(isinstance(f,str) and f for f in families)
 h=(source/f'{ident}_hr.hea').read_text().splitlines();_,n,fs,count=h[0].split()[:4];n,fs,count=int(n),int(fs),int(count);blob=(source/f'{ident}_hr.dat').read_bytes();assert len(blob)==n*count*2;raw=struct.unpack('<'+'h'*(n*count),blob);channels={}
 for i,line in enumerate(h[1:n+1]):
  f=line.split();assert f[1]=='16';gain,baseline=re.fullmatch(r'([\d.]+)\((-?\d+)\)/mV',f[2]).groups();adc=list(raw[i::n]);assert adc[0]==int(f[5]) and sum(adc)%65536==int(f[6])%65536
  channels[{'AVR':'aVR','AVL':'aVL','AVF':'aVF'}.get(f[-1],f[-1])]={'adc':adc,'gain':float(gain),'baseline':int(baseline)}
 rid='ptb-'+ident;label=item['label']+' · PTB-XL'
 records.append(dict(id=rid,label=label,diagnosis=label,topic=item['topic'],digital=True,leads=True,duration=count/fs,kind='Запись пациента · PTB-XL',source='ptb',pages=ident,calibration=dict(pxPerSecond=100,pxPerMv=40,mmPerMv=10,note='25 мм/с · 10 мм/мВ · 500 Гц'),sourceUrl='https://physionet.org/content/ptb-xl/1.0.3/',report=row['report'],codes=row['scp_codes'],explanation=item.get('explanation','Исходная аннотация PTB-XL: АВ-блокада II степени, тип I. Группы проведённых комплексов и непроведённые P разобраны по оригинальной записи; сигнал не сглажен и не дорисован.'),limitations='Учебная интерпретация открытой обезличенной записи; приблизительная визуальная разметка не является экспертным заключением или ключами измерительного теста.',sha256=hashlib.sha256(blob).hexdigest(),sourceNoise={k:row[k] for k in ['baseline_drift','static_noise','burst_noise','electrodes_problems'] if row[k].strip()},primaryCode=item['code'],codeLikelihood=codes[item['code']],validatedByHuman=True,quizFamily=item['quizFamily'],quizFamilies=families,preferredLead=item['preferredLead'],branch=item.get('branch')))
 if 'section' in item:
  assert item['section'] in ['leftAtrium','rightAtrium','leftVentricle','rightVentricle','combined'];records[-1]['section']=item['section']
 signals[rid]={'fs':fs,'duration':count/fs,'channels':channels};replacements[item['replace']]=rid
(root/'dist/clinical-reviewed.js').write_text('// Original PTB-XL 1.0.3 ADC data; visually selected replacements. CC BY4.0, licenses/PTB-XL.txt.\nexport const reviewedClinicalRecords='+json.dumps(records,ensure_ascii=False,separators=(',',':'))+';\nexport const reviewedClinicalSignals='+json.dumps(signals,separators=(',',':'))+';\nexport const clinicalReplacements='+json.dumps(replacements,separators=(',',':'))+';\n',encoding='utf-8')
(root/'dist/clinical.js').write_text("// Preserve source data separately; the active library uses reviewed representative replacements.\nimport {clinicalRecords as sourceRecords,clinicalSignals as sourceSignals} from './clinical-source.js';\nimport {reviewedClinicalRecords,reviewedClinicalSignals,clinicalReplacements} from './clinical-reviewed.js';\nexport const clinicalRecords=sourceRecords.map(record=>clinicalReplacements[record.id]?reviewedClinicalRecords.find(r=>r.id===clinicalReplacements[record.id]):record);\nexport const clinicalSignals={...Object.fromEntries(Object.entries(sourceSignals).filter(([id])=>!clinicalReplacements[id])),...reviewedClinicalSignals};\n",encoding='utf-8')
print(json.dumps({'replacements':replacements,'checksumsVerified':len(records)*12}))

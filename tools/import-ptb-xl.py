"""Import the selected original WFDB recordings; no filtering or resampling."""
import csv, json, struct, re, hashlib, ast
from pathlib import Path

root=Path(__file__).resolve().parents[1]
source=root.parent/'source-review/ptb-xl'
metadata={r['ecg_id']:r for r in csv.DictReader((source/'ptbxl_database.csv').open(encoding='utf-8'))}
selection=json.loads((root/'tools/clinical-selections.json').read_text(encoding='utf-8'))
curation=json.loads((root/'tools/clinical-curation.json').read_text(encoding='utf-8')) if (root/'tools/clinical-curation.json').exists() else []
assert len({item['id'] for item in selection}) == len(selection), 'Duplicate clinical selection'
records=[]; signals={}
names={'AVR':'aVR','AVL':'aVL','AVF':'aVF'}
for item in selection:
    ident,label,topic,code=item['id'],item['label']+' · PTB-XL',item['topic'],item['code']
    header=(source/f'{ident}_hr.hea').read_text().splitlines()
    _,channels,fs,count=header[0].split()[:4]
    channels,fs,count=int(channels),int(fs),int(count)
    blob=(source/f'{ident}_hr.dat').read_bytes()
    assert len(blob)==count*channels*2
    raw=struct.unpack('<'+'h'*(channels*count),blob)
    data={}
    for i,line in enumerate(header[1:channels+1]):
        fields=line.split();assert fields[1]=='16'
        gain,baseline=re.fullmatch(r'([\d.]+)\((-?\d+)\)/mV',fields[2]).groups()
        adc=list(raw[i::channels])
        assert adc[0]==int(fields[5])
        assert sum(adc)%65536==int(fields[6])%65536, 'WFDB checksum'
        data[names.get(fields[-1],fields[-1])]={'adc':adc,'gain':float(gain),'baseline':int(baseline)}
    rid='ptb-'+ident
    row=metadata[str(int(ident))]
    codes=ast.literal_eval(row['scp_codes'])
    assert code in codes and row['validated_by_human']=='True', 'Selected statement requires a human-validated source'
    if topic == 'ischemia':
        assert codes[code] >= 80 and item.get('section') and item.get('branch'), 'Reviewed coronary annotation and morphology are required'
    records.append(dict(id=rid,label=label,diagnosis=label,topic=topic,digital=True,leads=True,duration=count/fs,kind='Запись пациента · PTB-XL',source='ptb',pages=ident,calibration=dict(pxPerSecond=100,pxPerMv=40,mmPerMv=10,note='25 мм/с · 10 мм/мВ · 500 Гц'),sourceUrl='https://physionet.org/content/ptb-xl/1.0.3/',report=row['report'],codes=row['scp_codes'],explanation='Аннотация PTB-XL: '+code+'. Оригинальный сигнал, без сглаживания и дорисовки комплексов. Подробности исходного заключения — в информации о записи.',limitations='Учебное использование открытой обезличенной записи. Диагноз указан по аннотации базы; не все клинические особенности описаны названием.',sha256=hashlib.sha256(blob).hexdigest()))
    if item.get('note'):records[-1]['explanation']+=' '+item['note']
    records[-1]['sourceNoise']={key:row[key] for key in ['baseline_drift','static_noise','burst_noise','electrodes_problems'] if row[key].strip()}
    families={'AFIB':'af','AFLT':'flutter','PAC':'pac','PVC':'pvc','PSVT':'svt','STACH':'sinus-tachy','SBRAD':'sinus-brady','SARRH':'sinus-arrhythmia','1AVB':'av1','3AVB':'av3','CRBBB':'rbbb','IRBBB':'rbbb','CLBBB':'lbbb','ILBBB':'lbbb','LAFB':'lafb','LPFB':'lpfb','WPW':'preexcitation','LVH':'lvh','VCLVH':'lvh','RVH':'rvh','LAO/LAE':'lae','RAO/RAE':'rae'}
    records[-1].update(primaryCode=code,codeLikelihood=codes[code],validatedByHuman=True)
    primary_family=item.get('quizFamily',families.get(code))
    if primary_family:records[-1]['quizFamily']=primary_family
    quiz_families={families[c] for c,likelihood in codes.items() if c in families and likelihood>=80}
    if primary_family:quiz_families.add(primary_family)
    if quiz_families:records[-1]['quizFamilies']=sorted(quiz_families)
    if item.get('branch'):records[-1]['branch']=item['branch']
    if item.get('section'):records[-1]['section']=item['section']
    for key in ['location','focusLeads','preferredLead']:
        if item.get(key):records[-1][key]=item[key]
    signals[rid]={'fs':fs,'duration':count/fs,'channels':data}
(root/'dist/clinical-source.js').write_text('// PTB-XL 1.0.3 — Wagner et al. CC BY 4.0. See licenses/PTB-XL.txt.\nexport const clinicalRecords='+json.dumps(records,ensure_ascii=False,separators=(',',':'))+';\nexport const clinicalSignals='+json.dumps(signals,separators=(',',':'))+';\n',encoding='utf-8')
(root/'dist/licenses').mkdir(exist_ok=True)
(root/'dist/licenses/PTB-XL.txt').write_text('PTB-XL 1.0.3, Wagner et al. DOI: 10.13026/kfzx-aw45\nhttps://physionet.org/content/ptb-xl/1.0.3/\nSelected records: '+', '.join(item['id'] for item in selection+curation)+'. Original ADC samples retained; conversion to mV follows WFDB gain/baseline.\n\n'+(source/'LICENSE.txt').read_text(encoding='utf-8'),encoding='utf-8')
print(f'Imported {len(records)} records; all {len(records)*12} channel checksums verified.')

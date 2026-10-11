"""Export original candidates for visual QA before adding them to the library."""
import csv, hashlib, json, re, struct, sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
source = root.parent / 'source-review/ptb-xl'
metadata = {int(r['ecg_id']): r for r in csv.DictReader((source / 'ptbxl_database.csv').open(encoding='utf-8'))}
review = []
for ident in map(int, sys.argv[1:]):
    header = (source / f'{ident:05}_hr.hea').read_text().splitlines()
    _, channels, fs, count = header[0].split()[:4]
    channels, fs, count = int(channels), int(fs), int(count)
    blob = (source / f'{ident:05}_hr.dat').read_bytes()
    assert len(blob) == channels * count * 2
    raw = struct.unpack('<' + 'h' * (channels * count), blob)
    samples = {}
    for i, line in enumerate(header[1:channels+1]):
        fields = line.split()
        assert fields[1] == '16'
        gain, baseline = re.fullmatch(r'([\d.]+)\((-?\d+)\)/mV', fields[2]).groups()
        adc = raw[i::channels]
        assert adc[0] == int(fields[5]) and sum(adc) % 65536 == int(fields[6]) % 65536
        lead = {'AVR':'aVR','AVL':'aVL','AVF':'aVF'}.get(fields[-1], fields[-1])
        samples[lead] = [(v-int(baseline))/float(gain) for v in adc]
    row = metadata[ident]
    assert row['validated_by_human'] == 'True'
    review.append(dict(id=f'ptb-{ident:05}', label=f'PTB-XL {ident:05}', generated=False, fs=fs, duration=count/fs, samples=samples))
    print(f'{ident:05}: 12 checksums OK; SHA256 {hashlib.sha256(blob).hexdigest()}')
(root/'test-results').mkdir(exist_ok=True)
(root/'test-results/ecg-samples.json').write_text(json.dumps(review), encoding='utf-8')

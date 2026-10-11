"""Fetch original public PTB-XL WFDB candidates into the project's D: review folder."""
import csv
from pathlib import Path
from urllib.request import urlopen

source = Path(__file__).resolve().parents[2] / 'source-review/ptb-xl'
metadata = {int(r['ecg_id']): r for r in csv.DictReader((source / 'ptbxl_database.csv').open(encoding='utf-8'))}
ids = [492, 627, 827, 672, 1175, 912, 613, 765, 941]
for ident in ids:
    row = metadata[ident]
    for extension in ['hea', 'dat']:
        filename = row['filename_hr'] + '.' + extension
        target = source / Path(filename).name
        if target.exists():
            print('Already present:', target.name)
            continue
        with urlopen('https://physionet.org/files/ptb-xl/1.0.3/' + filename, timeout=45) as response:
            payload = response.read()
        if extension == 'dat':
            assert len(payload) == 12 * 5000 * 2
        else:
            assert payload.decode().splitlines()[0].split()[1:4] == ['12', '500', '5000']
        target.write_bytes(payload)
        print('Downloaded:', target.name, len(payload), 'bytes')

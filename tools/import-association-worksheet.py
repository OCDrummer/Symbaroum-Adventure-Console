"""Import edited association rows from the managed workbook into the package source."""
import argparse, csv, json, re
from pathlib import Path
from openpyxl import load_workbook
p=argparse.ArgumentParser()
p.add_argument('workbook',type=Path)
p.add_argument('--csv',default='docs/Item_Identity_Associations.csv',type=Path)
p.add_argument('--json',default='data/identity-associations.json',type=Path)
p.add_argument('--check',action='store_true')
a=p.parse_args()
with a.csv.open() as f:
    reader=csv.DictReader(f);fields=reader.fieldnames;existing={r['association_id']:r for r in reader}
wb=load_workbook(a.workbook,read_only=True,data_only=True)
sheet=wb['Associations'] if 'Associations' in wb.sheetnames else wb.active
rows=iter(sheet.values); header=None; result={}
for row in rows:
    names=[str(v or '').strip().lower().replace(' ','_') for v in row]
    if 'association_id' in names:
        header={name:i for i,name in enumerate(names) if name in fields};break
if header is None or set(header)!=set(fields):
    raise SystemExit('The association worksheet has missing or renamed column headings.')
for row in rows:
    def val(k):
        v=row[header[k]] if header[k]<len(row) else None
        return '' if v is None else str(v).strip()
    key=val('association_id')
    if not key:continue
    if key in result or key not in existing:raise SystemExit('Unknown or duplicate association ID: '+key)
    r={k:val(k) for k in fields}
    for k in fields:
        # Stable true-source references, category and native type come from the compiled catalog.
        if k in ('card_id','encounter_id','item_id','true_name','true_value','category','native_type') and r[k]!=existing[key][k]:
            raise SystemExit(f'{key}: change the true source catalog before altering {k}.')
    for k in ('ordinary_name','ordinary_description','apparent_value','mundane_art','revealed_art'):
        if k in r and not r[k]:raise SystemExit(f'{key}: {k} is required.')
    if not re.fullmatch(r'\d+(?:d\d+(?:[+-]\d+)?)?(?:\.\d+)?',r['apparent_value'],re.I):
        raise SystemExit(f'{key}: use an ordinary amount or die formula for apparent value.')
    for k in ('mundane_art','revealed_art'):
        if k in r and ('..' in r[k] or not re.fullmatch(r'[\w./ -]+',r[k])):
            raise SystemExit(f'{key}: invalid local artwork path.')
    result[key]=r
if set(result)!=set(existing):raise SystemExit('Missing association IDs; update the source catalog before adding or removing records.')
ordered=[result[key] for key in existing]
if not a.check:
    with a.csv.open('w',newline='') as f:
        w=csv.DictWriter(f,fieldnames=fields);w.writeheader();w.writerows(ordered)
    j=json.loads(a.json.read_text());j['entries']=ordered
    a.json.write_text(json.dumps(j,ensure_ascii=False,indent=2)+'\n')
print(f'Validated {len(ordered)} association rows.')

"""Remove the empty scene intervals, retaining exact conditional weights and IDs."""
from pathlib import Path
import json,csv
p=Path('data/catalog.json'); c=json.loads(p.read_text())
gates=c.setdefault('encounterOccurrence',{})
removed=set()
for key,rows in c['pools'].items():
    if rows[0]['n'].lower()!='no encounter': continue
    empty=rows.pop(0)
    assert empty['l']==1 and rows[0]['l']==empty['u']+1
    gates[key]={'sides':rows[-1]['u'],'none':empty['u']}
    removed.add(empty['cardId'])
for cid in removed:
    c['cards'].pop(cid,None)
    for ids in c['sheets'].values():
        if cid in ids:ids.remove(cid)
assert len(gates)==8
for key,g in gates.items():
    rows=c['pools'][key]
    assert rows[0]['l']==g['none']+1 and rows[-1]['u']==g['sides']
    assert all(a['u']+1==b['l'] for a,b in zip(rows,rows[1:]))
p.write_text(json.dumps(c,ensure_ascii=False,separators=(',',':'))+'\n')
with Path('docs/Pool_Probability_Audit.csv').open('w') as f:
 w=csv.writer(f);w.writerow(['Pool','Formula','Result','Lower','Upper','Weight','ProbabilityPercent','Card ID'])
 for k,rows in c['pools'].items():
    lo,hi=rows[0]['l'],rows[-1]['u'];size=hi-lo+1
    formula=f'1d{size}'+(f'+{lo-1}' if lo>1 else '')
    for r in rows:w.writerow([k,formula,r['n'],r['l'],r['u'],r['u']-r['l']+1,f"{100*(r['u']-r['l']+1)/size:.8f}",r['cardId']])
with Path('docs/Encounter_Occurrence.csv').open('w') as f:
 w=csv.writer(f);w.writerow(['Habitat','Check die','Encounter on','Chance percent','Selection formula'])
 for k,g in gates.items():
    size=g['sides']-g['none'];w.writerow([k,f"1d{g['sides']}",f"{g['none']+1}–{g['sides']}",size*100/g['sides'],f"1d{size}+{g['none']}"])
from openpyxl import Workbook
from openpyxl.styles import Font,PatternFill
from openpyxl.utils import get_column_letter
wb=Workbook();ws=wb.active;ws.title="Occurrence checks"
ws.append(["Habitat","Occurrence die","Encounter on","Probability","Selection die"])
for k,g in gates.items():
 size=g['sides']-g['none'];ws.append([k,f"1d{g['sides']}",f"{g['none']+1}–{g['sides']}",size/g['sides'],f"1d{size}+{g['none']}"]);ws.cell(ws.max_row,4).number_format="0.0%"
for k,g in gates.items():
 ws=wb.create_sheet(k);ws.append(["Encounter","Lower","Upper","Weight","Conditional probability","Card ID"])
 size=g['sides']-g['none']
 for r in c['pools'][k]:
    w=r['u']-r['l']+1;ws.append([r['n'],r['l'],r['u'],w,w/size,r['cardId']]);ws.cell(ws.max_row,5).number_format="0.0000%"
for ws in wb:
 ws.freeze_panes="B2";ws.auto_filter.ref=ws.dimensions
 for cell in ws[1]:cell.font=Font(color="FFFFFF",bold=True);cell.fill=PatternFill("solid",fgColor="405943")
 for i,col in enumerate(ws.columns,1):ws.column_dimensions[get_column_letter(i)].width=min(62,max(15,max(len(str(c.value or "")) for c in col)+2))
wb.save('docs/Symbaroum Adventure Encounter Tables.xlsx')

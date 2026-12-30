"""Normalize ruin titles, verify appraisals, and update occurrence reference exports."""
import csv,json,re
from pathlib import Path
from openpyxl import load_workbook
from openpyxl.styles import Font,PatternFill
from openpyxl.utils import get_column_letter
catalog=Path('data/catalog.json');d=json.loads(catalog.read_text())
minor=set('a an and as at by for in of on or the to with'.split())
def title(s):
 words=s.split(' ')
 return ' '.join(w.lower() if 0<i<len(words)-1 and w.lower() in minor else w[:1].upper()+w[1:] for i,w in enumerate(words))
for r in d['pools']['Ruins']:
 c=d['cards'][r['cardId']];old=r['n'];new=title(old);r['n']=new
 c['title']=title(c['title']);c['html']=c['html'].replace(old,new,1)
catalog.write_text(json.dumps(d,ensure_ascii=False,separators=(',',':'))+'\n')
items=json.loads(Path('data/item-catalog.json').read_text())['items']
for k,i in items.items():
 sys=i['system'];desc=sys.get('description','')
 assert sys.get('cost') or re.search(r'\[\[|value|priceless|unappraised|GM adjudicat|unknown|condition',desc,re.I),(k,'appraisal missing')
 assert i['type'],k
print('Audited',len(items),'native item templates; all have an appraisal or explicit appraisal guidance.')
chance={'Bright forest':20,'Bright water':25,'Wild forest':35,'Wild water':40,'Dark forest':50,'Dark water':55,'Mountain':30,'Underworld':45}
audit=Path('docs/Pool_Probability_Audit.csv')
with audit.open() as f:
 rr=list(csv.reader(f))
for row in rr[1:]:
 if row[0]=='Ruins':row[2]=title(row[2])
with audit.open('w') as f:csv.writer(f).writerows(rr)
p=Path('docs/Encounter_Occurrence.csv')
rows=list(csv.DictReader(p.open()))
with p.open('w') as f:
 w=csv.writer(f);w.writerow(['Habitat','Standalone check die','Encounter on','Default chance percent (house rule)','Selection formula','Procedural legacy gate'])
 for r in rows:
  k=r['Habitat'];w.writerow([k,'1d100','1–'+str(chance[k]),chance[k],r['Selection formula'],r['Check die']+' '+r['Encounter on']])
p=Path('docs/Symbaroum Adventure Encounter Tables.xlsx')
wb=load_workbook(p);ws=wb['Occurrence checks'];ws.delete_rows(1,ws.max_row)
with Path('docs/Encounter_Occurrence.csv').open() as f:
 for row in csv.reader(f):ws.append(row)
for c in ws[1]:c.font=Font(color='FFFFFF',bold=True);c.fill=PatternFill('solid',fgColor='405943')
for i,col in enumerate(ws.columns,1):ws.column_dimensions[get_column_letter(i)].width=max(18,min(60,max(len(str(c.value or '')) for c in col)+2))
ws.auto_filter.ref=ws.dimensions;wb.save(p)

"""Title-case existing display labels without modifying IDs, dice, prose or document links."""
import json,re,csv
from pathlib import Path
minor=set('a an and as at by for in of on or the to with from into'.split())
def title(s):
    words=list(re.finditer(r"[A-Za-z][A-Za-z’']*(?:-[A-Za-z][A-Za-z’']*)*",s))
    for i,m in reversed(list(enumerate(words))):
        w=m.group()
        if m.start() and s[m.start()-1].isdigit():continue # dice expression
        new=w.lower() if 0<i<len(words)-1 and w.lower() in minor else re.sub(r'(^|-)([a-z])',lambda x:x[1]+x[2].upper(),w)
        s=s[:m.start()]+new+s[m.end():]
    return s
p=Path('data/catalog.json');d=json.loads(p.read_text());changes=0
headings={'read aloud','gm guidance','gm background','enemy statistics','estimated value','roll details','special terrain','daily travel','roll sequence','true identity (gm)','encounter specific tracker','encounter-wide events','scene description','gm notes','special rules','follow-up','follow-ups'}
for k,c in d['cards'].items():
 if c.get('guidePage'):continue
 old=c['title'];new=title(old)
 if old!=new:
  changes+=1;c['title']=new
  # First exact heading occurrence only, never prose or UUID.
  c['html']=re.sub(r'(?<=>)'+re.escape(old)+r'(?=<)',lambda m:new,c['html'],count=1)
 c['html']=re.sub(r'(<(?:strong|summary|h[1-6])\b[^>]*>)([^<>]+)(</(?:strong|summary|h[1-6])>)',lambda m:m[1]+(title(m[2]) if m[2].strip().lower() in headings else m[2])+m[3],c['html'])
for rows in d['pools'].values():
 for r in rows:r['n']=title(r['n'])
p.write_text(json.dumps(d,ensure_ascii=False,separators=(',',':'))+'\n')
p=Path('docs/Pool_Probability_Audit.csv')
with p.open() as f:rows=list(csv.reader(f))
for row in rows[1:]:row[2]=title(row[2])
with p.open('w') as f:csv.writer(f).writerows(rows)
print('Normalized',changes,'catalog display titles; IDs unchanged.')

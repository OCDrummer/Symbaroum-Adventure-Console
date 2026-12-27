"""Append the new walkthrough to the installed handbook using its existing page IDs."""
from pathlib import Path
import json,re,subprocess
p=Path('data/catalog.json')
c=json.loads(p.read_text())
g=Path('tools/guide-v45.json')
pages=json.loads(g.read_text())
s=Path('wiki/Item-Recovery-and-Distribution.md').read_text()
try:
 import markdown
 html=markdown.markdown(s,extensions=['tables','sane_lists'])
except ImportError:
 html=subprocess.run(['pandoc','-f','gfm','-t','html'],input=s,text=True,capture_output=True,check=True).stdout
html=re.sub(r'https://raw\.githubusercontent\.com/OCDrummer/Symbaroum-Adventure-Console/[^/]+/', 'modules/symbaroum-adventure-console/',html)
for k,v in pages.items():
 old=v['html'].replace('v1.1.28 / PACKAGE v45','v1.1.29 / PACKAGE v46')
 old=old.replace('Drag Item to Character Sheet','Reveal Item (then distribute from recovery card)').replace('drag the native Item link','click Reveal Item and assign from the recovery card').replace('drag its Item link','reveal and assign the item')
 v['html']=old
 if k=='GM User Guide:06':
  end=v['html'].rfind('</div>')
  if end<0:raise ValueError('Missing guide wrapper')
  v['html']=v['html'][:end]+html+v['html'][end:]
 c['cards'][k].update(title=v['title'],html=v['html'],guidePage=v['sort'])
c['artwork']['guideFiles']=sorted(set(c['artwork']['guideFiles']+['assets/guide/recovery/'+x+'.png' for x in ['available','assigned','approval']]))
p.write_text(json.dumps(c,ensure_ascii=False,separators=(',',':'))+'\n')
Path('tools/guide-v46.json').write_text(json.dumps(pages,ensure_ascii=False))

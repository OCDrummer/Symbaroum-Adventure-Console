import json,re,html
from pathlib import Path
p=Path('data/catalog.json');c=json.loads(p.read_text());pages=json.loads(Path('tools/guide-v39.json').read_text());entries=json.loads(Path('data/corruption.json').read_text())
for k,v in pages.items():c['cards'][k].update(title=v['title'],html=v['html'],guidePage=v['sort'])
c['sheets']['Symbaroum — Adventure Console: GM User Guide']=sorted(pages,key=lambda k:pages[k]['sort'])
c['corruption']=entries
for kind,sheet in [('stigma','Corruption — Stigmas'),('transformation','Corruption — Abomination Transformations')]:
 # Names are module-managed journal sheet names.
 selected=[e for e in entries if e['kind']==kind];c['sheets'][sheet]=[e['cardId'] for e in selected]
 for e in selected:
  esc=lambda k:html.escape(e[k])
  c['cards'][e['cardId']]={'title':e['title'],'sheet':sheet,'img':e['img'],'html':f'<div><h2>{esc("title")}</h2><img src="{esc("img")}" style="width:180px;height:180px;object-fit:cover"><p><b>{esc("origin")} • {esc("category")}</b></p><p>{esc("description")}</p><h3>Read aloud</h3><p><i>{esc("flavor")}</i></p><h3>GM guidance</h3><p>{esc("guidance")}</p><p><small>{esc("source")}</small></p></div>'}
c['artwork']['moduleFiles']=sorted(set(c['artwork']['moduleFiles']+[e['img'].split('modules/symbaroum-adventure-console/',1)[1] for e in entries]))
c['artwork']['guideFiles']=sorted(set(re.findall(r'modules/symbaroum-adventure-console/(assets/guide/[^"\s<]+)', ''.join(v['html'] for v in pages.values()))))
c['version']=1
p.write_text(json.dumps(c,ensure_ascii=False,separators=(',',':'))+'\n')
print('Catalog:',len(c['sheets']),sum(map(len,c['sheets'].values())),len(entries),'corruption entries and',len(c['artwork']['guideFiles']),'screens')

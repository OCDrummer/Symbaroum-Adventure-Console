"""Materialize only managed guide pages, titles, ordering and referenced images."""
import json,re
from pathlib import Path
assert json.loads(Path('module.json').read_text())['version']=='1.1.20'
p=Path('data/catalog.json'); catalog=json.loads(p.read_text())
pages=json.loads(Path('tools/guide-v37.json').read_text())
assert set(pages)=={k for k in catalog['cards'] if k.startswith('GM User Guide:')}
for key,v in pages.items():
 c=catalog['cards'][key];c.update(title=v['title'],html=v['html'],guidePage=v['sort'])
sheet='Symbaroum — Adventure Console: GM User Guide'
catalog['sheets'][sheet]=sorted(pages,key=lambda k:pages[k]['sort'])
catalog['artwork']['guideFiles']=sorted(set(re.findall(r'modules/symbaroum-adventure-console/(assets/guide/[^"\s<]+)', ''.join(v['html'] for v in pages.values()))))
p.write_text(json.dumps(catalog,ensure_ascii=False,separators=(',',':'))+'\n')
print('Materialized',len(pages),'guide pages and',len(catalog['artwork']['guideFiles']),'unique screenshots')

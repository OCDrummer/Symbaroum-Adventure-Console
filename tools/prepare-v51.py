"""Refresh the illustrated GM handbook and value notation."""
from pathlib import Path
import json,re,markdown
catalog=Path('data/catalog.json');c=json.loads(catalog.read_text());root='modules/symbaroum-adventure-console/'
guides=json.loads(Path('tools/guide-v50.json').read_text())
mapping={'01':['Getting-Started','Adventure'],'02':['Orientation-Test'],'04':['Travel-Day','Standalone-Actions','Chat-Examples'],'05':['Ruins-and-Excavation','Worked-Example-Ruin-Discovery'],'05b':['Worked-Example-Search-Day-Two'],'06':['GM-Tools','Item-Recovery-and-Distribution','Treasure-Generation-and-Items','Encounter-Console-Integration'],'07':['Conditions','Party-Health-and-Downtime','Diseases-and-Infestations','Corruption-and-Stigmas','Direct-Tables-and-Options'],'03':['Travel-Day'],'08':['Probability-Orientation-and-Daily-Events'],'09':['Probability-Habitats-and-Hazards'],'10':['Probability-Excavation-and-Treasure'],'06a':['Direct-Tables-and-Options']}
for k,v in guides.items():
 ident=k.split(':')[-1]
 old=v['html'].replace('v1.1.33 · GM USER GUIDE','v1.1.34 · GM USER GUIDE').replace('v1.1.30 / PACKAGE v47','v1.1.34 · GM USER GUIDE').replace('v1.1.31 · GM USER GUIDE','v1.1.34 · GM USER GUIDE')
 if ident in mapping:
  html=''.join(markdown.markdown(Path('wiki/'+n+'.md').read_text(),extensions=['tables','sane_lists']) for n in mapping[ident])
  html=re.sub(r'https://raw\.githubusercontent\.com/OCDrummer/Symbaroum-Adventure-Console/[^/]+/',root,html)
  old='<div><p><b>v1.1.34 · GM USER GUIDE</b></p>'+html+'</div>'
 v['html']=old;c['cards'][k].update(title=v['title'],html=old,guidePage=v['sort'])
c['artwork']['moduleFiles']=sorted(set(c['artwork']['moduleFiles']+[str(x) for x in Path('assets/symbaroum/hidden-identity').glob('*.webp')]))
c['artwork']['guideFiles']=sorted(set(c['artwork']['guideFiles']+['assets/symbaroum/hidden-identity/ring-unidentified.webp','assets/symbaroum/hidden-identity/ring-identified.webp']+[str(x) for x in Path('assets/guide/identity').glob('*.png')]+[str(x) for x in Path('assets/guide').glob('Compact_*.png')]))
# Strip redundant editorial prefixes from the visible text; retain actual references.
for card in c['cards'].values():
 if card.get('guidePage'):continue
 card['html']=re.sub(r'(>\s*)(?:Printed|Published|Original|Homebrew):\s*',r'\1',card['html'])
# Apply paired notation to labelled value expressions in the packaged data.
catalog.write_text(json.dumps(c,ensure_ascii=False,separators=(',',':'))+'\n')
Path('tools/guide-v51.json').write_text(json.dumps(guides,ensure_ascii=False))


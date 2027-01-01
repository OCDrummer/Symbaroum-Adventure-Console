"""Refresh the GM handbook without changing existing pools or mechanics."""
from pathlib import Path
import json,re,subprocess
try: import markdown
except ImportError:
 class markdown:
  @staticmethod
  def markdown(s,extensions=None): return subprocess.run(["pandoc","-f","gfm","-t","html"],input=s,text=True,capture_output=True,check=True).stdout
catalog=Path('data/catalog.json');c=json.loads(catalog.read_text());root='modules/symbaroum-adventure-console/'
guides=json.loads(Path('tools/guide-v48.json').read_text())
mapping={'01':['Getting-Started','Adventure'],'02':['Orientation-Test'],'04':['Travel-Day','Standalone-Actions','Chat-Examples'],'05':['Ruins-and-Excavation','Worked-Example-Ruin-Discovery'],'05b':['Worked-Example-Search-Day-Two'],'06':['Unified-Interface-and-Time','Session-Notes','Pending-Actions','GM-Tools','Currency','Content-Maintenance','Expedition','Understanding-Time-and-Day-Counters','Item-Recovery-and-Distribution','Party-Discovery-and-Ownership','Treasure-Generation-and-Items','Encounter-Console-Integration'],'07':['Conditions','Party-Health-and-Downtime','Death-Tests','Diseases-and-Infestations','Corruption-and-Stigmas']}
chapters=['Unified-Interface-and-Time','Session-Notes','Pending-Actions','GM-Tools','Understanding-Time-and-Day-Counters','Encounter-Console-Integration','Party-Discovery-and-Ownership','Actor-Link-Audit','Content-Maintenance','Item-Recovery-and-Distribution','Treasure-Generation-and-Items','Direct-Tables-and-Options','Ruins-and-Excavation','Conditions','Death-Tests','Corruption-and-Stigmas','Party-Health-and-Downtime','Chat-Examples','Consolidated-Chat-Cards']
sheet='Symbaroum — Adventure Console: GM User Guide'
for i,name in enumerate(chapters,11):
 ident='GM User Guide:'+name;guides[ident]={'title':name.replace('-',' '),'html':'','sort':i}
 mapping[name]=[name]
 if ident not in c['cards']:c['cards'][ident]={'sheet':sheet}
 if ident not in c['sheets'][sheet]:c['sheets'][sheet].append(ident)
c['sheets'][sheet].sort(key=lambda k:guides.get(k,{}).get('sort',c['cards'][k].get('guidePage',0)))
for k,v in guides.items():
 ident=k.split(':')[-1]
 old=v['html'].replace('v1.1.30 / PACKAGE v47','v1.1.53 · GM USER GUIDE').replace('v1.1.31 · GM USER GUIDE','v1.1.53 · GM USER GUIDE')
 if ident in mapping:
  html=''.join(markdown.markdown(Path('wiki/'+n+'.md').read_text(),extensions=['tables','sane_lists']) for n in mapping[ident])
  html=re.sub(r'https://raw\.githubusercontent\.com/OCDrummer/Symbaroum-Adventure-Console/[^/]+/',root,html)
  html=re.sub(r'href="([A-Za-z][A-Za-z-]+)(?:\.md)?(#[^"]*)?"',lambda m: 'href="https://github.com/OCDrummer/Symbaroum-Adventure-Console/wiki/'+m.group(1)+(m.group(2) or "")+'"',html)
  old='<div><p><b>v1.1.53 · GM USER GUIDE</b></p>'+html+'</div>'
 v['html']=old;c['cards'][k].update(title=v['title'],html=old,guidePage=v['sort'])
c['artwork']['moduleFiles']=sorted(set(c['artwork']['moduleFiles']+[str(x) for x in Path('assets/symbaroum/hidden-identity').glob('*.webp')]))
c['artwork']['guideFiles']=sorted(set(c['artwork']['guideFiles']+['assets/symbaroum/hidden-identity/ring-unidentified.webp','assets/symbaroum/hidden-identity/ring-identified.webp','assets/guide/Display_Settings.png','assets/guide/Artwork_Recipients.png','assets/guide/Compact_Unified_Header.png','assets/guide/Compact_Active_Encounter.png','assets/guide/Compact_Session_Notes.png','assets/guide/Compact_Expedition_Time.png']+[str(x) for x in Path('assets/guide/identity').glob('*.png')]+[str(x) for x in Path('assets/guide').glob('Compact_*.png')]))
# Strip redundant editorial prefixes from the visible text; retain actual references.
for card in c['cards'].values():
 if card.get('guidePage'):continue
 card['html']=re.sub(r'(>\s*)(?:Printed|Published|Original|Homebrew):\s*',r'\1',card['html'])
catalog.write_text(json.dumps(c,ensure_ascii=False,separators=(',',':'))+'\n')
Path('tools/guide-v51.json').write_text(json.dumps(guides,ensure_ascii=False))


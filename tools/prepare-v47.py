"""Update the installed GM handbook and add thematic illustrations to narrative cards."""
from pathlib import Path

def render(text):
 try:
  import markdown
  return markdown.markdown(text,extensions=["tables","sane_lists"])
 except ImportError:
  return subprocess.run(["pandoc","-f","gfm","-t","html"],input=text,text=True,capture_output=True,check=True).stdout
import json,re,subprocess
p=Path('data/catalog.json');c=json.loads(p.read_text());root='modules/symbaroum-adventure-console/'
folder='assets/symbaroum/scene-art/'
scene_sheets={'Ruins','Bright Davokar Encounters','Wild Davokar Encounters','Dark Davokar Encounters','Water Encounters','Mountain Encounters','Underworld Encounters','Settlements & Outposts','Misfortunes','Special Terrain','Vengeful Terrain','Corrupted Nature','Corrupted Nature Forms','Disease & Infestation','Creature-Specific Events','Factions & Travelers','Pact Patrons','Collective Powers','Nefarani Tracker'}
def illustration(card):
 t=card['title'].lower();sh=card['sheet'].lower()
 if 'ruins'==sh:
  for name,pattern in [('chapel','chapel|shrine|temple|altar|hearth'),('library','library|archive|laboratory|study'),('tomb','tomb|burial|grave|necropolis|crypt|catacomb'),('statues','statue|obelisk|pillar|monument'),('watchtower','tower|fort|watch|gate|wall'),('bridge','bridge|viaduct'),('flooded','flood|well|cistern|chasm'),('farm','farm|house|barn|granary')]:
   if re.search(pattern,t):return name
  return 'statues'
 for name in ['bright','wild','dark','water','mountain','underworld','settlement']:
  if name in sh:return name
 if re.search('water|river|flood|bog',t):return 'water'
 if re.search('corrupt|blight|abomination|spite|vengeful',t+' '+sh):return 'dark'
 return 'wild'
for card in c['cards'].values():
 if card.get('img') or card['sheet'] not in scene_sheets or re.match('no encounter|no events|roll twice',card['title'],re.I):continue
 rel=folder+illustration(card)+'.webp'
 if not Path(rel).exists():raise ValueError(rel)
 path=root+rel;card['img']=path;card['bundledImage']=path
 # Preserve the original first colored header; add a managed illustration after that header.
 art=f'<div data-sym-artwork="true" style="text-align:center;margin:4px 0"><img data-sym-artwork="true" src="{path}" alt="" style="width:100%;max-height:220px;object-fit:cover;border-radius:3px"></div>'
 html=card['html'];m=re.search(r'</div>\s*</div>',html)
 card['html']=html[:m.end()]+art+html[m.end():] if m else art+html
c['artwork']['moduleFiles']=sorted(set(c['artwork']['moduleFiles']+[str(x) for x in Path(folder).glob('*.webp')]))
# Render wiki sections into existing guide page IDs. Keep familiar core pages and guide references.
guides=json.loads(Path('tools/guide-v46.json').read_text())
mapping={'01':['Getting-Started','Adventure'],'02':['Orientation-Test'],'04':['Travel-Day','Standalone-Actions'],'05':['Ruins-and-Excavation','Worked-Example-Ruin-Discovery'],'05b':['Worked-Example-Search-Day-Two'],'06':['GM-Tools','Item-Recovery-and-Distribution','Encounter-Console-Integration'],'07':['Conditions','Party-Health-and-Downtime','Corruption-and-Stigmas']}
for k,v in guides.items():
 ident=k.split(':')[-1];old=v['html'].replace('v1.1.29 / PACKAGE v46','v1.1.30 / PACKAGE v47')
 # Replace only the managed guide pages for changed workflows, preserving other guide topics.
 if ident in mapping:
  parts=[]
  for name in mapping[ident]:
   text=Path('wiki/'+name+'.md').read_text()
   html=render(text)
   html=re.sub(r'https://raw\.githubusercontent\.com/OCDrummer/Symbaroum-Adventure-Console/[^/]+/',root,html)
   parts.append(html.strip())
  old='<div><p><b>v1.1.30 / PACKAGE v47 · GM USER GUIDE</b></p>'+''.join(parts)+'</div>'
 v['html']=old;c['cards'][k].update(title=v['title'],html=old,guidePage=v['sort'])
c['artwork']['guideFiles']=sorted(set(c['artwork']['guideFiles']+[str(x) for x in Path('assets/guide').glob('V47_*.png')]))
p.write_text(json.dumps(c,ensure_ascii=False,separators=(',',':'))+'\n')
Path('tools/guide-v47.json').write_text(json.dumps(guides,ensure_ascii=False))

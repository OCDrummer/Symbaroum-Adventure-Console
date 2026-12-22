"""Generate versioned guide HTML from the documentation and previous reference pages.
Run by a maintainer when the wiki is edited; Pandoc is required.
"""
import json,re,subprocess
from pathlib import Path
old=json.loads(Path('tools/guide-v36.json').read_text())
wiki=Path('wiki')
titles={
 '01':'01 — Getting Started and Tab Overview','02':'02 — Travel: Orientation Test','03':'03 — Travel: Full Travel Day and Daily Events','04':'04 — Travel: Standalone Actions',
 '05':'05 — Excavation: Ruin Details, Search Party and Stationary Test','05a':'05a — Excavation: Worked Example, Day 1','05b':'05b — Excavation: Worked Example, Day 2',
 '07':'06 — Expedition: Day, Ruins, Conditions and History','06':'07 — GM Tools: Party Roster, Treasure, Tables and Options','06a':'07a — GM Tools: Chat Examples',
 '08':'08 — Probability reference — orientation & daily events','09':'09 — Probability reference — habitats & hazards','10':'10 — Probability reference — excavation & treasure'}
def screen(name,heading=None):
 return (f'<h2>{heading}</h2>' if heading else '')+f'<p><img src="modules/symbaroum-adventure-console/assets/guide/V37_{name}.png" style="max-width:100%;height:auto" alt="{name.replace("_"," ")}"></p><p><i>Example interface rendered from the console with simulated Foundry actors.</i></p>'
def wrap(title,body):
 return '<div style="font-family:inherit;color:#2e2a23;background:#f7f2e6;padding:12px;border:1px solid #ad9e83;border-radius:5px;line-height:1.45;font-size:13px;"><div style="background:#514a3b;color:#fff8e7;padding:11px;border-radius:3px;margin-bottom:13px;"><div style="font-size:11px;">SYMBAROUM • GM USER GUIDE • v1.1.20 / PACKAGE v37</div><div style="font-size:19px;font-weight:bold">'+title+'</div></div>'+body+'</div>'
def md(file):
 s=(wiki/file).read_text()
 # Mermaid diagrams remain in the Wiki; the journal uses the directly adjacent explanations.
 s=re.sub(r'\x60{3}mermaid[\s\S]*?\x60{3}','',s)
 s=re.sub(r'^# [^\n]+\n','',s,count=1)
 s=re.sub(r'^\[Home\].*\n','',s,flags=re.M)
 s=s.replace('https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.20/','modules/symbaroum-adventure-console/')
 html=subprocess.check_output(['pandoc','-f','gfm','-t','html'],input=s,text=True)
 # Foundry journal image markup uses local module paths and responsive sizes.
 html=re.sub(r'<img\s+src="([^"]+)"',r'<img src="\1" style="max-width:100%;height:auto"',html)
 return html
pages={}
for key,s in old.items():
 k=key.rsplit(':',1)[1];title=titles[k]
 s=s.replace('v1.1.19 / PACKAGE v36','v1.1.20 / PACKAGE v37')
 s=re.sub(r'(<div style="font-size:19px;font-weight:bold;margin-top:3px;">)[^<]+',lambda m:m.group(1)+title,s,count=1)
 if k=='01':
  s=wrap(title,md('Getting-Started.md')+screen('Travel_Day','Travel')+screen('Excavation_Party','Excavation')+screen('Expedition_Day','Expedition')+screen('GM_Roster','GM Tools'))
 elif k=='02':s=s.replace('<h2','<h2',1);s=s[:-6]+screen('Travel_Location','Location and Habitat')+screen('Travel_Orientation','Orientation Test')+'</div>'
 elif k=='03':s=s[:-6]+screen('Travel_Day','Travel day controls')+'</div>'
 elif k=='04':s=s[:-6]+screen('Travel_Actions','Standalone Actions')+'</div>'
 elif k=='05':s=s[:-6]+screen('Excavation_Ruin','Ruin Details')+screen('Excavation_Party','Search Party')+screen('Excavation_Stationary','Stationary Discreet Test')+'</div>'
 elif k=='07':s=wrap(title,md('Expedition.md')+md('Diseases-and-Infestations.md'))
 elif k=='06':s=wrap(title,md('Direct-Tables-and-Options.md')+md('Treasure-Generation-and-Items.md'))
 elif k=='06a':s=s[:-6]+screen('Condition_Chat','Daily Condition Resolution')+'</div>'
 pages[key]={'title':title,'html':s,'sort':{'07':6,'06':7,'06a':7.5}.get(k,{'05a':5.25,'05b':5.5}.get(k,float(k) if k.isdigit() else 0))}
Path('tools/guide-v37.json').write_text(json.dumps(pages,ensure_ascii=False,indent=2)+'\n')

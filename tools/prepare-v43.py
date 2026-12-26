from pathlib import Path
import json,re,markdown
def update(s):
 return s.replace('1.1.25','1.1.26').replace('V42_', 'V43_').replace('v42','v43').replace('Resolve Search Day','Resolve Expedition Day').replace('directly below Party Roster','inside Options').replace('under Party Roster','inside Options')
def read(p):return Path(p).read_text()
def render(s):
 h=markdown.markdown(s,extensions=['tables','sane_lists'])
 h=h.replace('https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/','modules/symbaroum-adventure-console/')
 return re.sub('href="([A-Za-z-]+)"',r'href="https://github.com/OCDrummer/Symbaroum-Adventure-Console/wiki/\1"',h)
cards=read('tools/cards-v43.md')
roster='Each row shows one character. Hover over the portrait for Open Character Sheet: [Name] and click to open it. Hover over a shortened name to read it in full. Change participation with the status list. Remove takes the character off the roster and leaves its Actor in the world. The search box accepts UUIDs.'
for p in Path('wiki').glob('*.md'):
 s=update(p.read_text())
 if p.stem=='Chat-Examples' and '### Follow one corrupted zone' not in s:s=s.split('\n',1)[0]+'\n\n'+cards+'\n'+s.split('\n',1)[1]
 if p.stem=='GM-Tools' and roster not in s:
  s=s.replace('## What you can accomplish',roster+'\n\n## What you can accomplish')
  row=next(x for x in s.splitlines() if x.startswith('| Actor Link Audit |'))
  s=s.replace(row+'\n','').replace('| Options |',row.replace('Actor Link Audit','Options → Actor Link Audit')+'\n| Options |')
 if p.stem=='Home' and '## New in 1.1.26' not in s:s+='\n## New in 1.1.26\n\nStart with [GM Tools → Options → Actor Link Audit](Actor-Link-Audit). See [Understanding Chat Cards](Chat-Examples) for rerolls, multiple dangers and expedition day examples.\n'
 p.write_text(s)
pages=json.loads(update(read('tools/guide-v42.json')))
for k,v in pages.items():
 h=v['html']
 if k.endswith(':06'):
  a=h.index('<h1 id="actor-link-audit"');b=h.index('<h1 ',a+4)
  h=h[:a]+render(read('wiki/Actor-Link-Audit.md'))+h[b:]
  h=h.replace('<h2 id="overview">','<p>'+roster+'</p><h2 id="overview">',1)
 if k.endswith(':06a'):h=h.replace('</h1>','</h1>'+render(cards),1)
 v['html']=h
Path('tools/guide-v43.json').write_text(json.dumps(pages,ensure_ascii=False))
exec(read('tools/materialize-guide-v42.py').replace('guide-v42','guide-v43'))

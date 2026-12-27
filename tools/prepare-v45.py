"""Refresh the current managed guide from the reviewed v43 handbook and v45 wiki.
Retain the installed page IDs, including the historical journal lookup key.
"""
from pathlib import Path
import json, re, subprocess
try:
 import markdown
except ImportError:
 markdown=None
def render_page(name):
 text=Path('wiki',name+'.md').read_text()
 h=markdown.markdown(text,extensions=['tables','sane_lists']) if markdown else subprocess.run(['pandoc','-f','gfm','-t','html'],input=text,text=True,capture_output=True,check=True).stdout
 h=re.sub(r'https://raw\.githubusercontent\.com/OCDrummer/Symbaroum-Adventure-Console/[^/]+/', 'modules/symbaroum-adventure-console/', h)
 h=re.sub(r'href="([A-Za-z][A-Za-z0-9-]+)"', r'href="https://github.com/OCDrummer/Symbaroum-Adventure-Console/wiki/\1"', h)
 return h
pages=json.loads(Path('tools/guide-v43.json').read_text())
for v in pages.values():
 v['html']=v['html'].replace('v1.1.26 / PACKAGE v43','v1.1.28 / PACKAGE v45').replace('v1.1.27 / PACKAGE v44','v1.1.28 / PACKAGE v45').replace('Symbaroum — Adventure Console','Symbaroum Adventure Console')
# Replace only the managed Actor Link Audit block; preserve the remainder of GM Tools.
page=pages['GM User Guide:06'];h=page['html']
a=h.index('<h1 id="actor-link-audit"') if '<h1 id="actor-link-audit"' in h else h.index('<h1>Actor Link Audit')
b=h.find('<h1 ',a+4)
if b<0:b=h.find('<h1>',a+4)
if b<0:raise ValueError('Missing GM Tools section following Actor Link Audit')
page['html']=h[:a]+render_page('Actor-Link-Audit')+h[b:]
# Place companion guide first on GM Tools page so its ? button finds guidance immediately.
page['html']=page['html'].replace('</b></p>','</b></p>'+render_page('Encounter-Console-Integration'),1)
first=pages['GM User Guide:01']['html']
first=first.replace('</b></p>','</b></p><p><b>Optional companion:</b> <a href="https://github.com/OCDrummer/Symbaroum-Adventure-Console/wiki/Encounter-Console-Integration">Encounter Console Integration</a>. In GM Tools → Options, open the companion; enable synchronization in Encounter Console. See GM Tools in this guide for the illustrated walkthrough.</p>',1)
pages['GM User Guide:01']['html']=first
Path('tools/guide-v45.json').write_text(json.dumps(pages,ensure_ascii=False))
exec(Path('tools/materialize-guide-v42.py').read_text().replace('guide-v42','guide-v45'))

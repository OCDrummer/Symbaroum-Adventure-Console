"""Render the actual shared Session Notes component and inspect its compact, multiline output."""
from pathlib import Path
import os, subprocess, json
from playwright.sync_api import sync_playwright
root=Path.cwd();ac=json.loads((root/'module.json').read_text())['id']=='symbaroum-adventure-console'
code="""
import {sessionNotesHTML} from './scripts/session-notes.mjs';
const source=process.argv[1],created=new Date('2026-12-30T20:00:00Z').getTime();
const notes=[{id:'3',day:13,created,edited:created+60000,text:'The party suspects the Amber Hive contains a hidden lower chamber.\\nAsk the keeper next session.'},{id:'2',day:9,created:created-86400000,edited:created-86400000,text:'Ulmo promised shelter on the return journey.'},{id:'1',day:5,created:created-86400000*2,edited:created-86400000*2,text:'Resolve Brackish’s agreement with the merchant.'}];
console.log(sessionNotesHTML(notes,source,true));
"""
src='symbaroum-adventure-console' if ac else 'symbaroum-encounter-console'
html=subprocess.check_output(['node','--input-type=module','-e',code,src],text=True)
base=(root/'styles/unified-console.css').read_text()
css="body{margin:0;padding:9px;background:#deddd1;color:#302f28;font:13px Arial}button{background:#f7f6eb;border:1px solid #a5a597;color:#302f28;min-height:24px} .fas{font-style:normal}.fa-pencil:before{content:'✎'}.fa-trash-can:before{content:'×'}.fa-book-open:before{content:'▤'}"
out=root/('assets/guide/Compact_Session_Notes.png' if ac else 'docs/wiki/images/session-notes.png')
with sync_playwright() as p:
 b=p.chromium.launch(args=['--no-sandbox'],executable_path=os.environ.get('CHROMIUM_PATH'))
 page=b.new_page(viewport={'width':640,'height':470},timezone_id='America/Los_Angeles')
 page.set_content('<style>'+css+base+'</style><main class="'+('sym-adventure-console ac' if ac else 'sec-root')+'">'+html+'</main>')
 assert page.locator('.sym-note').count()==3
 assert __import__('re').search(r'\d{1,2}:\d{2}', page.locator('.sym-note-head span').first.inner_text())
 assert page.locator('.sym-note-text').first.inner_text().count('\n')==1
 assert page.locator('.sym-note-head span').first.get_attribute('title').startswith('Created:')
 assert page.locator('main').evaluate('(e)=>e.scrollWidth<=e.clientWidth+1')
 page.locator('main').screenshot(path=str(out));b.close()
print('Verified multiline Session Notes example:',out)

"""Browser regressions for window geometry (mock Foundry position setter, real shared CSS)."""
from pathlib import Path
import os,re
from playwright.sync_api import sync_playwright
root=Path.cwd()
adv=(root/'scripts/death-cards.mjs').exists()
source='symbaroum-adventure-console' if adv else 'symbaroum-encounter-console'
css=(root/'styles/unified-console.css').read_text()
if not adv:css=(root/'styles/console.css').read_text()+css
js=(root/'scripts/unified-ui.mjs').read_text().replace('export ','')
with sync_playwright() as p:
 b=p.chromium.launch(args=['--no-sandbox'],executable_path=os.environ.get('CHROMIUM_PATH'))
 page=b.new_page(viewport={'width':1200,'height':900})
 page.route('https://fixture.test/**',lambda route:route.fulfill(body='<style>*{box-sizing:border-box} .window-app{position:absolute;display:flex;flex-direction:column;min-height:100px}.window-header{height:24px;flex:none}.window-content{flex:1;min-height:0;overflow:auto}.window-resizable-handle{position:absolute;bottom:0;right:0;width:18px;height:18px}</style><style>'+css+'</style><div id="win" class="window-app '+source+'" style="top:105px;left:145px;width:680px;height:560px"><div class="window-header">Console</div><div class="window-content"><div id="root"></div></div><div class="window-resizable-handle"></div></div>',content_type='text/html'))
 page.goto('https://fixture.test/')
 page.add_script_tag(content='window.game={world:{id:"fixture"},user:{id:"gm"}};'+js+';window.fitAPI={rememberWindow,writeUI};')
 page.evaluate("""src=>{window.win=document.querySelector('#win');window.root=document.querySelector('#root');window.app={setPosition(p){Object.assign(win.style,Object.fromEntries(Object.entries(p).map(([k,v])=>[k,v+'px'])));}};window.memory=fitAPI.rememberWindow(root,src,app);window.show=(tab,h)=>{root.className=tab==='Active Encounter'?'sec-root sec-active-tab':'sec-root';root.innerHTML=tab==='Active Encounter'?'<div style="height:80px;flex:none">Header</div><details open class="sec-encounter-master"><summary>Encounter</summary><div class="sec-active-content"><div class="sec-active-scroll"><div style="height:'+h+'px">Content</div></div><footer class="sec-active-footer">Footer</footer></div></details>':'<div style="height:'+h+'px">Content</div>';memory.onTab(tab);};window.rect=()=>{const r=win.getBoundingClientRect();return [r.left,r.top,r.width,r.height]};}""",source)
 tabs=['Adventure','Exploration','Conditions','History','GM Tools'] if adv else ['Active Encounter','Library','History','Encounter Editor','GM Tools']
 for i,tab in enumerate(tabs):
  page.evaluate('([t,h])=>show(t,h)',[tab,180+i*39])
  page.wait_for_timeout(100)
  r=page.evaluate('rect()')
  assert r[:3]==[145,105,680],(tab,r)
  assert r[3]<550,(tab,r)
  for _ in range(3):
   page.locator('.window-resizable-handle').click()
   page.wait_for_timeout(120)
   assert page.evaluate('rect()')==r,(tab,r,page.evaluate('rect()'))
 # same-tab changes don't auto-fit, and disabling restores manual sizing.
 page.evaluate("show('GM Tools',1000)")
 page.wait_for_timeout(100)
 assert page.evaluate('rect()')==r
 page.evaluate("memory.fit()")
 long=page.evaluate('rect()')
 assert long[:3]==r[:3] and long[3]<=771 and long[3]>r[3]
 page.evaluate('(src)=>fitAPI.writeUI(src,"display",{autoResize:false})',source)
 page.evaluate('show("History",160)')
 page.wait_for_timeout(100)
 assert page.evaluate('rect()')==long
 page.locator('.window-resizable-handle').click()
 page.wait_for_timeout(120)
 assert page.evaluate('rect()')[3]<long[3]
 if not adv:
  page.evaluate("""()=>{root.innerHTML='<textarea rows="12" wrap="soft" data-field="draft"></textarea>';const a=root.querySelector('textarea');a.style.width='300px';a.value=Array.from({length:100},()=> 'x'.repeat(400)).join(String.fromCharCode(10));}""")
  assert page.locator('textarea').evaluate('(e)=>e.scrollHeight>e.clientHeight && e.scrollWidth<=e.clientWidth+1')
 b.close()
print('Browser geometry, repeat click, tab preference and editor checks passed.')

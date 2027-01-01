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
 page.route('https://fixture.test/**',lambda route:route.fulfill(body='<style>*{box-sizing:border-box} .window-app{position:absolute;display:flex;flex-direction:column;min-height:100px}.window-header{height:24px;flex:none}.window-content{flex:1;min-height:0;overflow:auto}.window-resizable-handle{position:absolute;bottom:0;right:0;width:18px;height:18px}</style><style>'+css+'</style><div id="win" class="window-app '+source+'" style="top:105px;left:145px;width:680px;height:560px"><div class="window-header">Console</div><div class="window-content"><div class="dialog-content" style="flex:1;min-height:auto"><div id="root"></div></div></div><div class="window-resizable-handle"></div></div>',content_type='text/html'))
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
 # Drag downward past natural height: the cap must hold DURING the
 # gesture, not merely snap back after mouse-up. Then shrink both application
 # types below natural height, scroll, and click to return to natural height.
 handle=page.locator('.window-resizable-handle')
 def start_drag():
  h=handle.bounding_box();assert h
  x,y=h['x']+h['width']/2,h['y']+h['height']/2
  page.mouse.move(x,y);page.mouse.down()
  return x,y
 x,y=start_drag()
 page.mouse.move(x,y+140,steps=5)
 assert page.evaluate('rect()')==r,(r,page.evaluate('rect()'))
 page.mouse.up()
 assert page.evaluate('rect()')==r
 x,y=start_drag()
 page.mouse.move(x+60,y-100,steps=5)
 short=page.evaluate('rect()')
 assert short[:2]==r[:2] and short[2]==r[2]+60 and short[3]==r[3]-100,(r,short)
 assert page.locator('.window-content').evaluate('e=>e.scrollHeight>e.clientHeight')
 page.mouse.up()
 assert page.evaluate('rect()')==short
 # Move width back without overexpanding height, then click-to-fit.
 x,y=start_drag()
 page.mouse.move(x-60,y+160,steps=5)
 page.mouse.up()
 assert page.evaluate('rect()')==r,(r,page.evaluate('rect()'))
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
 # Reproduce the live report: GM Tools nearly fills the available display,
 # then a bottom-positioned Sound Settings section opens and closes.
 sound_js=(root/'scripts/sound-events.mjs').read_text().replace('export ','')
 page.add_script_tag(content='(()=>{'+sound_js+';window.soundSettingsHTML=soundSettingsHTML;})()')
 page.evaluate("""([src,adv])=>{game.user.isGM=true;game.modules=new Map();game.settings={get:()=>({})};fitAPI.writeUI(src,"display",{autoResize:true});
 root.className=adv?'sym-adventure-console ac':'sec-root';const before=adv?11:7,after=adv?3:2;
 const section=(id,l,body='')=>'<details class="ac-section" data-section="'+id+'"><summary>'+l+'</summary><div class="ac-body">'+body+'</div></details>';
 root.innerHTML='<div style="height:200px">Expedition header and tabs</div>'+Array.from({length:before},(_,i)=>section('before-'+i,'Settings '+i,'<div style="height:90px">Settings content</div>')).join('')+
 section(adv?'soundSettings':'sound-settings','Sound Settings',soundSettingsHTML(src))+Array.from({length:after},(_,i)=>section('after-'+i,'Other settings '+i)).join('');
 memory.onTab("GM Tools");}""",[source,adv])
 page.wait_for_timeout(150)
 collapsed=page.evaluate('rect()')
 sound=page.locator('details:has([data-sym-sounds])')
 summary=sound.locator('summary')
 for _ in range(3):
  summary.click()
  page.wait_for_timeout(150)
  expanded=page.evaluate('rect()')
  assert expanded[:3]==collapsed[:3] and expanded[3]>collapsed[3] and expanded[3]<=771,(collapsed,expanded)
  assert sound.evaluate("""e=>{const c=e.closest('.window-content'),r=e.getBoundingClientRect(),v=c.getBoundingClientRect();return r.top>=v.top-1&&r.bottom<=v.bottom+1;}"""),'Sound Settings including Restore Default Sounds should be visible'
  assert sound.locator('[data-sym-sounds]>div').evaluate('e=>e.scrollHeight>e.clientHeight'),'sound events scroll internally'
  summary.click()
  page.wait_for_timeout(150)
  assert page.evaluate('rect()')==collapsed,(collapsed,page.evaluate('rect()'))
 # Programmatic expand/collapse and keyboard activation use the same path.
 page.evaluate("root.querySelector('[data-section=before-0]').open=true")
 page.wait_for_timeout(150)
 assert page.evaluate('rect()')[3]>collapsed[3]
 page.evaluate("root.querySelector('[data-section=before-0]').open=false")
 page.wait_for_timeout(150)
 assert page.evaluate('rect()')==collapsed
 summary.focus()
 summary.press('Space')
 page.wait_for_timeout(150)
 assert page.evaluate('rect()')[3]>collapsed[3]
 summary.press('Space')
 page.wait_for_timeout(150)
 assert page.evaluate('rect()')==collapsed
 # Manual preference leaves the window size untouched on section toggles.
 page.evaluate('(src)=>fitAPI.writeUI(src,"display",{autoResize:false})',source)
 summary.click()
 page.wait_for_timeout(150)
 assert page.evaluate('rect()')==collapsed
 summary.click()
 page.wait_for_timeout(150)
 assert page.evaluate('rect()')==collapsed
 if not adv:
  page.evaluate("""()=>{root.innerHTML='<textarea rows="12" wrap="soft" data-field="draft"></textarea>';const a=root.querySelector('textarea');a.style.width='300px';a.value=Array.from({length:100},()=> 'x'.repeat(400)).join(String.fromCharCode(10));}""")
  assert page.locator('textarea').evaluate('(e)=>e.scrollHeight>e.clientHeight && e.scrollWidth<=e.clientWidth+1')
 b.close()
print('Browser geometry, repeat click, tab preference and editor checks passed.')

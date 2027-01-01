"""Capture the actual card renderers in Chromium with deterministic GM fixtures (not a live Foundry world)."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,json,subprocess
root=Path.cwd()
adv=(root/'scripts/combined-cards.mjs').exists()
out=root/('assets/guide' if adv else 'docs/wiki/images');out.mkdir(parents=True,exist_ok=True)
fixtures=json.loads(subprocess.check_output(['node','tools/capture-consolidated.mjs'],text=True))
style='''*{box-sizing:border-box}body{font:13px Arial;color:#eee9e1;background:#161513;padding:8px;margin:0}#main{width:100%;padding:4px;background:#292722;border-radius:5px}details{margin-block:2px}summary{cursor:pointer}button{font:11px Arial;color:#eae5db;background:#4a4539;border:1px solid #766c58;border-radius:3px;max-width:100%}span,div,p{overflow-wrap:anywhere}a{color:#e4cc95}i.fa-skull:before{content:"☠"}#tooltip{position:fixed;display:none;z-index:9999;background:#292a28;color:white;padding:10px;border-radius:6px;border:1px solid #6b665d;font-size:12px;max-width:calc(100vw - 12px);box-shadow:0 3px 6px #1119}'''
with sync_playwright() as p:
 b=p.chromium.launch(args=['--no-sandbox'],executable_path=os.environ.get('CHROMIUM_PATH'))
 page=b.new_page(viewport={'width':410,'height':800},device_scale_factor=1.5)
 for name,html in fixtures.items():
  page.set_content('<style>'+style+'</style><main id="main">'+html+'</main><div id="tooltip"></div>')
  if 'collapsed' in name or 'tooltip' in name:
   page.locator('details').first.evaluate('(el)=>el.open=false')
  if 'tracker' in name:
   page.locator('details[data-sym-section="Trackers"]').evaluate('(el)=>el.open=true')
  if 'Conditions' in name:
   page.locator('details[data-sym-section="character-Actor.A"]').evaluate('(el)=>el.open=true')
  if 'Search' in name:
   page.locator('[data-recovery-root] > details').evaluate_all('(els)=>els.forEach(el=>el.open=false)')
  if 'tooltip' in name:
   # The Foundry native tooltip manager is not installed in the harness.
   # Render its actual data-tooltip-html payload into a viewport-level overlay.
   page.evaluate('''()=>{const bar=document.querySelector('[data-sec-phase-progress] [data-tooltip-html]'),tip=document.querySelector('#tooltip');bar.addEventListener('mouseenter',()=>{tip.innerHTML=bar.dataset.tooltipHtml;tip.style.display='block';const r=bar.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;tip.style.left=Math.max(6,Math.min(innerWidth-w-6,r.x+(r.width-w)/2))+'px';tip.style.top=(r.top-h>=6?r.top-h-3:r.bottom+3)+'px';});bar.addEventListener('mouseleave',()=>tip.style.display='none');}''')
   bar=page.locator('[data-sec-phase-progress] [data-tooltip-html]')
   for _ in range(2):
    bar.hover();assert page.locator('#tooltip').is_visible();assert page.locator('#tooltip').inner_text().count('Completed')==1
    box=page.locator('#tooltip').bounding_box();assert box['x']>=0 and box['x']+box['width']<=410 and box['y']>=0
    page.mouse.move(0,500);assert not page.locator('#tooltip').is_visible()
   bar.hover()
   screenshot_height=max(page.locator('#main').bounding_box()['height']+16,page.locator('#tooltip').bounding_box()['y']+page.locator('#tooltip').bounding_box()['height']+10)
   page.screenshot(path=str(out/(name+'.png')),clip={'x':0,'y':0,'width':410,'height':int(screenshot_height)+2})
  else:
   assert page.locator('#main').evaluate('(el)=>el.scrollWidth<=el.clientWidth+1'),name
   page.locator('#main').screenshot(path=str(out/(name+'.png')))
  # Narrow chat column check, and no hidden full-width overflow.
  page.set_viewport_size({'width':320,'height':800});assert page.locator('#main').evaluate('(el)=>el.scrollWidth<=el.clientWidth+1'),name
  page.set_viewport_size({'width':410,'height':800})
 b.close()
print('Verified and captured',len(fixtures),'consolidated-card render fixtures')

from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(args=['--no-sandbox'],executable_path=__import__('os').environ.get('CHROMIUM_PATH'))
 t=b.new_page(viewport={'width':750,'height':720})
 t.on('pageerror',lambda e:print(e))
 t.set_content('<div id="fixture"></div>')
 t.add_script_tag(content=Path('scripts/actor-links.mjs').read_text().replace('export ','')+';(()=>{'+Path('scripts/actor-audit.mjs').read_text().split('\n',1)[1].replace('export ','')+';window.openAudit=openActorAudit})()')
 t.evaluate("""()=>{
 window.Dialog=class{constructor(o){this.o=o}render(){fixture.innerHTML=this.o.content;this.o.render(fixture)}}
 window.foundry={applications:{api:{DialogV2:{confirm:async()=>window.confirmAccept!==false}}}};window.m={};window.ui={notifications:{error:console.error}}
 const actors=['Z','A','B'].map(id=>({id,uuid:'Actor.'+id,name:'Necromage',sheet:{render(){window.opened=id}}}))
 const html='<table><tr><th>Enemy</th><th>Exp.</th><th>Vet.</th></tr><tr><td>Necromage</td><td>1</td><td>2</td></tr></table>'
 window.game={user:{isGM:true},actors,settings:{get:()=>m,set:async(n,k,v)=>window.m=v},modules:{get:()=>({api:{getPoolsForConsole:async()=>({example:[{cardId:'x',html}]})}})}}
 return openAudit()
 }""")
 def click(a):t.locator('[data-aa="'+a+'"]').click(timeout=2500)
 click('scan');print(t.locator('#aa-count').inner_text());assert t.evaluate('m.necromage.uuid')=='Actor.A'
 click('review');click('actor');assert t.evaluate('opened')=='A'
 t.select_option('#aa-actor','Actor.Z');click('link');click('scan');assert t.evaluate('m.necromage.uuid')=='Actor.Z'
 t.locator('[data-aa-key]').click();click('ignore');click('scan');assert t.evaluate('m.necromage.ignored')
 t.locator('[data-aa-key]').click();assert t.locator('[data-aa="remove"]').inner_text()=='Stop Ignoring';click('remove');click('scan')
 t.evaluate('confirmAccept=false');click('bulk');assert t.evaluate('m.necromage.auto');t.evaluate('confirmAccept=true');click('bulk');assert t.evaluate('m.necromage.uuid==="Actor.A"&&!m.necromage.auto')
 print('PASS duplicate, review, preview, replacement, rescan, ignore, clear, bulk')

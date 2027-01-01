"""Capture release features from actual module renderers with mocked Foundry data."""
from pathlib import Path
import os,re
from playwright.sync_api import sync_playwright
root=Path.cwd()
adv=(root/'scripts/death-cards.mjs').exists()
out=root/('assets/guide' if adv else 'docs/wiki/images')
def js(name):
 s=(root/'scripts'/name).read_text()
 return re.sub(r'^import[^\n]*\n','',s,flags=re.M).replace('export ','')
css='''*{box-sizing:border-box}body{font:13px Arial;color:#302b24;background:#e6e4d8;padding:10px;margin:0}h2{font-size:14px;margin:0 0 7px}section{padding:8px;background:#efeee4;border:1px solid #a9a89a;border-radius:4px}button,select,input{font:12px Arial;padding:2px;border:1px solid #aaa99d;background:#f4f3eb;border-radius:3px;min-height:24px;color:#302b24}input[type=range]{padding:0;accent-color:#385744}i.fa-folder-open:before{content:"📁"}i.fa-xmark:before{content:"×"}i.fa-play:before{content:"▶"}i.fa-skull:before{content:"☠"}i.fa-dice:before{content:"⚄"}i.fa-check:before{content:"✓"}i.fa-share-nodes:before{content:"↗"}summary{cursor:pointer}'''
with sync_playwright() as p:
 b=p.chromium.launch(args=['--no-sandbox'],executable_path=os.environ.get('CHROMIUM_PATH'))
 page=b.new_page(viewport={'width':690,'height':800},device_scale_factor=1.5)
 page.set_content('<style>'+css+(root/'styles/unified-console.css').read_text()+'</style><section id="main"></section>')
 page.add_script_tag(content='window.game={world:{id:"example"},user:{id:"gm",isGM:true},modules:new Map([["symbaroum-adventure-console",{active:true}]]),settings:{get:()=>({identityReveal:{path:"sounds/reveal.ogg",volume:45,audience:"Player"},deathFatal:{path:"sounds/death.ogg",volume:60,audience:"Everyone"}})}};')
 page.add_script_tag(content='(()=>{'+js('sound-events.mjs')+';window.soundSettingsHTML=soundSettingsHTML;})()')
 page.evaluate("""()=>{const root=document.querySelector("#main");root.className="sym-adventure-console ac";root.innerHTML='<details open class="ac-section" data-section="soundSettings"><summary>Sound Settings <button class="ac-help" title="Sound Settings Help">?</button></summary><div style="padding:5px">'+soundSettingsHTML("symbaroum-adventure-console")+'</div></details>';}""")
 assert page.locator('[data-sound-master]').evaluate("(e)=>e.getBoundingClientRect().width")==14
 assert page.locator('[data-sound-enabled]').first.evaluate("(e)=>e.getBoundingClientRect().height")==14
 assert page.locator('[data-sound-label]').first.evaluate("(e)=>getComputedStyle(e).color")=="rgb(48, 47, 40)"
 assert page.locator('[data-sound-label]').first.inner_text().strip()=="Travel Day Advanced"
 assert page.locator('[data-sound-restore]').is_visible()
 page.locator('#main').screenshot(path=str(out/('Compact_Sound_Settings.png' if adv else 'v117-sound-settings.png')))
 assert page.locator('[data-sym-sound]').count()==40
 page.locator('[data-sym-sound="vengefulTerrain"]').scroll_into_view_if_needed()
 assert page.locator('[data-sym-sound="vengefulTerrain"]').is_visible()
 page.locator('#main').screenshot(path=str(out/'Compact_Vengeful_Terrain_Sounds.png'))
 # Render the actual display and artwork-recipient controls in the browser.
 page.add_script_tag(content='(()=>{'+js('unified-ui.mjs')+';window.displaySettingsHTML=displaySettingsHTML;})()')
 page.evaluate("""()=>{document.querySelector("#main").innerHTML='<details open class="ac-section" data-section="displaySettings"><summary>Display Settings <button class="ac-help" title="Display Settings Help">?</button></summary><div style="padding:5px">'+displaySettingsHTML("symbaroum-adventure-console")+'</div></details>';}""")
 assert page.locator('[data-display-settings] input').first.evaluate("(e)=>e.getBoundingClientRect().width")==14
 assert page.locator('summary').first.evaluate("(e)=>getComputedStyle(e).color")=="rgb(48, 47, 40)"
 assert page.locator('[data-display-auto]').is_checked()
 page.locator('#main').screenshot(path=str(out/'Display_Settings.png'))
 assert page.locator('[data-display-settings] input').count()==3
 page.evaluate('document.querySelector("#main").className=""')
 page.add_script_tag(content='(()=>{'+js('artwork-share.mjs')+';window.artworkRecipientsHTML=artworkRecipientsHTML;})()')
 page.set_viewport_size({'width':420,'height':450})
 page.evaluate('document.querySelector("#main").innerHTML="<h2>Show Artwork to Players</h2>"+artworkRecipientsHTML([{id:"1",name:"Dave"},{id:"2",name:"Jason"},{id:"3",name:"Joe"},{id:"4",name:"Matt"},{id:"5",name:"Tristan"}])+"<button>Share Artwork (5)</button>"')
 assert page.locator('[name="artRecipient"]:checked').count()==5
 page.locator('#main').screenshot(path=str(out/'Artwork_Recipients.png'))
 page.add_script_tag(content='(()=>{'+js('pending-actions.mjs')+';Object.assign(window,{registerPendingProvider,privateJournal,pendingPrimary:primary});})()')
 page.add_script_tag(content=js('cards.mjs'))
 page.add_script_tag(content='(()=>{'+js('recovery.mjs').replace('{validQty,privateDoc};','')+';window.recovery=recovery;window.revealBatchHTML=revealBatchHTML;})()')
 page.set_viewport_size({'width':360,'height':850})
 page.evaluate("""adv=>{const src=adv?'symbaroum-adventure-console':'symbaroum-encounter-console';const scope=adv?'day:4':'run:example';window.Hooks={once(){},on(){}};game.users=new Map([['gm',game.user]]);game.messages=new Map();game.journal=[{ownership:{default:0},getFlag:(ns,k)=>ns===src?(k==='symbaroumRecoveryV1'?true:k==='recoveries'?{a:{source:src,privateFind:true,batchScope:scope,id:'a'},b:{source:src,privateFind:true,batchScope:scope,id:'b'}}:undefined):undefined}];recovery.register(src,{roster:()=>[]});const root=document.querySelector('#main');root.innerHTML=compactCard(adv?'Day Complete':'Encounter Resolved',adv?'End of Search Day — Day 4':'Encounter Completed','<div>3 discoveries · 1 already shared</div>',{color:'#405943',always:revealBatchHTML(src,scope)});recovery.bind({id:'m',author:game.user,whisper:['gm'],getFlag:()=>undefined},root);root.querySelectorAll('details').forEach(x=>x.open=true);}""",adv)
 assert page.get_by_role('button',name='Reveal all unrevealed items in this day or encounter; hidden identities stay concealed').count()==1
 page.locator('#main').screenshot(path=str(out/('Compact_Bulk_Reveal.png' if adv else 'v117-bulk-reveal.png')))
 if adv:
  page.add_script_tag(content='(()=>{'+js('death-cards.mjs')+';window.deathCardHTML=deathCardHTML;window.DEATH_TEST_TOOLTIP_HTML=DEATH_TEST_TOOLTIP_HTML;window.registerDeathCards=registerDeathCards;})()')
  page.set_viewport_size({'width':360,'height':850})
  page.evaluate('''()=>{const actor={uuid:"Actor.a",name:"Arastor"};const d={failures:2,modifier:-2,rolls:[{n:17,mod:-2,outcome:"1/3 failures"},{n:6,mod:-2,outcome:"Still dying"},{n:15,mod:-2,outcome:"2/3 failures"}]};window.d=d;window.actor=actor;window.fn={};window.Hooks={once(){},on(k,f){fn[k]=f}};registerDeathCards(()=>{});const root=document.querySelector("#main");root.innerHTML=deathCardHTML(actor,d,0);fn.renderChatMessageHTML({author:{isGM:true},getFlag:()=>({status:"Dying",requestPending:true,modifier:-2,actorUuid:actor.uuid,playerRolls:true,revision:3})},root);root.querySelectorAll("details").forEach(x=>x.open=true);const tip=document.createElement("div");tip.style="background:#292b25;color:#fff;border-radius:4px;padding:7px;margin:6px 0 0 auto;width:fit-content";tip.innerHTML=DEATH_TEST_TOOLTIP_HTML;root.append(tip);}''')
  page.locator('#main').screenshot(path=str(out/'Compact_Death_Test_Card.png'))
  page.evaluate('''()=>{const root=document.querySelector("#main");root.innerHTML=deathCardHTML(actor,{...d,failures:3,dead:true,rolls:[...d.rolls,{n:20,mod:-2,outcome:"Death pending"}]},0);root.querySelectorAll("details").forEach(x=>x.open=true);}''')
  page.locator('#main').screenshot(path=str(out/'Compact_Death_Confirmed.png'))
 b.close()

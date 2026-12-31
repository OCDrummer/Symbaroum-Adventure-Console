"""Capture the live renderer and exercise independent disclosure states in Chromium."""
from pathlib import Path
import os,re,json,tempfile
from playwright.sync_api import sync_playwright
root=Path.cwd();dest=root/'assets/guide';dest.mkdir(exist_ok=True,parents=True)
def js(name):
 s=(root/'scripts'/name).read_text()
 return re.sub(r'^import[^\n]*\n','',s,flags=re.M).replace('export {validQty,privateDoc};','').replace('export ','')
css='''*{box-sizing:border-box}body{font:13px Arial;margin:0;padding:10px;background:#e6e2d6;color:#302b24}h2{font-size:14px;margin:4px 0 8px}main{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;align-items:start}article{background:#f3efe3;padding:5px;border:1px solid #aaa095;border-radius:4px;min-width:0}a{text-decoration:underline;color:inherit}summary{cursor:pointer}button{border:1px solid #999586;background:#f0eee4;border-radius:3px;min-height:24px}i.fa-gear:before{content:"⚙"}i.fa-user-plus:before{content:"＋♙"}i.fa-book-open:before{content:"▤"}i.fa-eye:before{content:"◉"}i.fa-check:before{content:"✓"}i.fa-xmark:before{content:"✕"}'''
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox'])
 page=b.new_page(viewport={'width':680,'height':720},device_scale_factor=1.5)
 with tempfile.TemporaryDirectory() as tmp:
  f=Path(tmp)/'cards.html';f.write_text('<style>'+css+'</style><main></main>');page.goto(f.as_uri())
  page.add_script_tag(content='(()=>{'+js('pending-actions.mjs')+';Object.assign(window,{registerPendingProvider,privateJournal,pendingPrimary:primary});})()')
  page.add_script_tag(content=js('cards.mjs'))
  page.add_script_tag(content='(()=>{const esc=escapeHTML;'+js('identification.mjs')+';window.identificationCard=identificationCard;})()')
  page.add_script_tag(content='(()=>{'+js('recovery.mjs')+';window.recoveryHTML=recoveryHTML;window.claimHTML=claimHTML;window.recovery=recovery;})()')
  page.evaluate('''()=>{window.Hooks={once(){},on(){}};window.gm={id:"GM",isGM:true,active:true};window.player={id:"P",isGM:false,active:true};window.game={user:gm,world:{id:"v51"},users:[gm,player],journal:[],actors:[],modules:new Map([["symbaroum-adventure-console",{active:true}]]),settings:{get:()=>"approval"}};recovery.register("symbaroum-adventure-console",{roster:()=>[]});}''')
  # Rebuild the exact same message repeatedly, with another nested section injected.
  page.evaluate('''()=>{window.families=CARD_TYPES;window.fixture=(f)=>compactCard(f,f,cardSection(f,"nested","Nested","Details"))+cardSection(f,"Roll details","Roll Details","1d20 = 18");window.renderFixture=(f,id)=>{document.querySelector("main").innerHTML='<article>'+fixture(f)+'</article>';const root=document.querySelector("article");bindCards(root,id);return root;}}''')
  count=page.evaluate('families.length')
  for i in range(count):
   page.evaluate('i=>{game.user=gm;renderFixture(families[i],"M"+i)}',i)
   body=page.locator('details[data-sym-section="body"]');roll=page.locator('details[data-sym-section="Roll details"]')
   assert body.evaluate('(d)=>d.open') and not roll.evaluate('(d)=>d.open'),i
   body.locator(':scope > summary').click();roll.locator(':scope > summary').click()
   page.evaluate('i=>renderFixture(families[i],"M"+i)',i)
   assert not body.evaluate('(d)=>d.open') and roll.evaluate('(d)=>d.open'),i
   page.evaluate('i=>{game.user=player;renderFixture(families[i],"M"+i)}',i)
   assert body.evaluate('(d)=>d.open') and not roll.evaluate('(d)=>d.open'),i
   page.evaluate('i=>{game.user=gm;window[Symbol.for("symbaroum.cards.preferences.v2")].cache.clear();renderFixture(families[i],"M"+i)}',i)
   assert not body.evaluate('(d)=>d.open') and roll.evaluate('(d)=>d.open'),i
  page.evaluate('''()=>{game.user=gm;document.querySelector('main').innerHTML='';const q={name:"Basalt Pebble",actorName:"Brackish [Matt1]",actorUuid:"Actor.Brackish"};const examples=[["Pending identification",identificationCard(q)],["Successful identification",identificationCard(q,"success",{name:"Pebble of the Quiet Step",uuid:"Actor.Brackish.Item.Pebble"})],["Unsuccessful identification",identificationCard(q,"failed")],["Claim pending",claimHTML("Copper Hand Brooch","Brackish [Matt1]",1,"pending")],["Claim approved",claimHTML("Copper Hand Brooch","Brackish [Matt1]",1,"approved")],["Claim denied",claimHTML("Copper Hand Brooch","Brackish [Matt1]",1,"denied")]];for(const [title,html] of examples){const a=document.createElement("article");a.innerHTML="<h2>"+title+"</h2>"+html;document.querySelector("main").append(a);}}''')
  page.locator('main').screenshot(path=str(dest/'Compact_Claim_Identification.png'))
  page.evaluate('''()=>{document.querySelector("main").innerHTML="";for(const [remaining,assignments] of [[5,[]],[0,[{name:"Brackish",quantity:2},{name:"Boru",quantity:1},{name:"Arastor",quantity:2}]],[2,[{name:"Brackish",quantity:1},{name:"Arastor",quantity:2}]],[5,[]]]){const a=document.createElement("article");a.innerHTML="<h2>"+remaining+"/5 available</h2>"+recoveryHTML({title:"Copper Hand Brooch",context:"Curiosity",value:"17 thaler each",quantity:5,remaining,assignments,description:"A small bronze hand worked into a brooch."});document.querySelector("main").append(a);recovery.bind({id:"R"+remaining,author:gm,getFlag:(_n,k)=>k==="symbaroumRecoveryV1"?{id:"r"}:null},a);}}''')
  assert page.locator('button[title="Manage Distribution"]').count()==4
  page.locator('main').screenshot(path=str(dest/'Compact_Distribution_Progression.png'))
  page.evaluate('''()=>{document.querySelector("main").innerHTML="<article><h2>Occurrence check</h2>"+compactCard("Encounter","ENCOUNTER CHECK — CLEAR","Bright Forest · 21 vs 20% · No encounter occurred.",{color:"#596b40"})+cardSection("Result","Roll details","Roll Details","1d100 = 21")+"</article><article><h2>Stationary failure</h2>"+compactCard("Stationary Discreet","STATIONARY DISCREET TEST — FAILURE","Fenya · 18 vs 16",{color:"#865025",always:"<b>Encounter triggered.</b>"})+compactCard("Encounter","Marlit","Suggested Scenario: 4")+cardSection("Result","Roll details","Roll Details","1d20 = 18 · 1d7800+2200 = 5000 · 1d4 = 4")+"</article>";}''')
  page.locator('main').screenshot(path=str(dest/'Compact_Encounter_Occurrence.png'))
 b.close()
print(f"PASS: {count} card types — independent GM/player state, rerender and persisted reload; GM controls retained for fully claimed card.")

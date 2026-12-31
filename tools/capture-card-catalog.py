"""Capture the shared recovery renderer for a GM/player handbook comparison."""
from pathlib import Path
import re,os
from playwright.sync_api import sync_playwright
root=Path.cwd();adventure=(root/'data/catalog.json').exists()
target=root/('assets/guide/Compact_Recovery_Cards.png' if adventure else 'docs/wiki/images/recovery-cards.png')
target.parent.mkdir(exist_ok=True,parents=True)
def js(name):
 s=(root/'scripts'/name).read_text()
 return re.sub(r'^import[^\n]*\n','',s,flags=re.M).replace('export {validQty,privateDoc};','').replace('export ','')
source='(()=>{'+js('pending-actions.mjs')+';Object.assign(window,{registerPendingProvider,privateJournal,pendingPrimary:primary});})();\n'+ '(()=>{'+js('cards.mjs')+';window.cardSection=cardSection;})();\nfunction registerIdentification(){}\nfunction registerSoundEvents(){}\n'+js('recovery.mjs')
css='''*{box-sizing:border-box}body{font:13px Arial;margin:0;padding:12px;background:#dfdbd0;color:#302b24;width:700px}h1{font-size:16px;margin:0 0 10px}h2{margin:10px 0 5px;font-size:13px}section{display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:start}article{min-width:0;padding:6px;background:#f5f1e7;border:1px solid #a39f94;border-radius:4px}button{border:1px solid #8b887f;border-radius:3px;background:#f6f2e8;color:#302b24;min-height:24px}i.fa-user-plus:before{content:"＋♙"}i.fa-book-open:before{content:"▤"}i.fa-eye:before{content:"◉"}i.fa-gear:before{content:"⚙"}i.fa-share-nodes:before{content:"↗"}summary{cursor:pointer}i{font-style:normal}'''
with sync_playwright() as p:
 b=p.chromium.launch(args=['--no-sandbox'],executable_path=os.environ.get('CHROMIUM_PATH'))
 page=b.new_page(viewport={'width':700,'height':1000},device_scale_factor=1.5)
 page.set_content('<style>'+css+'</style><h1>Recovery cards — GM and player</h1><section><b>Gamemaster</b><b>Player</b></section><main></main>')
 page.add_script_tag(content=source)
 page.evaluate('''()=>{const gm={id:"GM",isGM:true,active:true},player={id:"P",isGM:false,active:true};
   globalThis.game={user:gm,users:[gm,player],journal:[],modules:new Map([[AC,{active:true}]]),settings:{get:()=>"approval"}};
   globalThis.Hooks={once(){},on(){}};registerRecovery(AC,{roster:()=>[]});
   const examples=[["Curiosity","Green Vined Bronze Necklace","1d10+10","A bronze necklace shaped like interlacing vines."],["Mystical Treasure","Squire’s Ring","1d100+100","A steel band engraved with a shield."],["Artifact","Dial of the Unspent Moment","GM adjudicates","An intricate dial with a silver pointer."],["Book","Noid Brewer’s Formula","1d10+10","A copper sheet covered with brewing notes."],["Monster Trophy","Lindworm Scale","12","A dark, hard scale."],["Debris","Fragment of Carved Stone","None","A weathered stone fragment."]];
   for(let [category,title,value,description] of examples){
    const section=document.createElement("section");document.querySelector("main").append(section);
    for(const role of [gm,player]){game.user=role;const a=document.createElement("article");section.append(a);a.innerHTML=recoveryHTML({context:category,title,value,description,quantity:1,remaining:1,discoverer:"Boru"}); recovery.bind({author:gm,getFlag:(_ns,k)=>k===KEY?{id:"R"}:null},a);}
   }}''')
 assert page.locator('[data-recovery-root]').count()==12
 assert page.evaluate('''()=>[...document.querySelectorAll('[data-recovery-root]')].every(x=>x.scrollWidth<=x.clientWidth+2)''')
 page.locator('body').screenshot(path=str(target));b.close()

"""Browser-rendered guide captures of the actual console with mock Foundry documents.
Not a substitute for a licensed live Foundry/Symbaroum system test.
"""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
data=json.loads((root/'data/catalog.json').read_text())
pools={k:[{**r,"html":data["cards"][r["cardId"]]["html"],"img":data["cards"][r["cardId"]].get("img")} for r in v] for k,v in data["pools"].items()}
js=(root/'scripts/console.mjs').read_text().replace('export async function handleV38ChatAction','async function handleV38ChatAction').replace('export const hasConsoleSession','const hasConsoleSession').replace('export async function launch','async function launch')
with sync_playwright() as pw:
 browser=pw.chromium.launch(args=['--no-sandbox'],executable_path=__import__('os').environ.get('CHROMIUM_PATH'))
 page=browser.new_page(viewport={'width':850,'height':1500},device_scale_factor=1)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.route('https://demo.invalid/modules/**',lambda route:route.fulfill(path=str(root/route.request.url.split('/modules/symbaroum-adventure-console/',1)[1])) if '/modules/symbaroum-adventure-console/' in route.request.url and (root/route.request.url.split('/modules/symbaroum-adventure-console/',1)[1]).is_file() else route.abort())
 page.route('https://demo.invalid/**',lambda route:route.fulfill(path=str(root/route.request.url.split('/modules/symbaroum-adventure-console/',1)[1])) if '/modules/symbaroum-adventure-console/' in route.request.url and (root/route.request.url.split('/modules/symbaroum-adventure-console/',1)[1]).is_file() else route.fulfill(status=200,content_type='image/svg+xml',body='<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><rect width="40" height="40" fill="#68614d"/><circle cx="20" cy="15" r="8" fill="#e6d7b8"/><path d="M5 40Q7 22 20 22T35 40" fill="#e6d7b8"/></svg>') if route.request.url.endswith('.svg') else route.fulfill(status=200,content_type='text/html',body='<html></html>'))
 page.goto('https://demo.invalid/')
 page.set_content("""<!DOCTYPE html><html><head><style>body{margin:16px;background:#e4dfd4;color:#302b24;font:14px Arial,sans-serif}.window-app{width:620px;background:#f4f0e5;border:1px solid #716653;margin:auto;padding:9px;box-shadow:0 3px 12px #0002}h1{font-size:17px;margin:3px 0 9px}.ac button{width:100%}.ac button,.ac select,.ac input{border:1px solid #9d9484;background:#faf7ef;color:#352d21}.ac button{cursor:pointer}.ac [hidden]{display:none!important}.ac details{color:#302b24} #chat{width:345px;margin:15px auto;background:#f4f0e5;padding:10px;font-size:12px}.fa-link::before{content:'🔗'}.fa-unlink::before{content:'⛓'}.fa-pause-circle::before{content:'⏸'}.fa-exclamation-triangle::before{content:'⚠'}.fa-dice::before{content:'⚄'}.fa-angles-down::before{content:'»'}.fa-angles-up::before{content:'«'}</style></head><body></body></html>""")
 page.evaluate("""({pools,corruption})=>{
 const ns='symbaroum-adventure-console';const flags={symbaroumAdventurePreferencesV1:{tab:'Travel',autoConditions:true},symbaroumAdventureExpeditionV1:JSON.stringify({day:3,roster:['Actor.Ari','Actor.Boru'],history:[],conditions:[],stigmas:[]}),symbaroumAdventureSite:{name:'The Broken Watchtower',region:'Wild',habitat:'forest',day:1,total:8,remaining:6,recovered:2,cap:'1d6+2'}};
 window.captureFlags=flags; window.captureChat=[];
 const make=(id,name,owner,strong,vig,dis,tough)=>({id,uuid:'Actor.'+id,name,hasPlayerOwner:owner,isOwner:true,img:'https://demo.invalid/portrait/'+id+'.svg',items:[],effects:[],system:{attributes:{strong:{value:strong,total:strong,temporaryMod:0},cunning:{value:11,total:11,temporaryMod:0},vigilant:{value:vig,total:vig,temporaryMod:0},discreet:{value:dis,total:dis,temporaryMod:0},resolute:{value:13,total:13,temporaryMod:0},accurate:{value:10,total:10},quick:{value:10,total:10},persuasive:{value:10,total:10}},health:{toughness:{value:tough,max:15},corruption:{temporary:id==="Ari"?4:1,permanent:id==="Ari"?2:1}}},sheet:{render(){window.openedActor=id}},async update(changes){for(const [key,v] of Object.entries(changes)){if(key==='system.health.toughness.value')this.system.health.toughness.value=v;else if(key.startsWith('system.health.corruption.'))this.system.health.corruption[key.split('.').at(-1)]=v;else{const [,n,k]=key.split('.');(this.flags??={})[n]??={};this.flags[n][k]=v;}}},getFlag(n,k){return this.flags?.[n]?.[k]},async createEmbeddedDocuments(_t,docs){for(const d of docs){this.effects.push({...d,id:d._id});for(const c of d.changes){const a=this.system.attributes[c.key.split('.')[2]];a.total=a.value+Number(c.value);a.temporaryMod=Number(c.value);}}return docs},async updateEmbeddedDocuments(){},async deleteEmbeddedDocuments(){}});
 const actors=[make('Ari','Arastor',true,13,15,12,15),make('Boru','Boru',true,12,12,13,14),make('Damaka','Damaka',false,14,13,10,13),...Array.from({length:500},(_,i)=>make('Npc'+i,'NPC '+i,false,10,10,10,12))];
 actors.get=id=>actors.find(a=>a.id===id);
 const user={id:'GM',isGM:true,getFlag:(n,k)=>flags[k],async setFlag(n,k,v){flags[k]=structuredClone(v)},async update(changes){for(const [k,v] of Object.entries(changes))flags[k.split('.').at(-1)]=structuredClone(v)}};
 window.game={user,users:[],world:{id:'demo'},system:{id:'symbaroum'},actors,messages:[],modules:new Map([[ns,{api:{getPoolsForConsole:async()=>pools,getCorruptionCatalog:async()=>corruption,getEncounterActorRevision:()=>0,countEncounterActorMatches:()=>0,scalingConfig:()=>null,tableFor:async k=>({name:k,results:pools[k].map(r=>({range:[r.l,r.u]}))}),pageFor:async id=>({uuid:'JournalEntry.Demo.JournalEntryPage.'+id.replace(/[^A-Za-z0-9]/g,'')}),getCardForConsole:async id=>Object.values(pools).flat().find(r=>r.cardId===id)}}]])};
 window.canvas={tokens:{controlled:[]}};window.ui={notifications:{warn:console.warn,info:console.log,error:m=>{window.captureError=m;console.error(m)}}};window.foundry={applications:{api:{DialogV2:{confirm:async()=>true}},ux:{TextEditor:{implementation:{enrichHTML:async t=>t.replace(/@UUID\[([^\]]+)\]\{([^}]+)\}/g,'<a class="content-link" data-uuid="$1">$2</a>')}}}},utils:{}};window.ChatMessage={getWhisperRecipients:()=>[user],getSpeaker:()=>({}),create:async p=>{const m={...p,id:'M'+game.messages.length,getFlag:(n,k)=>p.flags?.[n]?.[k]};game.messages.push(m);captureChat.push(m.content);return m}};
 window.diceQueue=[];window.Roll=class{constructor(formula){this.formula=formula}async evaluate(){const m=/^1d(\d+)(?:\+(\d+))?$/.exec(this.formula);const lo=1+Number(m?.[2]??0),hi=Number(m?.[1]??20)+lo-1;this.total=diceQueue.length?diceQueue.shift():Math.max(lo,Math.min(hi,this.formula==='1d20'?16:3));if(this.total<lo||this.total>hi)throw Error('Out of range '+this.formula+': '+this.total);return this}toJSON(){return {formula:this.formula,total:this.total}}static fromData(d){return d}};
 window.Dialog=class{constructor(data){this.data=data}render(){const wrap=document.createElement('div');wrap.className='window-app';wrap.innerHTML='<h1>'+this.data.title+'</h1>'+this.data.content;document.body.append(wrap);if(this.data.buttons&&!wrap.querySelector('.ac')){const buttons=document.createElement('div');for(const [key,b] of Object.entries(this.data.buttons)){const el=document.createElement('button');el.id='modal-'+key;el.textContent=b.label;el.onclick=()=>{b.callback?.(wrap);wrap.remove();this.data.close?.()};buttons.append(el)}wrap.append(buttons);}this.data.render?.(wrap.querySelector('.ac')??wrap)}setPosition(){}};
 }""",{"pools":pools,"corruption":data["corruption"]})
 page.add_script_tag(content=(root/'scripts/item-links.mjs').read_text().replace('export ','')+'\nwindow.itemLinkMarkup=itemLinkMarkup;window.placeItemLinkInHeader=placeItemLinkInHeader;')
 page.evaluate('''()=>{const api=game.modules.get('symbaroum-adventure-console').api;api.placeItemLinkInHeader=window.placeItemLinkInHeader;api.linkEncounterActors=x=>x;api.getItemLinkForCard=id=>/^(Books|Artifacts|Curiosities|Mystical Treasures|Debris):/.test(id)?window.itemLinkMarkup({uuid:'Item.Example'+id.replace(/[^a-z0-9]/gi,'')}):'';game.messages.get=id=>game.messages.find(m=>m.id===id);}''')
 page.add_script_tag(content=js+'\nwindow.launchConsole=launch;')
 page.evaluate('launchConsole()')
 page.wait_for_selector('.ac')
 assert not page.evaluate('window.captureError'),page.evaluate('window.captureError')

 out=root/'assets/guide/wiki-v43';out.mkdir(parents=True,exist_ok=True)
 page.set_default_timeout(12000)
 def tab(name):
  page.locator('.ac-tabs button').filter(has_text=name).click();page.wait_for_timeout(160)
 def section(name):
  d=page.locator('details[data-section="'+name+'"]');d.evaluate('e=>e.open=true');page.wait_for_timeout(140);return d
 def select(id,value): page.locator('#'+id).select_option(value)
 def fill(id,value): page.locator('#'+id).fill(str(value))
 def start():return page.evaluate('captureChat.length')
 def action(name):
  page.locator('[data-act="'+name+'"]:visible').click();page.wait_for_timeout(450)
  page.wait_for_timeout(100)
  assert not page.evaluate('window.captureError'),page.evaluate('window.captureError')
 def chatshot(name,n,contains):
  page.wait_for_function('(n)=>captureChat.length>n',arg=n)
  texts=page.evaluate('(n)=>captureChat.slice(n)',n)
  assert all(x.lower() in '\n'.join(texts).lower() for x in contains),(name,texts)
  page.evaluate("""(n)=>{document.querySelector('#chat')?.remove();const el=document.createElement('div');el.id='chat';for(const content of captureChat.slice(n)){const item=document.createElement('div');item.style.cssText='border-bottom:1px solid #b5a996;padding:6px 0;overflow-wrap:anywhere';item.innerHTML=content;el.append(item)}document.body.append(el)}""",n)
  page.locator('#chat').screenshot(path=str(out/(name+'.png')))
  page.evaluate("document.querySelector('#chat').remove()")
 def shot(el,name):el.screenshot(path=str(out/(name+'.png')))
 # The following actions are performed against the actual v43 console.
 section('location');select('reg','Wild');select('hab','forest');section('orientation');select('guide','manual');fill('vig',13);select('bush','2');select('orientationMode','great')
 section('actions')
 terrain=next(r['l'] for r in pools['Special Terrain / Wild'] if r['n']=='Corrupted nature')
 page.evaluate('(v)=>diceQueue=[v,1,1,2,9,11]',terrain)
 n=start();action('terrain')
 page.evaluate("""(n)=>{const el=document.createElement('div');el.id='zone';el.style.cssText='width:380px;background:#eee9df;padding:8px';el.innerHTML=captureChat[n];document.body.append(el)}""",n)
 assert 'Phantom attack' in page.locator('#zone').text_content()
 shot(page.locator('#zone'),'Zone_Closed')
 page.locator('#zone details').evaluate_all('els=>els.forEach(e=>e.open=true)')
 shot(page.locator('#zone'),'Zone_Open')
 page.locator('#zone').evaluate('e=>e.remove()')
 n=start();action('orient');chatshot('Orientation_Success_Chat',n,['success'])
 action('resetOrient')
 # Ensure baseline no-event roll. No conditions yet; the seed stigma can
 # produce an additional recovery card on the first completed day.
 page.evaluate('diceQueue=[1]');n=start();action('master');chatshot('Travel_Day_Chat',n,['START OF TRAVEL DAY','END OF TRAVEL DAY'])
 tab('Exploration');section('party');page.locator('[data-method="manual"]').click();fill('success',1);page.locator('#autoStationary').uncheck()
 n=start();action('searchDay');chatshot('Search_Day_Chat',n,['START OF SEARCH —','END OF SEARCH —'])
 tab('Conditions');section('partyHealth')
 page.locator('[data-select-act="selectHealth"][data-select-id="Actor.Boru"]').click()
 n=start();action('healthForm');select('vMode','push');fill('vtough',12);page.locator('#modal-ok').click();page.wait_for_timeout(400);chatshot('Health_Adjust_Chat',n,['Health Updated','14','12/15'])
 section('conditions');select('condName','Actor.Ari');select('condType','Other');select('condTest','Strong');page.locator('#condAffectsAttr').check();page.locator('#condAffectsTough').check();action('addCondition')
 n=start();action('advanceDay');chatshot('Downtime_Chat',n,['Strong','Toughness','DOWNTIME — EXPEDITION DAY'])
 page.locator('[data-select-act="editCondition"]').click();n=start();action('conditionApplySelected');chatshot('Condition_Immediate_Chat',n,['Strong','Toughness'])
 section('corruption');select('corPC','Actor.Boru');select('corTiming','now');fill('corAmount',1);fill('corNotes','Relic exposure');n=start();action('corApply');chatshot('Corruption_Ordinary_Chat',n,['Relic exposure','Temp 1','2'])
 select('corPC','Actor.Boru');select('corDirection','subtract');select('corTest','pass');fill('corMod',2);fill('corAmount','1d4');fill('corNotes','Recovery test');n=start();action('corApply');chatshot('Corruption_Test_Chat',n,['Failed Resolute 15','rolled 16'])
 # Assign a known catalog entry to Boru; manual assignment has its own card.
 section('stigmas');select('stigmaPC','Actor.Boru');select('stigmaChoice','S019');n=start();action('stigmaSave');chatshot('Stigma_Assign_Chat',n,['STIGMA ACQUIRED'])
 page.locator('[data-select-act="stigmaEdit"]').filter(has_text='Boru').click();n=start();action('stigmaHeal');chatshot('Stigma_Heal_Chat',n,['STIGMA HEALED'])
 # Filter history before clearing corruption so both example records are visible.
 tab('GM Tools');section('history');select('historyActor','Actor.Boru');select('historyKind','corruption');page.wait_for_timeout(150);assert 'Relic exposure' in page.locator('#historyList').inner_text();shot(page.locator('details[data-section="history"]'),'History_Filtered')
 # Draw two distinct real Books rows, with native Item links.
 section('direct');select('pool','Books');fill('directQty',2);page.evaluate('diceQueue=[1,2]');n=start();action('direct');chatshot('Direct_Draw_Chat',n,['DIRECT TABLE DRAW','A Catalogue of Spirits','A History of the Armed Forces'])
 section('treasure');select('lootType','lootBooks');fill('lootQty',2);page.evaluate('diceQueue=[1,2]');n=start();action('loot');chatshot('Treasure_Chat',n,['GENERATING BOOKS','A Catalogue of Spirits','A History of the Armed Forces'])
 tab('Conditions');section('partyHealth');page.locator('[data-select-act="selectHealth"][data-select-id="Actor.Boru"]').click()
 n=start();action('clearTemp');chatshot('Scene_End_Chat',n,['End of scene','temporary corruption cleared'])
 # Store separate console-local example; deliberately set perm 7 at threshold via stats.
 n=start();action('healthForm');select('vMode','console');fill('vperm',7);page.locator('#modal-ok').click();page.wait_for_timeout(450);chatshot('Mode_Changed_Chat',n,['TRACKING MODE CHANGED'])
 section('stigmas');select('stigmaPC','Actor.Boru');select('stigmaChoice','S019');select('stigmaDuration','permanent');action('stigmaSave')
 section('corruption');select('corPC','Actor.Boru');select('corTiming','now');select('corType','permanent');select('corDirection','subtract');fill('corAmount',2);n=start();action('corApply');chatshot('Permanent_Stigma_Healed',n,['PERMANENT STIGMA HEALED','7','5','below threshold'])

 assert not errors,errors
 print('Verified handbook captures:',len(list(out.glob('*.png'))))
 browser.close()

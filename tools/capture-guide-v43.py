"""Browser-rendered guide captures of the actual console with mock Foundry documents.
Not a substitute for a licensed live Foundry/Symbaroum system test.
"""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
data=json.loads((root/'data/catalog.json').read_text())
pools={k:[{**r,'html':data['cards'][r['cardId']]['html'],'img':data['cards'][r['cardId']].get('img')} for r in v] for k,v in data['pools'].items()}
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
 const ns='symbaroum-adventure-console';const flags={symbaroumAdventurePreferencesV1:{tab:'Travel',autoConditions:true},symbaroumAdventureExpeditionV1:JSON.stringify({day:3,roster:['Actor.Ari','Actor.Boru','Actor.Fenya','Actor.Brackish','Actor.Hugly','Actor.Orlan'],health:{'Actor.Boru':{mode:'console',res:13,temp:1,perm:1,tough:14,max:15},'Actor.Fenya':{mode:'console',res:13,temp:4,perm:3,tough:8,max:15}},partyStatus:{'Actor.Hugly':'Absent'},history:[],conditions:[],stigmas:[{id:"example",actorUuid:"Actor.Ari",catalogId:"S019",permanent:false,expires:4,day:3}]}),symbaroumAdventureSite:{name:'The Broken Watchtower',region:'Wild',habitat:'forest',day:1,total:8,remaining:6,recovered:2,cap:'1d6+2'}};
 window.captureFlags=flags; window.captureChat=[];
 const make=(id,name,owner,strong,vig,dis,tough)=>({id,uuid:'Actor.'+id,name,hasPlayerOwner:owner,isOwner:true,img:'https://demo.invalid/portrait/'+id+'.svg',items:[],effects:[],system:{attributes:{strong:{value:strong,total:strong,temporaryMod:0},cunning:{value:11,total:11,temporaryMod:0},vigilant:{value:vig,total:vig,temporaryMod:0},discreet:{value:dis,total:dis,temporaryMod:0},resolute:{value:13,total:13,temporaryMod:0},accurate:{value:10,total:10},quick:{value:10,total:10},persuasive:{value:10,total:10}},health:{toughness:{value:tough,max:15},corruption:{temporary:id==="Ari"?4:1,permanent:id==="Ari"?2:1}}},sheet:{render(){window.openedActor=id}},async update(changes){for(const [key,v] of Object.entries(changes)){if(key==='system.health.toughness.value')this.system.health.toughness.value=v;else if(key.startsWith('system.health.corruption.'))this.system.health.corruption[key.split('.').at(-1)]=v;else{const [,n,k]=key.split('.');(this.flags??={})[n]??={};this.flags[n][k]=v;}}},getFlag(n,k){return this.flags?.[n]?.[k]},async createEmbeddedDocuments(_t,docs){for(const d of docs){this.effects.push({...d,id:d._id});for(const c of d.changes){const a=this.system.attributes[c.key.split('.')[2]];a.total=a.value+Number(c.value);a.temporaryMod=Number(c.value);}}return docs},async updateEmbeddedDocuments(){},async deleteEmbeddedDocuments(){}});
 const actors=[make('Ari','Arastor',true,13,15,12,15),make('Boru','Boru',true,12,12,13,14),make('Damaka','Damaka',false,14,13,10,13),make('Fenya','Fenya, Treasure-Hunter [Tristan1]',true,13,13,10,8),make('Brackish','Brackish [Matt1]',true,15,14,11,15),make('Hugly','Hugly [Tristan1]',true,13,12,13,13),make('Orlan','Orlan Chaderson [Jason1]',true,13,11,13,13),...Array.from({length:500},(_,i)=>make('Npc'+i,'NPC '+i,false,10,10,10,12))];
 actors.get=id=>actors.find(a=>a.id===id);
 const user={id:'GM',isGM:true,getFlag:(n,k)=>flags[k],async setFlag(n,k,v){flags[k]=structuredClone(v)},async update(changes){for(const [k,v] of Object.entries(changes))flags[k.split('.').at(-1)]=structuredClone(v)}};
 window.game={user,users:[],world:{id:'demo'},system:{id:'symbaroum'},actors,messages:[],modules:new Map([[ns,{api:{getPoolsForConsole:async()=>pools,getCorruptionCatalog:async()=>corruption,getEncounterActorRevision:()=>0,countEncounterActorMatches:()=>0,scalingConfig:()=>null}}]])};
 window.canvas={tokens:{controlled:[]}};window.ui={notifications:{warn:console.warn,info:console.log,error:m=>{window.captureError=m;console.error(m)}}};window.foundry={applications:{api:{DialogV2:{confirm:async o=>{if(!window.captureConfirm)return true;window.captureConfirm=false;return new Promise(resolve=>{const w=document.createElement('div');w.className='window-app confirmation-capture';w.innerHTML='<h1>'+o.window.title+'</h1>'+o.content+'<div style="display:flex;gap:6px"><button id="confirm-yes">Yes</button><button id="confirm-no">No</button></div>';document.body.append(w);for(const k of ['yes','no'])w.querySelector('#confirm-'+k).onclick=()=>{w.remove();resolve(k==='yes')};});}}},ux:{TextEditor:{implementation:{enrichHTML:async t=>t.replace(/@UUID\[([^\]]+)\]\{([^}]+)\}/g,'<a class="content-link" data-uuid="$1">$2</a>')}}}},utils:{}};window.ChatMessage={getWhisperRecipients:()=>[user],getSpeaker:()=>({}),create:async p=>{const m={...p,id:'M'+game.messages.length,getFlag:(n,k)=>p.flags?.[n]?.[k]};game.messages.push(m);captureChat.push(m.content);return m}};
 window.Roll=class{constructor(formula){this.formula=formula}async evaluate(){this.total=this.formula==='1d20'?16:3;return this}toJSON(){return {formula:this.formula,total:this.total}}static fromData(d){return d}};
 window.Dialog=class{constructor(data){this.data=data}render(){const wrap=document.createElement('div');wrap.className='window-app';wrap.innerHTML='<h1>'+this.data.title+'</h1>'+this.data.content;document.body.append(wrap);if(this.data.buttons){const buttons=document.createElement('div');for(const [key,b] of Object.entries(this.data.buttons)){const el=document.createElement('button');el.id='modal-'+key;el.textContent=b.label;el.onclick=()=>{b.callback?.(wrap);wrap.remove();this.data.close?.()};buttons.append(el)}wrap.append(buttons);}this.data.render?.(wrap.querySelector('.ac')??wrap)}setPosition(){}};
 }""",{"pools":pools,"corruption":data["corruption"]})
 # Load actual audit/link modules without the Foundry module loader.
 links=(root/'scripts/actor-links.mjs').read_text().replace('export ','')
 audit=(root/'scripts/actor-audit.mjs').read_text().split('\n',1)[1].replace('export ','')
 page.add_script_tag(content='(()=>{'+links+';(()=>{'+audit+';window.auditAPI={openActorAudit,actorAuditStatus,linkEncounterActors};})()})()')
 page.evaluate("""()=>{let mappings={};game.settings={get:()=>mappings,set:async(_n,_k,v)=>{mappings=structuredClone(v)}};game.actors.push({name:'Skullbiter, Hatchling',uuid:'Actor.Hatchling',id:'Hatchling',sheet:{render(){window.openedActor='Hatchling'}}},{name:'Goblin',uuid:'Actor.Goblin',id:'Goblin'});Object.assign(game.modules.get('symbaroum-adventure-console').api,window.auditAPI);}""")
 page.add_script_tag(content=js+'\nwindow.launchConsole=launch;')
 page.evaluate('launchConsole()')
 page.wait_for_selector('.ac')
 assert not page.evaluate('window.captureError'),page.evaluate('window.captureError')
 assert page.locator('#modal-close').count()==0
 assert page.locator('[data-act="newCondition"],[data-act="corNew"],[data-act="stigmaNew"]').count()==0
 assert page.locator('#status').is_hidden()
 out=root/'assets/guide';out.mkdir(exist_ok=True)
 def tab(s):
  page.locator('.ac-tabs button').filter(has_text=s).click();page.wait_for_timeout(150)
 def snap(section,name):
  el=page.locator('details[data-section="'+section+'"]')
  el.evaluate("e=>e.open=true");page.wait_for_timeout(150)
  el.screenshot(path=str(out/('V43_'+name+'.png')))
 snap('location','Travel_Location');page.locator('[data-panel="Travel"]').screenshot(path=str(out/'V43_Travel_Day.png'));snap('orientation','Travel_Orientation');snap('actions','Travel_Actions')
 tab('Exploration');assert page.locator('#stationPortrait [data-act="rosterOpen"]').count()==1;snap('ruin','Excavation_Ruin');snap('party','Excavation_Party');snap('station','Excavation_Stationary');snap('ruinHistory','Expedition_Ruins')
 page.locator('[data-panel="Excavation"]').screenshot(path=str(out/'V43_Exploration_Layout.png'));tab('GM Tools');snap('roster','GM_Roster')
 page.locator('#rosterSearch').fill('Damaka');page.wait_for_timeout(400)
 assert page.locator('#rosterResults button[data-act="rosterAdd"]').count()==1
 snap('roster','GM_Roster_Search')
 page.locator('#rosterResults button[data-act="rosterAdd"]').click();page.wait_for_timeout(250)
 assert page.locator('#rosterList').inner_text().find('Damaka')>=0
 snap('treasure','GM_Treasure');snap('direct','GM_Direct');snap('options','GM_Options')
 # New v45 capture: optional companion launcher is not a second integration switch.
 integration=page.locator('details[data-section="encounterIntegration"]')
 integration.evaluate('e=>e.open=true');page.wait_for_timeout(150)
 assert integration.locator('[data-act="encounterConsole"]').is_disabled()
 assert 'Not Installed' in integration.inner_text()
 integration.screenshot(path=str(out/'V45_Encounter_Standalone.png'))
 page.evaluate("game.modules.set('symbaroum-encounter-console',{active:true,api:{open:()=>{window.encounterOpened=true}}})")
 tab('Conditions');tab('GM Tools');page.wait_for_timeout(150)
 assert integration.locator('[data-act="encounterConsole"]').is_enabled()
 assert 'Available' in integration.inner_text()
 integration.screenshot(path=str(out/'V45_Encounter_Integration.png'))
 integration.locator('[data-act="encounterConsole"]').click();assert page.evaluate('window.encounterOpened')
 assert not page.locator('.ac button[data-act]').evaluate_all("els=>els.filter(e=>e.offsetWidth&&e.offsetHeight&&!e.title).map(e=>e.dataset.act)")
 # Verify the saved explicit roster is what the companion consumes.
 saved=page.evaluate('JSON.parse(captureFlags.symbaroumAdventureExpeditionV1).roster')
 assert 'Actor.Damaka' in saved
 page.locator('[data-act="rosterRemove"][data-id="Actor.Damaka"]').click();page.wait_for_timeout(180)
 assert 'Actor.Damaka' not in page.evaluate('JSON.parse(captureFlags.symbaroumAdventureExpeditionV1).roster')
 page.locator('#rosterSearch').fill('Damaka');page.wait_for_timeout(400)
 page.locator('#rosterResults button[data-act="rosterAdd"]').click();page.wait_for_timeout(250)
 integration.evaluate('e=>e.open=false');page.wait_for_timeout(150)
 snap('actorAudit','Actor_Audit_Launcher')
 page.locator('[data-act="actorAudit"]').click();page.wait_for_selector('.ac-audit')
 page.locator('[data-aa="scan"]').click();page.wait_for_function("document.querySelector('#aa-note').textContent.includes('Scan complete')",timeout=30000)
 page.locator('#aa-filter').select_option('all')
 page.locator('#aa-query').fill('Skullbiter');page.wait_for_timeout(200)
 print('Actor audit counts:',page.locator('#aa-count').inner_text(), 'Skullbiter rows:',page.locator('#aa-list').inner_text(),flush=True)
 assert page.locator('[data-aa-key="skullbiter hatchlings"]').count()==1
 page.locator('[data-aa-key="skullbiter hatchlings"]').click()
 assert page.locator('#aa-actor').input_value()=='Actor.Hatchling'
 page.locator('.window-app').filter(has=page.locator('.ac-audit')).screenshot(path=str(out/'V43_Actor_Audit_Window.png'));page.locator('.window-app').filter(has=page.locator('.ac-audit')).screenshot(path=str(out/'V45_Actor_Audit_Window.png'))
 page.locator('[data-aa="link"]').click();page.wait_for_function("document.querySelector('#aa-note').textContent.includes('World mapping saved')")
 page.locator('#aa-filter').select_option('all');page.locator('[data-aa-key="skullbiter hatchlings"]').click()
 assert 'Linked' in page.locator('[data-aa-key="skullbiter hatchlings"]').inner_text()
 assert page.evaluate("game.modules.get('symbaroum-adventure-console').api.linkEncounterActors('<table><tr><th>Enemy</th><th>Exp.</th><th>Vet.</th></tr><tr><td>Skullbiter Hatchlings</td><td>1</td><td>2</td></tr></table>').includes('Actor.Hatchling')")
 page.locator('.window-app').filter(has=page.locator('.ac-audit')).screenshot(path=str(out/'V43_Actor_Audit_Linked.png'))
 page.locator('.window-app').filter(has=page.locator('.ac-audit')).evaluate('e=>e.remove()')
 snap('expedition','Expedition_Day');snap('history','Expedition_History');tab('Conditions');page.locator('details[data-section="partyHealth"]').evaluate('e=>e.open=true');page.locator('[data-select-act="selectHealth"][data-select-id="Actor.Ari"]').click();snap('partyHealth','Party_Health');page.locator('#healthLegend summary').click();snap('partyHealth','Health_Legend');page.locator('#healthLegend summary').click()
 # verify the compact card columns fit and the narrow layout wraps.
 assert page.locator('.ac-health-card').count()>=6;assert page.locator('.ac-health-symbols .fa-link').count()>0;assert page.locator('.ac-health-symbols .fa-unlink').count()>0;assert page.locator('.ac-health-symbols .fa-pause-circle').count()>0
 assert page.evaluate("Array.from(document.querySelectorAll('.ac-health-card')).every(e=>e.scrollWidth<=e.clientWidth+2)")
 page.locator('.window-app').first.evaluate("e=>e.style.width='410px'");snap('partyHealth','Health_Narrow');assert page.evaluate("Array.from(document.querySelectorAll('.ac-health-card')).every(e=>e.scrollWidth<=e.clientWidth+2)")
 page.locator('.window-app').first.evaluate("e=>e.style.width='620px'")
 page.locator('[data-select-act="selectHealth"][data-select-id="Actor.Ari"] [data-act="rosterOpen"]').click();assert page.evaluate('window.openedActor')=='Ari'
 page.locator('[data-act="healthForm"]').click();page.wait_for_selector('.ac-v39-dialog');assert page.locator('.ac-v39-dialog input[type="number"]').count()==12
 page.locator('.window-app').filter(has=page.locator('.ac-v39-dialog')).screenshot(path=str(out/'V43_Health_Editor.png'));page.locator('#modal-cancel').click()
 # Test actual mode change confirmation and draft preservation.
 page.locator('[data-act="healthForm"]').click();page.locator('#vMode').select_option('console');page.locator('#vtough').fill('12');page.locator('#vMode').select_option('sheet');page.locator('#vMode').select_option('console');assert page.locator('#vtough').input_value()=='12'
 page.evaluate('window.captureConfirm=true');page.locator('#modal-ok').click();page.wait_for_selector('.confirmation-capture');page.locator('.confirmation-capture').screenshot(path=str(out/'V43_Mode_Switch_Confirm.png'));page.locator('#confirm-no').click()
 # capture scoped confirmation messages without changing the scenario.
 for act,name in [('clearTemp','PC_Clear_Confirm'),('sceneEnd','Party_Clear_Confirm')]:
  page.evaluate('window.captureConfirm=true');page.locator('[data-act="'+act+'"]').click();page.wait_for_selector('.confirmation-capture');page.locator('.confirmation-capture').screenshot(path=str(out/('V43_'+name+'.png')));page.locator('#confirm-no').click()
 snap('dailyConditions','Daily_Conditions');snap('stigmas','Stigmas');dice=page.locator('[data-act="stigmaRandom"]');assert dice.bounding_box()['width']>=29;assert dice.get_attribute('title')=='Random Stigma';page.locator('[data-select-act="stigmaEdit"]').first.click();snap('stigmas','Stigma_Editing');page.locator('[data-act="stigmaCancel"]').click();snap('corruption','Corruption_Management')
 page.locator('details[data-section="conditions"]').evaluate('e=>e.open=true');page.wait_for_timeout(100)
 page.locator('#condName').select_option('Actor.Ari')
 page.locator('#condType').select_option('Other')
 page.locator('#condTest').select_option('Strong')
 page.locator('#condAffectsAttr').check();page.locator('#condAffectsTough').check()
 snap('conditions','Expedition_Conditions')
 page.locator('[data-act="addCondition"]').click();page.wait_for_timeout(300)
 assert not page.evaluate('window.captureError'),page.evaluate('window.captureError')
 assert page.locator('[data-select-act="editCondition"]').count()==1
 page.locator('[data-act="advanceDay"]:visible').click();page.wait_for_timeout(400)
 assert not page.evaluate('window.captureError'),page.evaluate('window.captureError')
 assert page.evaluate("game.actors.get('Ari').system.health.toughness.value")==12
 assert page.evaluate("game.actors.get('Ari').system.attributes.strong.total")==12
 assert page.evaluate("JSON.parse(captureFlags.symbaroumAdventureExpeditionV1).history.some(e=>e.kind==='condition')")
 page.locator('[data-select-act="editCondition"]').click();snap('conditions','Expedition_Tracked')
 page.evaluate("""()=>{const el=document.createElement('div');el.id='chat';el.innerHTML=captureChat.findLast(c=>c.includes('Condition Day'));document.body.append(el)}""")
 page.locator('#chat').screenshot(path=str(out/'V43_Condition_Chat.png'))
 page.evaluate("document.querySelector('#chat').innerHTML=captureChat.find(c=>c.includes('TEMPORARY STIGMA HEALED'))")
 page.locator('#chat').screenshot(path=str(out/'V43_Temporary_Stigma_Healed.png'))
 # Two separate threshold crossings using the real UI and fixed amounts.
 page.locator('#corPC').select_option('Actor.Ari')
 page.locator('#corTiming').select_option('daily')
 page.locator('#corAmount').fill('1')
 page.locator('[data-act="corApply"]').click();page.wait_for_timeout(300)
 page.locator('[data-select-act="corEdit"]').click();snap('corruption','Corruption_Editing')
 page.locator('[data-act="corCancel"]').click();page.locator('#corPC').select_option('Actor.Ari');page.locator('#corTiming').select_option('now')
 page.locator('#corAmount').fill('1')
 page.locator('[data-act="corApply"]').click();page.wait_for_timeout(400)
 assert not page.evaluate('window.captureError'),page.evaluate('window.captureError')
 assert 'CORRUPTION THRESHOLD REACHED' in page.evaluate('captureChat.at(-1)')
 page.evaluate("document.querySelector('#chat').innerHTML=captureChat.at(-1)")
 page.locator('#chat').screenshot(path=str(out/'V43_Stigma_Chat.png'))
 page.locator('#corPC').select_option('Actor.Ari')
 page.locator('#corTiming').select_option('now')
 page.locator('#corAmount').fill('5')
 page.locator('[data-act="corApply"]').click();page.wait_for_timeout(400)
 assert not page.evaluate('window.captureError'),page.evaluate('window.captureError')
 assert 'ABOMINATION THRESHOLD REACHED' in page.evaluate('captureChat.at(-1)')
 page.evaluate("document.querySelector('#chat').innerHTML=captureChat.at(-1)")
 page.locator('#chat').screenshot(path=str(out/'V43_Abomination_Chat.png'))
 page.locator('[data-select-act="selectHealth"][data-select-id="Actor.Ari"]').click();snap('partyHealth','Abomination_Correction')
 page.locator('[data-act="undoAbomination"]').click();page.wait_for_timeout(400);assert 'GM CORRECTION' in page.evaluate('captureChat.at(-1)');page.evaluate("document.querySelector('#chat').innerHTML=captureChat.at(-1)");page.locator('#chat').screenshot(path=str(out/'V43_Abomination_Undo_Chat.png'))
 snap('partyHealth','Party_Health_Thresholds')
 tab('GM Tools');snap('history','Expedition_History');assert 'Daily Resolution' in page.locator('#historyList').inner_text();assert 'One-Time' in page.locator('#historyList').inner_text()
 assert not errors,errors
 print('PASS: real UI renderer, 500-actor search, add party member, combined custom condition, fixed attribute loss, rolled Toughness, sheet update, history; screenshots captured.')
 browser.close()

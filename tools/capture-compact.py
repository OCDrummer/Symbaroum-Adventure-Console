"""Browser-rendered guide captures of the actual console with mock Foundry documents.
Not a substitute for a licensed live Foundry/Symbaroum system test.
"""
import json,re
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
data=json.loads((root/'data/catalog.json').read_text()) if (root/'data/catalog.json').exists() else {'pools':{},'cards':{},'corruption':json.loads((root/'data/corruption.json').read_text())}
pools={k:[{**r,'html':data['cards'][r['cardId']]['html'],'img':data['cards'][r['cardId']].get('img')} for r in v] for k,v in data['pools'].items()}
js=re.sub(r'^import[^\n]*\n','',(root/'scripts/console.mjs').read_text(),flags=re.M).replace('export ','').replace('export function editAutomaticExclusion','function editAutomaticExclusion').replace('export async function syncIdentificationCorruption','async function syncIdentificationCorruption').replace('export async function handleV38ChatAction','async function handleV38ChatAction').replace('export const hasConsoleSession','const hasConsoleSession').replace('export async function openPartyRoster','async function openPartyRoster').replace('export async function launch','async function launch')
with sync_playwright() as pw:
 browser=pw.chromium.launch(args=['--no-sandbox'],executable_path=__import__('os').environ.get('CHROMIUM_PATH'))
 page=browser.new_page(viewport={'width':850,'height':1500},device_scale_factor=1)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.route('https://demo.invalid/modules/**',lambda route:route.fulfill(path=str(root/route.request.url.split('/modules/symbaroum-adventure-console/',1)[1])) if '/modules/symbaroum-adventure-console/' in route.request.url and (root/route.request.url.split('/modules/symbaroum-adventure-console/',1)[1]).is_file() else route.abort())
 page.route('https://demo.invalid/**',lambda route:route.fulfill(path=str(root/route.request.url.split('/modules/symbaroum-adventure-console/',1)[1])) if '/modules/symbaroum-adventure-console/' in route.request.url and (root/route.request.url.split('/modules/symbaroum-adventure-console/',1)[1]).is_file() else route.fulfill(status=200,content_type='image/svg+xml',body='<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><rect width="40" height="40" fill="#68614d"/><circle cx="20" cy="15" r="8" fill="#e6d7b8"/><path d="M5 40Q7 22 20 22T35 40" fill="#e6d7b8"/></svg>') if route.request.url.endswith('.svg') else route.fulfill(status=200,content_type='text/html',body='<html></html>'))
 page.goto('https://demo.invalid/')
 page.set_content("""<!DOCTYPE html><html><head><style>body{margin:16px;background:#e4dfd4;color:#302b24;font:14px Arial,sans-serif}.window-app{width:620px;background:#f4f0e5;border:1px solid #716653;margin:auto;padding:9px;box-shadow:0 3px 12px #0002}h1{font-size:17px;margin:3px 0 9px}.ac button{width:100%}.ac button,.ac select,.ac input{border:1px solid #9d9484;background:#faf7ef;color:#352d21}.ac button{cursor:pointer}.ac [hidden]{display:none!important}.ac details{color:#302b24} #chat{width:345px;margin:15px auto;background:#f4f0e5;padding:10px;font-size:12px}.fa-link::before{content:'🔗'}.fa-unlink::before{content:'⛓'}.fa-pause-circle::before{content:'⏸'}.fa-exclamation-triangle::before{content:'⚠'}.fa-dice::before{content:'⚄'}.fa-angles-down::before{content:'»'}.fa-angles-up::before{content:'«'}.fa-rotate-left::before{content:'↶'}.fa-book-open::before{content:'▤'}.fa-trash-can::before{content:'×'}.fa-skull::before{content:'☠'}</style></head><body></body></html>""")
 page.evaluate("""({pools,corruption})=>{
 const ns='symbaroum-adventure-console';const flags={symbaroumAdventurePreferencesV1:{tab:'Travel',autoConditions:true},symbaroumAdventureExpeditionV1:JSON.stringify({day:3,autoExclusions:['Party','Pack Mule','Camp Guard'],roster:['Actor.Ari','Actor.Boru','Actor.Fenya','Actor.Brackish','Actor.Hugly','Actor.Orlan'],health:{'Actor.Boru':{mode:'console',res:13,temp:1,perm:1,tough:14,max:15},'Actor.Fenya':{mode:'console',res:13,temp:4,perm:3,tough:8,max:15}},partyStatus:{'Actor.Hugly':'Absent'},history:[],conditions:[{id:'d1',name:'Boru',actorUuid:'Actor.Boru',type:'Moderate Disease',attribute:'Strong',initial:12,score:10,day:2,status:'Active',unified:true},{id:'d2',name:'Boru',actorUuid:'Actor.Boru',type:'Spite Infestation',attribute:'Cunning',initial:11,score:11,day:1,status:'Active',unified:true}],stigmas:[{id:"example",actorUuid:"Actor.Ari",catalogId:"S019",permanent:false,expires:4,day:3}]}),symbaroumAdventureSite:{name:'The Broken Watchtower',region:'Wild',habitat:'forest',day:1,total:8,remaining:6,recovered:2,cap:'1d6+2'}};
 window.captureFlags=flags; window.captureChat=[];
 const make=(id,name,owner,strong,vig,dis,tough)=>({id,uuid:'Actor.'+id,name,hasPlayerOwner:owner,isOwner:true,img:'https://demo.invalid/portrait/'+id+'.svg',items:[],effects:[],system:{nbrOfFailedDeathRoll:id==='Ari'?1:0,attributes:{strong:{value:strong,total:strong,temporaryMod:0},cunning:{value:11,total:11,temporaryMod:0},vigilant:{value:vig,total:vig,temporaryMod:0},discreet:{value:dis,total:dis,temporaryMod:0},resolute:{value:13,total:13,temporaryMod:0},accurate:{value:10,total:10},quick:{value:10,total:10},persuasive:{value:10,total:10}},health:{toughness:{value:tough,max:15},corruption:{temporary:id==="Ari"?4:1,permanent:id==="Ari"?2:1}}},sheet:{render(){window.openedActor=id}},async update(changes){for(const [key,v] of Object.entries(changes)){if(key==='system.health.toughness.value')this.system.health.toughness.value=v;else if(key.startsWith('system.health.corruption.'))this.system.health.corruption[key.split('.').at(-1)]=v;else{const [,n,k]=key.split('.');(this.flags??={})[n]??={};this.flags[n][k]=v;}}},getFlag(n,k){return this.flags?.[n]?.[k]},async createEmbeddedDocuments(_t,docs){for(const d of docs){this.effects.push({...d,id:d._id});for(const c of d.changes){const a=this.system.attributes[c.key.split('.')[2]];a.total=a.value+Number(c.value);a.temporaryMod=Number(c.value);}}return docs},async updateEmbeddedDocuments(){},async deleteEmbeddedDocuments(){}});
 const actors=[make('Ari','Arastor [Joe1]',true,13,15,12,0),make('Boru','Boru',true,12,12,13,14),make('Damaka','Damaka',false,14,13,10,13),make('Fenya','Fenya, Treasure-Hunter [Tristan1]',true,13,13,10,8),make('Brackish','Brackish [Matt1]',true,15,14,11,15),make('Hugly','Hugly [Tristan1]',true,13,12,13,13),make('Orlan','Orlan Chaderson [Jason1]',true,13,11,13,13),...Array.from({length:500},(_,i)=>make('Npc'+i,'NPC '+i,false,10,10,10,12))];
 actors.get=id=>actors.find(a=>a.id===id);
 const user={id:'GM',isGM:true,getFlag:(n,k)=>flags[k],async setFlag(n,k,v){flags[k]=structuredClone(v)},async update(changes){for(const [k,v] of Object.entries(changes))flags[k.split('.').at(-1)]=structuredClone(v)}};
 window.game={user,items:[],users:[],world:{id:'demo'},system:{id:'symbaroum'},actors,messages:[],modules:new Map([[ns,{api:{getPoolsForConsole:async()=>pools,getCorruptionCatalog:async()=>corruption,getEncounterActorRevision:()=>0,countEncounterActorMatches:()=>0,scalingConfig:()=>null}}]])};
 window.canvas={tokens:{controlled:[]}};window.ui={notifications:{warn:console.warn,info:console.log,error:m=>{window.captureError=m;console.error(m)}}};window.foundry={applications:{api:{DialogV2:{confirm:async o=>{if(!window.captureConfirm)return true;window.captureConfirm=false;return new Promise(resolve=>{const w=document.createElement('div');w.className='window-app confirmation-capture';w.innerHTML='<h1>'+o.window.title+'</h1>'+o.content+'<div style="display:flex;gap:6px"><button id="confirm-yes">Yes</button><button id="confirm-no">No</button></div>';document.body.append(w);for(const k of ['yes','no'])w.querySelector('#confirm-'+k).onclick=()=>{w.remove();resolve(k==='yes')};});}}},ux:{TextEditor:{implementation:{enrichHTML:async t=>t.replace(/@UUID\[([^\]]+)\]\{([^}]+)\}/g,'<a class="content-link" data-uuid="$1">$2</a>')}}}},utils:{}};window.ChatMessage={getWhisperRecipients:()=>[user],getSpeaker:()=>({}),create:async p=>{const m={...p,id:'M'+game.messages.length,getFlag:(n,k)=>p.flags?.[n]?.[k]};game.messages.push(m);captureChat.push(m.content);return m}};
 window.Roll=class{constructor(formula){this.formula=formula}async evaluate(){this.total=this.formula==='1d20'?16:3;return this}toJSON(){return {formula:this.formula,total:this.total}}static fromData(d){return d}};
 window.Dialog=class{constructor(data){this.data=data}render(){const wrap=document.createElement('div');wrap.className='window-app';wrap.innerHTML='<h1>'+this.data.title+'</h1>'+this.data.content;document.body.append(wrap);if(this.data.buttons){const buttons=document.createElement('div');for(const [key,b] of Object.entries(this.data.buttons)){const el=document.createElement('button');el.id='modal-'+key;el.textContent=b.label;el.onclick=()=>{b.callback?.(wrap);wrap.remove();this.data.close?.()};buttons.append(el)}wrap.append(buttons);}this.data.render?.(wrap.querySelector('.ac')??wrap)}setPosition(){}};
 }""",{"pools":pools,"corruption":data["corruption"]})
 # Load actual audit/link modules without the Foundry module loader.
 links=(root/'scripts/actor-links.mjs').read_text().replace('export ','')
 audit=re.sub(r'^import[^\n]*\n','',(root/'scripts/actor-audit.mjs').read_text(),flags=re.M).replace('export ','')
 page.add_script_tag(content='(()=>{'+links+';(()=>{'+audit+';window.auditAPI={openActorAudit,actorAuditStatus,linkEncounterActors};})()})()')
 page.evaluate("""()=>{let mappings={};game.settings={get:()=>mappings,set:async(_n,_k,v)=>{mappings=structuredClone(v)}};game.actors.push({name:'Skullbiter, Hatchling',uuid:'Actor.Hatchling',id:'Hatchling',sheet:{render(){window.openedActor='Hatchling'}}},{name:'Goblin',uuid:'Actor.Goblin',id:'Goblin'});Object.assign(game.modules.get('symbaroum-adventure-console').api,window.auditAPI);}""")
 cards=re.sub(r'^import[^\n]*\n','',(root/'scripts/cards.mjs').read_text(),flags=re.M).replace('export ','')
 page.add_script_tag(content='(()=>{'+cards+';Object.assign(window,{compactCard,cardSection,cardArtwork,decorateCardHTML,cardSettingsHTML,bindCardSettings,bindCards,secondaryResult,consolePrivateRolls,cardPreferences});})()')
 settings=next(l for l in (root/'scripts/recovery.mjs').read_text().splitlines() if l.startswith('export function itemSettingsHTML')).replace('export ','')
 page.add_script_tag(content='(()=>{const AC="symbaroum-adventure-console",EC="symbaroum-encounter-console",recovery={mode:()=>"approval",autoReveal:()=>false};'+settings+';Object.assign(window,{itemSettingsHTML,identityToolsHTML:()=>"",bindIdentityTools:()=>{},bindItemSettings:()=>{},currencySettingsHTML:()=>"<details><summary>Award / Remove Currency</summary></details>",bindCurrencySettings:()=>{}});})()')

 entries=data['corruption']
 entries=entries if isinstance(entries,list) else next((v for v in entries.values() if isinstance(v,list) and v and 'id' in v[0]),[])
 page.evaluate("""entries=>{game.items=entries.filter(e=>e.kind==='stigma').map(e=>({uuid:'Item.'+e.id,name:'Stigma: '+e.title,getFlag:(n,k)=>k==='stigmaTemplate'?e.id:null}))}""",entries)
 stigma=(root/'scripts/stigma-items.mjs').read_text().replace('export ','')
 page.add_script_tag(content='(()=>{'+stigma+';Object.assign(window,{stigmaLink,bindStigmaLinks,embedStigma,deleteStigma});})()')
 death=re.sub(r'^import[^\n]*\n','',(root/'scripts/death-sync.mjs').read_text(),flags=re.M).replace('export ','')
 page.add_script_tag(content='(()=>{'+death+';Object.assign(window,{reconcileDeathRecord,flushDeathSync});})()')
 for module, names in [('roster.mjs','automaticActors,sortRoster,rosterMatches,droppedWorldActor,exclusionEdit,rosterPreview,previewHTML'),('sound-events.mjs','soundSettingsHTML,bindSoundSettings,playEvent,refreshSoundControls,discoveryCue'),('death-cards.mjs','deathRollMode,recoveryRollMode,deleteDeathCards,deathStatus,newDeathEpisode,upsertDeathCard,deathCue,DEATH_TEST_TOOLTIP,DEATH_TEST_TOOLTIP_HTML')]:
  helper=re.sub(r'^import[^\n]*\n','',(root/'scripts'/module).read_text(),flags=re.M).replace('export ','')
  page.add_script_tag(content='(()=>{'+helper+';Object.assign(window,{'+names+'});})()')
 page.evaluate('window.revealBatchHTML=()=>"";window.resetCardDisplay=()=>{};window.dispatchSound=window.playEvent;window.Hooks??={on(){},off(){}}')
 pending=re.sub(r'^import[^\n]*\n','',(root/'scripts/pending-actions.mjs').read_text(),flags=re.M).replace('export ','')
 page.add_script_tag(content='(()=>{'+pending+';Object.assign(window,{pendingMount,bindPendingActions,guardDay,refreshPending,expandPending});})()')
 for module,names in [('foundry-compat.mjs','coreGeneration,supportsCore,legacyDialogClass,legacyApplicationClass,additiveEffectChange,sameAdditiveEffectChange,privateTableDrawOptions'),('unified-ui.mjs','UI_AC,UI_EC,dayBusy,withDayLock,dayTicketValid,rememberWindow,readUI,writeUI,activeEncounterHTML,installedVersion,unavailableReason,displaySettingsHTML,bindDisplaySettings,DISPLAY_HELP,displayPreferences'),('session-notes.mjs','notesMount,bindSessionNotes,archiveSessionNotes,refreshSessionNotes'),('artwork-share.mjs','bindArtwork,standardizeActionIcons')]:
  helper=re.sub(r'^import[^\n]*\n','',(root/'scripts'/module).read_text(),flags=re.M).replace('export ','')
  page.add_script_tag(content='(()=>{'+helper+';Object.assign(window,{'+names+'});})()')
 page.add_style_tag(content=(root/'styles/unified-console.css').read_text())
 page.add_script_tag(content=js+'\nwindow.launchConsole=launch;')
 page.evaluate('launchConsole()')
 page.wait_for_selector('.ac')
 assert not page.evaluate('window.captureError'),page.evaluate('window.captureError')
 assert page.locator('#modal-close').count()==0

 assert page.locator('#status').is_hidden()
 out=root/'assets/guide';out.mkdir(exist_ok=True)
 def tab(s):
  page.locator('.ac-tabs button').filter(has_text=s).click();page.wait_for_timeout(150)
 def snap(section,name):
  el=page.locator('details[data-section="'+section+'"]')
  el.evaluate("e=>e.open=true");page.wait_for_timeout(150)
  el.screenshot(path=str(out/('Compact_'+name+'.png')))

 page.locator('.window-app').first.evaluate("e=>e.style.width='600px'")
 page.evaluate("""()=>{game.modules.get('symbaroum-adventure-console').version='1.1.46';game.modules.set('symbaroum-encounter-console',{active:true,api:{integrationStatus:()=>'Integrated',getActiveEncounter:()=>({title:'The Bells Without Tongues',phase:2,total:5,phaseName:'The Breath of Stone'})}});}""")
 tab('GM Tools')
 # capture header and status rows in actual console with integration mock enabled
 page.locator('.ac').screenshot(path=str(out/'Compact_Unified_Header.png'))
 assert page.locator('#activeEncounterIndicator').is_visible()
 page.locator('#activeEncounterIndicator').screenshot(path=str(out/'Compact_Active_Encounter.png'))
 snap('expedition','Expedition_Time')
 page.evaluate("""()=>{game.modules.delete('symbaroum-encounter-console');}""")
 tab('Adventure')

 snap('orientation','Orientation')
 assert page.locator('#expeditionDayTop').evaluate('(e)=>e.scrollWidth<=e.clientWidth+1'), 'Expedition day label clipped'
 assert page.locator('#expeditionDayTop').bounding_box()['height'] < 36, 'Expedition day wrapped'
 page.locator('.ac-header').screenshot(path=str(out/'Compact_Time_Header.png'))
 tab('Exploration');snap('ruin','Ruins');snap('party','Search_Party');snap('station','Stationary')
 tab('GM Tools');snap('corruptionSettings','Corruption_Settings');snap('roster','Party_Roster');snap('automaticExclusions','Automatic_Party_Exclusions');snap('itemsAdmin','Item_Recovery')
 tab('History');snap('history','History')
 checkbox=page.locator('#historyIncludeArchives').bounding_box();label=page.locator('label.ac-history-archives').bounding_box()
 assert label['height'] <= 28 and checkbox['x']-label['x']<8, 'History checkbox misaligned'
 tab('Conditions');snap('partyHealth','Party_Health');snap('deathTests','Death_Tests');snap('conditions','Conditions');snap('stigmas','Stigmas')
 page.locator('.window-app').first.evaluate("e=>e.style.width='500px'");snap('deathTests','Narrow_Death_Tests')
 assert not page.evaluate('window.captureError'),page.evaluate('window.captureError')
 assert not errors,errors
 browser.close()


__import__('subprocess').run([__import__('sys').executable,str(root/'tools/capture-value.py')],check=True)

__import__("subprocess").run([__import__("sys").executable,str(root/"tools/capture-v51.py")],check=True,cwd=root)

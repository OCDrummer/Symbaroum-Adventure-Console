import {playEvent} from "../scripts/sound-events.mjs";
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {itemLinkMarkup,activateChatItemDrag,patchFindItemLink,placeItemLinkInHeader} from '../scripts/item-links.mjs';
import {cardArtwork,decorateCardHTML} from '../scripts/cards.mjs';
import {linkEncounterActors,activateChatActorDrag} from "../scripts/actor-links.mjs";
const NS="symbaroum-adventure-console";
const item={id:"ABC123",uuid:"Item.ABC123",getFlag:(ns,k)=>k==="kind"?"findItem":"Artifacts:2"};
const markup=itemLinkMarkup(item);
assert.match(markup,/@UUID\[Item.ABC123\]\{Drag Item to Character Sheet\}/);
const original="<div>Card with artwork</div><p>GM custom note</p>";
assert.equal(patchFindItemLink(original,item),original+markup);
assert.equal(patchFindItemLink(original+markup,item),original+markup);
assert.equal(patchFindItemLink(original+markup+markup,item),original+markup);
assert.equal(patchFindItemLink(original+markup,null),original);
assert.equal(patchFindItemLink(original+markup,{uuid:"Item.New123"}),original+itemLinkMarkup({uuid:"Item.New123"}));
// Simulate the native enriched anchor plus the Foundry chat render hook.
let drag;
const anchor={dataset:{uuid:item.uuid},addEventListener:(type,fn)=>{assert.equal(type,"dragstart");drag=fn;}};
const root={querySelectorAll:()=>[anchor]};
globalThis.game={items:[item]};
activateChatItemDrag(NS,root);assert.equal(anchor.draggable,true);
let payload,stopped=false;
drag({dataTransfer:{setData(type,text){assert.equal(type,"text/plain");payload=JSON.parse(text);}},stopPropagation(){stopped=true;}});
assert.deepEqual(payload,{type:"Item",uuid:item.uuid});assert.equal(stopped,true);
const source=await fs.readFile(new URL('../scripts/console.mjs',import.meta.url),'utf8');
const show=source.slice(source.indexOf('const pairedRolls='),source.indexOf('async function draw('));
let output;
const foundry={applications:{ux:{TextEditor:{implementation:{enrichHTML:async html=>html.replace(/@UUID\[([^\]]+)\]\{([^}]+)\}/g,(_,uuid,label)=>'<a class="content-link" data-uuid="'+uuid+'">'+label+'</a>')}}}}};
game.modules=new Map([[NS,{api:{getItemLinkForCard:id=>id==="Artifacts:2"?markup:"",placeItemLinkInHeader,linkEncounterActors}}]]);
const document={createElement(){return {innerHTML:"",content:{firstElementChild:null,querySelectorAll:()=>[]}}}};
const renderer=new Function("page","game","NS","foundry","document","esc","chat","record","saveExpedition","cardArt","historySourceContext","cardThumb","findFamily","cardArtwork","decorateCardHTML","playEvent","cursor","operation",show+";return show;")(
async()=>({uuid:"JournalEntry.J1.JournalEntryPage.P1"}),game,NS,foundry,document,String,async html=>output=html,()=>{},async()=>{},new Map(),"Manual Draw",(id,img)=>'<a data-ac-card="'+id+'"><img src="'+img+'"></a>',/^(Curiosities|Mystical Treasures|Artifacts|Books|Debris|Monster Trophies)(?:$|[ :])/,cardArtwork,decorateCardHTML,playEvent,0,null);
const catalog=JSON.parse(await fs.readFile(new URL('../data/catalog.json',import.meta.url),'utf8'));
const card=catalog.cards["Artifacts:2"];
await renderer("Artifacts",{n:card.title,cardId:"Artifacts:2",html:card.html},{total:2},null);
assert.ok(output.includes('data-uuid="JournalEntry.J1.JournalEntryPage.P1"'));
assert.ok(output.includes('data-ac-reveal="Artifacts:2"'));
assert.ok(output.indexOf('data-ac-reveal="Artifacts:2"')<output.indexOf('<img'));
assert.ok(output.indexOf('background:#603f2d')<output.indexOf('data-uuid="JournalEntry.J1.JournalEntryPage.P1"'));
assert.ok(output.indexOf('data-uuid="JournalEntry.J1.JournalEntryPage.P1"')<output.indexOf('data-ac-reveal="Artifacts:2"'));
assert.equal(output.split('data-uuid="JournalEntry.J1.JournalEntryPage.P1"').length,2);
const debris=catalog.cards["Debris:salvage"];
game.modules.get(NS).api.getItemLinkForCard=id=>id==="Debris:salvage"?markup:"";
await renderer("Debris",{n:debris.title,cardId:"Debris:salvage",html:debris.html.replace('[[/roll 1d10]]','7')},{total:2},null);
assert.ok(output.includes('Appraised value: 7 thaler'));
assert.ok(output.indexOf('Appraised value: 7 thaler')<output.indexOf('data-ac-reveal="Debris:salvage"'));
assert.ok(output.indexOf('data-ac-reveal="Debris:salvage"')<output.indexOf('<img'));
await renderer("Books",{n:"Book",cardId:"Books:2",html:original},{total:2},null);
assert.ok(!output.includes("Drag Item to Character Sheet"));
console.log("PASS: independent source journal and reveal action, both controls inside colored header, Debris appraisal preserved, native Item drag payload, replacement, deduplication, no non-find link.");

// Exact, annotated, plural, compound and ambiguous actor names. Preserve
// quantities and parenthetical notes; never link unrelated tables or prose.
const npc=(name,id)=>({name,id,uuid:'Actor.'+id});
const sampleActors=[npc('Wraith Owl','Owl1'),npc('Guard Warrior','Guard1'),npc('Infantryman','Infantry1'),npc('Servant Daemon','Daemon1'),npc('Rage Troll, Famished','Troll1'),npc('Black Cloak (Ordinary)','Cloak1'),npc('Black Cloak','Cloak2'),npc('Queen’s Spy','Spy1')];
const tableau=name=>'<table><tr><th>Enemy</th><th>Exp.</th><th>Vet.</th></tr><tr><td>'+name+'</td><td>1</td><td>[[/roll 1d2]]</td></tr></table>';
for(const [name,fragment] of [
 ['Wraith Owl','@UUID[Actor.Owl1]{Wraith Owl}'],
 ['wraith owl','@UUID[Actor.Owl1]{wraith owl}'],
 ['Guard Warrior (chief and lieutenant)','@UUID[Actor.Guard1]{Guard Warrior}</span> (chief and lieutenant)'],
 ['Infantrymen; optional Servant Daemon (Ordinary; alternate)','@UUID[Actor.Infantry1]{Infantrymen}</span>; optional <span class="ac-enemy-actor">@UUID[Actor.Daemon1]{Servant Daemon}</span> (Ordinary; alternate)'],
 ['Guard Warrior OR Infantryman','@UUID[Actor.Guard1]{Guard Warrior}</span> OR <span class="ac-enemy-actor">@UUID[Actor.Infantry1]{Infantryman}'],
 ['Rage Troll, Famished','@UUID[Actor.Troll1]{Rage Troll, Famished}'],
 ['Black Cloak (Ordinary)','@UUID[Actor.Cloak1]{Black Cloak (Ordinary)}'],
 ["Queen's Spy","@UUID[Actor.Spy1]{Queen's Spy}"]
]){
 const h=linkEncounterActors(tableau(name),sampleActors);
 assert.ok(h.includes(fragment),name+' '+h);
 assert.ok(h.includes('[[/roll 1d2]]'));
}
assert.equal(linkEncounterActors(tableau('Wraith Owl'),[...sampleActors,npc('Wraith Owl','Owl2')]),tableau('Wraith Owl'));
assert.equal(linkEncounterActors(tableau('Infantrymen'),[...sampleActors,npc('Infantryman','Infantry2')]),tableau('Infantrymen'));
assert.equal(linkEncounterActors(tableau('Unknown Wraith Owl'),sampleActors),tableau('Unknown Wraith Owl'));
assert.equal(linkEncounterActors(tableau('None (civilian)'),[npc('None','NotEnemy')]),tableau('None (civilian)'));
assert.equal(linkEncounterActors('<p>Wraith Owl</p>'+tableau('Wraith Owl').replace('<th>Enemy</th>','<th>Item</th>'),sampleActors),'<p>Wraith Owl</p>'+tableau('Wraith Owl').replace('<th>Enemy</th>','<th>Item</th>'));
globalThis.game.actors=sampleActors;globalThis.game.user={isGM:true};
let actorDrag,bound=0;
const actorAnchor={dataset:{uuid:'Actor.Owl1'},addEventListener(type,fn){assert.equal(type,'dragstart');actorDrag=fn;bound++;}};
const actorRoot={querySelectorAll(selector){assert.equal(selector,'.ac-enemy-actor a[data-uuid]');return [actorAnchor];}};
activateChatActorDrag(actorRoot);activateChatActorDrag(actorRoot);
assert.equal(actorAnchor.draggable,true);assert.equal(bound,1);
let actorPayload,actorStopped=false;
actorDrag({dataTransfer:{setData(type,data){assert.equal(type,'text/plain');actorPayload=JSON.parse(data);}},stopPropagation(){actorStopped=true;}});
assert.deepEqual(actorPayload,{type:'Actor',uuid:'Actor.Owl1'});assert.ok(actorStopped);
const missing=linkEncounterActors(tableau('Wraith Owl'),[]);
assert.equal(missing,tableau('Wraith Owl'));
// Actual chat enrichment combines the native actor and journal links in one card.
const owlCard=catalog.cards['Mountain Encounters:39'];
await renderer('Mountain',{n:owlCard.title,cardId:'Mountain Encounters:39',html:owlCard.html},{total:8396},null);
assert.ok(output.includes('data-uuid="Actor.Owl1"'));
assert.ok(output.includes('data-uuid="JournalEntry.J1.JournalEntryPage.P1"'));
console.log('PASS: native actor-link enrichment and drag payload, compound names, plural and spelling variants, exact and missing/ambiguous matches.');

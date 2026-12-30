import test from 'node:test';
import assert from 'node:assert/strict';
import {automaticActors,exclusionEdit,rosterPreview,rosterMatches,droppedWorldActor,editRoster,saveStandalone,restoreStandalone} from '../scripts/roster.mjs';
const pc={id:'pc',uuid:'Actor.pc',name:'Arastor',hasPlayerOwner:true};
const party={id:'p',uuid:'Actor.p',name:'Party',hasPlayerOwner:false};
const npc={id:'n',uuid:'Actor.n',name:'Guide',hasPlayerOwner:false};
const actors=[pc,party,npc];
test('automatic selection and explicit search/add of any world actor',()=>{
 assert.deepEqual(automaticActors(actors),[pc]);assert.deepEqual(rosterMatches(actors,'Party'),[party]);
 assert.deepEqual(rosterMatches(actors,'Party',['p']),[]);assert.deepEqual(rosterMatches(actors,'guide marker',[],[{actorId:'n',name:'Guide Marker'}]),[npc]);
 const c={party:['pc']};editRoster(c,'add','p',actors);assert.deepEqual(c.party,['pc','p']);editRoster(c,'status','p',actors,[],'Absent');assert.equal(c.partyStatus.p,'Absent');
 editRoster(c,'remove','pc',actors);assert.deepEqual(c.party,['p']);editRoster(c,'auto',null,actors);assert.deepEqual(c.party,['pc']);
});
test('actor and linked/unlinked token drag map to same persistent world actor; unrelated drops reject',async()=>{
 const resolve=async uuid=>uuid==='Scene.s.Token.t'?{documentName:'Token',actorId:'p',actorLink:false}:uuid==='Scene.s.Token.t.Actor.p'?{isToken:true,token:{actorId:'p'}}:null;
 assert.equal(await droppedWorldActor({type:'Actor',uuid:'Actor.p'},actors,resolve),party);
 assert.equal(await droppedWorldActor({type:'Token',uuid:'Scene.s.Token.t'},actors,resolve),party);
 assert.equal(await droppedWorldActor({type:'Actor',uuid:'Scene.s.Token.t.Actor.p'},actors,resolve),party);
 await assert.rejects(droppedWorldActor({type:'Item',uuid:'Item.x'},actors,resolve));
});
test('standalone roster survives integration and active encounter snapshot is untouched',()=>{
 const s={context:{party:['p'],partyStatus:{p:'Recovering'},partyMode:'saved'},runs:{active:{context:{party:['pc']}}}};
 saveStandalone(s);s.context.party=['n'];s.context.partyStatus={n:'Active'};restoreStandalone(s);
 assert.deepEqual(s.context.party,['p']);assert.equal(s.context.partyStatus.p,'Recovering');assert.deepEqual(s.runs.active.context.party,['pc']);
});

test("configurable exact name exclusions do not prevent manual inclusion",()=>{const owned={...party,hasPlayerOwner:true};const all=[pc,owned,npc];assert.deepEqual(automaticActors(all),[pc,owned]);const exclusions=exclusionEdit([],' party ');assert.deepEqual(automaticActors(all,[],exclusions),[pc]);assert.deepEqual(automaticActors(all,[],['Par']),[pc,owned]);const preview=rosterPreview(all,[],exclusions,['p','n']);assert.deepEqual(preview.excluded,[owned]);assert.deepEqual(preview.removed,[npc]);const c={party:['pc'],autoExclusions:exclusions};editRoster(c,'add','p',all);assert.deepEqual(c.party,['pc','p']);});

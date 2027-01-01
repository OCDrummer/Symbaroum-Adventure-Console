import test from "node:test";
import assert from "node:assert/strict";
import {connectedPlayers,artworkRecipientsHTML,shareArtwork,ARTWORK_TOOLTIP} from "../scripts/artwork-share.mjs";
const players=[{id:"a",name:"Zed",active:true},{id:"b",name:"Ada",active:true},{id:"gm",name:"GM",isGM:true,active:true},{id:"off",name:"Offline",active:false}];
test("artwork selection is alphabetical, player-only, checked by default and sends only selected users",async()=>{
 assert.deepEqual(connectedPlayers(players).map(u=>u.id),["b","a"]);
 const form=artworkRecipientsHTML(connectedPlayers(players));assert.match(form,/All Players/);assert.equal((form.match(/name="artRecipient"/g)||[]).length,2);
 let sent;globalThis.game={user:players[2],users:players};globalThis.foundry={applications:{api:{DialogV2:{wait:async()=>["b","gm","off"]}},apps:{ImagePopout:class{constructor(o){assert.equal(o.src,"modules/example/art.webp");}shareImage(o){sent=o;}}}}};
 await shareArtwork("modules/example/art.webp");assert.deepEqual(sent,{image:"modules/example/art.webp",users:["b"],title:"Artwork",showTitle:true});assert.equal(ARTWORK_TOOLTIP,"Show Artwork to Players");
 sent=null;game.user=players[0];await shareArtwork("modules/example/art.webp");assert.equal(sent,null);
});

import {registerArtworkSharing,trackSharedArtwork,receiveArtworkHide,hideArtwork} from "../scripts/artwork-share.mjs";
test("GM hide targets previously selected recipients and closes only tracked shared artwork",async()=>{
 const src="modules/example/art.webp",id="symbaroum-adventure-console";let signal,closed=0,unrelated=0;
 globalThis.Hooks={once(){},on(){}};registerArtworkSharing(id);
 globalThis.game={ready:true,user:players[2],users:players,modules:new Map([[id,{active:true}]]),settings:{set:async(_ns,_key,v)=>{signal=v;}}};
 globalThis.foundry={utils:{randomID:()=>"hide"},applications:{api:{DialogV2:{wait:async()=>["b"]}},apps:{ImagePopout:class{shareImage(){}}}}};
 await shareArtwork(src);assert.equal(await hideArtwork(src),true);assert.deepEqual(signal.users,["b"]);assert.ok(!JSON.stringify(signal).includes(src));
 game.user=players[1];trackSharedArtwork({options:{window:{title:"Artwork"},src},close:()=>closed++});trackSharedArtwork({options:{window:{title:"Other"},src},close:()=>unrelated++});
 game.user=players[0];receiveArtworkHide(signal);assert.equal(closed,0);game.user=players[1];receiveArtworkHide(signal);assert.equal(closed,1);assert.equal(unrelated,0);
});

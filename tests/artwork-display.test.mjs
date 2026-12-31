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

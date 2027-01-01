// Keep generation-specific Foundry calls at the API boundary. Do not migrate
// console state or mutate shared core configuration merely to support v14.
export function coreGeneration(gameRef=globalThis.game){
 return Number(gameRef?.release?.generation??String(gameRef?.version??"").split(".")[0])||0;
}
export function supportsCore(gameRef=globalThis.game){return [13,14].includes(coreGeneration(gameRef));}
export function additiveEffectChange(key,value,gameRef=globalThis.game){
 const common={key,value:String(value),priority:20};
 return coreGeneration(gameRef)===14
   ? {...common,type:"add",phase:"initial"}
   : {...common,mode:globalThis.CONST?.ACTIVE_EFFECT_MODES?.ADD??2};
}
export function sameAdditiveEffectChange(existing,wanted){
 if(!existing||existing.key!==wanted.key||Number(existing.value)!==Number(wanted.value))return false;
 if("type" in wanted)return existing.type===wanted.type&&existing.phase===wanted.phase;
 return existing.mode===wanted.mode;
}
export function privateTableDrawOptions(gameRef=globalThis.game){
 return coreGeneration(gameRef)===14
   ? {displayChat:false,messageMode:"gm"}
   : {displayChat:false,rollMode:globalThis.CONST?.DICE_ROLL_MODES?.PRIVATE??"gmroll"};
}
export function legacyDialogClass(){return globalThis.foundry?.appv1?.api?.Dialog??globalThis.Dialog;}
export function legacyApplicationClass(){return globalThis.foundry?.appv1?.api?.Application??globalThis.Application;}

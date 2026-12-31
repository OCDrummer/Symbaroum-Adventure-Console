// Shared compact currency planner. All changes still use native currency receipts.
import {DENOMS,currencyEntry,initializeCurrency,isPC} from "./currency.mjs";
const denoms=[...DENOMS].reverse(), esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const whole=n=>Number.isSafeInteger(n)&&n>=0&&n<=100000;
export function splitCurrency(amount,count){if(!whole(amount)||!Number.isSafeInteger(count)||count<1)return 0;return Math.floor(amount/count);}
export function validateCurrencyPlan(p,balances){
 if(!["award","remove"].includes(p.mode)||!denoms.every(d=>whole(p.totals[d])))throw Error("Enter whole currency amounts (0–100000).");
 for(const d of denoms){
  let used=0;
  for(const r of p.rows){const n=r.amounts[d];if(!whole(n))throw Error("Enter whole allocations.");if(!r.selected&&n)throw Error("Unselected characters cannot receive currency.");used+=n;if(p.mode==="remove"&&n>(balances[r.uuid]?.[d]??0))throw Error("Insufficient "+d+" for "+r.name+".");}
  if(used>p.totals[d])throw Error("Allocation exceeds "+d+" total.");
  if(p.mode==="remove"&&used!==p.totals[d])throw Error("Allocate the full removal amount.");
 }
 if(p.percentMode&&p.rows.filter(r=>r.selected).reduce((n,r)=>n+Number(r.percent??0),0)!==100)throw Error("Selected percentages must total 100%.");
 if(!denoms.some(d=>p.totals[d]>0))throw Error("Enter an amount.");
 return p;
}
const number=(name,initial=0)=>'<input name="'+esc(name)+'" type="number" min="0" max="100000" step="1" value="'+initial+'" style="width:65px;min-width:0;text-align:right;padding:2px">';
export async function partyCurrencyDialog(actors,mode){
 actors=actors.filter(isPC);await initializeCurrency();
 const balances={};
 for(const a of actors){balances[a.uuid]={};for(const d of denoms)balances[a.uuid][d]=Number((await currencyEntry(a,d)).system.number);}
 const cell=(name,val)=>'<span style="display:inline-flex;gap:1px;align-items:center"><button type="button" data-currency-step="-1" title="Decrease" style="width:20px;padding:0">−</button>'+number(name,val)+'<button type="button" data-currency-step="1" title="Increase" style="width:20px;padding:0">+</button></span>';
 const content='<div style="overflow-x:auto"><table style="width:100%;font-size:12px"><thead><tr><th style="text-align:left">Currency</th>'+denoms.map(d=>'<th>'+d+'</th>').join('')+'</tr></thead><tbody><tr><td>Total</td>'+denoms.map(d=>'<td>'+cell("total-"+d,0)+'</td>').join('')+'</tr><tr><td><button type="button" data-equal>Equal Split</button></td><td colspan="3"><label><input type="checkbox" name="all" checked> Whole Party</label></td></tr></tbody></table><table style="width:100%;font-size:12px"><thead><tr><th>Character</th>'+denoms.map(d=>'<th>'+d+'</th>').join('')+'<th style="text-align:center;vertical-align:middle">%</th></tr></thead><tbody>'+actors.map((a,i)=>'<tr data-row="'+i+'"><td style="white-space:nowrap"><label><input name="member-'+i+'" type="checkbox" checked>'+esc(a.name)+'</label></td>'+denoms.map(d=>'<td title="Balance: '+balances[a.uuid][d]+'">'+number(i+"-"+d)+'</td>').join('')+'<td><input name="percent-'+i+'" type="number" min="0" max="100" step="1" value="0" style="width:40px"></td></tr>').join('')+'<tr><td>Remaining</td>'+denoms.map(d=>'<td data-remaining="'+d+'">0</td>').join('')+'<td></td></tr></tbody></table></div><p data-currency-status style="margin:4px 0;font-size:12px"></p>';
 const read=form=>({mode,totals:Object.fromEntries(denoms.map(d=>[d,Number(form.elements["total-"+d].value)])),rows:actors.map((a,i)=>({uuid:a.uuid,name:a.name,selected:form.elements["member-"+i].checked,amounts:Object.fromEntries(denoms.map(d=>[d,Number(form.elements[i+"-"+d].value)]))}))});
 const result=await foundry.applications.api.DialogV2.wait({window:{title:mode==="award"?"Award Currency":"Remove Currency"},position:{width:620},content,render:(_e,app)=>{
  const root=app.element?.querySelector?app.element:app.element?.[0],form=root?.querySelector("form");if(!form)return;
  const update=()=>{const p=read(form);for(const d of denoms){const remaining=p.totals[d]-p.rows.reduce((n,r)=>n+r.amounts[d],0);const el=root.querySelector('[data-remaining="'+d+'"]');el.textContent=remaining;el.style.color=remaining<0?"#ab3333":"";}let error="";try{validateCurrencyPlan(p,balances);}catch(e){error=e.message;}root.querySelector("[data-currency-status]").textContent=error||"Ready to review.";};
  const equal=()=>{const p=read(form),n=p.rows.filter(r=>r.selected).length;p.rows.forEach((r,i)=>{for(const d of denoms)form.elements[i+"-"+d].value=r.selected?splitCurrency(p.totals[d],n):0;form.elements["percent-"+i].value=r.selected&&n?Math.floor(100/n):0;});update();};
  root.querySelector("[data-equal]").onclick=e=>{e.preventDefault();equal();};
  form.elements.all.onchange=()=>{actors.forEach((_a,i)=>form.elements["member-"+i].checked=form.elements.all.checked);equal();};
  for(const b of root.querySelectorAll("[data-currency-step]"))b.onclick=e=>{e.preventDefault();const f=b.parentElement.querySelector("input");f.value=Math.min(100000,Math.max(0,Number(f.value)+Number(b.dataset.currencyStep)));update();};
  form.addEventListener("input",e=>{const f=e.target,m=/^percent-(\d+)$/.exec(f.name);if(m){const i=Number(m[1]),pct=Number(f.value);if(Number.isInteger(pct)&&pct>=0&&pct<=100&&form.elements["member-"+i].checked)for(const d of denoms)form.elements[i+"-"+d].value=Math.floor(Number(form.elements["total-"+d].value)*pct/100);}
  if(f.name?.startsWith("member-")&&!f.checked){const i=f.name.slice(7);for(const d of denoms)form.elements[i+"-"+d].value=0;form.elements["percent-"+i].value=0;}update();});update();
 },buttons:[{action:"review",label:"Review",default:true,callback:(_e,b)=>validateCurrencyPlan(read(b.form),balances)},{action:"cancel",label:"Cancel",callback:()=>null}],rejectClose:false});
 if(!result)return null;
 const summary=result.rows.filter(r=>r.selected&&denoms.some(d=>r.amounts[d])).map(r=>'<li>'+esc(r.name)+': '+denoms.map(d=>r.amounts[d]+' '+d).join(', ')+'</li>').join('');
 const ok=await foundry.applications.api.DialogV2.confirm({window:{title:mode==="award"?"Confirm Currency Award":"Confirm Currency Removal"},content:'<ul>'+summary+'</ul><p>'+(mode==="award"?"Unallocated currency remains available on the recovery cards.":"Balances will be checked again before removal.")+'</p>',rejectClose:false});
 return ok?result:null;
}

// Shared inline planner. Drafts are UI-only and never write inventory before confirmation.
const drafts=new Map();
const colors={Thaler:"#aa8332",Shilling:"#898f96",Orteg:"#a66942"};
const coin=d=>'<i class="fas fa-coins" style="color:'+colors[d]+'" title="'+d+'" aria-label="'+d+'"></i>';
export const inlineCurrencyHTML=()=>'<details data-inline-currency style="margin-top:4px"><summary title="Award or remove currency from selected party members">Award / Remove Currency</summary><div data-currency-panel></div></details>';
export async function confirmCurrencyPlan(plan){
 const summary=plan.rows.filter(r=>r.selected&&denoms.some(d=>r.amounts[d])).map(r=>'<li>'+esc(r.name)+': '+denoms.filter(d=>r.amounts[d]).map(d=>r.amounts[d]+' '+d).join(', ')+'</li>').join('');
 return foundry.applications.api.DialogV2.confirm({window:{title:plan.mode==="award"?"Confirm Currency Award":"Confirm Currency Removal"},content:'<ul>'+summary+'</ul><p>'+(plan.mode==="award"?"Unallocated currency remains available on recovery cards.":"Balances will be checked again before removal.")+'</p>',rejectClose:false});
}
export const remainderOf=p=>Object.fromEntries(denoms.map(d=>[d,p.totals[d]-p.rows.reduce((n,r)=>n+r.amounts[d],0)]));
export function equalCurrency(p){
 p.percentMode=false;const count=p.rows.filter(r=>r.selected).length;let left=100;
 for(const r of p.rows){r.percent=r.selected?Math.min(left,Math.floor(100/count)+(p.rows.filter(x=>x.selected).indexOf(r)<100%count?1:0)):0;left-=r.percent;for(const d of denoms)r.amounts[d]=r.selected?splitCurrency(p.totals[d],count):0;}
 return p;
}
export function bindInlineCurrency(root,source,getActors,submit){
 for(const detail of root.querySelectorAll("[data-inline-currency]")){
  if(detail.dataset.bound)continue;detail.dataset.bound="1";
  const panel=detail.querySelector("[data-currency-panel]");
  const actors=getActors().filter(isPC),key=actors.map(a=>a.uuid).join("|");
  let draft=drafts.get(source);
  if(!draft||draft.key!==key){draft={key,open:false,mode:"award",totals:Object.fromEntries(denoms.map(d=>[d,0])),rows:actors.map(a=>({uuid:a.uuid,name:a.name,selected:true,percent:0,amounts:Object.fromEntries(denoms.map(d=>[d,0]))}))};drafts.set(source,draft);equalCurrency(draft);}
  detail.open=draft.open;
  const step=(field,value,max=100000)=>'<span class="sym-currency-step" style="display:inline-flex;align-items:center;gap:1px"><button type="button" data-cstep="-1" title="Decrease" style="width:18px;min-width:18px;padding:0;margin:0;flex:none">−</button><input type="number" min="0" max="'+max+'" step="1" data-cfield="'+field+'" value="'+value+'" style="width:44px;min-width:0;padding:1px;text-align:center;margin:0"><button type="button" data-cstep="1" title="Increase" style="width:18px;min-width:18px;padding:0;margin:0;flex:none">+</button></span>';
  const balances=()=>Object.fromEntries(actors.map(a=>[a.uuid,Object.fromEntries(denoms.map(d=>[d,Array.from(a.items??[]).filter(i=>i.type==="equipment"&&i.name==="Currency - "+d).reduce((n,i)=>n+Number(i.system.number),0)]))]));
  function mount(){
   const bal=balances();
   panel.innerHTML='<div style="display:flex;gap:8px;align-items:center;margin:3px 0"><label><input type="radio" name="currency-mode-'+source+'" value="award" '+(draft.mode==="award"?"checked":"")+'> Award</label><label><input type="radio" name="currency-mode-'+source+'" value="remove" '+(draft.mode==="remove"?"checked":"")+'> Remove</label></div><div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">'+denoms.map(d=>'<span style="display:inline-flex;align-items:center;gap:3px">'+coin(d)+' '+d+' '+step("total-"+d,draft.totals[d])+'</span>').join("")+'</div><div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px"><b data-cselected></b><button type="button" data-cequal style="width:auto">Equal Split</button></div><div style="overflow-x:auto"><table style="font-size:11px;width:100%;margin:2px 0;table-layout:auto"><thead><tr><th style="text-align:left;vertical-align:middle"><span class="sym-currency-header"><input type="checkbox" data-call title="Select whole party"><span>Character / Balance</span></span></th>'+denoms.map(d=>'<th style="text-align:center">'+coin(d)+' '+d+'</th>').join("")+'<th style="text-align:center;vertical-align:middle">%</th></tr></thead><tbody>'+draft.rows.map((r,i)=>'<tr data-crow="'+i+'"><td style="white-space:nowrap;padding:2px"><label style="display:inline"><input type="checkbox" data-cmember="'+i+'" '+(r.selected?"checked":"")+'> '+esc(r.name)+'</label> '+denoms.map(d=>'<span title="'+d+' balance">'+coin(d)+' '+bal[r.uuid][d]+'</span>').join(" ")+'</td>'+denoms.map(d=>'<td style="text-align:center;padding:1px">'+step(i+"-"+d,r.amounts[d])+'</td>').join("")+'<td style="text-align:center;padding:1px">'+step(i+"-percent",r.percent,100)+'</td></tr>').join("")+'<tr><th style="text-align:left">Allocated</th>'+denoms.map(d=>'<td data-callocated="'+d+'" style="text-align:center"></td>').join("")+'<td></td></tr><tr><th style="text-align:left">Remaining</th>'+denoms.map(d=>'<td data-cremaining="'+d+'" style="text-align:center"></td>').join("")+'<td></td></tr></tbody></table></div><div data-cwarning style="font-size:11px;color:#a56b28;font-weight:bold"></div><div class="sym-currency-review"><button type="button" data-csubmit>Review Distribution</button></div>';
   const find=f=>panel.querySelector('[data-cfield="'+f+'"]');
   const refresh=()=>{
    const n=draft.rows.filter(r=>r.selected).length,rem=remainderOf(draft);
    panel.querySelector("[data-cselected]").textContent="Party Distribution — "+n+" Selected";
    const all=panel.querySelector("[data-call]");all.checked=n===draft.rows.length&&n>0;all.indeterminate=n>0&&n<draft.rows.length;
    for(const d of denoms){find("total-"+d).value=draft.totals[d];panel.querySelector('[data-callocated="'+d+'"]').textContent=draft.totals[d]-rem[d];const el=panel.querySelector('[data-cremaining="'+d+'"]');el.textContent=rem[d];el.style.color=rem[d]?"#a56b28":"";}
    draft.rows.forEach((r,i)=>{panel.querySelector('[data-cmember="'+i+'"]').checked=r.selected;for(const d of [...denoms,"percent"]){const el=find(i+"-"+d);el.value=d==="percent"?r.percent:r.amounts[d];for(const c of el.parentElement.children)c.disabled=!r.selected||(d==="percent"&&n===1);}});
    let error="";try{validateCurrencyPlan(draft,balances());}catch(e){error=e.message;}
    if(!n)error="Select a character.";
    const remaining=denoms.filter(d=>rem[d]>0).map(d=>rem[d]+" "+d).join(" · ");
    panel.querySelector("[data-cwarning]").textContent=error|| (remaining?"Remaining: "+remaining+" — adjust selected characters with + / −.":"");
    panel.querySelector("[data-csubmit]").disabled=!!error;
   };
   const change=(f,n)=>{if(!whole(n))return;const [i,d]=f.split("-");if(i==="total"){draft.totals[d]=n;if(draft.rows.filter(r=>r.selected).length===1)equalCurrency(draft);else if(draft.percentMode)for(const r of draft.rows)r.amounts[d]=r.selected?Math.floor(n*r.percent/100):0;}else if(d==="percent"){draft.percentMode=true;const r=draft.rows[Number(i)];r.percent=Math.min(100,n);for(const k of denoms)r.amounts[k]=Math.floor(draft.totals[k]*r.percent/100);}else{draft.percentMode=false;const r=draft.rows[Number(i)];const remaining=draft.totals[d]-draft.rows.reduce((sum,x)=>sum+(x===r?0:x.amounts[d]),0);r.amounts[d]=Math.min(n,Math.max(0,remaining),draft.mode==="remove"?balances()[r.uuid][d]:100000);}refresh();};
   panel.oninput=e=>{const t=e.target;if(t.matches("[data-cfield]")){if(t.value!==""&&Number.isInteger(Number(t.value)))change(t.dataset.cfield,Number(t.value));}else if(t.matches("[data-cmember]")){const r=draft.rows[Number(t.dataset.cmember)];r.selected=t.checked;draft.percentMode=false;if(!r.selected){r.percent=0;for(const d of denoms)r.amounts[d]=0;}if(draft.rows.filter(x=>x.selected).length===1)equalCurrency(draft);refresh();}else if(t.matches("[data-call]")){draft.rows.forEach(r=>r.selected=t.checked);equalCurrency(draft);refresh();}else if(t.matches("input[type=radio]")){draft.mode=t.value;refresh();}};
   panel.onclick=async e=>{const b=e.target.closest("button");if(!b)return;e.preventDefault();e.stopPropagation();if(b.hasAttribute("data-cstep")){const f=b.parentElement.querySelector("input");change(f.dataset.cfield,Math.max(0,Math.min(Number(f.max),Number(f.value)+Number(b.dataset.cstep))));}else if(b.hasAttribute("data-cequal")){equalCurrency(draft);refresh();}else if(b.hasAttribute("data-csubmit")){b.disabled=true;try{const plan=structuredClone(draft);validateCurrencyPlan(plan,balances());if(await submit(plan)){draft.totals=Object.fromEntries(denoms.map(d=>[d,0]));equalCurrency(draft);}}catch(err){ui.notifications.warn(err.message);}finally{if(panel.isConnected)refresh();}}};
   refresh();
  }
  detail.addEventListener("toggle",()=>{draft.open=detail.open;if(detail.open)mount();});
  if(detail.open)mount();
 }
}

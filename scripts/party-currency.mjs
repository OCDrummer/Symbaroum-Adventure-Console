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
 if(!denoms.some(d=>p.totals[d]>0))throw Error("Enter an amount.");
 return p;
}
const number=(name,initial=0)=>'<input name="'+esc(name)+'" type="number" min="0" max="100000" step="1" value="'+initial+'" style="width:65px;min-width:0;text-align:right;padding:2px">';
export async function partyCurrencyDialog(actors,mode){
 actors=actors.filter(isPC);await initializeCurrency();
 const balances={};
 for(const a of actors){balances[a.uuid]={};for(const d of denoms)balances[a.uuid][d]=Number((await currencyEntry(a,d)).system.number);}
 const cell=(name,val)=>'<span style="display:inline-flex;gap:1px;align-items:center"><button type="button" data-currency-step="-1" title="Decrease" style="width:20px;padding:0">−</button>'+number(name,val)+'<button type="button" data-currency-step="1" title="Increase" style="width:20px;padding:0">+</button></span>';
 const content='<div style="overflow-x:auto"><table style="width:100%;font-size:12px"><thead><tr><th style="text-align:left">Currency</th>'+denoms.map(d=>'<th>'+d+'</th>').join('')+'</tr></thead><tbody><tr><td>Total</td>'+denoms.map(d=>'<td>'+cell("total-"+d,0)+'</td>').join('')+'</tr><tr><td><button type="button" data-equal>Equal Split</button></td><td colspan="3"><label><input type="checkbox" name="all" checked> Whole Party</label></td></tr></tbody></table><table style="width:100%;font-size:12px"><thead><tr><th>Character</th>'+denoms.map(d=>'<th>'+d+'</th>').join('')+'<th>%</th></tr></thead><tbody>'+actors.map((a,i)=>'<tr data-row="'+i+'"><td style="white-space:nowrap"><label><input name="member-'+i+'" type="checkbox" checked>'+esc(a.name)+'</label></td>'+denoms.map(d=>'<td title="Balance: '+balances[a.uuid][d]+'">'+number(i+"-"+d)+'</td>').join('')+'<td><input name="percent-'+i+'" type="number" min="0" max="100" step="1" value="0" style="width:40px"></td></tr>').join('')+'<tr><td>Remaining</td>'+denoms.map(d=>'<td data-remaining="'+d+'">0</td>').join('')+'<td></td></tr></tbody></table></div><p data-currency-status style="margin:4px 0;font-size:12px"></p>';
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

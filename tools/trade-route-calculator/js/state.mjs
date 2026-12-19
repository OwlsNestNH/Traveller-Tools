import {stationSupportAvailable,validateStationSupport,clearStationSupportAfterTravel} from './station-life-support.mjs?v=lss-whole-days-20261108-1';
import {projectCampaignPolitics} from './campaign-politics.mjs';
import {validateOtherCargo,addOtherCargo as addOther,adjustOtherCargo as adjustOther,sellOtherCargo as sellOther,deleteOtherCargo as deleteOther,refereeTradeInput} from './referee-cargo.mjs?v=lss-whole-days-20261108-1';
import {applyCargoRemoval} from './cargo-removal.mjs?v=lss-whole-days-20261108-1';
import {compartmentRefillQuote,refillPricingAudit} from './lss-refill-transaction.mjs?v=lss-whole-days-20261108-1';
import {createDashboardBaseline,validateDashboardBaseline} from './dashboard-baseline.mjs?v=lss-whole-days-20261108-1';
import {validateWorldChangeHistory,isWorldChangeAudit} from './world-change-history.mjs?v=lss-whole-days-20261108-1';
import {validateContactSearchHistory,commitContactSearch} from './contact-search.mjs?v=lss-whole-days-20261108-1';
import {projectPlayerSnapshot} from './player-snapshot.mjs?v=lss-whole-days-20261108-1';
export {commitContactSearch};
import {passengerShip,passengerSpace,passengerTotals,passengerCapacity,validatePassengerContract,validatePassengerHistory,latestPassengerSearch,passengerOfferRemaining} from './passengers.mjs?v=lss-whole-days-20261108-1';
import {validateMaintenance,validateMaintenancePaymentRecord} from './maintenance.mjs?v=lss-whole-days-20261108-1';
import {validateMortgage,validateMortgagePaymentRecord} from './mortgage.mjs?v=lss-whole-days-20261108-1';
import {validateJumpAttempts,currentJumpAttempt,lastJump,savedJumpAttempt,departureKey,jumpPreparationBridge} from './jump-attempts.mjs';
import {distance as jumpDistance} from './map.mjs?v=lss-whole-days-20261108-1';
import {validateMailHistory} from './mail-history.mjs?v=mail-history-1';
import {bladderSpace,validateFuel,fuelPurchase,consumeJumpFuel} from './fuel.mjs?v=lss-whole-days-20261108-1';
import {validateSupport,refillQuote,consumeSupport,anchorSupport,supportCargo,supportAmount,supportDisplay,supportReference,extraSupportReference} from './life-support.mjs?v=lss-whole-days-20261108-1';
import {up,creditStep,roundExisting} from './rounding.mjs?v=lss-whole-days-20261108-1';
import {validateAccommodation,passengerLuggage,roomCounts} from './accommodation.mjs?v=lss-whole-days-20261108-1';
import {add,sub,mul,div,cmp,floor,sum,decimal,credit} from './amounts.mjs';
import {VERSION,priceLimits,characteristicDMs} from './rules.mjs?v=lss-whole-days-20261108-1';
import {expenseQuote,starport,berthMultipliers,payableExpenses} from './expenses.mjs?v=lss-whole-days-20261108-1';
export const SCHEMA=1;
export const uid=()=>crypto.randomUUID();
import {crewFund,crewMemberTerms,validateCrewFund} from './crew-benefits.mjs?v=lss-whole-days-20261108-1';

export function initial(){return {schema:SCHEMA,revision:0,rulesVersion:VERSION,initialized:false,name:'My trading campaign',bank:'0',hours:0,dateLabel:'001-1105',ship:{name:'Independent trader',capacity:'60',staterooms:0,jump:2,scoops:true,armed:false},trader:{broker:0,streetwise:0,admin:0,characteristic:0,rank:0,soc:0},settings:{reducedProfitLimitsEnabled:false,minPurchasePercent:85,maxSalePercent:115,profit:100,tax:false,insurance:false,creditStep:1,maxBaseRetailEnabled:false,maxBaseRetail:'100000',useRawIllegalPrices:false},worlds:{},actual:null,route:[],routeIndex:0,snapshots:[],lots:[],contracts:[],policies:[],ledger:[],cooldowns:{},undo:[],events:[],jumpAttempts:[],latestMailCheckId:null};}
export function used(state){const ship=passengerShip(state);return sum([bladderSpace(ship),supportCargo(ship),passengerLuggage(ship),passengerSpace(state),...state.lots.map(l=>l.quantity),...(state.otherCargo??[]).map(l=>l.quantity),...state.contracts.filter(c=>c.status==='accepted'&&c.kind!=='passenger').map(c=>c.quantity)]);}
const validId=x=>typeof x==='string'&&/^[A-Za-z0-9_,.:-]{1,100}$/.test(x);
const record=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
function validateStructure(s){
 if(!record(s))throw Error('Invalid campaign record');
 if(s.playerDepartures!==undefined){
  if(!Array.isArray(s.playerDepartures))throw Error('Invalid player departure history');
  const seen=new Set();
  for(const r of s.playerDepartures){
   if(!record(r)||!Number.isSafeInteger(r.index)||r.index<0||seen.has(r.index)||!validId(r.eventId)||!Array.isArray(r.prefix)||r.prefix.length!==r.index+1||r.prefix.some(id=>!validId(id))||r.snapshot!==null&&!record(r.snapshot))throw Error('Invalid player departure record');
   seen.add(r.index);
  }
 }
 if(s.settings?.fuelAvailabilityAlert!==undefined&&typeof s.settings.fuelAvailabilityAlert!=='boolean')throw Error('Invalid fuel-availability alert setting.');
 for(const key of ['ship','trader','settings','worlds','cooldowns'])if(!record(s[key]))throw Error('Invalid campaign '+key);
 if(s.trader.characteristics!==undefined)characteristicDMs(s.trader);
 if(!Array.isArray(s.route)||!Number.isSafeInteger(s.routeIndex)||s.routeIndex<0||s.routeIndex>=Math.max(1,s.route.length))throw Error('Invalid route progress');
 if(s.route.some(id=>!validId(id)||!Object.hasOwn(s.worlds,id)))throw Error('Route world missing');
 for(const hours of Object.values(s.cooldowns))if(!Number.isSafeInteger(hours)||hours<0)throw Error('Invalid counterparty cooldown');
 if(!Array.isArray(s.policies)||!Array.isArray(s.undo))throw Error('Invalid campaign policies or undo');
 for(const policy of s.policies){
  if(!record(policy))throw Error('Invalid policy');
  if(policy.route!==undefined&&(!Array.isArray(policy.route)||policy.route.some(id=>!validId(id)||!Object.hasOwn(s.worlds,id))))throw Error('Invalid policy route');
  if(policy.amendments!==undefined&&!Array.isArray(policy.amendments))throw Error('Invalid policy amendments');
 }
 for(const entry of s.undo){
  if(!record(entry)||typeof entry.label!=='string'||!Array.isArray(entry.inverse))throw Error('Invalid undo record');
  for(const op of entry.inverse){
   if(!record(op)||!Array.isArray(op.path)||!op.path.length||['jumpAttempts','dashboardBaseline'].includes(op.path[0])||op.path.some(key=>!(typeof key==='string'&&key.length>0||Number.isSafeInteger(key)&&key>=0)||['__proto__','constructor','prototype'].includes(key)))throw Error('Invalid undo path');
   if(op.remove!==undefined&&op.remove!==true||op.insert!==undefined&&op.insert!==true||op.remove&&op.insert||op.remove&&Object.hasOwn(op,'value')||!op.remove&&(!Object.hasOwn(op,'value')||op.value===undefined))throw Error('Invalid undo operation');
  }
 }
}
// Optional historic audit fields stay optional, but supplied values must have
// their recorded numeric type. Validation never rewrites old audit snapshots.
function validatePolicyNumbers(p){
 for(const key of ['premium','potentialPayout'])if(p[key]!==undefined){
  if(!['string','number'].includes(typeof p[key])||typeof p[key]==='number'&&!Number.isSafeInteger(p[key])||credit(p[key])<0n)throw Error('Invalid policy '+key);
 }
 for(const key of ['distance','plannedDistance','rate'])if(p[key]!==undefined&&p[key]!==null&&(!Number.isFinite(p[key])||p[key]<0))throw Error('Invalid policy '+key);
}
function validateQuantityAudits(value){
 if(!value||typeof value!=='object')return;
 if(Object.hasOwn(value,'quantityRolls')){
  if(!Array.isArray(value.quantityRolls))throw Error('Invalid quantity-roll audit');
  for(const q of value.quantityRolls)if(!record(q)||!Array.isArray(q.dice)||q.dice.some(d=>!Number.isInteger(d)||d<1||d>6)||!Number.isFinite(q.populationDM)||!Number.isFinite(q.multiplier)||q.multiplier<0||!Number.isFinite(q.tons)||q.tons<0)throw Error('Invalid quantity-roll audit');
 }
 for(const child of Object.values(value))validateQuantityAudits(child);
}
function validateMailLifecycle(s,c){
 if(c.acceptanceEventId!==undefined&&(c.kind!=='mail'||!validId(c.acceptanceEventId)))throw Error('Invalid mail acceptance record');
 if(Object.hasOwn(c,'firstDeparture')){
  const d=c.firstDeparture;
  if(c.kind!=='mail'||d!==null&&(!record(d)||!validId(d.eventId)||!s.worlds[d.from]||!s.worlds[d.to]||!Number.isSafeInteger(d.hours)||d.hours<0||!Number.isSafeInteger(d.revision)||d.revision<1||d.priorHistoryUnverified!==undefined&&typeof d.priorHistoryUnverified!=='boolean'))throw Error('Invalid mail departure record');
 }
 if(c.status==='cancelled'){
  if(c.kind!=='mail'||c.firstDeparture!==null||!Number.isSafeInteger(c.cancelledHours)||c.cancelledHours<0||!record(c.cancellation)||!s.worlds[c.cancellation.world]||!Number.isSafeInteger(c.cancellation.revision)||c.cancellation.revision<1||!['recorded','legacy-undo'].includes(c.cancellation.source)||['payout','deliveredHours','late','penaltyDie'].some(key=>Object.hasOwn(c,key)))throw Error('Invalid mail cancellation record');
 }else if(Object.hasOwn(c,'cancellation')||Object.hasOwn(c,'cancelledHours'))throw Error('Unexpected mail cancellation record');
}
export function validate(s){if(s?.campaignPolitics!=null)projectCampaignPolitics(s.campaignPolitics);validateStructure(s);validateOtherCargo(s);validateCargoLosses(s);validateDashboardBaseline(s);validateJumpAttempts(s);if(!s||![SCHEMA,2].includes(s.schema)||s.rulesVersion!==VERSION||!Number.isSafeInteger(s.revision)||s.revision<0)throw Error('Unsupported or invalid campaign format.');for(const key of ['lots','contracts','policies','ledger','snapshots','undo','events','route'])if(!Array.isArray(s[key]))throw Error('Missing campaign '+key);for(const key of ['lots','contracts','policies','ledger','snapshots','events']){const seen=new Set();for(const item of s[key]){if(!validId(item.id)||seen.has(item.id))throw Error('Invalid or duplicate '+key+' ID');seen.add(item.id);}}if(!s.ship||!s.trader||!s.settings||!s.worlds||!s.cooldowns)throw Error('Incomplete campaign');credit(s.bank);validateCrewFund(s.ship);validateFuel(s.ship);validateSupport(s.ship);validateStationSupport(s);validateAccommodation(s.ship);validateMortgage(s.ship.mortgage);validateMaintenance(s.ship.maintenance);if(s.ship?.staterooms!==undefined&&(!Number.isSafeInteger(s.ship.staterooms)||s.ship.staterooms<0))throw Error('Staterooms must be a non-negative whole number.');for(const [id,w]of Object.entries(s.worlds)){if(!w||id!==w.id||id!==w.x+','+w.y||!Number.isSafeInteger(w.x)||!Number.isSafeInteger(w.y)||!['Safe','Amber','Red'].includes(w.zone)||typeof w.name!=='string'||typeof w.uwp!=='string'||typeof w.sector!=='string'||!/^\d{4}$/.test(w.hex))throw Error('Invalid world record');}if(s.initialized&&!s.actual)throw Error('Initialized campaign has no actual world');for(const k of ['broker','streetwise','admin','characteristic','rank','soc'])if(!Number.isInteger(s.trader[k]))throw Error('Invalid trader input');if(cmp(s.ship.capacity,0)<0||!Number.isInteger(s.ship.jump)||s.ship.jump<1||s.ship.jump>6)throw Error('Invalid ship capacity or jump rating');if(!Number.isSafeInteger(s.hours)||s.hours<0)throw Error('Invalid campaign hours');if(!Number.isFinite(s.settings.profit)||s.settings.profit<0||s.settings.profit>100)throw Error('Invalid profit setting');Object.assign(s.settings,priceLimits(s.settings));if(typeof s.settings.maxBaseRetailEnabled!=='boolean')s.settings.maxBaseRetailEnabled=false;if(s.settings.maxBaseRetail===undefined)s.settings.maxBaseRetail='100000';if(!Number.isFinite(Number(s.settings.maxBaseRetail))||Number(s.settings.maxBaseRetail)<=0)throw Error('Invalid maximum base retail setting');if(typeof s.settings.useRawIllegalPrices!=='boolean')s.settings.useRawIllegalPrices=false;if(s.actual&&!s.worlds[s.actual])throw Error('Actual world missing');const ids=new Set();for(const l of s.lots){if(!validId(l.id)||!(/^[1-6][1-6]$/).test(l.commodity)||typeof l.description!=='string'||ids.has(l.id)||cmp(l.quantity,0)<=0||credit(l.basis)<0n||credit(l.goodsValue)<0n)throw Error('Invalid cargo lot');ids.add(l.id);}for(const p of s.policies){validatePolicyNumbers(p);if(!p.id||!Array.isArray(p.claims)||cmp(p.remainingQuantity,0)<0||credit(p.remainingValue)<0n||cmp(p.initialQuantity,0)<=0||cmp(p.insuredValue,0)<0||!Number.isFinite(p.coverage)||p.coverage<20||p.coverage>100)throw Error('Invalid policy');if(cmp(p.remainingQuantity,0)>0&&!ids.has(p.lotId))throw Error('Active policy has no cargo');const insuredLot=s.lots.find(l=>l.id===p.lotId);if(insuredLot&&cmp(p.remainingQuantity,insuredLot.quantity)>0)throw Error('Policy exceeds remaining cargo');if(![20,30,40,50,60,70,80,90,100].includes(p.coverage)||!['active','closed','arrived','amendment-required'].includes(p.status))throw Error('Invalid insurance terms');}for(const c of s.contracts){if(c.kind==='passenger'){validatePassengerContract(s,c);continue;}if(!['freight','mail'].includes(c.kind)||!['accepted','delivered','cancelled','lost'].includes(c.status)||!s.worlds[c.origin]||(cmp(c.quantity,0)<0||cmp(c.quantity,0)===0&&c.status!=='lost'||c.status==='lost'&&(cmp(c.quantity,0)!==0||!c.cargoLosses?.length))||credit(c.payment)<0n||!s.worlds[c.destination]||(c.dueHours!==null&&(!Number.isSafeInteger(c.dueHours)||c.dueHours<0)))throw Error('Invalid contract');validateMailLifecycle(s,c);}if(cmp(used(s),s.ship.capacity)>0){const occupied=bladderSpace(s.ship);if(occupied>0)throw Error('Fuel in bladders would exceed cargo capacity: '+occupied+' t of fuel, with '+decimal(sub(s.ship.capacity,sub(used(s),occupied)))+' t available after other hold contents.');throw Error('Cargo, accepted contracts, passenger luggage, fuel bladders and life support overflow exceed capacity.');}for(const entry of s.ledger){credit(entry.amount);validateMortgagePaymentRecord(entry);validateMaintenancePaymentRecord(entry);if(['mortgage','maintenance'].includes(entry.expense?.kind)&&(!entry.paidAt||typeof entry.paidAt.dateLabel!=='string'||entry.paidAt.hours!==entry.hours))throw Error('Invalid recurring payment receipt date.');if(!Number.isSafeInteger(entry.hours)||entry.hours<0||typeof entry.type!=='string')throw Error('Invalid ledger entry');}for(const event of s.events){if(event.label==='Mortgage settings audit'){validateMortgage(event.before??undefined);validateMortgage(event.after??undefined);}if(event.label==='Maintenance settings audit'){validateMaintenance(event.before??undefined);validateMaintenance(event.after??undefined);}if(typeof event.label!=='string'||(event.hours!==undefined&&!Number.isSafeInteger(event.hours)))throw Error('Invalid history event');}validateMailHistory(s);validatePassengerHistory(s);validateWorldChangeHistory(s);for(const key of ['lots','snapshots','ledger','events'])validateQuantityAudits(s[key]);const offerIds=new Set();for(const snap of s.snapshots){if(!Number.isSafeInteger(snap.hours)||!Number.isSafeInteger(snap.startedHours)||snap.hours<0||snap.startedHours<0||!s.worlds[snap.worldId]||!['supplier','buyer'].includes(snap.kind))throw Error('Invalid market snapshot');if(!Array.isArray(snap.offers))throw Error('Invalid market snapshot');for(const o of snap.offers){if(!validId(o.id)||offerIds.has(o.id)||!(/^[1-6][1-6]$/).test(o.commodity)||typeof o.expired!=='boolean'||cmp(o.remaining,0)<0||cmp(o.unitPrice,0)<0)throw Error('Invalid or duplicate market offer');offerIds.add(o.id);}}validateContactSearchHistory(s);return s;}
function note(s,type,amount,detail){s.ledger.push({id:uid(),type,amount:String(amount),hours:s.hours,world:s.actual,roundingStep:creditStep(s),...detail});s.bank=String(credit(s.bank)+BigInt(amount));}
// Inverse changes avoid copying the entire growing ledger into every undo entry.
function inverseChanges(before,after,path=[],out=[]){
 if(JSON.stringify(before)===JSON.stringify(after))return out;
 if(Array.isArray(before)&&Array.isArray(after)){
  for(let i=0;i<Math.min(before.length,after.length);i++)inverseChanges(before[i],after[i],[...path,i],out);
  for(let i=after.length-1;i>=before.length;i--)out.push({path:[...path,i],remove:true});
  for(let i=after.length;i<before.length;i++)out.push({path:[...path,i],insert:true,value:structuredClone(before[i])});
 }else if(before&&after&&typeof before==='object'&&typeof after==='object'&&!Array.isArray(before)&&!Array.isArray(after)){
  for(const key of new Set([...Object.keys(before),...Object.keys(after)])){
   if(!(key in before))out.push({path:[...path,key],remove:true});
   else if(!(key in after))out.push({path:[...path,key],value:structuredClone(before[key])});
   else inverseChanges(before[key],after[key],[...path,key],out);
  }
 }else out.push({path,value:structuredClone(before)});
 return out;
}
function applyInverse(state,ops,strict=false){
 for(const op of ops){if(!Array.isArray(op.path)||!op.path.length||op.path.some(k=>['__proto__','constructor','prototype'].includes(k)))throw Error('Invalid undo record');let target=state;for(const key of op.path.slice(0,-1)){if(!Object.hasOwn(target,key))throw Error('Undo path missing');target=target[key];}const key=op.path.at(-1);if(strict&&(op.remove&&!Object.hasOwn(target,key)||Array.isArray(target)&&(!Number.isSafeInteger(key)||key<0||key>=target.length&&!(op.insert&&key===target.length))))throw Error('Undo operation does not match saved state');if(op.remove){if(Array.isArray(target))target.splice(key,1);else delete target[key];}else if(op.insert){if(!Array.isArray(target))throw Error('Invalid undo insert');target.splice(key,0,structuredClone(op.value));}else target[key]=structuredClone(op.value);}
 return state;
}
export function transition(original,label,action){
 validate(original);
 const s=structuredClone(original),before=structuredClone(original);
 delete before.undo;delete before.events;delete before.jumpAttempts;delete before.dashboardBaseline;
 anchorSupport(s.ship,{complementShip:passengerShip(s)});
 action(s);
 clearStationSupportAfterTravel(original,s);
 if(!original.initialized&&s.initialized)s.dashboardBaseline=createDashboardBaseline(s,'opening');
 if(s.ship.lifeSupport&&s.hours>original.hours)consumeSupport(s.ship,s.hours-original.hours,{complementShip:passengerShip(original)});
 // A later committed change closes the previous jump's mulligan, even if
 // that later change is subsequently undone. Preparing/cancelling a preview
 // is not a committed campaign action.
 const previousJump=lastJump(original),previousAttempt=savedJumpAttempt(s,previousJump);
 if(previousAttempt){s.jumpAttempts??=[];if(!s.jumpAttempts.some(a=>a.id===previousAttempt.id))s.jumpAttempts.push(previousAttempt);previousAttempt.closed=true;}
 const after={...s};delete after.undo;delete after.events;delete after.jumpAttempts;delete after.dashboardBaseline;
 // Undo describes the JSON campaign that reload/import can actually restore.
 // Optional undefined properties are absent on disk; never emit an undefined
 // value that JSON would strip out of an inverse operation.
 const inverse=inverseChanges(JSON.parse(JSON.stringify(before)),JSON.parse(JSON.stringify(after)));
 s.revision=original.revision+1;
 const committedJump=lastJump(s),worldChanges=s.events.slice(original.events.length).filter(isWorldChangeAudit);
 if(worldChanges.length>1)throw Error('Only one world correction may commit at a time.');
 const worldChangeLink=worldChanges.length?{worldChangeEventId:worldChanges[0].id}:{};
 s.undo.push({id:uid(),label,inverse,...worldChangeLink,...(committedJump&&committedJump.id!==previousJump?.id?{jumpEventId:committedJump.eventId}:{})});
 s.events.push({id:uid(),label,hours:s.hours,world:s.actual,revision:s.revision,...worldChangeLink});
 validate(s);return s;
}
export function jumpUndoEligibility(s){
 const jump=lastJump(s),entry=s.undo.at(-1),attempt=jump&&savedJumpAttempt(s,jump);
 if(!jump)return {allowed:false,reason:'No committed jump to undo.'};
 if(!entry||!(entry.jumpEventId===jump.eventId||!entry.jumpEventId&&entry.label.startsWith('Jump: ')))return {allowed:false,reason:'Undo Jump is unavailable after a later campaign change.'};
 if(!attempt)return {allowed:false,reason:'This older jump has no complete saved roll. Its existing History Undo remains available.'};
 if(attempt.mulliganUsed)return {allowed:false,reason:'Mulligan used. This jump cannot be undone again.',attempt,jump};
 if(attempt.closed)return {allowed:false,reason:'Undo Jump is unavailable after a later campaign change.',attempt,jump};
 return {allowed:true,reason:'One mulligan: return to the departure world and allow one fresh attempt.',attempt,jump};
}
export function prepareJump(original,roll){
 validate(original);
 if(!original.actual||!original.worlds[original.route[original.routeIndex+1]])throw Error('Plan a route first');
 const s=structuredClone(original);s.jumpAttempts??=[];
 let attempt=currentJumpAttempt(s);
 if(!attempt){attempt={id:uid(),departure:departureKey(s),from:s.actual,rolls:[roll()],mulliganUsed:false,closed:false};s.jumpAttempts.push(attempt);}
 else if(attempt.mulliganUsed&&attempt.rolls.length===1)attempt.rolls.push(roll());
 else return {state:original,attempt,roll:attempt.rolls.at(-1)};
 s.revision=original.revision+1;
 s.events.push({id:uid(),label:'Jump roll prepared',preparedRevision:s.revision,jumpAttemptId:attempt.id,mulliganUsed:attempt.mulliganUsed,rollIndex:attempt.rolls.length-1,hours:s.hours,world:s.actual});
 validate(s);return {state:s,attempt,roll:attempt.rolls.at(-1)};
}
export function commitJump(s,{attemptId,elapsed,playerSnapshot}){
 const attempt=currentJumpAttempt(s),from=s.worlds[s.actual],to=s.worlds[s.route[s.routeIndex+1]];
 if(!attempt||attempt.id!==attemptId||!to||attempt.mulliganUsed&&attempt.rolls.length!==2)throw Error('Jump preview is stale. Reopen it before committing.');
 if(!Number.isSafeInteger(elapsed)||elapsed<0)throw Error('Enter whole nonnegative hours');
 const distance=jumpDistance(from,to);if(distance>s.ship.jump)throw Error('Route leg exceeds this ship’s jump rating.');
 const dice=structuredClone(attempt.rolls.at(-1));
 const event={id:uid(),label:'Jump audit',from:from.id,to:to.id,dice,generatedHours:148+dice.total,effectiveHours:elapsed,hours:s.hours+elapsed,jumpAttemptId:attempt.id,mulliganUsed:attempt.mulliganUsed};
 // Optional public evidence belongs to the same undoable candidate as the jump.
 // Missing/unsupported snapshots never block existing travel workflows.
 let snapshot=null;try{if(playerSnapshot)snapshot=projectPlayerSnapshot(playerSnapshot);}catch{/* Explicitly unavailable on export. */}
 if(playerSnapshot!==undefined||s.playerDepartures!==undefined)s.playerDepartures=[...(s.playerDepartures??[]).filter(r=>r.index<s.routeIndex),{index:s.routeIndex,prefix:s.route.slice(0,s.routeIndex+1),eventId:event.id,snapshot}];
 recordMailDeparture(s,event);event.fuel=consumeJumpFuel(s.ship,distance);
 if(s.ship.stationLifeSupport===true)s.ship.stationLifeSupport=false;
 s.actual=to.id;s.routeIndex++;s.hours+=elapsed;s.events.push(event);
 s.ledger.push({id:uid(),type:'Jump',amount:'0',hours:s.hours,world:to.id,from:from.id,to:to.id,eventId:event.id,reason:from.name+' → '+to.name});
 for(const p of s.policies.filter(p=>p.status==='active')){const i=p.routeProgress||0;if(p.route?.[i]!==from.id||p.route?.[i+1]!==to.id)p.status='amendment-required';else{p.routeProgress=i+1;if(p.destination===to.id)p.status='arrived';}}
}
export function undo(original){
 validate(original);
 if(!original.undo.length)throw Error('Nothing to undo');
 const entry=original.undo.at(-1);if(!Array.isArray(entry.inverse))throw Error('Unsupported undo record');
 const eligibility=jumpUndoEligibility(original),isJump=entry.jumpEventId||entry.label.startsWith('Jump: '),attempt=isJump?eligibility.attempt:null;
 if(isJump&&attempt&&!eligibility.allowed)throw Error(eligibility.reason);
 const s=applyInverse(structuredClone(original),entry.inverse);
 // The attempt log is deliberately outside all reversible campaign patches.
 s.jumpAttempts=structuredClone(original.jumpAttempts||[]);
 if(original.dashboardBaseline)s.dashboardBaseline=structuredClone(original.dashboardBaseline);
 if(attempt){let saved=s.jumpAttempts.find(a=>a.id===attempt.id);if(!saved){saved=structuredClone(attempt);s.jumpAttempts.push(saved);}saved.mulliganUsed=true;}
 s.undo=original.undo.slice(0,-1);s.events=[...original.events,{id:uid(),label:'Undo: '+entry.label,hours:original.hours,revision:original.revision+1,...(attempt?{jumpAttemptId:attempt.id,mulliganUsed:true,reason:'One jump mulligan used; the next attempt gets one fresh roll.'}:{})}];s.revision=original.revision+1;return validate(s);
}
export function undoJump(original){const eligible=jumpUndoEligibility(original);if(!eligible.allowed)throw Error(eligible.reason);return undo(original);}
export function assertWorld(s,world){if(s.actual!==world)throw Error('The ship must be at this world. Browsing does not move it.');}
function cooldown(s,party){if(party&&(s.cooldowns[party]||0)>s.hours)throw Error('Counterparty is unavailable until hour '+s.cooldowns[party]);}
export function buy(s,{snapshotId,offerId,quantity,feePercent=0,description,insurance=null}){if(insurance&&!s.settings.insurance)throw Error('Insurance is disabled');quantity=String(up(quantity));const snap=s.snapshots.find(x=>x.id===snapshotId),offer=snap?.offers.find(x=>x.id===offerId);if(!offer||offer.expired||offer.manualRequired)throw Error('Offer unavailable');assertWorld(s,snap.worldId);cooldown(s,snap.party);if(cmp(quantity,0)<=0||cmp(quantity,offer.remaining)>0)throw Error('Quantity exceeds available offer');if(cmp(add(used(s),quantity),s.ship.capacity)>0)throw Error('Not enough cargo capacity');if(!Number.isFinite(feePercent)||feePercent<0||feePercent>100)throw Error('Invalid broker fee');const cost=up(mul(quantity,offer.unitPrice),creditStep(s)),fee=up(mul(cost,div(feePercent,100)),creditStep(s)),premium=insurance?credit(insurance.premium):0n,total=cost+fee+premium;if(total>credit(s.bank))throw Error('Insufficient funds');const id=uid();const lot={id,commodity:offer.commodity,description:description||offer.name||offer.commodity,quantity:decimal(quantity),basis:String(total),goodsValue:String(cost),world:s.actual,hours:s.hours,snapshotId,offerId,illegal:!!offer.illegal,audit:{price:structuredClone(offer),fee:String(fee),feePercent,premium:String(premium),rulesVersion:VERSION}};s.lots.push(lot);offer.remaining=decimal(sub(offer.remaining,quantity));note(s,'Purchase',-cost,{lotId:id,purchase:{commodity:lot.commodity,description:lot.description,quantity:lot.quantity,unitPrice:offer.unitPrice,fee:String(fee),feePercent,premium:String(premium),priceAudit:structuredClone(offer.audit||{})}});if(fee)note(s,'Broker fee',-fee,{lotId:id});if(insurance){if(cmp(insurance.insuredValue,cost)!==0)throw Error('Insurance value must match this purchase’s goods value');if(!s.worlds[insurance.destination])throw Error('Insurance destination is missing');const policy={...insurance,id:uid(),lotId:id,status:'active',remainingQuantity:decimal(quantity),remainingValue:String(cost),claims:[],amendments:[],createdHours:s.hours,initialQuantity:decimal(quantity)};s.policies.push(policy);note(s,'Insurance premium',-premium,{lotId:id,policyId:policy.id});}return id;}
function reducePolicy(s,lotId,quantity){for(const p of s.policies.filter(p=>p.lotId===lotId&&cmp(p.remainingQuantity,0)>0)){const q=cmp(quantity,p.remainingQuantity)>0?p.remainingQuantity:quantity;const value=cmp(q,p.remainingQuantity)===0?credit(p.remainingValue):floor(mul(p.remainingValue,div(q,p.remainingQuantity)));p.remainingValue=String(credit(p.remainingValue)-value);p.remainingQuantity=decimal(sub(p.remainingQuantity,q));if(!cmp(p.remainingQuantity,0))p.status='closed';}}
export function sell(s,preview,world,party){assertWorld(s,world);cooldown(s,party);if(credit(s.bank)+credit(preview.bankDelta)<0n)throw Error('Insufficient funds for sale costs');for(const line of preview.lines){const lot=s.lots.find(l=>l.id===line.lotId);if(!lot||cmp(line.quantity,lot.quantity)>0)throw Error('Sale is stale');const goods=cmp(line.quantity,lot.quantity)===0?credit(lot.goodsValue):floor(mul(lot.goodsValue,div(line.quantity,lot.quantity)));lot.quantity=decimal(sub(lot.quantity,line.quantity));lot.basis=String(credit(lot.basis)-credit(line.basis));lot.goodsValue=String(credit(lot.goodsValue)-goods);reducePolicy(s,lot.id,line.quantity);note(s,'Sale',credit(line.gross),{lotId:lot.id,audit:{...line,commodity:lot.commodity,feePercent:preview.options.feePercent,profitPercent:preview.options.percent}});if(credit(line.fee))note(s,'Broker fee',-credit(line.fee),{lotId:lot.id});if(credit(line.tax))note(s,'Tax',-credit(line.tax),{lotId:lot.id,audit:preview.tax});if(credit(line.adjustment))note(s,'Profit adjustment',credit(line.adjustment),{lotId:lot.id,percent:preview.options.percent});}s.lots=s.lots.filter(l=>cmp(l.quantity,0)>0);}
export function claim(s,{policyId,quantity,reason,approved}){if(!approved||!reason.trim())throw Error('Referee approval and a reason are required');const p=s.policies.find(p=>p.id===policyId),lot=p&&s.lots.find(l=>l.id===p.lotId);if(!p||!lot||p.status!=='active')throw Error('Policy is not active');if(cmp(quantity,0)<=0||cmp(quantity,p.remainingQuantity)>0||cmp(quantity,lot.quantity)>0)throw Error('Invalid insured loss quantity');const lostValue=cmp(quantity,p.remainingQuantity)===0?credit(p.remainingValue):floor(mul(p.remainingValue,div(quantity,p.remainingQuantity)));const writeoff=cmp(quantity,lot.quantity)===0?credit(lot.basis):floor(mul(lot.basis,div(quantity,lot.quantity)));const payout=up(mul(mul(p.insuredValue,div(quantity,p.initialQuantity)),div(p.coverage,100)),creditStep(s));lot.quantity=decimal(sub(lot.quantity,quantity));lot.basis=String(credit(lot.basis)-writeoff);lot.goodsValue=String(credit(lot.goodsValue)-lostValue);p.claims.push({id:uid(),quantity:decimal(quantity),lostValue:String(lostValue),basisWrittenOff:String(writeoff),payout:String(payout),reason,hours:s.hours});reducePolicy(s,lot.id,quantity);s.lots=s.lots.filter(l=>cmp(l.quantity,0)>0);note(s,'Insurance claim',payout,{policyId,reason,quantity:decimal(quantity),basisWrittenOff:String(writeoff)});}
export function deposit(s,amount,reason){amount=up(amount,creditStep(s));if(amount<=0n||!reason.trim())throw Error('Positive deposit and description required');note(s,'Manual deposit',amount,{reason:reason.trim()});}
export function expense(s,amount,reason){amount=up(amount,creditStep(s));if(amount<=0n||!reason.trim())throw Error('Positive expense and description required');if(amount>credit(s.bank))throw Error('Insufficient funds');note(s,'Manual expense',-amount,{reason});}
export function saveBerthingRate(s,die){
 const world=s.worlds[s.actual],port=starport(world);
 if(!berthMultipliers[port])throw Error('This starport does not require a berthing roll.');
 if(world.berthingRate?.port===port)throw Error('This starport already has a saved rate.');
 if(!Number.isInteger(die)||die<1||die>6)throw Error('Invalid berthing die.');
 world.berthingRate={port,die};
}
function checkFuelCargo(s,input){if(input.kind!=='fuel'||!s.ship.fuel)return;const q=fuelPurchase(s.ship,input.tons),ship={...s.ship,fuel:{...s.ship.fuel,aboardTons:q.after}};if(cmp(add(sub(used(s),bladderSpace(s.ship)),bladderSpace(ship)),s.ship.capacity)>0)throw Error('Fuel in bladders would exceed cargo capacity.');}
export function shipExpense(s,input){
 if(['staterooms','passengerSupport','lifeSupport'].includes(input.kind))throw Error('Cabin and person costs are included in LSS refill. Use Refill life support; do not pay a separate support charge.');
 input={...input,creditStep:creditStep(s),fuelShip:s.ship,recurringShip:s.ship};
 if(input.kind==='passengerSupport'&&s.ship.accommodation)input={...input,passengers:passengerShip(s).accommodation.passengers,crew:passengerShip(s).accommodation.crew,bookedLowBerths:passengerTotals(s).low};
 if(input.kind==='staterooms')input={...input,staterooms:s.ship.staterooms??0,rooms:roomCounts(s.ship),roomService:s.ship.accommodation?.roomService};
 const quote=expenseQuote(s.worlds[s.actual],input),amount=credit(quote.amount);
 if(amount>credit(s.bank))throw Error('Insufficient funds');
 checkFuelCargo(s,input);
 if(input.kind==='fuel'&&s.ship.fuel)s.ship.fuel.aboardTons=fuelPurchase(s.ship,input.tons).after;
 note(s,'Ship expense · '+quote.label,-amount,{expense:quote,...(quote.fixedAmount?{roundingStep:quote.roundingStep??1,paidAt:{dateLabel:s.dateLabel,hours:s.hours}}:{})});
 if(input.kind==='mortgage')s.ship.mortgage=structuredClone(quote.mortgage.after);
 if(input.kind==='maintenance')s.ship.maintenance=structuredClone(quote.maintenance.after);
 if(['lifeSupport','salary'].includes(input.kind))s.ship.expenses={...s.ship.expenses,[input.kind]:quote.benefit?.monthly??String(credit(input.monthly))};
 if(input.kind==='salary'&&(quote.benefit||s.ship.crewBenefit)){
  const fund=crewFund(s.ship);
  s.ship.crewBenefit={...fund,enabled:!!quote.benefit,percent:quote.benefit?.percent??fund.percent};
  for(const allocation of quote.benefit?.allocations??[]){
   const member=fund.members.find(member=>member.id===allocation.id);
   member.balance=String(credit(member.balance)+credit(allocation.amount));
  }
 }
 if(input.kind==='passengerSupport')s.ship.supportOccupants={passengers:structuredClone(s.ship.accommodation?.passengers??input.passengers),crew:structuredClone(s.ship.accommodation?.crew??input.crew)};
 return quote;
}
export function saveCrewMember(s,{id,name,monthly}){
 const terms=crewMemberTerms(name,monthly),fund=crewFund(s.ship);
 if(id){
  const member=fund.members.find(row=>row.id===id&&row.status==='aboard');
  if(!member)throw Error('That crew member is no longer aboard.');
  Object.assign(member,terms);
 }else fund.members.push({...terms,id:uid(),status:'aboard',balance:'0'});
 s.ship.crewBenefit=fund;
}
export function settleCrewBenefit(s,{id,outcome}){
 if(!['left','died'].includes(outcome))throw Error('Choose whether the crew member left or died.');
 const fund=crewFund(s.ship),member=fund.members.find(row=>row.id===id&&row.status==='aboard');
 if(!member)throw Error('That crew member is no longer aboard.');
 const balance=credit(member.balance),died=outcome==='died';
 member.status=outcome;member.balance='0';
 if(!fund.members.some(row=>row.status==='aboard'))fund.enabled=false;
 note(s,died?'Crew benefit returned':'Crew benefit paid out',died?balance:0n,{reason:member.name+(died?' died; benefit returned to ship funds.':' left; benefit paid from the reserved fund.'),crewBenefitSettlement:{id,name:member.name,outcome,amount:String(balance)},paidAt:{dateLabel:s.dateLabel,hours:s.hours}});
 return String(balance);
}
export function shipExpenses(s,inputs){
 if(!Array.isArray(inputs)||!inputs.length)throw Error('Select at least one expense.');
 if(inputs.some(input=>['staterooms','passengerSupport','lifeSupport'].includes(input.kind)))throw Error('Cabin and person costs are included in LSS refill. Reopen expenses without separate support charges.');
 if(new Set(inputs.map(x=>x.kind)).size!==inputs.length)throw Error('Each expense type can be included only once.');
 inputs=payableExpenses(inputs);if(!inputs.length)throw Error('Nothing to pay: no fuel to purchase. Select another expense or enter a fuel quantity.');
 inputs=inputs.map(input=>({...input,creditStep:creditStep(s),fuelShip:s.ship,recurringShip:s.ship}));
 inputs=inputs.map(input=>input.kind==='passengerSupport'&&s.ship.accommodation?{...input,passengers:passengerShip(s).accommodation.passengers,crew:passengerShip(s).accommodation.crew,bookedLowBerths:passengerTotals(s).low}:input.kind==='staterooms'?{...input,staterooms:s.ship.staterooms??0,rooms:roomCounts(s.ship),roomService:s.ship.accommodation?.roomService}:input);
 const quotes=inputs.map(input=>expenseQuote(s.worlds[s.actual],input));
 const total=quotes.reduce((n,q)=>n+credit(q.amount),0n);
 if(total>credit(s.bank))throw Error('Insufficient funds for the combined expenses');
 inputs.forEach(input=>checkFuelCargo(s,input));
 const batchId=uid();
 inputs.forEach(input=>{shipExpense(s,input);s.ledger.at(-1).batchId=batchId;});
 return {quotes,total:String(total)};
}
export function setMortgage(s,mortgage){
 validateMortgage(mortgage);
 const before=s.ship.mortgage;
 if(JSON.stringify(before)===JSON.stringify(mortgage))return;
 if(mortgage===undefined)delete s.ship.mortgage;else s.ship.mortgage=structuredClone(mortgage);
 s.events.push({id:uid(),label:'Mortgage settings audit',hours:s.hours,world:s.actual,before:before?structuredClone(before):null,after:mortgage?structuredClone(mortgage):null,reason:'Recorded mortgage reference and payment schedule; no bank charge or historical payment entries.'});
}
export function setMaintenance(s,maintenance){
 validateMaintenance(maintenance);const before=s.ship.maintenance;
 if(JSON.stringify(before)===JSON.stringify(maintenance))return;
 if(maintenance===undefined)delete s.ship.maintenance;else s.ship.maintenance=structuredClone(maintenance);
 s.events.push({id:uid(),label:'Maintenance settings audit',hours:s.hours,world:s.actual,before:before?structuredClone(before):null,after:maintenance?structuredClone(maintenance):null,reason:'Recorded monthly maintenance cost and schedule; no bank charge.'});
}
export function bankCorrection(s,amount,reason){amount=String(up(amount,creditStep(s)));if(!reason.trim())throw Error('Correction reason required');note(s,'Referee bank correction',credit(amount),{reason});}
export function addLot(s,lot,reason,opening=false,{exactCost=false}={}){lot={...lot,quantity:String(up(lot.quantity)),basis:String(exactCost?credit(lot.basis):up(lot.basis,creditStep(s))),goodsValue:String(exactCost?credit(lot.goodsValue):up(lot.goodsValue,creditStep(s)))};if(!reason.trim()||cmp(lot.quantity,0)<=0||credit(lot.basis)<0n||credit(lot.goodsValue)<0n)throw Error('Valid quantity, basis, goods value and reason required');s.lots.push({...lot,id:uid(),quantity:decimal(lot.quantity),basis:String(credit(lot.basis)),goodsValue:String(credit(lot.goodsValue)),world:s.actual,hours:s.hours});s.events.push({id:uid(),label:opening?'Opening cargo':'Referee cargo addition',reason,lot:structuredClone(lot),hours:s.hours});}
export function correctLot(s,id,quantity,basis,goodsValue,reason){if(!reason.trim())throw Error('Correction reason required');const lot=s.lots.find(l=>l.id===id);if(!lot)throw Error('Lot missing');if(s.policies.some(p=>p.lotId===id&&['active','amendment-required'].includes(p.status)))throw Error('Close/amend active insurance before directly correcting its cargo; use Claim for an insured loss.');const before=structuredClone(lot);if(cmp(quantity,0)<0||credit(basis)<0n||credit(goodsValue)<0n)throw Error('Negative cargo values');if(cmp(quantity,0)===0&&(credit(basis)||credit(goodsValue)))throw Error('Zero cargo must have zero remaining values');Object.assign(lot,{quantity:decimal(quantity),basis:String(credit(basis)),goodsValue:String(credit(goodsValue))});
 // Coverage has already ended at arrival. Track any later recorded reduction
 // without altering original terms or claim history; increases add no cover.
 const endedPolicies=[];
 for(const p of s.policies.filter(p=>p.lotId===id&&['arrived','closed'].includes(p.status))){
  if(cmp(p.remainingQuantity,quantity)<=0)continue;
  const previous={remainingQuantity:p.remainingQuantity,remainingValue:p.remainingValue,status:p.status};
  p.remainingValue=cmp(quantity,0)===0?'0':String(floor(mul(p.remainingValue,div(quantity,p.remainingQuantity))));
  p.remainingQuantity=decimal(quantity);if(cmp(quantity,0)===0)p.status='closed';
  endedPolicies.push({policyId:p.id,before:previous,after:{remainingQuantity:p.remainingQuantity,remainingValue:p.remainingValue,status:p.status}});
 }
 s.lots=s.lots.filter(l=>cmp(l.quantity,0)>0);s.events.push({id:uid(),label:'Referee cargo correction',reason,before,after:structuredClone(lot),...(endedPolicies.length?{endedPolicies}:{}),hours:s.hours});}
export function acceptContract(s,c){c={...c,quantity:String(up(c.quantity)),payment:String(up(c.payment,creditStep(s)))};assertWorld(s,c.origin);if(cmp(add(used(s),c.quantity),s.ship.capacity)>0)throw Error('Not enough capacity for the whole contract');if(s.contracts.some(x=>x.offerId===c.offerId))throw Error('Contract already accepted');const contract={...c,id:uid(),status:'accepted',...(c.kind==='mail'?{firstDeparture:null,acceptanceEventId:uid()}:{})};s.contracts.push(contract);if(c.kind==='mail')s.events.push({id:contract.acceptanceEventId,label:'Mail acceptance audit',contractId:contract.id,contract:structuredClone(contract),hours:s.hours,world:s.actual});}
// A missing legacy marker is unknown, never an implicit null. Old exports can
// prove their journey only through a complete, internally consistent action trail.
function mailActionTrail(s){
 const actions=s.events.filter(e=>Number.isSafeInteger(e.revision)),stack=[];
 for(const [index,event]of actions.entries()){
  if(event.label.startsWith('Undo: ')){
   if(stack.at(-1)?.event.label!==event.label.slice(6))return null;
   stack.pop();
  }else stack.push({event,index});
 }
 return {actions,stack};
}
function mailJumpAuditConflict(s,acceptanceIndex,stack,matchedAudits=new Set()){
 const active=new Set(stack.map(entry=>entry.event)),paired=new Set();
 for(let i=acceptanceIndex+1;i<s.events.length;i++){
  const audit=s.events[i];if(audit.label!=='Jump audit')continue;
  const action=s.events.slice(i+1).find(e=>Number.isSafeInteger(e.revision));
  // Old releases wrote jump audits before adding jump ledger rows. An orphan
  // audit cannot be ignored, but a properly paired, undone jump is harmless.
  if(!action||!action.label.startsWith('Jump: ')||action.hours!==audit.hours||action.world!==audit.to||paired.has(action))return true;
  paired.add(action);
  if(active.has(action)&&!matchedAudits.has(audit.id))return true;
 }
 return false;
}
function legacyMailDeparture(s,id){
 try{
  const trail=mailActionTrail(s);if(!trail)return null;
  const {actions,stack}=trail;
  if(stack.length!==s.undo.length||stack.some((entry,i)=>entry.event.label!==s.undo[i].label))return null;
  const material={...s};delete material.events;delete material.undo;
  const cursor=structuredClone(material);let departure=null;const matchedJumps=new Set(),matchedAudits=new Set();
  for(let i=s.undo.length-1;i>=0;i--){
   const {event,index}=stack[i],entry=s.undo[i];
   const after={actual:cursor.actual,hours:cursor.hours,bank:cursor.bank,contracts:structuredClone(cursor.contracts),jumps:cursor.ledger.filter(e=>e.type==='Jump').map(e=>({...e})),ledger:['Accepted mail','Manual contract accepted'].includes(entry.label)?JSON.stringify(cursor.ledger):null};
   const contract=after.contracts.find(c=>c.id===id);
   if(!contract||contract.kind!=='mail'||contract.status!=='accepted'||event.hours!==after.hours||event.world!==after.actual)return null;
   // Generated inverse patches never modify the audit/undo trail itself.
   if(entry.inverse.some(op=>['events','undo','revision'].includes(op.path[0])))return null;
   const before=applyInverse(cursor,entry.inverse,true);
   validate({...before,events:[],undo:[],latestMailCheckId:null});
   const previous=before.contracts.find(c=>c.id===id);
   if(!previous){
    const at=after.contracts.findIndex(c=>c.id===id);
    if(!['Accepted mail','Manual contract accepted'].includes(entry.label)||after.actual!==contract.origin||before.actual!==after.actual||before.hours!==after.hours||before.bank!==after.bank||JSON.stringify(before.ledger)!==after.ledger||before.contracts.length!==after.contracts.length-1||!entry.inverse.some(op=>op.remove&&op.path.length===2&&op.path[0]==='contracts'&&op.path[1]===at)||JSON.stringify(before.contracts)!==JSON.stringify(after.contracts.filter(c=>c.id!==id)))return null;
    // Imports historically reset the campaign revision without marking the
    // seam. An ambiguous seam after acceptance cannot prove no departure.
    for(let j=index+1;j<actions.length;j++)if(actions[j].revision!==actions[j-1].revision+1){
     if(jumpPreparationBridge(s,actions[j-1],actions[j]))continue;
     const action=actions[j],proof=s.events[s.events.indexOf(action)-1];
     // A verified legacy cancellation can follow an otherwise invisible import
     // revision reset. Its retained audit proves eligibility at that boundary;
     // once the cancellation is undone, do not discard that proof. No other
     // import gaps or unverified cancellations are promoted into evidence.
     if(action.label!=='Cancelled mail'||stack.some(entry=>entry.event===action)||proof?.label!=='Mail cancellation audit'||proof.contract?.id!==id||proof.contract?.status!=='cancelled'||proof.contract?.firstDeparture!==null||proof.contract?.cancellation?.source!=='legacy-undo'||proof.contract?.cancellation?.revision!==action.revision||proof.hours!==action.hours||proof.world!==action.world)return null;
     validateMailLifecycle(s,proof.contract);
     if(proof.contract.cancelledHours!==proof.hours||proof.contract.cancellation.world!==proof.world)return null;
    }
    // Surviving jump ledger rows must all agree with the reconstructed trail.
    // This also detects a removed jump action/inverse after a zero-hour return.
    const acceptanceIndex=s.events.indexOf(event);
    if(mailJumpAuditConflict(s,acceptanceIndex,stack,matchedAudits))return null;
    for(const jump of s.ledger.filter(e=>e.type==='Jump')){
     const auditIndex=s.events.findIndex(e=>e.id===jump.eventId);
     if(auditIndex<0||auditIndex>acceptanceIndex&&!matchedJumps.has(jump.id))return null;
    }
    return {firstDeparture:departure};
   }
   if(previous.kind!=='mail'||previous.status!=='accepted')return null;
   const beforeIds=new Set(before.ledger.map(e=>e.id));
   const jumps=after.jumps.filter(e=>!beforeIds.has(e.id));
   const isJump=entry.label.startsWith('Jump: ');
   if(isJump||jumps.length){
    if(!isJump||jumps.length!==1)return null;
    const jump=jumps[0],audit=s.events.find(e=>e.id===jump.eventId);
    if(jump.from!==before.actual||jump.to!==after.actual||jump.hours!==after.hours||!audit||audit.label!=='Jump audit'||audit.from!==jump.from||audit.to!==jump.to||audit.hours!==jump.hours)return null;
    matchedJumps.add(jump.id);matchedAudits.add(audit.id);departure={eventId:audit.id,from:jump.from,to:jump.to,hours:jump.hours,revision:event.revision};
   }
  }
 }catch{ /* Invalid or incomplete older inverse records must fail closed. */ }
 return null;
}
export function mailCancellationEligibility(s,id){
 const c=s.contracts.find(c=>c.id===id);
 if(!c||c.kind!=='mail')return {allowed:false,reason:'Only accepted mail can be cancelled.',source:'unverified'};
 if(c.cargoLosses?.length)return {allowed:false,reason:'Cargo loss recorded. Ordinary cancellation and delivery are blocked.',source:'recorded'};
 if(c.status!=='accepted')return {allowed:false,reason:c.status==='delivered'?'Delivered mail cannot be cancelled.':'This mail is already cancelled.',source:'recorded'};
 const recorded=Object.hasOwn(c,'firstDeparture'),legacy=recorded?null:legacyMailDeparture(s,id);
 if(!recorded&&!legacy)return {allowed:false,reason:'Travel history unverified. This older mail cannot be cancelled safely.',source:'unverified'};
 const firstDeparture=recorded?c.firstDeparture:legacy.firstDeparture;
 if(recorded&&firstDeparture===null){
  const acceptanceIndex=s.events.findIndex(e=>e.id===c.acceptanceEventId&&e.label==='Mail acceptance audit'&&e.contractId===c.id);
  // The explicit marker is the authority, but an import must not use null to
  // contradict surviving committed jumps. Undone jumps have no ledger row.
  const conflict=s.ledger.some(e=>e.type==='Jump'&&(!e.eventId||s.events.findIndex(a=>a.id===e.eventId)<0||s.events.findIndex(a=>a.id===e.eventId)>acceptanceIndex));
  const trail=acceptanceIndex<0?null:mailActionTrail({events:s.events.slice(acceptanceIndex)});
  if(acceptanceIndex<0||conflict||!trail||mailJumpAuditConflict(s,acceptanceIndex,trail.stack))return {allowed:false,reason:'Travel history unverified. The departure record and saved audit do not agree.',source:'unverified'};
 }
 const source=recorded?'recorded':'legacy-undo';
 return {allowed:firstDeparture===null,reason:firstDeparture===null?'Can be cancelled before its first committed jump.':'Mail has already departed. Cancellation is only available before its first committed jump.',source,firstDeparture};
}
export function recordMailDeparture(s,event){
 for(const c of s.contracts.filter(c=>c.kind==='mail'&&c.status==='accepted')){
  if(c.firstDeparture)continue;
  const evidence=mailCancellationEligibility(s,c.id);
  c.firstDeparture=evidence.firstDeparture||{eventId:event.id,from:event.from,to:event.to,hours:event.hours,revision:s.revision+1,...(evidence.source==='unverified'?{priorHistoryUnverified:true}:{})};
 }
}
export function cancelMail(s,id){
 const eligibility=mailCancellationEligibility(s,id);
 if(!eligibility.allowed)throw Error(eligibility.reason);
 const c=s.contracts.find(c=>c.id===id);
 c.status='cancelled';c.firstDeparture=null;c.cancelledHours=s.hours;
 c.cancellation={world:s.actual,revision:s.revision+1,source:eligibility.source};
 s.events.push({id:uid(),label:'Mail cancellation audit',hours:s.hours,world:s.actual,contract:structuredClone(c),reason:'Cancelled before first committed jump; no income or penalty.'});
}

export function deliver(s,id,penaltyDie=1){const c=s.contracts.find(c=>c.id===id);if(c?.cargoLosses?.length)throw Error('Cargo loss recorded: ordinary delivery and payment are blocked. Review the loss with the referee.');if(c?.kind==='passenger')return deliverPassengers(s,id);if(!c||c.status!=='accepted')throw Error('Contract is not awaiting delivery');assertWorld(s,c.destination);let amount=credit(c.payment);const late=c.kind==='freight'&&c.dueHours!==null&&s.hours>c.dueHours;if(late){if(!Number.isInteger(penaltyDie)||penaltyDie<1||penaltyDie>6)throw Error('Invalid late-penalty die');amount=up(div(mul(amount,100-(penaltyDie+4)*10),100),creditStep(s));}c.status='delivered';c.deliveredHours=s.hours;c.payout=String(amount);c.late=late;c.penaltyDie=late?penaltyDie:null;note(s,c.kind==='mail'?'Mail delivery':'Freight delivery',amount,{contractId:id,late,penaltyDie:c.penaltyDie});}

// Apply already-accepted amendment/closure terms to a caller-owned draft state.
// Inputs: existing policy id, mode ('amend'/'close'), BigInt whole-Credit
// adjustment (negative refunds), unchanged reason string, and accepted route IDs.
// This mutation returns undefined: update bank/basis, append one amendment and
// ledger record, then replace the route or close remaining coverage. Existing
// errors/order and omitted legacy amendment history are retained; no re-rounding.
// Existing policies may be amended/closed while new insurance is OFF.
// Caller owns approval, route choice, normalization, accepted-input freezing,
// stale/modal guards and persistence. Use transition() for validated state/Undo.
// See ARCHITECTURE.md and verification/insurance-amendment.test.mjs.
export function amendInsurancePolicy(s,{id,adjustment,route,mode,reason}){
 const policy=s.policies.find(x=>x.id===id),lot=s.lots.find(x=>x.id===policy.lotId);
 if(!lot||cmp(policy.remainingQuantity,0)<=0)throw Error('No remaining insured cargo');
 if(credit(s.bank)<adjustment||credit(lot.basis)+adjustment<0n)throw Error('Invalid premium adjustment');
 if(policy.amendments===undefined)policy.amendments=[];
 policy.amendments.push({hours:s.hours,reason,previous:{route:policy.route,destination:policy.destination,status:policy.status},adjustment:String(adjustment)});
 s.bank=String(credit(s.bank)-adjustment);lot.basis=String(credit(lot.basis)+adjustment);
 s.ledger.push({id:uid(),type:'Insurance amendment',amount:String(-adjustment),policyId:id,reason,hours:s.hours,world:s.actual});
 if(mode==='close'){policy.status='closed';policy.remainingQuantity='0';policy.remainingValue='0';}
 else{policy.route=route;policy.routeProgress=0;policy.destination=route.at(-1);policy.status='active';}
}

export function insureLot(s,lotId,quote){
 if(!s.settings.insurance)throw Error('Insurance is disabled');
 const lot=s.lots.find(l=>l.id===lotId);if(!lot)throw Error('Cargo lot no longer aboard');
 if(s.policies.some(p=>p.lotId===lotId&&['active','amendment-required'].includes(p.status)&&cmp(p.remainingQuantity,0)>0))throw Error('This cargo already has coverage. Amend or close that policy first.');
 if(!quote.route||quote.route.length<2||quote.route[0]!==s.actual||quote.destination!==quote.route.at(-1)||quote.route.some(id=>!s.worlds[id]))throw Error('Invalid insured route');
 if(cmp(quote.insuredValue,lot.goodsValue)!==0)throw Error('Cargo value changed; obtain a new quote');
 const premium=credit(quote.premium);if(premium<0n||premium>credit(s.bank))throw Error('Insufficient funds or invalid premium');
 const policy={...structuredClone(quote),id:uid(),lotId,status:'active',remainingQuantity:lot.quantity,initialQuantity:lot.quantity,remainingValue:lot.goodsValue,claims:[],amendments:[],createdHours:s.hours};
 s.policies.push(policy);lot.basis=String(credit(lot.basis)+premium);note(s,'Insurance premium',-premium,{lotId,policyId:policy.id});return policy.id;
}

export function applyRounding(s){
 const before=credit(s.bank),changes=roundExisting(s),delta=credit(s.bank)-before;
 if(delta){s.bank=String(before);note(s,'Rounding adjustment',delta,{roundingChanges:changes});}
 s.events.push({id:uid(),label:'Rounding applied [R]',hours:s.hours,roundingChanges:changes});
 validate(s);return changes;
}

export function setStationLifeSupport(s,enabled){
 if(typeof enabled!=='boolean')throw Error('Choose station life support on or off.');
 if(enabled&&!stationSupportAvailable(s))throw Error('Station life support is available only while docked at the actual port (A-E).');
 if((s.ship.stationLifeSupport===true)===enabled)return;
 const before=s.ship.stationLifeSupport===true;s.ship.stationLifeSupport=enabled;
 s.events.push({id:uid(),label:'Station life support changed',hours:s.hours,world:s.actual,stationLifeSupport:{before,after:enabled},reason:enabled?'Docked: station supplies pause onboard LSS use. No refill or station charge.':'Undocked: onboard LSS use resumes.'});
}
export function refillCompartments(s,draft,{gm=false,expectedQuote=null}={}){
 const q=compartmentRefillQuote(s,draft,{gm});if(expectedQuote&&JSON.stringify(q)!==JSON.stringify(expectedQuote))throw Error('Life support quote changed. Reopen the refill to review current cabin costs, rates, occupants and stock.');if(!q.changed)throw Error('No supply adjustment or purchase selected.');
 s.ship.lifeSupport={capacityHours:q.capacityHours,stockUnits:q.afterStockUnits,cargoUnits:q.afterCargoUnits,...(s.ship.lifeSupport.roundCargoSpace?{roundCargoSpace:true}:{})};
 const details=[['Internal before',supportDisplay(q.compartments.internal.before)],['Internal after',supportDisplay(q.compartments.internal.after)],['Cargo before',supportDisplay(q.compartments.cargo.before)],['Cargo after',supportDisplay(q.compartments.cargo.after)],['Purchased LSS',supportDisplay(q.purchasedUnits)],['Discarded fraction LSS',supportDisplay(q.discardedUnits)],['Reason',q.reason],['Comfort provisions Cr',q.comfortAmount],['Comfort note',q.comfortNote??''],['Cabin upkeep','Included in the daily LSS tariff; no separate payment'],...refillPricingAudit(q)];
 if(gm)s.events.push({id:uid(),label:'Life support GM adjustment audit',hours:s.hours,world:s.actual,lifeSupportAdjustment:{...q,details,bankChange:'0'}});
 else note(s,'Ship expense - Life support refill',-credit(q.amount),{roundingStep:q.roundingStep,expense:{kind:'lifeSupportRefill',label:'Life support refill',worldId:s.actual,worldName:s.worlds[s.actual]?.name||s.actual,...q,details}});
 return q;
}
export function refillLifeSupport(s,options={}){
 const q=refillQuote(s,options);
 if(options.expectedQuote&&JSON.stringify(q)!==JSON.stringify(options.expectedQuote))throw Error('Life support quote changed. Reopen the refill to review current costs and stock.');
 if(cmp(supportAmount(q.purchasedStockUnits),0)===0&&credit(q.comfortAmount)===0n)throw Error('Life support is already full for the requested target.');
 if(credit(s.bank)<credit(q.amount))throw Error('Insufficient funds for the life support purchase.');
 const lifeSupport={capacityHours:q.capacityHours,stockUnits:q.afterStockUnits};
 const nextShip={...s.ship,lifeSupport};
 if(cmp(add(sub(used(s),supportCargo(s.ship)),supportCargo(nextShip)),s.ship.capacity)>0)throw Error('Life support overflow, fuel, luggage and cargo would exceed cargo capacity.');
 const details=[['Awake crew',String(q.awakeCrew)],['Awake passengers',String(q.awakePassengers)],['Awake people',String(q.awakePeople)],['Daily consumption · LSS',q.dailyUnits],['Top-off days',q.topOffDays??'Not selected'],['Days selected to add',q.addedDays??'Legacy reserve'],['Nominal days purchased',q.nominalDaysPurchased],['Actual days added',q.actualDaysAdded],['Occupied low berths',String(q.occupiedLowBerths)],['LSS before',q.beforeUnits],['Standard top-up · days',q.standardDays],['Combined supplies · Cr',q.standardAmount],['Daily combined cost rounded up · Cr',q.dailyCredits],['Monthly cabin + person bundle · Cr',q.monthly],['Extra reserve requirement · nominal LSS',q.extraUnits],['Pooled LSS purchase',q.purchasedUnits],['Post-purchase stock rounding',q.roundPostPurchaseTotal?'Resulting LSS aboard rounded UP once to a whole number':'Not applied: no supply purchase'],['Rounding surplus aboard · LSS',q.purchaseSurplusUnits],['LSS after',q.afterUnits],['Days after',q.afterDays],['Internal LSS after',q.afterInternalUnits+' / '+q.internalCapacityUnits],['Life support cargo after · tons',q.afterCargoTons],['Basic supplies · unrounded Cr',q.basicSupplyCharge],['Cabins · unrounded Cr',q.cabinCharge],['High-service quality · unrounded Cr',q.highServiceCharge],...(q.luxuryServiceCharge&&q.luxuryServiceCharge!=='0'?[['Luxury-service quality - unrounded Cr',q.luxuryServiceCharge]]:[]),['Monetary rounding · Cr',q.priceRounding],['Total charged · Cr',q.amount]];
 details.push(['Pricing','Cabins and people are folded into one daily LSS price. All purchased LSS uses the same tariff.'],['Historical payments','Existing stock and receipts retained; no retroactive repricing or automatic credit.']);
 if(credit(q.comfortAmount)>0n)details.push(['Comfort provisions · Cr',q.comfortAmount],['Comfort note',q.comfortNote],['Comfort scope','Cost only; adds no LSS, endurance or cargo capacity.']);
 s.ship.lifeSupport=lifeSupport;
 note(s,'Ship expense · Life support refill',-credit(q.amount),{roundingStep:q.roundingStep,expense:{kind:'lifeSupportRefill',label:'Life support refill',worldId:s.actual,worldName:s.worlds[s.actual]?.name||s.actual,...q,details}});
 return q;
}

// Passenger acceptance keeps the saved manual complement separate and immutable.
export function recordPassengerSearch(s,event){
 if(event.world!==s.actual||s.worlds[s.actual]?.emptySpace)throw Error('Find passengers at the actual inhabited world.');
 s.events.push(structuredClone(event));s.latestPassengerSearchId=event.id;
 validatePassengerHistory(s);
}
export function configurePassengerCapacity(s,{reservedCabins,installedLowBerths}){
 if(!s.ship.accommodation)throw Error('Set up the existing people and cabins first.');
 const before=structuredClone(s.ship.accommodation.passengerCapacity??null);
 s.ship.accommodation.passengerCapacity={reservedCabins,installedLowBerths};
 validatePassengerHistory(s);
 s.events.push({id:uid(),label:'Passenger capacity settings audit',hours:s.hours,world:s.actual,beforeCapacity:before,afterCapacity:structuredClone(s.ship.accommodation.passengerCapacity)});
}
export function acceptPassengers(s,offerId,args={}){
 const search=latestPassengerSearch(s),offer=search?.offers.find(o=>o.offerId===offerId);
 return acceptPassengerOffer(s,search,offer,args);
}
export function acceptManualPassengers(s,event,args){
 if(event.label!=='Manual passenger terms audit'||!event.offers?.[0]?.audit?.reason?.trim())throw Error('Referee passenger terms require a reason.');
 s.events.push(structuredClone(event));
 return acceptPassengerOffer(s,event,event.offers[0],args);
}
function acceptPassengerOffer(s,search,offer,{count,cabinMode,serviceConfirmed=false,spaceConfirmed=false,populationException=''}={}){
 const offerId=offer?.offerId;
 if(!offer)throw Error('Passenger offer is no longer current. Search again.');
 assertWorld(s,offer.origin);
 if(s.worlds[offer.origin].emptySpace||s.worlds[offer.destination].emptySpace||jumpDistance(s.worlds[offer.origin],s.worlds[offer.destination])>s.ship.jump)throw Error('Choose a destination within one jump of the ship.');
 if(!Number.isSafeInteger(count)||count<1||count>passengerOfferRemaining(s,offer))throw Error('Choose a whole passenger count within remaining availability.');
 if(!s.ship.accommodation?.passengerCapacity)throw Error('Review passenger cabin and Low-berth capacity first.');
 if(['high','middle','luxury'].includes(offer.passageClass)&&!serviceConfirmed)throw Error('Confirm Steward service is available for these passengers.');
 if(cabinMode==='cargo'&&!spaceConfirmed)throw Error('Confirm this spare space has been fitted for Basic passengers.');
 const accepted=s.contracts.filter(c=>c.kind==='passenger'&&c.searchId===search.id).reduce((n,c)=>n+c.count,0),population=offer.audit.originPopulation;
 if(population!==null&&population!==undefined&&BigInt(accepted+count)>BigInt(population)&&!String(populationException).trim())throw Error('Passenger count exceeds the recorded origin population. Enter the exceptional referee circumstances.');
 const contract={kind:'passenger',id:uid(),offerId,searchId:search.id,passageClass:offer.passageClass,count,origin:offer.origin,destination:offer.destination,acceptedHours:s.hours,status:'accepted',fare:offer.fare,payment:String(up(mul(offer.fare,count),creditStep(s))),roundingStep:creditStep(s),cabinMode,serviceConfirmed:!!serviceConfirmed,spaceConfirmed:!!spaceConfirmed,populationException:String(populationException).trim(),audit:structuredClone(offer.audit)};
 const draft={...s,contracts:[...s.contracts,contract]};validatePassengerContract(draft,contract);validatePassengerHistory(draft);
 if(cmp(used(draft),s.ship.capacity)>0)throw Error('Passenger luggage or fitted Basic accommodation would exceed cargo capacity.');
 s.contracts.push(contract);
 s.events.push({id:uid(),label:'Passenger acceptance audit',hours:s.hours,world:s.actual,contract:structuredClone(contract),capacity:passengerCapacity(s)});
 return contract;
}
export function deliverPassengers(s,id){
 const c=s.contracts.find(c=>c.id===id&&c.kind==='passenger');if(!c||c.status!=='accepted')throw Error('Passenger booking is not awaiting delivery.');assertWorld(s,c.destination);
 c.status='delivered';c.deliveredHours=s.hours;c.payout=c.payment;
 note(s,'Passenger delivery',credit(c.payment),{contractId:c.id,count:c.count,passageClass:c.passageClass,paymentConvention:'Payment on explicit delivery; no automatic late penalty.'});
 s.events.push({id:uid(),label:'Passenger delivery audit',hours:s.hours,world:s.actual,contract:structuredClone(c)});
}

// Loss never invokes sale, claim, delivery or a bank entry.
export function removeCargo(s,draft){return applyCargoRemoval(s,draft,{reducePolicy,uid});}
function validateCargoLosses(s){
 for(const owner of [s.ship.accommodation,...s.contracts].filter(Boolean))for(const key of ['cargoLuggageLost','cargoLuggageRounding'])if(owner[key]!==undefined&&(typeof owner[key]!=='string'||cmp(owner[key],0)<0))throw Error('Invalid cargo luggage adjustment.');
 for(const c of s.contracts)if(c.cargoLosses!==undefined){
  if(c.kind==='passenger'||!Array.isArray(c.cargoLosses)||!c.cargoLosses.length||!['accepted','lost'].includes(c.status))throw Error('Invalid contract cargo loss.');
  for(const loss of c.cargoLosses)if(cmp(loss.removed,0)<=0||cmp(loss.remaining,0)<0||cmp(add(loss.remaining,loss.removed),loss.normalized)!==0||!Number.isSafeInteger(loss.hours)||loss.hours<0)throw Error('Invalid cargo loss record.');
 }
}

export function addRefereeTradeCargo(s,input){const lot=refereeTradeInput(input);addLot(s,lot,input.reason,false,{exactCost:true});}
export function addOtherCargo(s,input){return addOther(s,input,{uid});}
export function adjustOtherCargo(s,id,input){return adjustOther(s,id,input,{uid});}
export function sellOtherCargo(s,id,value){return sellOther(s,id,value,{uid,note});}

export function deleteOtherCargo(s,id,reason){return deleteOther(s,id,reason,{uid});}

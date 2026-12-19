import {stationSupportAvailable} from './station-life-support.mjs?v=lss-whole-days-20261108-1';
import {playerTradePrint,gmTradePrint,marketCsv,openTradePrint} from './trade-exports.mjs';
import {accountingRange,projectAccountingPeriod} from './accounting-period.mjs';
import {accountingSummaryHtml,accountingControlsHtml,accountingPdfControlsHtml} from './accounting-view.mjs';
import {accountingPrint} from './accounting-print.mjs';
import {localBrokerFeePercent} from './local-broker-fee.mjs?v=lss-whole-days-20261108-1';
import {projectCampaignPolitics,campaignTerritoryMarkup,campaignAllegiance} from './campaign-politics.mjs';
import {mountPoliticsEditor} from './campaign-politics-editor.mjs?v=lss-whole-days-20261108-1';
import {matchesBuyRetailFilter,matchesSellRetailFilter,buyOfferRetailLabel} from './buy-offer-filter.mjs?v=lss-whole-days-20261108-1';
import {campaignPlayerSnapshot,campaignPlayerMarketSnapshot,playerSnapshotForVisit} from './player-campaign-snapshot.mjs?v=lss-whole-days-20261108-1';
import {playerSnapshotUrl} from './player-snapshot-link.mjs?v=lss-whole-days-20261108-1';
import {createCargoRemovalSession} from './cargo-removal-session.mjs?v=lss-whole-days-20261108-1';
import {statusGaugeValues,fuelGaugeValues,lifeSupportGaugeValues} from './status-gauges.mjs?v=lss-whole-days-20261108-1';
import {prepareContactSearchResult,marketAvailabilityRecord,tradeCodeLabel} from './contact-search-result.mjs?v=lss-whole-days-20261108-1';
import {prepareMarketOfferOverride,applyMarketOfferOverride} from './market-offer.mjs?v=lss-whole-days-20261108-1';
import {prepareInsuranceTerms} from './insurance-terms.mjs?v=lss-whole-days-20261108-1';
import {preparePurchaseAmounts} from './purchase-amounts.mjs?v=lss-whole-days-20261108-1';
import {prepareSaleLine} from './sale-line.mjs?v=lss-whole-days-20261108-1';
import {APP_BUILD,createDebugLog} from './debug-log.mjs?v=lss-whole-days-20261108-1';
import {dashboardPanel} from './dashboard-view.mjs?v=lss-whole-days-20261108-1';
import {recordWorldOverride,revertWorldField,worldFieldRevertEligibility,worldChangeFields,worldFieldValue,isWorldChangeAudit} from './world-change-history.mjs?v=lss-whole-days-20261108-1';
import {createCampaignController} from './campaign-controller.mjs?v=lss-whole-days-20261108-1';
import {ruleInfo,referenceIndex,REFERENCE_VERSION} from './rule-references.mjs?v=lss-whole-days-20261108-1';
import {mountRulePopover,replaceReferenceContent} from './rule-popover.mjs?v=lss-whole-days-20261108-1';
import {escapeHtml,moneyHtml} from './display.mjs?v=lss-whole-days-20261108-1';
import {normalizeAmount,normalizeAmountFields} from './form-values.mjs?v=lss-whole-days-20261108-1';
import {contactSearchStatus,contactSearchPeriod,contactSearchRule,prepareContactSearchOutcome} from './contact-search.mjs?v=lss-whole-days-20261108-1';
import {createPassengerUI} from './passenger-ui.mjs?v=lss-whole-days-20261108-1';
import {passengerShip,passengerTotals,passengerSpace,passengerCapacity} from './passengers.mjs?v=lss-whole-days-20261108-1';
import {advancePaymentDate,recordedPaymentDate} from './payment-schedule.mjs?v=lss-whole-days-20261108-1';
import {configureMortgage,mortgageStatus} from './mortgage.mjs?v=lss-whole-days-20261108-1';
import {configureMaintenance,maintenanceStatus} from './maintenance.mjs?v=lss-whole-days-20261108-1';
import {createServicePanels} from './service-panels.mjs?v=lss-whole-days-20261108-1';
import {cargoHoldPanel,purchaseFacts} from './cargo-hold.mjs?v=lss-whole-days-20261108-1';
import {cargoManagementPanel} from './cargo-management.mjs?v=lss-whole-days-20261108-1';
import {createExpensePanels,crewBenefitFields} from './expense-panels.mjs?v=lss-whole-days-20261108-1';
import {activeCrew,crewFund} from './crew-benefits.mjs?v=lss-whole-days-20261108-1';
import {currentJumpAttempt} from './jump-attempts.mjs';
import {mountSettingsLayout,syncSettingsControls,stepSetting} from './settings-layout.mjs?v=lss-whole-days-20261108-1';
import {configureFuel,fuelCapacities,bladderSpace,validateFuel,jumpFuel} from './fuel.mjs?v=lss-whole-days-20261108-1';
import {refillQuote,supportStock,supportCargo,supportDisplay,supportCostBasis,anchorSupport,configureSupport} from './life-support.mjs?v=lss-whole-days-20261108-1';
import {playerBriefing} from './player-briefing.mjs?v=lss-whole-days-20261108-1';
import {campaignReport} from './report.mjs?v=lss-whole-days-20261108-1';
import {up,creditStep,roundExisting} from './rounding.mjs?v=lss-whole-days-20261108-1';
import {tiers,luggageAllowance,occupants,passengerLuggage,manualLuggage,serviceRate,serviceLabel,roomCounts,roomTotal,personMonthlyRate,personRate,refillPersonRate} from './accommodation.mjs?v=lss-whole-days-20261108-1';
import * as A from './amounts.mjs';
import {parseDate,displayDate} from './calendar.mjs';
import * as R from './rules.mjs?v=lss-whole-days-20261108-1';
import * as S from './state.mjs?v=lss-whole-days-20261108-1';
import {latestMailCheck,recordMailCheck,mailCheckHistoryStatus} from './mail-history.mjs?v=mail-history-1';
import * as E from './expenses.mjs?v=lss-whole-days-20261108-1';
import {planetInformation,worldSheetURL} from './planet-info.mjs?v=lss-whole-days-20261108-1';
import {worldMapFacts,publishedWorldBody,worldSymbols,selectedWorldHex,mapKeyMarkup} from './world-symbols.mjs?v=lss-whole-days-20261108-1';
import * as M from './map.mjs?v=lss-whole-days-20261108-1';
import {MAP_GEOMETRY,setMapGeometry,visibleMapWorlds} from './map-geometry.mjs?v=map-first-1';
import {camera,viewportTiles,MapAreaCache} from './map-viewport.mjs?v=map-first-1';
import {MIN_MAP_ZOOM,MAX_MAP_ZOOM,MAP_ZOOM_STEP,nextMapZoom,mapLevel,showSubsectorNames,MapOverviewCache,overviewMarkup,mapTerritories} from './map-overview.mjs?v=lss-whole-days-20261108-1';
import {readPoliticalTerritory,savePoliticalTerritory} from './map-preferences.mjs';
import {createGlobalWorldSearch} from './global-world-search.mjs?v=lss-whole-days-20261108-1';
import {createWorldPicker,rememberWorld} from './world-picker.mjs?v=lss-whole-days-20261108-1';
import {isFleet,validateImport} from './fleet.mjs?v=lss-whole-days-20261108-1';
import {Store,KEY,SaveNotCommittedError,SaveCommittedPublicationError} from './persistence.mjs?v=lss-whole-days-20261108-1';
const $=id=>document.getElementById(id),esc=escapeHtml;
const ROOT='https://github.com/OwlsNestNH/Traveller-Tools/blob/main/tools/trade-route-calculator/';
let inputRounding=[];
let historyFilter='All';
let accountingPeriod={mode:'all'},accountingDraft={from:'',to:''},accountingAppliedDates={from:'',to:''},accountingError='',accountingDetail=false;
let routeDraft=null;
let clearRouteWriteOperation=null,clearRouteSaveOperation=null,clearRouteWriteEpoch=0;
let plannedRouteWriteOperation=null,plannedRouteSaveOperation=null,plannedRouteWriteEpoch=0,routePlanOperation=null;
// Monetary text is also used directly in HTML; keep even invalid historic values inert.
const money=moneyHtml,field=(name,label,value='',type='text',extra='',unit=null)=>{if(unit!==null&&!['credits','tons'].includes(unit))throw Error('Unknown field rounding unit: '+unit);if(unit){type='number';extra=extra.replace(/step="[^"]*"/g,'').replace(/min="0\.0[0-9]*"/g,'min="0"')+' step="1"';}return `<label class="field">${esc(label)}<input name="${name}" type="${type}" value="${esc(value)}" ${unit?'data-round="'+unit+'" data-round-label="'+esc(label)+'"':''} ${extra}></label>`;};

const select=(name,label,options,value)=>`<label class="field">${esc(label)}<select name="${name}">${options.map(([v,t])=>`<option value="${esc(v)}" ${String(v)===String(value)?'selected':''}>${esc(t)}</option>`).join('')}</select></label>`;
const check=(name,label,value=false)=>`<label class="check"><input type="checkbox" name="${name}" ${value?'checked':''}>${esc(label)}</label>`;
const btn=(label,action,arg='',mutate=false,cls='')=>`<button class="${cls}" data-action="${action}" data-arg="${esc(arg)}" ${mutate?'data-mutate':''}>${esc(label)}</button>`;
const empty=text=>`<div class="empty">${text}</div>`,panel=(title,body,actions='')=>`<section class="panel"><div class="panel-head"><h2>${title}</h2><div class="row">${actions}</div></div>${body}</section>`;
let playerVisit=null,displayedShipId=null,fleetOperationSession=null;
const saleQuotes=new Map();
const saleTaxDice=new Map();
// Unsaved Sell quantities belong to this campaign revision only.
const saleQuantities=new Map();
let saleQuantityCampaign=null,saleQuantityRevision=null;
let editSale=null;
let mapLoadTimer=0,mapPaintFrame=0;
function scheduleMapPaint(){if(!mapDrag&&!mapPaintFrame)mapPaintFrame=requestAnimationFrame(()=>{mapPaintFrame=0;paintMap();});}
const mapAreas=new MapAreaCache(tile=>M.nearby(tile,12),scheduleMapPaint);
const mapOverview=new MapOverviewCache(()=>M.sectors(),(name,options)=>M.sectorOverview(name,options),scheduleMapPaint);
let showHexes=true,showUwp=true,showTerritories=readPoliticalTerritory(),mapZoom=1,mapZoomFrame=0,mapPan={x:0,y:0},mapAnchor=null,mapDrag=null,suppressMapClick=false;
let core,mp,decisions,state=S.initial(),store,known={},view=null,tab='Overview',snapshotId=null,marketFilter='active',marketSearch='',tradeSide='buy',hideHighPrices=false,hideLowSalePrices=false,marketExpanded=false,supplierOpen=false,supplierDraft=null,cargoSearch='',cargoSort='name',cargoRemovalMode=false,selected=new Set(),contractDrafts=[],mailCheck=null,mailPanelOpen=false,mailAcceptedDetailsOpen=true,modalRevision=0,modalGeneration=0,previewSale=null;
const campaignWrites=createCampaignController({getState:()=>state,getStore:()=>store,getKnownWorlds:()=>known,getRounding:()=>inputRounding});
const cargoRemoval=createCargoRemovalSession({
 getState:()=>state,readSaved:()=>store.read(),
 save:draft=>act('Cargo removal',s=>S.removeCargo(s,draft),draft.revision,{announce:false}),
 onBusy:()=>document.querySelectorAll('button,input,select,textarea').forEach(el=>el.disabled=true),
 onComplete:()=>{render();message('Cargo changes saved. No sale, delivery or payment was recorded.');},
 onFailure:()=>render(),
 onUnknown:error=>{requireCampaignReload(error,'Cargo save outcome needs verification. Reload and check History before making this change again.','cargo-removal-save');render();}
});
let cargoHoldOpen=false;
// Expanded navigation is a local view, never part of the campaign or backup.
let mapExpanded=false,mapRestorePanel=null;
function showOverviewPanels(){worldNearbyRequest=null;mapExpanded=false;mapRestorePanel=null;tab='Overview';}
const passengers=createPassengerUI({getState:()=>state,getCore:()=>core,getWorld:world,getWorlds:()=>({...known,...state.worlds}),getView:viewed,modal,act,render,message,completion:{open:openPassengerWrite},S,R,M});
const stockServices=createServicePanels({document,redesignedSupport:true,getState:()=>state,isEditable:()=>!!store?.editable&&!campaignReloadRequired,commit:act,render,showOverview:showOverviewPanels,message,onTerminalFailure:(error,guidance)=>{requireCampaignReload(error,guidance,'service-save');message(guidance,true);},nextJumpFuel:s=>{const to=s.worlds[s.route[s.routeIndex+1]];if(!to)return null;const q=jumpFuel(s.ship,M.distance(s.worlds[s.actual],to));return q?Math.max(0,q.tons-q.before):null;}});
const expenseRouteKey='traveller-expense-receipt-route';
function rememberExpenseRoute(route){try{if(route?.receiptId)sessionStorage.setItem(expenseRouteKey,JSON.stringify(route));else sessionStorage.removeItem(expenseRouteKey);}catch{/* View preference is optional; the ledger remains authoritative. */}}
const expenseServices=createExpensePanels({document,getState:()=>state,isEditable:()=>!!store?.editable&&!campaignReloadRequired,commit:act,render,showOverview:showOverviewPanels,message,manageCrew,onDiagnostic:error=>recordSaveDebugError(error,'expense-save'),onTerminalFailure:(error,guidance,report)=>{requireCampaignReload(error,guidance,'expense-save');if(report())message(guidance,true);},onComplete:syncMailCheck,canRetry:campaign=>JSON.stringify(store.read())===JSON.stringify(campaign),captureContext:()=>{const owner={tab,view,modal:activeModal,generation:modalGeneration,mapExpanded,cargoHoldOpen};return ()=>tab===owner.tab&&view===owner.view&&activeModal===owner.modal&&modalGeneration===owner.generation&&mapExpanded===owner.mapExpanded&&cargoHoldOpen===owner.cargoHoldOpen;},openService:kind=>kind==='fuel'?refuelShortcut():refillSupport(),showSettings:kind=>{services.close({render:false});tab='Settings';settingsOpenGroups.set(kind,true);render();document.querySelector('[data-settings-group="'+kind+'"]')?.scrollIntoView({block:'start'});},onNavigate:rememberExpenseRoute});
// Switching a service has the same semantics as Back: discard only its local
// unfinished draft. Recorded payments live in the campaign ledger, not the view.
const services={
 active:()=>stockServices.active()||expenseServices.active(),
 visible:()=>stockServices.visible()||expenseServices.active(),
 selected:()=>stockServices.kind()||(expenseServices.active()?'expenses':null),
 committing:()=>stockServices.committing()||expenseServices.committing(),
 token:()=>stockServices.token(),
 panel:()=>expenseServices.active()?expenseServices.panel():stockServices.panel(),
 route:()=>expenseServices.route(),
 open(kind,options){if(accountsBusy())return false;if(this.committing())throw Error('Wait for this payment to finish saving.');inputRounding=[];if(['fuel','support'].includes(kind)){stockServices.open(kind);expenseServices.close({render:false});rememberExpenseRoute(null);cargoHoldOpen=false;render();}else{expenseServices.open(kind,options);stockServices.close({render:false});cargoHoldOpen=false;render();}},
 close(options={}){if(cargoRemoval.pending||plannedRouteBusy()||clearRouteBusy()||accountsBusy()||this.committing())return;inputRounding=[];stockServices.close({render:false});expenseServices.close({render:false});if(options.render!==false)render();},
 sync(){stockServices.sync();expenseServices.sync();},
 syncControls(){stockServices.syncControls();expenseServices.syncControls();},
 async action(name,arg,token){if(name?.startsWith('expense-'))return expenseServices.action(name,arg);return stockServices.action(name,arg,token);}
};
function manageCrew(mode,id){
 const member=crewFund(state.ship).members.find(row=>row.id===id&&row.status==='aboard');
 if(mode!=='add'&&!member)throw Error('That crew member is no longer aboard.');
 const departure=mode==='left'||mode==='died',name=member?.name??'';
 const title=departure?'Record crew '+(mode==='died'?'death':'departure'):mode==='add'?'Add crew member':'Edit crew member';
 const body=departure
  ?auditFacts([['Crew member',name],['Reserved benefit',money(member.balance)],['Settlement',mode==='died'?'Return to the ship bank':'Pay out from the benefit fund']])+'<p class="help">'+(mode==='died'?'The reserved amount is credited back to the ship bank.':'The benefit was already set aside, so the ship bank is not charged again.')+' This does not change the separate life-support headcount.</p>'
  :field('crewName','Crew member',name,'text','required maxlength="100"')+field('crewMonthly','Salary · Cr per 4 weeks',member?.monthly??'0','number','required min="0" step="1"');
 return modal(title,body,async(f,current)=>{
  expenseServices.close({render:false});
  await act(title,s=>departure?S.settleCrewBenefit(s,{id,outcome:mode}):S.saveCrewMember(s,{id,name:f.get('crewName'),monthly:f.get('crewMonthly')}));
  if(current())expenseServices.open('salary',{fresh:true});
 },departure?'Confirm '+(mode==='died'?'death':'departure'):'Save crew member',true,{awaitSave:true,saveName:'Crew benefit roster',saveContext:'crew-benefit-save'});
}
function restoreExpenseReceipt(){try{const route=JSON.parse(sessionStorage.getItem(expenseRouteKey)||'null');if(route?.receiptId&&state.ledger.some(entry=>entry.id===route.receiptId&&entry.expense?.kind===route.kind))services.open(route.kind,{receiptId:route.receiptId});else rememberExpenseRoute(null);}catch{rememberExpenseRoute(null);}}
const debugLog=createDebugLog(),debugErrors=debugLog.entries;
const DEV_CHANGES=[
 {date:'2026-10-06',change:'Added configurable maximum commodity base retail price for speculative trade.'},
 {date:'2026-10-06',change:'Added optional RAW base-price exception for illegal goods.'},
 {date:'2026-10-06',change:'Pricing audits now show RAW base retail, effective base retail, cap and exception status.'},
 {date:'2026-10-06',change:'Added temporary Dev Tools diagnostics, validation, error log, copy report and debug-link sharing.'}
];
function world(id){return state.worlds[id]||known[id]||mapAreas.worlds[id];}function good(id){return core.commodities.find(g=>g.id===id);}function ctx(id){return R.context(world(id),core);}function viewed(){return world(view||state.actual);}function actual(){return world(state.actual);}function partyKey(id,name){return id+'|'+name.trim().toLowerCase();}
function message(text,error=false){$('message').textContent=text;$('message').className='visible'+(error?' error':'');}
function recordDebugError(error,context='runtime',metadata={}){
 // Diagnostics are optional observers and must never interrupt recovery.
 try{return debugLog.record(error,context,{action:context,screen:tab,...metadata});}catch{}
}
function recordSaveDebugError(error,context,owner){
 try{return recordDebugError(error,context,{newOccurrence:true,screen:owner?.session?.debugScreen||({ 'settings-save':'Settings','accounts-save':'Accounts','undo-save':'History','expense-save':'Overview' }[context])||'Unknown'});}catch{}
}
function safely(fn){return async(...args)=>{const screen=tab;try{return await fn(...args);}catch(e){recordDebugError(e,fn?.name||'action',{screen});message(e.message,true);}};}

function optionalRuleFootnote(kind){return '<p class="help rule-footnote">'+(kind==='insurance'?'Insurance':'Taxes')+' · Optional adaptation '+ruleInfo(kind)+' <a href="'+ROOT+'OPTIONAL_RULES.md" target="_blank" rel="noopener">Approved adaptations and interpretations</a>.</p>';}
function roundingFootnote(changes=[],step=creditStep(state)){return '<p class="help rule-footnote">Rounding '+ruleInfo('rounding')+' · Credits round up to '+(step===100?'the next Cr100':'whole Credits')+'; tons round up to whole tons. Exact intermediate calculations and proportional cost allocations are retained.'+(changes.length?' '+changes.map(c=>esc(c.label)+': '+esc(c.before)+' → '+esc(c.after)).join('; ')+'.':'')+'</p>';}
function normaliseFields(form){if(form===$('modal-form')&&accountsWriteOperation?.session===activeModal&&accountsBusy())return false;normalizeAmountFields(form.querySelectorAll('[data-round]'),{creditStep:creditStep(state),rounding:inputRounding});if(form===$('modal-form')&&$('rounding-input-note'))replaceReferenceContent($('rounding-input-note'),roundingFootnote(inputRounding));}
function roundingPreview(){const draft=structuredClone(state),changes=roundExisting(draft);let error='';try{S.validate(draft);}catch(e){error=e.message;}modal('Preview rounding',`<p>Round current bank, cargo quantities and values, cargo capacity, luggage, market offers, accepted contracts and saved monthly costs. Future Credit entries and charges will round up to Cr100. Historical transactions, insurance contract terms and original audits stay unchanged.</p>${table(['Value','Before','After'],changes.map(c=>`<tr><td>${esc(c.label)}</td><td class="number">${esc(c.before)}</td><td class="number">${esc(c.after)}</td></tr>`))}${roundingFootnote([],100)}${error?'<p class="notice">Cannot apply: '+esc(error)+' Adjust cargo or capacity first.</p>':'<p>One undo restores all these changes.</p>'}`,error?null:()=>act('Round Credits to 100 and tons to whole',s=>S.applyRounding(s)),'Apply rounding',true,{annotateRounding:false,debugAction:'rounding-apply'});}
let activeModal=null;
let undoOperation=null;
let settingsOperation=null;
let worldWriteOperation=null,worldNearbyRequest=null;
let timeWriteOperation=null;
let saleWriteOperation=null,saleWriteEpoch=0;
let purchaseWriteOperation=null,purchaseWriteEpoch=0;
let insuranceWriteOperation=null,insuranceWriteEpoch=0;
let contactSearchWriteOperation=null,contactSearchWriteEpoch=0;
let contractOfferWriteOperation=null,contractOfferWriteEpoch=0;
let contractLifecycleWriteOperation=null,contractLifecycleWriteEpoch=0;
let passengerWriteOperation=null,passengerWriteEpoch=0;
let accountsWriteOperation=null,accountsSaveOperation=null,accountsWriteEpoch=0;
let replacementReview=null,importRead=null,campaignPublicationEpoch=0,editingLossEpoch=0;
let jumpPreparation=null;
let campaignReloadRequired=false,campaignReloadMessage='';
let suspendedSettings=null;
let modalPointerClick=null,modalTransitionClick=null;
function resetModalPointerGesture(){modalPointerClick=null;modalTransitionClick=null;}
function preserveModalPointerGesture(){
 const previous=modalPointerClick||modalTransitionClick,now=Date.now();
 modalTransitionClick=previous&&now>=previous.at&&now-previous.at<=750?previous:null;modalPointerClick=null;
}
function captureModalClick(e){
 const dialog=$('modal'),now=Date.now(),previous=modalTransitionClick;
 if(accountsBusy()&&dialog.contains(e.target)&&e.target.closest?.('summary')){e.preventDefault();e.stopImmediatePropagation();return true;}
 // One double-click must not cross into a replacement confirmation or the
 // underlying page. Fresh clicks, keyboard actions and ordinary repeated
 // controls remain available; only the original pointer gesture is consumed.
 if(previous&&e.detail>1&&e.button===previous.button&&e.pointerId===previous.pointerId&&now>=previous.at&&now-previous.at<=750&&Math.abs(e.clientX-previous.x)<=4&&Math.abs(e.clientY-previous.y)<=4){
  e.preventDefault();e.stopImmediatePropagation();return true;
 }
 modalTransitionClick=null;
 const button=e.target.closest?.('button');
 const purchase=button?.dataset?.action==='buy',takeover=button?.id==='takeover';
 modalPointerClick=e.detail>0&&e.button===0&&(purchase||takeover||dialog.open&&['modal-submit','modal-cancel','modal-close'].includes(button?.id)&&dialog.contains(button))?{at:now,x:e.clientX,y:e.clientY,button:e.button,pointerId:e.pointerId,purchase}:null;
 return false;
}
function suspendSettingsForm(){const form=$('settings-form');if(!form)return;captureSettingsDisclosures();const placeholder=document.createElement('div');placeholder.style.height=form.getBoundingClientRect().height+'px';form.replaceWith(placeholder);suspendedSettings={form,placeholder};}
function restoreSettingsForm(){const retained=suspendedSettings;suspendedSettings=null;if(retained?.placeholder.isConnected){retained.placeholder.replaceWith(retained.form);updateSettingsForm(retained.form);}}

function modalCurrent(session){return activeModal===session&&!session.cancelled&&$('modal').open&&(!session.mutates||store?.editable);}
function syncModalSubmit(){
 const session=activeModal;if(!session)return;
 $('modal-submit').disabled=session.busy||session.terminal||!session.valid||session.cancelled||!!session.saleOwner?.reviewInvalid||(session.mutates&&(!store?.editable||campaignReloadRequired));
 if((['sale-save','purchase-save','insurance-save','contact-search-save','contract-offer-save','contract-lifecycle-save','passenger-save'].includes(session.saveContext)||session.contactSearchGuard)&&activeModal!==session)return;
 // Readonly fields remain in FormData; disabled fields would drop elapsed hours.
 if(session.jumpCommit){const hours=$('modal-form').elements.namedItem('hours');if(hours)hours.readOnly=session.busy||session.terminal||session.cancelled||!store?.editable;}
 const pending=session.awaitSave&&session.busy;
 if($('modal-cancel'))$('modal-cancel').disabled=pending;
 if((['sale-save','purchase-save','insurance-save','contact-search-save','contract-offer-save','contract-lifecycle-save','passenger-save'].includes(session.saveContext)||session.contactSearchGuard)&&activeModal!==session)return;
 if($('modal-close'))$('modal-close').disabled=pending;
}
function closeModal(){
 if(activeModal?.awaitSave&&activeModal.busy||accountsWriteOperation?.handoff&&!accountsWriteOperation.invalidated)return false;
 const routePlanOwner=routePlanOperation?.session&&routePlanOperation.session===activeModal?routePlanOperation:null;
 if(routePlanOwner)invalidateRoutePlanOperation(false,routePlanOwner);
 const plannedOwner=plannedRouteWriteOperation?.session&&plannedRouteWriteOperation.session===activeModal?plannedRouteWriteOperation:null;
 if(plannedOwner){const generation=modalGeneration;invalidatePlannedRouteWriteOperation(false,plannedOwner);if(activeModal!==plannedOwner.session||modalGeneration!==generation)return false;}
 const clearOwner=clearRouteWriteOperation?.session&&clearRouteWriteOperation.session===activeModal?clearRouteWriteOperation:null;
 if(clearOwner){const generation=modalGeneration;invalidateClearRouteWriteOperation(false,clearOwner);if(activeModal!==clearOwner.session||modalGeneration!==generation)return false;}
 const accountsOwner=accountsWriteOperation?.session===activeModal?accountsWriteOperation:null;
 if(accountsOwner){const generation=modalGeneration;invalidateAccountsWriteOperation(!accountsOwner.session?.terminal&&(accountsOwner.closingGeneration!==generation+1||campaignReloadRequired),accountsOwner);if(activeModal!==accountsOwner.session||modalGeneration!==generation)return false;}
 const passengerOwner=passengerWriteOperation?.session&&passengerWriteOperation.session===activeModal?passengerWriteOperation:null,lifecycleOwner=contractLifecycleWriteOperation?.session&&contractLifecycleWriteOperation.session===activeModal?contractLifecycleWriteOperation:null,saleOwner=saleWriteOperation?.session===activeModal?saleWriteOperation:null,purchaseOwner=purchaseWriteOperation?.session===activeModal?purchaseWriteOperation:null,insuranceOwner=insuranceWriteOperation?.session===activeModal?insuranceWriteOperation:null,contactOwner=contactSearchWriteOperation?.session===activeModal?contactSearchWriteOperation:null,contractOwner=contractOfferWriteOperation?.session&&contractOfferWriteOperation.session===activeModal?contractOfferWriteOperation:null,generation=modalGeneration;
 if(passengerOwner){
  invalidatePassengerWriteOperation(passengerOwner.closingGeneration!==generation+1||campaignReloadRequired,passengerOwner);
  if(activeModal!==passengerOwner.session||modalGeneration!==generation)return false;
 }
 if(lifecycleOwner){
  invalidateContractLifecycleWriteOperation(lifecycleOwner.closingGeneration!==generation+1||campaignReloadRequired,lifecycleOwner);
  if(activeModal!==lifecycleOwner.session||modalGeneration!==generation)return false;
 }
 if(contractOwner){
  invalidateContractOfferWriteOperation(contractOwner.closingGeneration!==generation+1||campaignReloadRequired,contractOwner);
  if(activeModal!==contractOwner.session||modalGeneration!==generation)return false;
 }
 if(contactOwner){
  invalidateContactSearchWriteOperation(contactOwner.closingGeneration!==generation+1||campaignReloadRequired,contactOwner);
  if(activeModal!==contactOwner.session||modalGeneration!==generation)return false;
 }
 if(saleOwner){
  invalidateSaleWriteOperation(saleOwner.closingGeneration!==generation+1||campaignReloadRequired);
  if(activeModal!==saleOwner.session||modalGeneration!==generation)return false;
 }
 if(purchaseOwner){
  invalidatePurchaseWriteOperation(purchaseOwner.closingGeneration!==generation+1||campaignReloadRequired);
  if(activeModal!==purchaseOwner.session||modalGeneration!==generation)return false;
 }
 if(insuranceOwner){
  invalidateInsuranceWriteOperation(insuranceOwner.closingGeneration!==generation+1||campaignReloadRequired);
  if(activeModal!==insuranceOwner.session||modalGeneration!==generation)return false;
 }
 if(settingsOperation?.session&&settingsOperation.session===activeModal)invalidateSettingsOperation();if(worldWriteOperation?.session===activeModal)invalidateWorldWriteOperation();if(timeWriteOperation?.session&&timeWriteOperation.session===activeModal)invalidateTimeWriteOperation(timeWriteOperation.closingGeneration!==modalGeneration+1||campaignReloadRequired);
 preserveModalPointerGesture();activeModal=null;modalGeneration++;$('modal').close();
 if((routePlanOwner||plannedOwner||clearOwner||saleOwner||purchaseOwner||insuranceOwner||contactOwner||contractOwner||lifecycleOwner||passengerOwner||accountsOwner)&&(activeModal||modalGeneration!==generation+1))return false;
 $('modal-body').innerHTML='';
 if((routePlanOwner||plannedOwner||clearOwner||saleOwner||purchaseOwner||insuranceOwner||contactOwner||contractOwner||lifecycleOwner||passengerOwner||accountsOwner)&&(activeModal||modalGeneration!==generation+1))return false;
 restoreSettingsForm();
}
function requireCampaignReload(error,guidance,context){
 // A terminal save outcome survives subsequent role callbacks and dialogs.
 // Set both application and provider guards before yielding can render/throw.
 campaignReloadRequired=true;campaignReloadMessage=guidance;
 store.reloadRequired=true;store.editable=false;
 try{store.yield();}catch(roleError){recordDebugError(roleError,context+'-read-only');}
 recordDebugError(error,context);
 $('save-status').textContent=guidance;$('save-status').className='readonly';$('takeover').disabled=true;$('takeover').hidden=true;
}
function terminalModalSaveFailure(session,error,report=()=>true){
 // Ownership, not modalCurrent(), survives yield's read-only/cancelled status.
 // A known saved write must never be offered again; an unknown result is also
 // unsafe to retry until a real reload establishes the authoritative campaign.
 const committed=error?.code==='SAVE_COMMITTED_PUBLICATION_FAILED'&&error.committed===true&&Number.isSafeInteger(error.revision);
 const name=session.saveName||'Deposit',lower=name.toLowerCase();
 const guidance=session.saveContext==='campaign-replace'?(committed?'Campaign replacement saved, but the display could not update. Reload and verify which campaign is saved before replacing again.':'The campaign replacement save outcome could not be confirmed. Reload and verify which campaign is saved before replacing again.'):(committed?name+' saved, but the display could not update. Reload this page before continuing; do not record this '+lower+' again.':'The '+lower+' save outcome could not be confirmed. Reload this page and check History before trying again.');
 session.terminal=true;session.cancelled=true;
 requireCampaignReload(error,guidance,session.saveContext||'deposit-save');
 if(activeModal===session&&$('modal').open){$('modal-error').textContent=guidance;if(activeModal===session&&$('modal').open)$('modal-cancel').textContent='Close';}
 if(report())message(guidance,true);
}
// Display titles are presentation only. Callers declare review/footnote behavior.
function modal(title,body,submit,label='Save',mutates=true,{retainRounding=false,insurance=false,tax=false,annotateRounding=true,awaitSave=false,debugAction=null,saveName='Deposit',saveContext='deposit-save',insuranceOwner=null,contactSearchOwner=null,contactSearchGuard=null,contractOfferOwner=null,contractLifecycleOwner=null,passengerOwner=null,constructionGuard=null}={}){
 contactSearchGuard??=constructionGuard;
 if(cargoRemoval.pending||plannedRouteBusy()&&saveContext!=='planned-route-save')return false;
 if(routePlanOperation?.session&&routePlanOperation.session===activeModal)invalidateRoutePlanOperation(false);
 if(plannedRouteWriteOperation?.session&&plannedRouteWriteOperation.session===activeModal){const previous=activeModal,generation=modalGeneration;invalidatePlannedRouteWriteOperation(false);if(activeModal!==previous||modalGeneration!==generation)return false;}
 if(clearRouteBusy()&&saveContext!=='clear-route-save')return false;
 if(clearRouteWriteOperation?.session&&clearRouteWriteOperation.session===activeModal){const previous=activeModal,generation=modalGeneration;invalidateClearRouteWriteOperation(false);if(activeModal!==previous||modalGeneration!==generation)return false;}
 if(accountsWriteOperation?.pending&&!accountsWriteOperation.invalidated||accountsWriteOperation?.handoff&&!accountsWriteOperation.invalidated)return false;
 if(accountsWriteOperation?.session&&accountsWriteOperation.session===activeModal){const previous=activeModal,generation=modalGeneration;invalidateAccountsWriteOperation();if(activeModal!==previous||modalGeneration!==generation)return false;}
 if(contractOfferOwner&&!contractOfferWriteEntryCurrent(contractOfferOwner))return false;if(contractLifecycleOwner&&!contractLifecycleWriteEntryCurrent(contractLifecycleOwner))return false;if(passengerOwner&&!passengerWriteEntryCurrent(passengerOwner))return false;
 if(passengerWriteOperation?.pending&&!passengerWriteOperation.invalidated)return false;if(contractLifecycleWriteOperation?.pending&&!contractLifecycleWriteOperation.invalidated)return false;if(contractOfferWriteOperation?.pending&&!contractOfferWriteOperation.invalidated)return false;
 if(insuranceOwner&&!insuranceWriteEntryCurrent(insuranceOwner))return false;
 if(contactSearchOwner&&!contactSearchWriteEntryCurrent(contactSearchOwner)||contactSearchGuard&&!contactSearchGuard())return false;if(contractOfferOwner&&!contractOfferWriteEntryCurrent(contractOfferOwner))return false;if(contractLifecycleOwner&&!contractLifecycleWriteEntryCurrent(contractLifecycleOwner))return false;if(passengerOwner&&!passengerWriteEntryCurrent(passengerOwner))return false;
 if(contactSearchWriteOperation?.pending&&!contactSearchWriteOperation.invalidated)return false;
 if(insuranceWriteOperation?.pending&&!insuranceWriteOperation.invalidated)return false;
 if(activeModal?.awaitSave&&activeModal.busy||worldWriteOperation?.pending&&!worldWriteOperation.invalidated||saleWriteOperation?.pending&&!saleWriteOperation.invalidated||purchaseWriteOperation?.pending&&!purchaseWriteOperation.invalidated)return false;
 if(timeWriteOperation?.pending&&!timeWriteOperation.invalidated&&!(!timeWriteOperation.session&&!submit&&saveContext==='time-save'))return false;
 worldNearbyRequest=null;
 if(passengerWriteOperation?.session&&passengerWriteOperation.session===activeModal){
  const previous=activeModal,generation=modalGeneration;invalidatePassengerWriteOperation();
  if(activeModal!==previous||modalGeneration!==generation)return false;
 }
 if(contractLifecycleWriteOperation?.session&&contractLifecycleWriteOperation.session===activeModal){
  const previous=activeModal,generation=modalGeneration;invalidateContractLifecycleWriteOperation();
  if(activeModal!==previous||modalGeneration!==generation)return false;
 }
 if(contractOfferWriteOperation?.session&&contractOfferWriteOperation.session===activeModal){
  const previous=activeModal,generation=modalGeneration;invalidateContractOfferWriteOperation();
  if(activeModal!==previous||modalGeneration!==generation)return false;
 }
 if(contactSearchWriteOperation?.session===activeModal){
  const previous=activeModal,generation=modalGeneration;invalidateContactSearchWriteOperation();
  if(activeModal!==previous||modalGeneration!==generation)return false;
 }
 if(contactSearchOwner&&!contactSearchWriteEntryCurrent(contactSearchOwner)||contactSearchGuard&&!contactSearchGuard())return false;if(contractOfferOwner&&!contractOfferWriteEntryCurrent(contractOfferOwner))return false;if(contractLifecycleOwner&&!contractLifecycleWriteEntryCurrent(contractLifecycleOwner))return false;if(passengerOwner&&!passengerWriteEntryCurrent(passengerOwner))return false;
 if(insuranceWriteOperation?.session===activeModal)invalidateInsuranceWriteOperation();
 if(insuranceOwner&&!insuranceWriteEntryCurrent(insuranceOwner))return false;
 if(contactSearchOwner&&!contactSearchWriteEntryCurrent(contactSearchOwner)||contactSearchGuard&&!contactSearchGuard())return false;if(contractOfferOwner&&!contractOfferWriteEntryCurrent(contractOfferOwner))return false;if(contractLifecycleOwner&&!contractLifecycleWriteEntryCurrent(contractLifecycleOwner))return false;if(passengerOwner&&!passengerWriteEntryCurrent(passengerOwner))return false;
 if(saleWriteOperation?.session===activeModal)invalidateSaleWriteOperation();
 if(purchaseWriteOperation?.session===activeModal){const previous=activeModal,generation=modalGeneration;invalidatePurchaseWriteOperation();if(activeModal!==previous||modalGeneration!==generation)return false;}
 if(worldWriteOperation?.session===activeModal)invalidateWorldWriteOperation();if(timeWriteOperation?.session&&timeWriteOperation.session===activeModal)invalidateTimeWriteOperation();
 if(settingsOperation?.pending&&!settingsOperation.invalidated&&!(settingsOperation.inline&&!settingsOperation.session&&!submit&&saveContext==='settings-save'))return false;
 if(settingsOperation?.session&&settingsOperation.session===activeModal)invalidateSettingsOperation();
 if(contactSearchOwner&&!contactSearchWriteEntryCurrent(contactSearchOwner)||contactSearchGuard&&!contactSearchGuard())return false;if(contractOfferOwner&&!contractOfferWriteEntryCurrent(contractOfferOwner))return false;if(contractLifecycleOwner&&!contractLifecycleWriteEntryCurrent(contractLifecycleOwner))return false;if(passengerOwner&&!passengerWriteEntryCurrent(passengerOwner))return false;
 if($('modal').open||modalPointerClick?.purchase)preserveModalPointerGesture();else resetModalPointerGesture();
 if(insuranceOwner&&!insuranceWriteEntryCurrent(insuranceOwner))return false;
 if(contactSearchOwner&&!contactSearchWriteEntryCurrent(contactSearchOwner)||contactSearchGuard&&!contactSearchGuard())return false;if(contractOfferOwner&&!contractOfferWriteEntryCurrent(contractOfferOwner))return false;if(contractLifecycleOwner&&!contractLifecycleWriteEntryCurrent(contractLifecycleOwner))return false;if(passengerOwner&&!passengerWriteEntryCurrent(passengerOwner))return false;
 suspendSettingsForm();
 if(insuranceOwner&&!insuranceWriteEntryCurrent(insuranceOwner))return false;
 if(contactSearchOwner&&!contactSearchWriteEntryCurrent(contactSearchOwner)||contactSearchGuard&&!contactSearchGuard())return false;if(contractOfferOwner&&!contractOfferWriteEntryCurrent(contractOfferOwner))return false;if(contractLifecycleOwner&&!contractLifecycleWriteEntryCurrent(contractLifecycleOwner))return false;if(passengerOwner&&!passengerWriteEntryCurrent(passengerOwner))return false;
 if(!retainRounding)inputRounding=[];
 if(insurance)body+=optionalRuleFootnote('insurance');if(tax)body+=optionalRuleFootnote('tax');if(insuranceOwner&&!insuranceWriteEntryCurrent(insuranceOwner))return false;if(contactSearchOwner&&!contactSearchWriteEntryCurrent(contactSearchOwner)||contactSearchGuard&&!contactSearchGuard())return false;if(contractOfferOwner&&!contractOfferWriteEntryCurrent(contractOfferOwner))return false;if(contractLifecycleOwner&&!contractLifecycleWriteEntryCurrent(contractLifecycleOwner))return false;if(passengerOwner&&!passengerWriteEntryCurrent(passengerOwner))return false;modalGeneration++;modalRevision=state.revision;
 const generation=modalGeneration,session={busy:false,valid:true,cancelled:false,terminal:false,awaitSave,saveName,saveContext,debugScreen:tab,debugAction:debugAction||(saveContext==='deposit-save'&&!awaitSave?'modal-submit':saveContext),mutates:!!submit&&mutates};activeModal=session;
 if(insuranceOwner){insuranceOwner.session=session;session.insuranceOwner=insuranceOwner;insuranceWriteOperation=insuranceOwner;}
 if(contactSearchOwner){contactSearchOwner.session=session;session.contactSearchOwner=contactSearchOwner;contactSearchWriteOperation=contactSearchOwner;}
 if(contactSearchGuard)session.contactSearchGuard=contactSearchGuard;
 if(contractOfferOwner){contractOfferOwner.session=session;session.contractOfferOwner=contractOfferOwner;}
 if(contractLifecycleOwner){contractLifecycleOwner.session=session;session.contractLifecycleOwner=contractLifecycleOwner;}
 if(passengerOwner){passengerOwner.session=session;session.passengerOwner=passengerOwner;}
 // Owned review construction must not resume into a newer dialog opened
 // by a presentation callback. Keep other callers' existing entry behavior.
 const constructing=()=>!(passengerOwner||contractLifecycleOwner||contractOfferOwner||contactSearchOwner||contactSearchGuard||['sale-save','purchase-save','insurance-save'].includes(saveContext))||activeModal===session&&modalGeneration===generation&&(!insuranceOwner||insuranceWriteContextCurrent(insuranceOwner))&&(!contactSearchOwner||$('modal-form')===contactSearchOwner.form&&contactSearchWriteContextCurrent(contactSearchOwner))&&(!contactSearchGuard||contactSearchGuard(session,generation))&&(!contractOfferOwner||contractOfferWriteOperation===contractOfferOwner&&$('modal-form')===contractOfferOwner.form&&contractOfferWriteContextCurrent(contractOfferOwner))&&(!contractLifecycleOwner||contractLifecycleWriteOperation===contractLifecycleOwner&&$('modal-form')===contractLifecycleOwner.form&&contractLifecycleWriteContextCurrent(contractLifecycleOwner))&&(!passengerOwner||passengerWriteOperation===passengerOwner&&$('modal-form')===passengerOwner.form&&passengerWriteContextCurrent(passengerOwner));
 if(constructionGuard&&!constructing())return false;
 $('modal-title').textContent=title;if(!constructing())return false;
 $('modal-body').innerHTML=body;if(!constructing())return false;
 $('modal-error').textContent='';if(!constructing())return false;
 $('modal-submit').textContent=label;if(!constructing())return false;
 $('modal-submit').hidden=!submit;if(!constructing())return false;
 $('modal-cancel').textContent=submit?'Cancel':'Close';if(!constructing())return false;
 syncModalSubmit();if(!constructing())return false;
 $('modal-form').onsubmit=async e=>{
  e.preventDefault();if(!submit||!modalCurrent(session)||session.busy||session.passengerOwner?.recovering||session.passengerOwner?.constructing||session.passengerOwner?.retired||session.passengerOwner&&e.currentTarget!==session.passengerOwner.form||session.contractLifecycleOwner?.recovering||session.contractLifecycleOwner?.constructing||session.contractLifecycleOwner?.retired||session.contractLifecycleOwner&&e.currentTarget!==session.contractLifecycleOwner.form||session.contractOfferOwner?.recovering||session.contractOfferOwner?.constructing||session.contractOfferOwner?.retired||session.contractOfferOwner&&e.currentTarget!==session.contractOfferOwner.form||session.contactSearchOwner?.recovering||session.contactSearchOwner?.constructing||session.contactSearchOwner?.retired||session.contactSearchOwner&&e.currentTarget!==session.contactSearchOwner.form||session.purchaseOwner?.recovering||session.insuranceOwner?.recovering||session.insuranceOwner?.constructing||session.insuranceOwner&&e.currentTarget!==session.insuranceOwner.form||session.terminal||!session.valid||(session.mutates&&campaignReloadRequired))return;
  session.busy=true;
  if(session.passengerOwner){try{if(!beginPassengerWrite(session.passengerOwner)){session.busy=false;return false;}syncModalSubmit();}catch(error){return passengerWriteFailure(session.passengerOwner,new SaveNotCommittedError(error));}}
  else if(session.contractLifecycleOwner){try{if(!beginContractLifecycleWrite(session.contractLifecycleOwner)){session.busy=false;return false;}syncModalSubmit();}catch(error){return contractLifecycleWriteFailure(session.contractLifecycleOwner,new SaveNotCommittedError(error));}}
  else if(session.contractOfferOwner){try{syncModalSubmit();}catch(error){return contractOfferWriteFailure(session.contractOfferOwner,new SaveNotCommittedError(error));}}
  else if(session.contactSearchOwner){try{syncModalSubmit();}catch(error){return contactSearchWriteFailure(session.contactSearchOwner,new SaveNotCommittedError(error));}}
  else if(session.insuranceOwner){try{syncModalSubmit();}catch(error){return insuranceWriteFailure(session.insuranceOwner,new SaveNotCommittedError(error));}}
  else if(session.purchaseOwner){try{syncModalSubmit();}catch(error){return purchaseWriteFailure(session.purchaseOwner,new SaveNotCommittedError(error));}}
  else if(session.saleOwner){try{syncModalSubmit();}catch(error){return saleWriteFailure(session.saleOwner,new SaveNotCommittedError(error));}}
  let submitted=false;
  try{
   if(!session.saleOwner&&!session.purchaseOwner&&!session.insuranceOwner&&!session.contactSearchOwner&&!session.contractOfferOwner&&!session.contractLifecycleOwner&&!session.passengerOwner)syncModalSubmit();
   normaliseFields(e.currentTarget);const data=new FormData(e.currentTarget);
   submitted=true;
   const result=await submit(data,()=>modalCurrent(session));
   session.busy=false;
   if(session.settingsOwner){if(result!==false)finishSettingsOperation(session.settingsOwner);}
   else if(result!==false&&(modalCurrent(session)||(session.awaitSave&&activeModal===session&&$('modal').open)))closeModal();
  }catch(err){
   if(session.passengerOwner)return passengerWriteFailure(session.passengerOwner,submitted&&session.passengerOwner.attempted?err:new SaveNotCommittedError(err));
   if(session.contractLifecycleOwner)return contractLifecycleWriteFailure(session.contractLifecycleOwner,submitted&&session.contractLifecycleOwner.attempted?err:new SaveNotCommittedError(err));
   if(session.contractOfferOwner)return contractOfferWriteFailure(session.contractOfferOwner,submitted&&session.contractOfferOwner.attempted?err:new SaveNotCommittedError(err));
   if(session.contactSearchOwner)return contactSearchWriteFailure(session.contactSearchOwner,submitted&&session.contactSearchOwner.attempted?err:new SaveNotCommittedError(err));
   if(session.insuranceOwner)return insuranceWriteFailure(session.insuranceOwner,submitted&&session.insuranceOwner.attempted?err:new SaveNotCommittedError(err));
   if(session.purchaseOwner)return purchaseWriteFailure(session.purchaseOwner,submitted?err:new SaveNotCommittedError(err));
   if(session.saleOwner&&submitted)return saleWriteFailure(session.saleOwner,err);
   recordDebugError(err,session.debugAction,{screen:session.debugScreen});
   // Replacement can empty History and its successful close can itself fail.
   // Its owned save outcome must stay terminal even after the dialog detached.
   if(['campaign-replace','settings-save'].includes(session.saveContext)&&submitted&&!(err?.code==='SAVE_NOT_COMMITTED'&&err.committed===false)){
    // closeModal retires its owner before native close. Restore that owner only
    // when close failed with this dialog still open and no newer owner exists.
    if(!activeModal&&$('modal').open)activeModal=session;
    try{terminalModalSaveFailure(session,Number.isSafeInteger(session.savedRevision)&&err?.code!=='SAVE_COMMITTED_PUBLICATION_FAILED'?new SaveCommittedPublicationError(session.savedRevision,err):err);}catch(reportError){if(session.saveContext!=='settings-save')throw reportError;}
   }else if(session.awaitSave&&activeModal===session&&$('modal').open){
    if(submitted&&!(err?.code==='SAVE_NOT_COMMITTED'&&err.committed===false))terminalModalSaveFailure(session,err);
    else{if(session.settingsOwner&&!session.settingsOwner.invalidated)restoreSettingsControls(session.settingsOwner);$('modal-error').textContent=err.message+(!store?.editable?' Reopen this dialog after taking over editing.':'');}
   }else if(modalCurrent(session))$('modal-error').textContent=err.message;
  }
  finally{if(activeModal===session){session.busy=false;if(session.passengerOwner){const owner=session.passengerOwner,recovering=owner.recovering;owner.recovering=true;try{syncModalSubmit();}catch(error){owner.uiFailure=true;passengerWriteFailure(owner,error);}finally{owner.recovering=recovering;}}else if(session.contractLifecycleOwner){const owner=session.contractLifecycleOwner,recovering=owner.recovering;owner.recovering=true;try{syncModalSubmit();}catch(error){owner.uiFailure=true;contractLifecycleWriteFailure(owner,error);}finally{owner.recovering=recovering;}}else if(session.contractOfferOwner){const owner=session.contractOfferOwner,recovering=owner.recovering;owner.recovering=true;try{syncModalSubmit();}catch(error){owner.uiFailure=true;contractOfferWriteFailure(owner,error);}finally{owner.recovering=recovering;}}else if(session.contactSearchOwner){const owner=session.contactSearchOwner,recovering=owner.recovering;owner.recovering=true;try{syncModalSubmit();}catch(error){owner.uiFailure=true;contactSearchWriteFailure(owner,error);}finally{owner.recovering=recovering;}}else if(session.insuranceOwner){const owner=session.insuranceOwner,recovering=owner.recovering;owner.recovering=true;try{syncModalSubmit();}catch(error){owner.uiFailure=true;insuranceWriteFailure(owner,error);}finally{owner.recovering=recovering;}}else if(session.purchaseOwner){const owner=session.purchaseOwner,recovering=owner.recovering;owner.recovering=true;try{syncModalSubmit();}catch(error){owner.uiFailure=true;purchaseWriteFailure(owner,error);}finally{owner.recovering=recovering;}}else if(session.saleOwner){try{syncModalSubmit();}catch(error){session.saleOwner.uiFailure=true;saleWriteFailure(session.saleOwner,error);}}else if(session.timeOwner){try{syncModalSubmit();}catch(error){timeWriteFailure(session.timeOwner,error);}}else syncModalSubmit();}}
 };
 if(!constructing())return false;
 if(!$('modal').open)$('modal').showModal();
 if(!constructing())return false;
 if(submit&&annotateRounding){normaliseFields($('modal-form'));if(!constructing())return false;$('modal-body').insertAdjacentHTML('beforeend','<div id="rounding-input-note">'+roundingFootnote(inputRounding)+'</div>');}
}
// Temporary adapter: retain the established modal-test extraction boundary.
function saveCampaign(next,expected){return campaignWrites.save(next,expected);}
function receiveCampaign(next,metadata){
 const shipId=store&&!store.recovery?store.activeShipId:null;
 const shipChanged=displayedShipId!==null&&(displayedShipId!==shipId||metadata?.fleetChanged);
 displayedShipId=shipId;
 const plannedOwner=plannedRouteSaveOperation?.owner||plannedRouteWriteOperation,plannedAttempt=plannedRouteSaveOperation?.attempt||plannedOwner?.attempt;
 let plannedReviewCurrent=true;
 if(plannedOwner?.pending&&plannedAttempt?.publicationArmed&&!plannedAttempt.publication){try{plannedReviewCurrent=plannedRouteWriteOwnerCurrent(plannedOwner);}catch{plannedReviewCurrent=false;}}
 invalidateRoutePlanOperation();
 const clearOwner=clearRouteSaveOperation?.owner||clearRouteWriteOperation,clearAttempt=clearRouteSaveOperation?.attempt||clearOwner?.attempt;
 let clearReviewCurrent=true;
 if(clearOwner?.pending&&clearAttempt?.publicationArmed&&!clearAttempt.publication){try{clearReviewCurrent=clearRouteWriteOwnerCurrent(clearOwner);}catch{clearReviewCurrent=false;}}
 const accountsOwner=accountsSaveOperation?.owner||accountsWriteOperation,accountsAttempt=accountsSaveOperation?.attempt||accountsOwner?.attempt;
 let accountsReviewCurrent=true;
 if(accountsOwner?.pending&&accountsAttempt?.publicationArmed&&!accountsAttempt.publication){try{accountsReviewCurrent=accountsWriteOwnerCurrent(accountsOwner);}catch{accountsReviewCurrent=false;}}
 // Boarding/delivery must still own the old review before its campaign is
 // replaced. An authentic saved candidate cannot erase intervening drift and
 // thereby revive stale presentation authority. Keep its provenance below so
 // later provider failures still classify the real committed write correctly.
 const passengerOwner=passengerWriteOperation;
 let passengerReviewCurrent=true;
 if(['board','deliver'].includes(passengerOwner?.kind)&&passengerOwner.pending&&passengerOwner.publicationArmed&&!passengerOwner.publication){
  try{passengerReviewCurrent=passengerWriteOwnerCurrent(passengerOwner);}catch{passengerReviewCurrent=false;}
 }
 // Storage updates, imports and ownership acquisition end this tab's offers,
 // even if a replacement reuses the same saved audit/offer IDs.
 if(activeModal?.saveContext==='fleet-save'&&activeModal!==fleetOperationSession){activeModal.cancelled=true;$('modal-error').textContent='The saved ship group changed. Close this dialog and review the current ship.';syncModalSubmit();}
 campaignPublicationEpoch++;worldNearbyRequest=null;
 const local=campaignWrites.isLocalPublication(next,metadata),replacement=campaignWrites.takeReplacementPublication(next,metadata);
 const ownPlanned=local&&plannedOwner?.pending&&plannedAttempt?.publicationArmed&&!plannedAttempt.publication&&next.revision===plannedOwner.revision+1;
 if(ownPlanned){plannedAttempt.publication=next;plannedAttempt.publicationBaseline=JSON.stringify(next);if(!plannedReviewCurrent)invalidatePlannedRouteWriteOperation(false,plannedOwner);}else invalidatePlannedRouteWriteOperation(true,plannedOwner);
 if(plannedOwner!==plannedRouteWriteOperation)invalidatePlannedRouteWriteOperation();
 const ownClear=local&&clearOwner?.pending&&clearAttempt?.publicationArmed&&!clearAttempt.publication&&next.revision===clearOwner.revision+1;
 if(ownClear){clearAttempt.publication=next;clearAttempt.publicationBaseline=JSON.stringify(next);if(!clearReviewCurrent)invalidateClearRouteWriteOperation(false,clearOwner);}else invalidateClearRouteWriteOperation(true,clearOwner);
 if(clearOwner!==clearRouteWriteOperation)invalidateClearRouteWriteOperation();
 const ownAccounts=local&&accountsOwner?.pending&&accountsAttempt?.publicationArmed&&!accountsAttempt.publication&&next.revision===accountsOwner.revision+1;
 if(ownAccounts){accountsAttempt.publication=next;accountsAttempt.publicationBaseline=JSON.stringify(next);if(!accountsReviewCurrent){accountsOwner.retiredReason='This Accounts change was saved, but its earlier form changed before completion. Reload and check History before continuing; do not record it again.';invalidateAccountsWriteOperation(false,accountsOwner);}}else invalidateAccountsWriteOperation(true,accountsOwner);
 if(accountsOwner!==accountsWriteOperation)invalidateAccountsWriteOperation();
 const ownPassenger=local&&passengerOwner?.pending&&passengerOwner.publicationArmed&&!passengerOwner.publication&&next.revision===passengerOwner.revision+1;
 if(ownPassenger){
  passengerOwner.publication=next;passengerOwner.publicationBaseline=JSON.stringify(next);
  if(!passengerReviewCurrent){
   passengerOwner.retired=true;passengerOwner.retiredReason='This passenger change was saved, but its earlier review changed before completion. Close and review the current campaign; do not record this change again.';
   invalidatePassengerWriteOperation(false,passengerOwner);
  }
 }else invalidatePassengerWriteOperation();
 const lifecycleOwner=contractLifecycleWriteOperation,ownLifecycle=local&&lifecycleOwner?.pending&&lifecycleOwner.publicationArmed&&!lifecycleOwner.publication&&next.revision===lifecycleOwner.revision+1;
 if(ownLifecycle){lifecycleOwner.publication=next;lifecycleOwner.publicationBaseline=JSON.stringify(next);}else invalidateContractLifecycleWriteOperation();
 const contractOwner=contractOfferWriteOperation,ownContract=local&&contractOwner?.pending&&contractOwner.publicationArmed&&!contractOwner.publication&&next.revision===contractOwner.revision+1;
 if(ownContract){contractOwner.publication=next;contractOwner.publicationBaseline=JSON.stringify(next);}else invalidateContractOfferWriteOperation();
 const contactOwner=contactSearchWriteOperation,ownContact=local&&contactOwner?.pending&&!contactOwner.publication&&next.revision===contactOwner.revision+1;
 if(ownContact){contactOwner.publication=next;contactOwner.publicationBaseline=JSON.stringify(next);}else invalidateContactSearchWriteOperation();
 const insuranceOwner=insuranceWriteOperation,ownInsurance=local&&insuranceOwner?.pending&&!insuranceOwner.publication&&next.revision===insuranceOwner.revision+1;
 if(ownInsurance)insuranceOwner.publication=next;else invalidateInsuranceWriteOperation();
 // Expense ownership is recorded before any publication-driven presentation.
 expenseServices.receiveCampaign(next,local);
 // Controller provenance is one-use. A revision number by itself never owns
 // Settings completion, including a foreign publication at the same revision.
 const purchaseOwner=purchaseWriteOperation,ownPurchase=local&&purchaseOwner?.pending&&!purchaseOwner.publication&&next.revision===purchaseOwner.revision+1;
 if(ownPurchase)purchaseOwner.publication=next;else invalidatePurchaseWriteOperation();
 const saleOwner=saleWriteOperation,ownSale=local&&saleOwner?.pending&&!saleOwner.publication&&next.revision===saleOwner.revision+1;
 if(ownSale)saleOwner.publication=next;else invalidateSaleWriteOperation();
 const worldOwner=worldWriteOperation,ownWorld=local&&worldOwner?.pending&&!worldOwner.publication&&next.revision===worldOwner.revision+1;
 if(ownWorld)worldOwner.publication=next;else invalidateWorldWriteOperation();
 const timeOwner=timeWriteOperation,ownTime=local&&timeOwner?.pending&&!timeOwner.publication&&next.revision===timeOwner.revision+1;
 if(ownTime)timeOwner.publication=next;else invalidateTimeWriteOperation();
 const settingsOwner=settingsOperation,ownSettings=local&&settingsOwner?.pending&&!settingsOwner.publication&&next.revision===settingsOwner.revision+1;
 if(ownSettings){settingsOwner.publication=next;if(!settingsOwner.inline)markSettingsDraftStale();}
 else invalidateSettingsOperation(true);
 if(replacement&&replacementReview?.pending)replacementReview.publication=next;
 else invalidateReplacementReview();
 if(!local){invalidateJumpPreparation();invalidateUndoOperation();stockServices.invalidate();contractDrafts=[];mailCheck=null;passengers.clear();}
 cargoRemoval.observe(next,local);state=next;known={...known,...next.worlds};view??=next.actual;
 if(shipChanged){
  if(activeModal&&activeModal!==fleetOperationSession&&!(replacement&&replacementReview?.session===activeModal)){activeModal.cancelled=true;$('modal-error').textContent='The selected ship changed. Close this dialog and review the current ship.';syncModalSubmit();}
  // Every draft, quote and view belongs to the prior ship, even when IDs and
  // revision numbers happen to match. Saved per-ship history stays untouched.
  known={...next.worlds};view=next.actual;tab='Overview';playerVisit=null;
  routeDraft=null;selected.clear();saleQuotes.clear();saleTaxDice.clear();saleQuantities.clear();
  saleQuantityCampaign=null;saleQuantityRevision=null;editSale=null;previewSale=null;
  supplierOpen=false;supplierDraft=null;$('supplier-form')?.remove();snapshotId=null;contractDrafts=[];mailCheck=null;
  settingsDraft=null;settingsRounding=[];inputRounding=[];suspendedSettings=null;
  accountingPeriod={mode:'all'};accountingDraft={from:'',to:''};accountingAppliedDates={from:'',to:''};accountingError='';accountingDetail=false;
  historyFilter='All';marketFilter='active';marketSearch='';tradeSide='buy';hideHighPrices=false;hideLowSalePrices=false;marketExpanded=false;cargoSearch='';cargoSort='name';mailPanelOpen=false;
  cargoRemovalMode=false;cargoHoldOpen=false;mapExpanded=false;mapRestorePanel=null;
  mapPan={x:0,y:0};mapAnchor=null;services.close({render:false});rememberExpenseRoute(null);
 }
 // A local Undo publication is not its provider's completed save. Keep draft,
 // selection and route reconciliation in the owned completion below. Foreign
 // publications still reconcile immediately and retire that owner.
 if(ownPlanned){if(!plannedReviewCurrent||!plannedRouteWriteOwnerCurrent(plannedOwner))invalidatePlannedRouteWriteOperation(true,plannedOwner);return;}
 if(ownClear){if(!clearReviewCurrent||!clearRouteWriteOwnerCurrent(clearOwner))invalidateClearRouteWriteOperation(true,clearOwner);return;}
 if(ownAccounts){if(!accountsReviewCurrent)invalidateAccountsWriteOperation(true,accountsOwner);else if(!accountsWriteOwnerCurrent(accountsOwner))invalidateAccountsWriteOperation(true,accountsOwner);return;}
 if(ownPassenger){
  if(!passengerReviewCurrent)invalidatePassengerWriteOperation(true,passengerOwner);
  else if(!passengerOwner.invalidated){
   if(passengerWriteOwnerCurrent(passengerOwner))passengerOwner.publicationDeferred=true;
   else invalidatePassengerWriteOperation(true,passengerOwner);
  }
  return;
 }
 if(ownLifecycle){
  if(!lifecycleOwner.invalidated){
   if(contractLifecycleWriteOwnerCurrent(lifecycleOwner))lifecycleOwner.publicationDeferred=true;
   else invalidateContractLifecycleWriteOperation(true,lifecycleOwner);
  }
  return;
 }
 if(ownContract){
  if(!contractOwner.invalidated){
   if(contractOfferWriteOwnerCurrent(contractOwner))contractOwner.publicationDeferred=true;
   else invalidateContractOfferWriteOperation(true,contractOwner);
  }
  return;
 }
 if(ownContact){
  if(!contactOwner.invalidated){
   if(contactSearchWriteOwnerCurrent(contactOwner))contactOwner.publicationDeferred=true;
   else invalidateContactSearchWriteOperation(true,contactOwner);
  }
  // A real local search publication cannot repaint a newer modal/selection
  // even when its old review was already retired by a native close.
  return;
 }
 if(ownInsurance&&!insuranceOwner.invalidated){
  if(insuranceWriteOwnerCurrent(insuranceOwner)){insuranceOwner.publicationDeferred=true;return;}
  invalidateInsuranceWriteOperation(true,insuranceOwner);
 }
 if(ownPurchase&&!purchaseOwner.invalidated){
  if(purchaseWriteOwnerCurrent(purchaseOwner)){purchaseOwner.publicationDeferred=true;return;}
  invalidatePurchaseWriteOperation(true,purchaseOwner);
 }
 if(ownSale&&!saleOwner.invalidated){
  if(saleWriteOwnerCurrent(saleOwner)){saleOwner.publicationDeferred=true;return;}
  invalidateSaleWriteOperation(true,saleOwner);
 }
 if(ownWorld&&!worldOwner.invalidated){worldOwner.publicationDeferred=true;return;}
 if(ownTime&&!timeOwner.invalidated){timeOwner.publicationDeferred=true;return;}
 if(ownSettings&&!settingsOwner.invalidated){settingsOwner.publicationDeferred=true;return;}
 if(local&&undoOperation?.pending&&!undoOperation.invalidated){undoOperation.publicationDeferred=true;return;}
 if(replacement&&replacementReview?.pending&&!replacementReview.invalidated){replacementReview.publicationDeferred=true;return;}
 if(expenseServices.publicationDeferred())return;
 syncMailCheck();render();
}
function act(label,fn,expected=($('modal').open?modalRevision:state.revision),{announce=true,onPrepared}={}){
 if(campaignReloadRequired)throw new SaveNotCommittedError(Error('Reload this page before editing the campaign again.'));
 if(services.active()&&!services.committing())throw new SaveNotCommittedError(Error('Finish or cancel the open ship service before changing the campaign.'));
 const next=campaignWrites.transition(label,fn,expected,{onPrepared});
 if(!announce)return next;
 const completed=candidate=>{try{message(label+' saved.');}catch(cause){throw new SaveCommittedPublicationError(candidate.revision,cause);}return candidate;};
 return next&&typeof next.then==='function'?Promise.resolve(next).then(completed):completed(next);
}
function savedRoll(r){return r?.dice?.length?r.dice.join(' + ')+' = '+r.total:r?.total!=null?(r.manual?'Manual roll total: ':'Recorded total: ')+r.total:'Not recorded';}
function contractRules(){return '<p class="help">Deadlines and manual contract terms are referee inputs. Recorded overrides take precedence over generated terms. <a href="'+ROOT+'RULES_VERIFICATION.md" target="_blank" rel="noopener">Rules verification</a>.</p>';}
function contractRolls(c){
 const a=c.audit||{},d=a.dm,m=a.modifiers;let body='';
 if(a.manual)return '<h3>Referee terms '+ruleInfo('booking')+'</h3><p class="help">Referee-entered contract; no generated availability or quantity rolls.</p>'+auditFacts([['Referee terms / reason',a.reason||'Not recorded']]);
 if(c.kind==='mail'){
  body+='<h3>Recorded search inputs</h3>'+auditFacts([['Search 2D',savedRoll(a.searchDice)],['Search skill DM',signedDM(a.searchSkill)],['Search characteristic DM',signedDM(a.searchCharacteristic)],['Search target','8+']]);
  for(const [key,label]of [['origin','Origin'],['destination','Destination']]){
   const w=a.worldInputs?.[key];
   body+='<h4>'+label+' at this check</h4>'+(w?auditFacts([['World',w.name??'Not recorded'],['Population',w.population],['Starport',w.starport],['Tech Level',w.techLevel],['Travel zone',w.zone]]):'<p class="help">World inputs not recorded; saved modifiers below are retained without recalculating them.</p>');
  }
 }
 if(d){
  body+='<h3>Freight traffic DM '+ruleInfo('freight')+'</h3>'+auditFacts([['Origin world DM',signedDM(d.origin)],['Destination world DM',signedDM(d.destination)],['Distance DM',signedDM(d.distance)],['Search Effect',c.kind==='mail'&&a.trafficBasis==='route-only'?'Not applied to mail':signedDM(d.effect)],['Combined freight traffic DM',signedDM(d.total)]]);
  for(const [key,label]of [['origin','Origin'],['destination','Destination']])if(d.components?.[key])body+='<h4>'+label+' world modifiers</h4>'+auditFacts([['Population DM',signedDM(d.components[key].population)],['Starport DM',signedDM(d.components[key].starport)],['Technology DM',signedDM(d.components[key].techLevel)],['Travel-zone DM',signedDM(d.components[key].zone)]]);
  body+='<p class="help">'+(d.components?(c.kind==='mail'&&a.trafficBasis==='route-only'?'Mail uses world and route modifiers only.':c.kind==='mail'?'This saved check used the earlier rule, which included search Effect.':'World and route modifiers plus search Effect.'):'World DMs combine the recorded population, starport, technology and travel-zone effects. Individual components were not stored.')+' Mail excludes major/incidental freight-category DMs (INT-004).</p>';
 }
 if(c.kind==='mail'){
  body+='<h3>Mail availability '+ruleInfo('mail')+'</h3>'+auditFacts([['Direct distance',a.distance==null?'Not recorded':a.distance+' parsecs'],['Availability 2D roll',savedRoll(a.dice)],['Freight-band conversion',d?.total==null||m?.freight==null?'Not recorded':signedDM(d.total)+' shared freight DM → '+signedDM(m.freight)+' mail DM'],['Freight-band DM',signedDM(m?.freight)],['Armed ship DM',signedDM(m?.armed)],['Low technology DM',signedDM(m?.lowTech)],['Naval / Scout rank DM',signedDM(m?.rank)],['Social Standing DM',signedDM(m?.soc)],['Final availability result',a.total??'Not recorded'],['Required result','12+'],['Outcome',a.total==null?'Not recorded':a.total>=12?'Mail available':'No mail available'],['Container-count die',a.total!=null&&a.total<12?'Not rolled: no mail available':savedRoll(a.count)],['Quantity per container','5 tons'],['Payment per container','Cr 25,000 on delivery, regardless of distance']])+'<p class="help">New checks convert both endpoint totals and the distance modifier to the mail band before adding mail modifiers. Freight-search Effect, freight 2D rolls and lot-category DMs are not used for mail (INT-004). Older receipts show the original calculation. Freight traffic bands: ≤ −10 gives −2; −9 to −5 gives −1; −4 to +4 gives 0; +5 to +9 gives +1; ≥ +10 gives +2. Armed ship: +2 if armed, otherwise 0. Low technology: −4 only when origin TL ≤ 5, otherwise 0 (INT-002). Rank uses the highest Naval / Scout rank; SOC uses the highest crew Social Standing DM. Recorded zero modifiers are shown.</p>';
 }else if(a.traffic||a.size){
  body+='<h3>Freight quantity and payment</h3>'+auditFacts([['Direct distance',a.distance==null?'Not recorded':a.distance+' parsecs'],['Freight category',c.type||'Not recorded'],['Traffic 2D roll',savedRoll(a.traffic)],['Freight category DM',signedDM(a.typeDM)],['Modified traffic score before table limits',a.traffic?.total!=null&&d?.total!=null&&a.typeDM!=null?a.traffic.total+d.total+a.typeDM:'Not recorded'],['Traffic table result (limited to 1–20)',a.result??'Not recorded'],['Lot-count dice',savedRoll(a.count)],['This lot tonnage die',savedRoll(a.size)],['Tonnage multiplier',core.freight.lotTypes[c.type]?.multiplier??'Not recorded'],['Table rate per ton',core.freight.paymentCreditsPerTonByParsecs[a.distance]==null?'Not recorded':money(core.freight.paymentCreditsPerTonByParsecs[a.distance])]]);
 }else body+='<p class="help">No generated contract rolls were saved for this entry.</p>';
 return body;
}
function contractDetails(c){
 if(!c)return '<p class="help">This contract is no longer available.</p>';
 if(c.kind==='passenger')return passengers.details(c);
 const name=id=>world(id)?.name||'Not recorded',date=h=>h==null?'None specified':displayDate(state.dateLabel,h);
 let rate='Not recorded';if(c.payment!=null&&c.quantity!=null&&A.cmp(c.quantity,0)>0){try{rate=money(A.decimal(A.div(c.payment,c.quantity)))+' / ton';}catch{rate='Approximately '+money(A.decimal(A.div(A.floor(A.mul(A.div(c.payment,c.quantity),100)),100)))+' / ton';}}
 let body=auditFacts([['Contract type',c.kind==='mail'?'Mail':'Freight'],['Description',c.description||c.type|| (c.kind==='mail'?'Mail containers':'Freight lot')],['Status',c.status==='cancelled'?'Cancelled before first jump; no payment or penalty':c.status==='delivered'?'Delivered and paid':c.status==='accepted'?'Accepted; payment due on delivery':'Available offer; not yet accepted'],['Origin',name(c.origin)],['Destination',name(c.destination)],['Tonnage',c.quantity==null?'Not recorded':c.quantity+' t'],['Rate per ton',rate],['Agreed total revenue',c.payment==null?'Not recorded':money(c.payment)],['Delivery deadline',date(c.dueHours)]]);
 if(c.kind==='mail'&&c.status){
  const eligibility=c.status==='accepted'&&state.contracts.find(saved=>saved.id===c.id)===c?S.mailCancellationEligibility(state,c.id):null,departure=eligibility?.source==='unverified'?undefined:eligibility?.source==='legacy-undo'?eligibility.firstDeparture:c.firstDeparture;
  body+='<h3>Mail lifecycle '+ruleInfo('mail')+'</h3>'+auditFacts([[departure?.priorHistoryUnverified?'First recorded departure':'First departure',departure?name(departure.from)+' → '+name(departure.to)+' · '+date(departure.hours):departure===null?'No committed jump after acceptance':'Not verified in this older contract'],...(departure?[['Departure event',departure.eventId],['Departure revision',departure.revision],...(departure.priorHistoryUnverified?[['Earlier travel','Unverified in this older contract']]:[])]:[]),...(eligibility?.source==='legacy-undo'?[['Departure verification','Verified from retained Undo history']]:[]),['Reserved cargo',c.status==='accepted'?c.quantity+' t':'None']]);
  if(c.status==='cancelled')body+='<h3>Cancellation result</h3>'+auditFacts([['Cancelled at',date(c.cancelledHours)],['Cancellation world',name(c.cancellation?.world)],['Cancellation revision',c.cancellation?.revision??'Not recorded'],['Departure verification',c.cancellation?.source==='legacy-undo'?'Verified from retained Undo history':c.cancellation?.source==='recorded'?'Recorded lifecycle marker':'Not recorded'],['Cargo space released',c.quantity+' t'],['Income','Cr 0'],['Penalty','Cr 0']])+'<p class="help">The whole consignment was cancelled before its first committed jump. Original terms and rolls remain here for audit. Undo restores the accepted consignment. Use Check for mail for a new offer.</p>';
 }
 if(c.status==='delivered')body+='<h3>Delivery result '+ruleInfo(c.kind==='mail'?'mail':'freight-delivery')+'</h3>'+auditFacts([['Delivered at',date(c.deliveredHours)],['Late delivery',c.late?'Yes':'No'],['Late-penalty die',c.late?(c.penaltyDie??'Not recorded'):'Not required'],['Actual payment',c.payout==null?'Not recorded':money(c.payout)]]);
 body+='<p class="help">Accepting reserves cargo space. Payment is recorded on delivery. This is freight or mail carried for another party, separate from speculative cargo.</p>'+contractRolls(c);
 if(c.overrides?.length)body+='<h3>Changes to contract terms</h3>'+c.overrides.map(o=>auditFacts([['Changed at',date(o.hours)],['Reason',o.reason],['Previous description',o.before?.description||'Not recorded'],['New description',o.after?.description||'Not recorded'],['Tons before',o.before?.quantity??'Not recorded'],['Tons after',o.after?.quantity??'Not recorded'],['Payment before',o.before?.payment==null?'Not recorded':money(o.before.payment)],['Payment after',o.after?.payment==null?'Not recorded':money(o.after.payment)],['Deadline before',date(o.before?.dueHours)],['Deadline after',date(o.after?.dueHours)]])).join('');
 return body+contractRules();
}
function historyDetails(e){
 if(!e)return '<p class="help">This history entry is no longer available.</p>';
 if(e.worldChangeAudit||e.label==='World override')return worldChangeDetails(e);
 const name=id=>world(id)?.name||'Not recorded';
 let body=auditFacts([['Action',e.label],['Recorded at',e.hours==null?'Not recorded':displayDate(state.dateLabel,e.hours)],['World',name(e.world)],['Reason / notes',e.reason||'None recorded']]);
 if(e.contactSearch)return body+auditFacts([['Contact',e.partyName],['Search type',e.kind]])+contactSearchDetails(e.contactSearch,e.dateLabel||state.dateLabel);
 if(e.roundingChanges)return body+table(['Value','Before','After'],e.roundingChanges.map(c=>'<tr><td>'+esc(c.label)+'</td><td>'+esc(c.before)+'</td><td>'+esc(c.after)+'</td></tr>'))+roundingFootnote(e.roundingChanges,e.roundingStep||100);
 if(e.from!==undefined||e.to!==undefined)body+='<h3>Movement</h3>'+auditFacts([['From',name(e.from)],['To',name(e.to)]]);
 if(e.generatedHours!=null||e.effectiveHours!=null)body+=auditFacts([['Jump duration dice',savedRoll(e.dice)],['Generated jump duration',e.generatedHours==null?'Not recorded':e.generatedHours+' hours'],['Elapsed time used',e.effectiveHours==null?'Not recorded':e.effectiveHours+' hours']])+'<p class="help">Jump duration '+ruleInfo('jump-duration')+' · Any entered duration override is shown above.</p>';
 if(e.label==='Jump roll prepared'){const attempt=state.jumpAttempts?.find(a=>a.id===e.jumpAttemptId),roll=attempt?.rolls[e.rollIndex];body+=auditFacts([['Saved jump duration dice',savedRoll(roll)],['Generated duration',roll?148+roll.total+' hours':'Not recorded'],['Travel','Not committed by this preview']]);}
 if(e.jumpAttemptId)body+='<h3>Jump attempt '+ruleInfo('jump-undo')+'</h3>'+auditFacts([['Jump attempt',e.jumpAttemptId],['Mulligan status recorded',e.label.startsWith('Undo: ')?'Consumed by this undo':e.mulliganUsed?'Used · final attempt':'Original attempt']]);
 if(e.fuel)body+='<h3>Jump fuel</h3>'+auditFacts([['Ship displacement',e.fuel.displacementTons+' tons'],['Distance',e.fuel.distance+' pc'],['Calculation','10% of displacement per parsec, rounded up'],['Fuel required',e.fuel.tons+' tons'],['Fuel consumed from tank',(e.fuel.consumed??e.fuel.tons)+' tons'],['Fuel shortfall',(e.fuel.shortfall??0)+' tons'],['Fuel before',e.fuel.before+' tons'],['Fuel after',e.fuel.after+' tons']])+'<p class="help rule-footnote">Jump fuel '+ruleInfo('jump-fuel')+'</p>';
 if(e.lifeSupportAdjustment){const q=e.lifeSupportAdjustment;body+='<h3>Life support GM adjustment</h3>'+auditFacts(q.details)+'<p class="help">Inventory adjustment only. No purchase or bank change. Undo restores the exact compartment quantities.</p>';}
 if(e.fuelCorrection){const q=e.fuelCorrection;body+='<h3>Fuel aboard correction</h3>'+auditFacts([['Fuel before',q.before+' t'],['Actual fuel remaining',q.after+' t'],['Fuel removed',q.removed+' t'],['Reason',q.reason||'Not entered'],['Bank change','Cr 0 · no refund']])+'<p class="help">Manual actual-stock reduction. Undo restores fuel and cargo space together.</p>';}
 if(e.offers){
  if(e.mailAudit)body+=mailCheckReferenceDetails(e);
  body+='<h3>'+(e.mailOnly?'Mail check':'Freight and mail search')+'</h3>'+auditFacts([['Destination',name(e.destination)],['Generated search dice',savedRoll(e.generatedSearchDice||e.searchDice)],['Search total used',e.effectiveSearchDice??'Not recorded'],['Broker / Streetwise skill DM',e.searchSkill??'Not separately recorded'],['Characteristic DM',e.searchCharacteristic??'Not separately recorded'],['Search target','8+'],['Search Effect',signedDM(e.effect)],['Offers generated',e.offers.length],['Entered dice used',e.manualDiceConsumed??0]]);
  if(e.manualDice?.length)body+=auditFacts([['Entered dice sequence',e.manualDice.join(', ')]]);
  body+=e.offers.length?table(['Type / description','Tons / people','Destination','Revenue'],e.offers.map(c=>'<tr><td>'+esc(c.description||c.passageClass||c.type||c.kind)+'</td><td>'+esc(c.kind==='passenger'?c.count+' people':c.quantity+' t')+'</td><td>'+esc(name(c.destination))+'</td><td>'+money(c.payment)+'</td></tr>')):'<p class="help">No offers generated.</p>';
  body+=e.offers.map((c,i)=>'<details><summary>Offer '+(i+1)+' calculation</summary>'+contractDetails(c)+'</details>').join('');
  if(e.mailAudit)body+='<details><summary>Mail search result</summary>'+contractRolls({kind:'mail',audit:e.mailAudit})+contractRules()+'</details>';
 }
 if(e.beforeCapacity!==undefined)body+='<h3>Reviewed passenger allocation</h3>'+auditFacts([['Reserved cabins before',e.beforeCapacity?.reservedCabins??'Not configured'],['Reserved cabins after',e.afterCapacity.reservedCabins],['Installed Low berths',e.afterCapacity.installedLowBerths]])+'<p class="help">Capacity review only. No people, payment or supplies changed.</p>';
 if(e.offer)body+=contractDetails(e.offer);
 if(e.contract)body+=contractDetails(e.contract);
 if(['Mortgage settings audit','Maintenance settings audit'].includes(e.label)){
  const mortgage=e.label==='Mortgage settings audit',title=mortgage?'Mortgage':'Monthly maintenance';
  const configured=value=>{
   if(!value)return '<p class="help">Not configured.</p>';
   const rows=mortgage?[['Original mortgage amount',money(value.originalAmount)],['Fixed payment / 4 weeks',money(value.payment)],['Payments remaining',value.remainingPayments],['Total paid so far',money(value.totalPaid)],['Remaining scheduled payments',money(String(A.credit(value.payment)*BigInt(value.remainingPayments)))]]:[['Fixed maintenance / 4 weeks',money(value.payment)],['Paid since tracking',money(value.paidSinceTracking)]];
   rows.push(['Next unpaid due date',value.nextDueDate],['Paid through installment due',value.lastPaidDueDate||'Prior dates not recorded']);return auditFacts(rows);
  };
  return body+'<h3>'+title+' before</h3>'+configured(e.before)+'<h3>'+title+' after</h3>'+configured(e.after)+'<p class="help">Settings correction only. No payment was charged.</p>';
 }
 const cargo=l=>auditFacts([['Commodity',good(l.commodity)?.name||'Not recorded'],['Description',l.description||'Not recorded'],['Quantity',l.quantity==null?'Not recorded':l.quantity+' t'],['Goods value',l.goodsValue==null?'Not recorded':money(l.goodsValue)],['Total cost basis',l.basis==null?'Not recorded':money(l.basis)]]);
 if(e.lot)body+='<h3>Cargo recorded</h3>'+cargo(e.lot);
 if(e.before||e.after)body+='<h3>Cargo before correction</h3>'+cargo(e.before||{})+'<h3>Cargo after correction</h3>'+cargo(e.after||{});
 if(!e.lifeSupportAdjustment&&!e.fuelCorrection&&!e.roundingChanges&&!e.offers&&!e.offer&&!e.contract&&!e.lot&&!e.before&&e.generatedHours==null)body+='<p class="help">'+(e.label?.startsWith('Undo:')?'This records an undo action. It is part of the history, not another charge.':'This is the saved action summary. Related payments and calculations can be viewed under Accounts → Details. Additional inputs were not saved in this history entry.')+'</p>';
 return body;
}
function worldChangeDetails(event){
 if(!isWorldChangeAudit(event))return '<p class="notice">This older entry does not contain a complete target-world and before/after audit. Individual restore is unavailable.</p><p class="help">Select the intended world and use World override to edit its current values. The editor shows the original published UWP. No historical values are guessed and this entry remains in the audit trail.</p>';
 const audit=event.worldChangeAudit,changes=worldChangeFields(event);
 const rows=changes.map(change=>{
  const eligible=worldFieldRevertEligibility(state,event.id,change.key,core),arg=event.id+'|'+change.key;
  const control=eligible.allowed?btn('Restore previous '+change.label.toLowerCase(),'world-field-revert',arg,true,'small').replace('<button','<button '+(!store?.editable?'disabled':'')):'<span class="help">'+esc(eligible.reason)+'</span>';
  return '<tr><td>'+esc(change.label)+'</td><td>'+esc(worldFieldValue(change.key,change.before))+'</td><td>'+esc(worldFieldValue(change.key,change.after))+'</td><td>'+control+'</td></tr>';
 });
 return auditFacts([['Action',audit.kind==='revert'?'Individual world-field correction':'World override'],['World',audit.worldName+' · '+audit.sector+' '+audit.hex],['Recorded at',displayDate(state.dateLabel,event.hours)],['Reason',event.reason]])+(rows.length?table(['Field','Previous value','Recorded value',''],rows):'<p class="help">No effective world fields changed in this edit.</p>')+'<p class="help">Restore changes only the chosen field to its recorded previous value, which may itself be another override rather than a published default. Later unrelated UWP digits, world fields, jumps, transactions and saved price quotes stay as recorded. The correction and this original entry remain in History.</p>'+(!store?.editable?'<p class="notice">Read-only: take over editing before restoring a value.</p>':'');
}
function previewWorldFieldRevert(argument){
 if(!store?.editable)throw Error('This tab is read-only. Take over editing first.');
 const [eventId,key,...extra]=String(argument).split('|');if(extra.length)throw Error('Invalid world-change selection.');
 const eligible=worldFieldRevertEligibility(state,eventId,key,core);if(!eligible.allowed)throw Error(eligible.reason);
 const revision=state.revision,{world,change}=eligible;
 modal('Restore previous '+change.label.toLowerCase(),auditFacts([['World',world.name+' · '+world.sector+' '+world.hex],['Current value',worldFieldValue(key,change.after)],['Previous value to restore',worldFieldValue(key,change.before)]])+'<p>This restores only '+esc(change.label.toLowerCase())+'. The previous value may itself be an override, rather than the published default.</p><p class="help">Other world fields and UWP digits, completed jumps, bank, cargo, contracts and saved quotes remain unchanged. A new correction is recorded in History; no audit entry is deleted.</p>',()=>act('World field reverted',s=>revertWorldField(s,eventId,key,core),revision),'Restore previous value',true,{annotateRounding:false,awaitSave:true,saveName:'World correction',saveContext:'world-field-revert'});
}
function audit(title,data){modal(title,title==='History entry'?historyDetails(data):contractDetails(data),null);}
function table(headers,rows,cls=''){return `<div class="scroll ${cls}"><table><thead><tr>${headers.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;}
function holdBreakdown(){
 return [['Owned trade goods',A.decimal(A.sum(state.lots.map(l=>l.quantity)))],...((state.otherCargo??[]).length?[['Other cargo',A.decimal(A.sum(state.otherCargo.map(l=>l.quantity)))]]:[]),['Freight / mail aboard',A.decimal(A.sum(state.contracts.filter(c=>c.status==='accepted'&&c.kind!=='passenger').map(c=>c.quantity)))],['Passenger luggage',passengerLuggage(passengerShip(state))],['Basic passenger accommodation',A.decimal(passengerSpace(state))],['Fuel in bladders',bladderSpace(state.ship)],['Life support overflow',supportStock(passengerShip(state)).cargoTons==null?'Unknown':supportDisplay(supportCargo(passengerShip(state)))]];
}
function holdCounter(){
 const g=statusGaugeValues(state.ship,S.used(state)).cargo,description=supportDisplay(g.total)+' t occupied · '+supportDisplay(g.free)+' t free; '+supportDisplay(g.ordinary)+' t other cargo, '+g.bladder+' t actual bladder fuel';
 return '<div class="stat cargo-counter" id="hold-summary"><details class="hold-details"><summary><span class="label">Cargo</span><span class="value">'+esc(supportDisplay(S.used(state)))+' / '+esc(state.ship.capacity)+' t</span></summary><div class="hold-breakdown"><p class="help">'+holdBreakdown().filter(([label])=>label!=='Life support overflow').map(([label,tons])=>esc(label)+': '+esc(tons)+' t').join('<br>')+'</p>'+bladderStatus()+btn('View freight / mail','tab','Contracts',false,'small')+'</div></details>'+(tab==='Trade'?'<span class="help">Free cargo space: '+esc(supportDisplay(g.free))+' t</span>':'')+(g.overCapacity?'<span class="help cargo-overcapacity">Over capacity by '+esc(supportDisplay(A.sub(g.total,g.capacity)))+' t</span>':'')+'<div class="status-cargo-gauge" role="img" aria-label="Cargo occupancy: '+esc(description)+'" title="'+esc(description)+'"><span class="status-cargo-other" style="width:'+esc(g.ordinaryPercent)+'%"></span>'+(g.bladder>=1?'<span class="status-cargo-bladder" style="width:'+esc(g.bladderPercent)+'%"></span>':'')+'</div></div>';
}

function bladderStatus(){const f=state.ship.fuel&&{...state.ship.fuel,...fuelCapacities(state.ship)};if(!f?.bladderTons)return '';const used=bladderSpace(state.ship);return '<p class="help"><strong>'+(used?'Bladders in use: '+used+' / '+f.bladderTons+' t':'Bladders empty - no cargo space used')+'</strong><br>Base tank: '+Math.min(f.aboardTons,f.baseCapacityTons)+' / '+f.baseCapacityTons+' t. Cargo occupied by bladder fuel: '+used+' t.</p>';}
function fuelCounter(){
 const f=fuelGaugeValues(state.ship);
 return `<div class="stat fuel-counter"><span class="label">Jump fuel</span><span class="value">${f?'Aboard '+f.aboardTons+'t · Tank '+f.baseCapacityTons+'t · Bladder '+f.bladderTons+'t'+(f.aboardTons===0?' · EMPTY':''):'Set in Settings'}</span>${f?`<span class="help status-fuel-numbers">Main fuel ${f.mainTons}t · Bladder fuel ${f.bladderFuel}t</span>${f.showBladder?`<div class="status-bladder-gauge"><span>Bladder fuel ${f.bladderFuel} / ${f.bladderTons} t</span><progress max="${f.bladderTons}" value="${f.bladderFuel}" aria-label="Actual bladder fuel aboard"></progress></div>`:''}<progress class="status-main-fuel" max="${f.baseCapacityTons}" value="${f.mainTons}" aria-label="Jump fuel aboard" aria-valuetext="${f.aboardTons} tons total aboard; ${f.mainTons} of ${f.baseCapacityTons} tons in main tank; ${f.bladderFuel} of ${f.bladderTons} tons in bladders"></progress>`:''}</div>`;
}


function fleetControls(){
 if(!store||store.recovery)return '';
 let ships;try{ships=store.listShips();}catch{return '<span class="help" role="status">Ship list unavailable. Reload to recover the saved group.</span>';}
 const disabled=!store.editable||campaignReloadRequired;
 const deleteButton=btn('Delete ship','ship-delete','',true,'danger').replace('<button','<button '+(ships.length===1?'data-unavailable disabled title="Keep at least one ship. Use Reset campaign to clear its data."':''));
 return '<label for="ship-select">Ship</label><select id="ship-select" aria-label="Ship" '+(disabled?'disabled':'')+'>'+ships.map(ship=>'<option value="'+esc(ship.id)+'" '+(ship.active?'selected':'')+'>'+esc(ship.name)+'</option>').join('')+'</select>'+btn('Add ship','ship-add','',true)+deleteButton+'<span class="help">'+ships.length+' ship'+(ships.length===1?'':'s')+' · Backup saves the entire group'+(ships.length===1?'. Keep at least one ship. Use Reset campaign to clear its data.':'')+'</span>';
}
function assertFleetReady(session=null){
 assertReplacementReady(session);
 if(store.recovery)throw new SaveNotCommittedError(Error('Restore the saved group before changing ships.'));
 if(activeModal&&activeModal!==session)throw new SaveNotCommittedError(Error('Finish or cancel the open dialog before changing ships.'));
 if(routeDraft)throw new SaveNotCommittedError(Error('Save or cancel the route draft before changing ships.'));
 if(cargoRemovalMode)throw new SaveNotCommittedError(Error('Finish or cancel cargo adjustment before changing ships.'));
 if(campaignWrites.isPending()||cargoRemoval.pending||plannedRouteBusy()||clearRouteBusy()||accountsBusy()||services.committing()||
  [settingsOperation,worldWriteOperation,timeWriteOperation,saleWriteOperation,purchaseWriteOperation,insuranceWriteOperation,passengerWriteOperation,contractLifecycleWriteOperation,contractOfferWriteOperation,contactSearchWriteOperation,undoOperation].some(owner=>owner?.pending))throw new SaveNotCommittedError(Error('Wait for the current save to finish before changing ships.'));
}
function fleetFailure(error){
 if(error?.code!=='SAVE_NOT_COMMITTED')requireCampaignReload(error,'The ship group may have been saved. Reload before trying again.','fleet-save');
 throw error;
}
function changeFleetShip(id){
 if(id===store.activeShipId)return;
 const expected=store.context();
 assertFleetReady();captureSupplierDraft();
 const perform=()=>{try{fleetOperationSession=activeModal;store.selectShip(id,expected);message('Ship selected. Its saved cargo, accounts and route are ready.');scheduleMapAreas();requestAnimationFrame(()=>{if(!$('modal').open&&store.activeShipId===id)$('ship-select')?.focus({preventScroll:true});});}catch(error){fleetFailure(error);}finally{fleetOperationSession=null;}};
 if(settingsDraft||supplierDraft){
  modal('Switch ships?','<p>Switching ships discards unconfirmed Settings or supplier-search input. Saved transactions and every ship remain in the group.</p>',()=>perform(),'Discard draft and switch',true,{awaitSave:true,saveName:'Ship selection',saveContext:'fleet-save',annotateRounding:false});
 }else perform();
}
function addFleetShip(){
 assertFleetReady();captureSupplierDraft();
 const expected=store.context();let session;
 const opened=modal('Add ship','<p>Add an independent ship to this browser’s group. Its cargo, accounts, route and history start empty. You can set its starting world and balances next.</p>'+field('name','Ship name','','text','required maxlength="120"')+(settingsDraft||supplierDraft?'<p class="notice">Adding a ship discards unconfirmed Settings or supplier-search input.</p>':''),form=>{
  assertFleetReady(session);const name=String(form.get('name')||'').trim();if(!name)throw new SaveNotCommittedError(Error('Enter a ship name.'));
  const next=S.initial();next.ship.name=name;
  try{fleetOperationSession=session;store.addShip(next,expected);session.savedRevision=state.revision;message('Ship added. Set up its campaign, or Load an older single-ship backup into this ship.');}catch(error){fleetFailure(error);}finally{fleetOperationSession=null;}
 },'Add ship',true,{awaitSave:true,saveName:'Add ship',saveContext:'fleet-save',annotateRounding:false});
 if(opened!==false)session=activeModal;
}

function deleteFleetShip(){
 assertFleetReady();captureSupplierDraft();
 const ships=store.listShips();
 if(ships.length<=1)throw new SaveNotCommittedError(Error('Keep at least one ship. Use Reset campaign to clear its data.'));
 const expected=store.context(),epoch=campaignPublicationEpoch,ship=ships.find(entry=>entry.id===expected.shipId);let session;
 const opened=modal('Delete ship?',`<p class="notice">Delete <strong>${esc(ship.name)}</strong> and its entire campaign, including cargo, credits, route, contracts and history? Other ships will be kept. This cannot be undone in the tool; keep a group backup if you may need this ship again.</p><div class="wide-actions">${btn('Export current backup','export')}</div>${check('backed','I saved a backup, or no longer need this ship and its data')}${settingsDraft||supplierDraft?'<p class="notice">Deleting this ship also discards its unconfirmed Settings or supplier-search input.</p>':''}<p class="help">Cancel keeps every ship unchanged.</p>`,form=>{
  assertFleetReady(session);
  if(campaignPublicationEpoch!==epoch)throw new SaveNotCommittedError(Error('The saved ship group changed. Close this dialog and review the current ship.'));
  if(!form.has('backed'))throw new SaveNotCommittedError(Error('Save a backup or confirm that this ship and its data are no longer needed.'));
  try{fleetOperationSession=session;store.deleteShip(expected.shipId,expected);session.savedRevision=state.revision;message(ship.name+' deleted. Other ships are unchanged.');scheduleMapAreas();requestAnimationFrame(()=>{if(!$('modal').open)$('ship-select')?.focus({preventScroll:true});});}catch(error){fleetFailure(error);}finally{fleetOperationSession=null;}
 },'Delete ship',true,{awaitSave:true,saveName:'Delete ship',saveContext:'fleet-save',annotateRounding:false});
 if(opened!==false)session=activeModal;
}

function shipActions(){
 if(!state.initialized||tab!=='Overview')return '';
 const selected=tab==='Overview'?(services.selected()||(cargoHoldOpen?'cargo':null)):null;
 const serviceButton=(label,action,kind,mutate=true)=>btn(label,action,'',mutate,'primary').replace('<button','<button aria-pressed="'+(selected===kind)+'"'+(mapExpanded?'':' aria-controls="'+(selected==='cargo'?'cargo-hold-panel':selected==='expenses'?'expense-panel':selected?'service-panel':'world-information-panel')+'"'));
 return `<div class="ship-actions" aria-label="Ship services">${serviceButton('Refuel','refuel','fuel')}${serviceButton('Refill life support','refill-support','support')}${serviceButton('Cargo Hold','cargo-hold','cargo',false)}${serviceButton('Ship expenses','ship-expenses','expenses')}${campaignTimeCounter()}</div><div class="station-support-control">${stationSupportSwitch()}</div>`;
}
function stationSupportSwitch(){
 const enabled=state.ship.stationLifeSupport===true,available=stationSupportAvailable(state);
 return btn('Use station life support','station-life-support','',true).replace('<button','<button role="switch" aria-checked="'+enabled+'"'+(!available?' data-unavailable disabled':'') )+'<span class="help">'+(enabled?'Docked: onboard LSS use paused. Jump turns this off.':available?'Off: onboard supplies in use. Enable while docked.':'No port supply at the actual location.')+'</span>';
}
function toggleStationSupport(){
 if(timeWriteOperation?.pending)return false;
 if(campaignReloadRequired)throw new SaveNotCommittedError(Error('Reload this page before editing the campaign again.'));
 if(!state.initialized||!store?.editable)throw Error('Open an editable campaign first.');
 if($('modal').open)throw new SaveNotCommittedError(Error('Close the current dialog before changing station life support.'));
 const enabled=state.ship.stationLifeSupport!==true,owner=createTimeWriteOwner();
 owner.saveName='Station life support';owner.saveSubject='station life support';
 const result=completeTimeWrite(owner,enabled?'Station life support on':'Station life support off',s=>S.setStationLifeSupport(s,enabled));
 return result&&typeof result.then==='function'?awaitCampaignDay(owner,result):result;
}
function refuelShortcut(){if(!state.ship.fuel){services.close();settings();message('Enter ship size, tank capacity and fuel aboard to enable refuelling.');return;}inputRounding=[];services.open('fuel');}
function lifeSupportCounter(){
 const q=state.ship.lifeSupport?supportStock(passengerShip(state)):null,g=q?lifeSupportGaugeValues(q.remainingDays,q.targetDays):null,days=value=>value==null?'Unknown':String(Number(Number(value).toFixed(2)));
 const above=g&&A.cmp(g.aboveDays,0)>0,station=state.ship.stationLifeSupport===true;
 const help=q?(above?days(q.remainingUnits)+' LSS · <span class="status-lss-target-label">'+g.targetDays+'d target</span> +<span class="status-lss-above-label">'+g.aboveDays+'d above</span>':(q.remainingUnits==null?'Review recorded stock':days(q.remainingUnits)+' LSS aboard')+' · '+days(q.targetDays)+'-day target'):'';
 const description=g?(station?'Station supply active; onboard consumption paused. ':'')+g.wholeDays+' whole days onboard; '+g.targetDays+'-day target; '+g.aboveDays+' days above target. Scale: 0 to '+g.scaleDays+' days.':'';
 const gauge=g?'<div class="status-lss-gauge" title="'+esc(description)+'"><progress max="'+g.scaleDays+'" value="'+g.wholeDays+'" aria-label="Life support endurance against standard refill target" aria-valuetext="'+esc(description)+'"></progress>'+(above?'<span class="status-lss-above" aria-hidden="true" style="width:'+g.abovePercent+'%"></span>':'')+'</div>':'';
 return '<div class="stat life-support-counter"><span class="label">Life support</span><span class="value">'+(station?'Station supply':q?(g?.wholeDays??'Unknown')+' days'+(q.remainingUnits==='0'?' · EMPTY':''):'Set in Settings')+'</span>'+(q?'<span class="help">'+help+'</span>'+gauge:'')+'</div>';
}
function campaignTimeCounter(){
 return `<div class="stat campaign-time"><span class="label">Campaign time</span><span class="value">${esc(displayDate(state.dateLabel,state.hours))}</span>${state.initialized?`<div class="day-controls" role="group" aria-label="Change campaign day"><button data-action="day-back" data-mutate ${state.hours<24?'data-unavailable disabled':''} title="Move the date back 24 hours without restoring supplies or reversing transactions. Use Undo to reverse an accidental advance.">&#8722;1 day</button><button data-action="day-forward" data-mutate ${!Number.isSafeInteger(state.hours+24)?'data-unavailable disabled':''} title="Advance 24 hours. Onboard LSS is used unless station life support is enabled. Undo restores the date and supplies together.">+1 day</button></div>`:''}</div>`;
}
// Time controls own their save completion, not a second campaign snapshot.
function createTimeWriteOwner(session=null){
 const owner={session,form:session?$('modal-form'):null,campaign:state,revision:state.revision,epoch:campaignPublicationEpoch,editing:editingLossEpoch,generation:modalGeneration,tab,view,pending:false,invalidated:false,publication:null,publicationDeferred:false};
 if(session)session.timeOwner=owner;timeWriteOperation=owner;return owner;
}
function invalidateTimeWriteOperation(notify=true){
 const owner=timeWriteOperation;if(!owner)return;
 owner.invalidated=true;owner.publicationDeferred=false;
 if(owner.session)owner.session.cancelled=true;
 if(owner.session&&activeModal===owner.session&&$('modal').open){
  if(notify)$('modal-error').textContent=campaignReloadRequired?campaignReloadMessage:'Campaign or editing ownership changed. Close and review the current campaign time before continuing.';
  syncModalSubmit();
 }
}
function timeWriteOwnerCurrent(owner){
 return timeWriteOperation===owner&&!owner.invalidated&&!campaignReloadRequired&&store?.editable&&editingLossEpoch===owner.editing&&tab===owner.tab&&view===owner.view&&
  (owner.session?modalCurrent(owner.session):!activeModal&&modalGeneration===owner.generation)&&
  (owner.publication?state===owner.publication&&campaignPublicationEpoch===owner.epoch+1:state===owner.campaign&&state.revision===owner.revision&&campaignPublicationEpoch===owner.epoch);
}
function restoreTimeWriteControls(owner){
 if(!owner.session||activeModal!==owner.session||!$('modal').open)return;
 for(const [control,disabled]of owner.controls||[])control.disabled=disabled;
 owner.controls=null;syncModalSubmit();
}
function timeWriteFailure(owner,error){
 if(owner.publication&&error?.code!=='SAVE_COMMITTED_PUBLICATION_FAILED')error=new SaveCommittedPublicationError(owner.publication.revision,error);
 recordSaveDebugError(error,'time-save',owner);
 owner.pending=false;owner.publicationDeferred=false;
 if(owner.session)owner.session.busy=false;
 const known=error?.code==='SAVE_NOT_COMMITTED'&&error.committed===false&&!owner.publication;
 if(known&&!owner.uiFailure){
  if(!timeWriteOwnerCurrent(owner))return false;
  if(!owner.session)throw error;
  try{
   owner.session.awaitSave=false;restoreTimeWriteControls(owner);
   if(!owner.form)$('modal-body').innerHTML='<p>The '+(owner.saveSubject||'campaign day')+' was not saved. Close this dialog and try the '+(owner.saveSubject?'switch':'day control')+' again if the change is still wanted.</p>';
   $('modal-error').textContent=error.message;return false;
  }catch(reportError){error=reportError;}
 }
 // Native close and report faults remain terminal even after the old dialog
 // detached. Reattach only its own failed closing generation, never newer UI.
 if(!activeModal&&$('modal').open&&modalGeneration===owner.closingGeneration)activeModal=owner.session;
 owner.invalidated=true;
 try{terminalModalSaveFailure(owner.session||{saveName:owner.saveName||'Campaign time',saveContext:'time-save'},error);}catch{/* Reload guards precede reporting. */}
 return false;
}
function finishTimeWrite(owner,label){
 const published=owner.publication;
 if(!published||published.revision!==owner.revision+1)throw Error('Time save completion did not publish the expected campaign.');
 if(owner.session)owner.session.savedRevision=published.revision;
 if(!timeWriteOwnerCurrent(owner))return false;
 owner.publicationDeferred=false;syncMailCheck();
 if(owner.session){$('modal-error').textContent='';owner.session.busy=false;owner.closingGeneration=modalGeneration+1;closeModal();}
 if(state!==published||campaignPublicationEpoch!==owner.epoch+1||editingLossEpoch!==owner.editing||!store?.editable||campaignReloadRequired||tab!==owner.tab||view!==owner.view||activeModal||modalGeneration!==(owner.closingGeneration??owner.generation))return false;
 render();message(label+' saved.');return false;
}
function completeTimeWrite(owner,label,change){
 if(owner.pending)return false;
 if(!timeWriteOwnerCurrent(owner))throw new SaveNotCommittedError(Error('Campaign changed. Reopen campaign time before saving.'));
 owner.publication=null;owner.publicationDeferred=false;
 const fail=error=>timeWriteFailure(owner,error);
 const finish=()=>{
  try{return finishTimeWrite(owner,label);}catch(error){return fail(error);}
  finally{owner.pending=false;owner.publicationDeferred=false;if(owner.session)owner.session.busy=false;}
 };
 let result;
 try{result=act(label,change,owner.revision,{announce:false,onPrepared:()=>{
  if(!timeWriteOwnerCurrent(owner))throw Error('Campaign changed. Reopen campaign time before saving.');
  owner.pending=true;
  if(owner.session){
   owner.session.awaitSave=true;
   owner.controls=new Map([...owner.form.querySelectorAll('input,select,textarea,button')].map(control=>[control,control.disabled]));
   for(const control of owner.controls.keys())control.disabled=true;
   syncModalSubmit();
  }
 }});}catch(error){return fail(error);}
 return result&&typeof result.then==='function'?Promise.resolve(result).then(finish,fail):finish();
}
function awaitCampaignDay(owner,result){
 // Observe both outcomes before constructing the pending screen. UI failure
 // cannot abandon the provider or turn a rejected save into an unhandled one.
 const completed=Promise.resolve(result).then(value=>{
  try{if(owner.session&&activeModal===owner.session)syncModalSubmit();return value;}catch(error){return timeWriteFailure(owner,error);}
 },error=>timeWriteFailure(owner,error));
 owner.promise=completed;owner.pendingGeneration=modalGeneration+1;
 try{
  const opened=modal('Saving '+(owner.saveSubject||'campaign day'),'<p>Saving '+(owner.saveSubject||'the campaign day')+'. Wait for the result before continuing.</p>',null,undefined,true,{retainRounding:true,awaitSave:true,saveName:owner.saveName||'Campaign time',saveContext:'time-save',annotateRounding:false});
  if(opened===false)throw Error('Campaign time could not acquire its pending screen.');
  owner.session=activeModal;owner.session.busy=true;owner.session.mutates=true;syncModalSubmit();
 }catch(error){
  if(modalGeneration===owner.pendingGeneration&&activeModal?.saveContext==='time-save')owner.session=activeModal;
  owner.uiFailure=true;owner.invalidated=true;owner.publicationDeferred=false;
  if(owner.publication)error=new SaveCommittedPublicationError(owner.publication.revision,error);
  try{terminalModalSaveFailure(owner.session||{saveName:owner.saveName||'Campaign time',saveContext:'time-save'},error);}catch{/* Reload guards precede reporting. */}
 }
 return completed;
}
function changeCampaignDay(direction){
 if(timeWriteOperation?.pending)return false;
 if(campaignReloadRequired)throw new SaveNotCommittedError(Error('Reload this page before editing the campaign again.'));
 if(!state.initialized||!store?.editable)throw Error('Open an editable campaign first.');
 if($('modal').open)throw new SaveNotCommittedError(Error('Close the current dialog before changing the campaign day.'));
 const hours=state.hours+direction*24;
 if(!Number.isSafeInteger(hours)||hours<0)throw Error('Cannot move outside the supported campaign time or before its start.');
 const before=displayDate(state.dateLabel,state.hours),after=displayDate(state.dateLabel,hours),owner=createTimeWriteOwner();
 const result=completeTimeWrite(owner,(direction>0?'Time advanced +1 day: ':'Time correction -1 day: ')+before+' to '+after+(direction<0?' (supplies and transactions unchanged)':''),s=>{s.hours=hours;});
 return result&&typeof result.then==='function'?awaitCampaignDay(owner,result):result;
}
// Background map updates replace SVG nodes. Keep the user's keyboard target
// when the same world/hex remains visible; never move focus to a different stop.
function captureMapFocus(){
 const active=document.activeElement;
 return active?.matches('svg [data-action]')?{action:active.dataset.action,arg:active.dataset.arg}:null;
}
function restoreMapFocus(target){
 if(!target||document.activeElement!==document.body)return;
 const next=[...document.querySelectorAll('.world-map [data-action]')].find(el=>el.dataset.action===target.action&&el.dataset.arg===target.arg);
 next?.focus({preventScroll:true});
}
function render(){if(!core)return;if(cargoRemoval.pending)return;if(plannedRoutePresentationHeld()||clearRoutePresentationHeld())return;if(accountsBusy()&&!accountsWriteOperation?.presenting)return;if(passengerWriteOperation?.pending&&!passengerWriteOperation.invalidated)return;if(contractLifecycleWriteOperation?.pending&&!contractLifecycleWriteOperation.invalidated)return;if(contractOfferWriteOperation?.pending&&!contractOfferWriteOperation.invalidated)return;if(contactSearchWriteOperation?.pending&&!contactSearchWriteOperation.invalidated)return;if(insuranceWriteOperation?.pending&&!insuranceWriteOperation.invalidated)return;if(purchaseWriteOperation?.pending&&!purchaseWriteOperation.invalidated)return;if(expenseServices.publicationDeferred())return;if(saleWriteOperation?.pending&&!saleWriteOperation.invalidated)return;if(timeWriteOperation?.publicationDeferred&&!timeWriteOperation.invalidated)return;if(worldWriteOperation?.publicationDeferred&&!worldWriteOperation.invalidated)return;captureSupplierDraft();captureSettingsDisclosures();if(settingsOperation&&!settingsOperation.invalidated&&(settingsOperation.pending||settingsOperation.publicationDeferred))return;if(undoOperation?.pending&&undoOperation.publicationDeferred&&!undoOperation.invalidated)return;if(replacementReview?.pending&&replacementReview.publicationDeferred&&!replacementReview.invalidated)return;const mapFocus=captureMapFocus();if(routeDraft&&(routeDraft.revision!==state.revision||!store?.editable))routeDraft=null;if(view&&!world(view))view=state.actual;selected=new Set([...selected].filter(id=>state.lots.some(l=>l.id===id)));$('summary').innerHTML=[['Ship',state.ship.name],['Current world',actual()?.name||'Not set']].map(([l,v])=>`<div class="stat"><span class="label">${esc(l)}</span><span class="value">${esc(v)}</span></div>`).join('')+fuelCounter()+lifeSupportCounter()+holdCounter()+`<div class="stat"><span class="label">Credits</span><span class="value mono">${money(state.bank)}</span></div>`;if($('fleet-controls'))$('fleet-controls').innerHTML=fleetControls();$('ship-actions').innerHTML=shipActions();if($('player-link-share'))$('player-link-share').innerHTML=playerLinkControls();$('tabs').innerHTML=['Overview','Trade','Cargo','Contracts','Accounts','Dashboard','History','Settings'].map(t=>btn(t,'tab',t,false,tab===t?'active':'').replace('<button','<button '+(tab===t?'aria-current="page"':''))).join('');if(store?.recovery){$('main').innerHTML=panel('Recover saved campaign',`<div class="panel-body"><p class="notice">${esc(store.recoveryMessage||'Saved data needs recovery.')}</p><p>The saved data has not been replaced. Export its raw contents before importing a valid backup or resetting.</p><div class="wide-actions">${btn('Copy Error Report','dev-copy-errors')}${btn('Export raw saved data','export')}${btn('Load campaign (JSON)','import','',true)}${btn('Reset campaign','reset','',true,'danger')}</div></div>`);}else if(!state.initialized){$('main').innerHTML=`<section class="panel welcome"><span class="eyebrow">YOUR NEXT TRADE STARTS HERE</span><h2>Bring your campaign aboard.</h2><p class="muted">Set your current world, ship and bank balance. Add cargo you already own without buying it again. Your campaign stays in this browser; export a backup whenever you need one.</p><div class="wide-actions">${btn('Set up campaign','setup','',true,'primary')}${btn('Load campaign (JSON)','import')}${btn('Backup all ships','export')}${btn('Export this ship','export-ship')}</div><p class="help">Free static tool · Traveller Map world data · Core Rulebook Update 2022 · Optional Merchant Prince insurance and taxes</p></section>`;}else if(tab==='Overview')$('main').innerHTML='<div class="navigation-layout'+(mapExpanded?' map-expanded':'')+'">'+mapPanel()+(mapExpanded?'':services.visible()?services.panel():cargoHoldOpen?cargoHoldPanel(state,core):worldScreen(viewed()))+'</div>';else if(tab==='Trade')$('main').innerHTML=tradeLocation()+tradeTabs()+tradeToolbar()+(tradeSide==='buy'?marketPanel():sellPanel())+cargoPanel(false)+tradeOtherCargoPanel();else if(tab==='Cargo')$('main').innerHTML=cargoPanel(true)+policyPanel();else if(tab==='Contracts')$('main').innerHTML=contractsPanel();else if(tab==='Accounts')$('main').innerHTML=accountsPanel();else if(tab==='Dashboard')$('main').innerHTML=dashboardPanel(state);else if(tab==='History')$('main').innerHTML=historyPanel();else $('main').innerHTML=settingsPanel();mountSupplierForm();mountSettingsForm();if($('modal').open)suspendSettingsForm();document.querySelectorAll('[data-mutate]').forEach(b=>b.disabled=(!store?.editable&&!(b.closest('#ship-actions')&&b.getAttribute('aria-pressed')==='true'))||b.hasAttribute('data-unavailable')||services.active()&&!b.closest('#service-panel,#expense-panel')&&!(b.closest('#ship-actions')&&['refuel','refill-support','ship-expenses'].includes(b.dataset.action)));services.syncControls();restoreMapFocus(mapFocus);}
function mapHexGrid(w,point,scale){
 if(!showHexes||scale<24)return '';
 const radius=scale/Math.sqrt(3),cells=[];
 const center=camera(w,mapPan,mapZoom),rx=Math.ceil(MAP_GEOMETRY.halfWidth/(scale*Math.sqrt(3)/2))+2,ry=Math.ceil(MAP_GEOMETRY.halfHeight/scale)+2;
 for(let x=Math.floor(center.x)-rx;x<=Math.ceil(center.x)+rx;x++)for(let y=Math.floor(center.y)-ry;y<=Math.ceil(center.y)+ry;y++){
  const dx=x-w.x,dy=y-w.y;const [cx,cy]=point({x,y});

  const corners=Array.from({length:6},(_,i)=>[cx+radius*Math.cos(i*Math.PI/3),cy+radius*Math.sin(i*Math.PI/3)].join(',')).join(' ');
  const hx=((Number(w.hex.slice(0,2))-1+dx)%32+32)%32+1,hy=((Number(w.hex.slice(2))-1+dy)%40+40)%40+1;
  const hex=String(hx).padStart(2,'0')+String(hy).padStart(2,'0');
  cells.push(`<polygon data-hex="${hex}" ${routeDraft?`data-action="map-empty" data-arg="${x},${y}" role="button" tabindex="0" aria-label="Choose hex ${hex}"`:""} points="${corners}"/>${scale>=50?`<text x="${cx}" y="${cy+(scale>=100?-.4*scale:18)}" text-anchor="middle">${hex}</text>`:''}`);
 }
 return '<g class="hex-grid">'+cells.join('')+'</g>';
}
const mapLabelMeasure=document.createElement('canvas').getContext('2d');
function mapWorldLabel(w,x,y,scale){
 const withUwp=showUwp&&mapZoom>=2.0,close=mapZoom>=2.0;
 let uwp='';if(withUwp){try{uwp=R.context(w,core).uwp.raw;}catch{uwp=w.uwp||'Unknown UWP';}}
 mapLabelMeasure.font='10px system-ui, sans-serif';
 const width=mapLabelMeasure.measureText(w.name).width;
 let name=w.name,size=10*(scale/50)*Math.min(1,36/Math.max(1,width));
 if(close){
  size=14;mapLabelMeasure.font=size+'px system-ui, sans-serif';
  while(name.length>1&&mapLabelMeasure.measureText(name+(name!==w.name?'…':'')).width>76)name=name.slice(0,-1);
  if(name!==w.name)name+='…';
 }
 return '<text class="world-name'+(worldMapFacts(w).capital?' capital-name':'')+'" x="'+x+'" y="'+(close?y+Math.max(43.2,46.8*Math.min(1,scale/120)):y-Math.max(8,11*scale/50))+'" text-anchor="middle" style="font-size:'+size+'px">'+esc(name)+'</text>'+(withUwp?'<text class="world-uwp" x="'+x+'" y="'+(y+28.8*Math.min(1,scale/120))+'" text-anchor="middle" fill="#a6bacb" style="font:10px ui-monospace,monospace">'+esc(uwp)+'</text>':'');
}
function worldScreen(w){
 if(!w)return '';
 const published=planetInformation(w),facts=worldMapFacts(w),isActual=w.id===state.actual;
 let data=published;
 const rows=rs=>'<dl class="world-facts">'+rs.map(([label,value])=>'<dt>'+esc(label)+'</dt><dd>'+esc(value)+'</dd>').join('')+'</dl>';
 let codes='',effective='';
 if(!w.emptySpace)try{
  const c=ctx(w.id);
  codes='<div class="screen-trade"><h3>Calculator trade codes</h3><div class="badge-row">'+c.codes.map(code=>'<span title="'+esc(tradeCodeLabel(code))+'">'+esc(code)+'</span>').join('')+(c.unknown.length?'<span>Incomplete UWP</span>':!c.codes.length?'<span>No qualifying codes</span>':'')+'</div></div>';
  if(w.overrideUWP){
   data=planetInformation(w,{uwp:c.uwp.raw});
   effective='<p class="help screen-override">Campaign UWP override. Published UWP: <span class="mono">'+esc(published.uwp)+'</span>. Reason: '+esc(w.overrideReason||'Not recorded')+'. Population uses the effective UWP and published PBG multiplier. Other world data and map symbols show published values.</p>';
  }
  if(facts.zone!==null&&w.zone!==facts.zoneName)effective+='<p class="help screen-override">Calculator travel zone: '+esc(w.zone)+'. The world data and map symbols show the published zone.</p>';
 }catch(error){codes='<p class="bad">'+esc(error.message)+(w.overrideUWP?' Effective UWP unavailable; published UWP and population are shown.':'')+'</p>';}
 const body=w.emptySpace?'<p class="help">Empty space: no planet, starport or services.</p>':rows(data.summary)+'<section class="screen-uwp"><div class="screen-section-heading"><h3>'+((w.overrideUWP&&data!==published)?'Effective Universal World Profile':'Universal World Profile')+'</h3><span class="mono">'+esc(data.uwp)+'</span></div><div class="screen-uwp-scroll" tabindex="0" role="region" aria-label="Decoded World Profile table"><table aria-label="Decoded Universal World Profile"><thead><tr><th>Field</th><th>Code</th><th>Meaning</th></tr></thead><tbody>'+data.decoded.map(row=>'<tr>'+row.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></section><div class="screen-system">'+rows(data.system.filter(([label])=>['Gas giants','Bases'].includes(label)))+'</div>'+codes+effective;
 return '<aside id="world-information-panel" class="panel world-screen world-info" aria-label="Selected world data"><div class="screen-topline"><span>● World data</span><span>'+(isActual?'Ship location':'Selected world')+'</span></div><div class="screen-title"><h2><strong>'+esc(w.name)+'</strong></h2>'+(!w.emptySpace?'<span class="tag '+(facts.zone==='R'?'illegal':facts.zone==='A'?'amber':'')+'">'+esc(facts.zoneName)+'</span>':'')+'</div><p class="screen-source help">Traveller Map · M1105'+(w.emptySpace?' · Empty hex':'')+'</p>'+body+(state.campaignPolitics&&campaignAllegiance(state.campaignPolitics,w.x,w.y)?'<p class="campaign-allegiance">Campaign allegiance: Drinax · Published: '+esc(w.raw?.Allegiance??'?')+'</p>':'')+'<div class="world-actions">'+(w.emptySpace?'':btn('Planet information','planet-info',w.id))+(w.id!==state.actual?btn('Use as starting world','set-location',w.id,true,'small'):'')+(w.emptySpace?'':btn('World override','override',w.id,true,'small'))+'<span class="help">Fuel: '+(M.fuel(w,state.ship,core)?'available':'unconfirmed / unavailable')+'</span></div>'+mapKeyMarkup()+'<p class="screen-footer help">Ship: '+esc(actual()?.name)+' · Selecting a world does not move the ship.</p></aside>';
}
// This control always follows the saved route's actual position, never the
// browsed world. It only opens the existing one-leg confirmation.
function routeJumpControl(){
 const next=routeDraft?null:world(state.route[state.routeIndex+1]);
 const reason=routeDraft?'Finish or cancel route planning before jumping.':next?'Opens the jump confirmation.':state.route.length>1?'Route complete. Plan another route for your next jump.':'Plan a route to choose your next jump.';
 const label=next?'Jump to '+next.name+' →':'Next jump';
 const button=btn(label,'jump','',true,'primary').replace('<button','<button aria-describedby="route-jump-help" '+(next?'':'data-unavailable disabled'));
 return `<div class="route-next"><div class="next-destination"><span class="help">Next destination</span><strong>${esc(next?.name||(routeDraft?'Planning route':state.route.length>1?'Route complete':'No route planned'))}</strong></div>${button}</div><p id="route-jump-help" class="help">${esc(reason)}</p>${jumpUndoControl()}`;
}
function jumpUndoControl(){
 const eligibility=S.jumpUndoEligibility(state),pending=currentJumpAttempt(state);
 const reason=pending?.mulliganUsed?'Mulligan used. The next jump is your one fresh, final attempt.':eligibility.reason;
 const allowed=eligibility.allowed&&!routeDraft;
 return '<div class="row">'+btn('Undo Jump','jump-undo','',true).replace('<button','<button aria-describedby="jump-undo-help" '+(allowed?'':'data-unavailable disabled'))+'<span id="jump-undo-help" class="help">'+esc(routeDraft?'Finish or cancel route planning before undoing a jump.':reason)+'</span></div>';
}
function clearJumpPreviews(){
 view=state.actual;mapPan={x:0,y:0};mapAnchor=null;routeDraft=null;
 previewSale=null;editSale=null;saleQuotes.clear();saleTaxDice.clear();selected.clear();snapshotId=null;
 contractDrafts=[];mailCheck=null;passengers.clear();syncMailCheck();
}
// Undo owns only its in-flight UI completion, never a second campaign snapshot.
function invalidateUndoOperation(){
 const owner=undoOperation;if(owner){owner.invalidated=true;if(owner.session)owner.session.cancelled=true;}
 if(activeModal?.undoCommit)activeModal.cancelled=true;
 if(activeModal&&$('modal').open&&(activeModal.undoCommit||activeModal===owner?.session)){
  if(campaignReloadRequired)$('modal-error').textContent=campaignReloadMessage;
  else if(!activeModal.terminal)$('modal-error').textContent='Campaign or editing ownership changed. Close and reopen Undo from the current campaign.';
  syncModalSubmit();
 }
}
function assertUndoReady(session=null){
 if(campaignReloadRequired)throw new SaveNotCommittedError(Error('Reload this page before editing the campaign again.'));
 if(!store?.editable)throw new SaveNotCommittedError(Error('This tab is read-only. Take over editing first.'));
 if(activeModal?.awaitSave&&activeModal.busy&&activeModal!==session)throw new SaveNotCommittedError(Error('Wait for the current campaign save to finish.'));
 if(services.active())throw new SaveNotCommittedError(Error('Finish or cancel the open ship service before undoing a campaign change.'));
}
function completeUndoWrite(owner,save,cleanup){
 assertUndoReady(owner.session);
 if(undoOperation?.pending)throw new SaveNotCommittedError(Error('Wait for the current Undo to finish.'));
 undoOperation=owner;owner.pending=true;
 const release=()=>{owner.pending=false;if(undoOperation===owner)undoOperation=null;};
 const fail=error=>{
  release();
  // The shared modal reports errors only while it remains open and owned. An
  // Undo Jump whose screen disappeared must still lock an uncertain save.
  if(owner.dedicated&&!(error?.code==='SAVE_NOT_COMMITTED'&&error.committed===false)&&(activeModal!==owner.session||!$('modal').open)){
   try{terminalModalSaveFailure(owner.session,error);}catch{/* Reload guards precede reporting. */}
  }
  throw error;
 };
 const finish=()=>{
  try{
   if(owner.uiFailure||owner.invalidated||!store?.editable||undoOperation!==owner||(owner.session&&!modalCurrent(owner.session)))return;
   if(state.revision!==owner.revision+1)throw Error('Undo completion did not publish the expected campaign.');
   owner.publicationDeferred=false;
   try{syncMailCheck();cleanup();}catch(cause){throw new SaveCommittedPublicationError(owner.revision+1,cause);}
  }catch(error){return fail(error);}finally{release();}
 };
 let result;try{result=save();}catch(error){return fail(error);}
 if(result&&typeof result.then==='function')return owner.promise=Promise.resolve(result).then(finish,fail);
 return finish();
}
function immediateUndoFailure(owner,error){
 recordSaveDebugError(error,'undo-save',owner);
 const session=owner.session;if(session)session.busy=false;
 if(owner.uiFailure){if(activeModal===session)syncModalSubmit();return;}
 if(error?.code==='SAVE_NOT_COMMITTED'&&error.committed===false){
  if(session&&activeModal===session&&$('modal').open){
   $('modal-body').innerHTML='<p>This Undo was not saved. Close this dialog, review the current History, and try Undo again if it is still wanted.</p>';
   $('modal-error').textContent=error.message;syncModalSubmit();return;
  }
  throw error;
 }
 terminalModalSaveFailure(session||{saveName:'Undo',saveContext:'undo-save',terminal:false,cancelled:false},error);
 if(session&&activeModal===session)syncModalSubmit();
}
function awaitImmediateUndo(owner,result){
 // Install both handlers before rendering a pending screen, so a display fault
 // cannot abandon a write or hide a rejection. No extra confirmation is added.
 const completed=Promise.resolve(result).then(()=>{
  const session=owner.session;if(session)session.busy=false;
  if(owner.uiFailure){if(activeModal===session)syncModalSubmit();return;}
  try{
   if(session&&activeModal===session&&$('modal').open){
    if(owner.invalidated||!store?.editable){$('modal-body').innerHTML='<p>The Undo save finished after the campaign or editor changed. Close this dialog and review the current History before continuing.</p>';syncModalSubmit();}
    else closeModal();
   }
  }catch(cause){immediateUndoFailure(owner,new SaveCommittedPublicationError(owner.revision+1,cause));}
 },error=>immediateUndoFailure(owner,error));
 owner.promise=completed;owner.pendingGeneration=modalGeneration+1;
 try{
  const opened=modal('Undoing latest action','<p>Saving Undo. Wait for the result before continuing.</p>',null,undefined,true,{awaitSave:true,saveName:'Undo',saveContext:'undo-save',annotateRounding:false});
  if(opened===false)throw Error('Undo could not acquire its pending screen.');
  owner.session=activeModal;owner.session.busy=true;syncModalSubmit();
 }catch(error){
  if(modalGeneration===owner.pendingGeneration&&activeModal?.saveContext==='undo-save')owner.session=activeModal;
  owner.uiFailure=true;owner.invalidated=true;
  try{terminalModalSaveFailure(owner.session||{saveName:'Undo',saveContext:'undo-save',terminal:false,cancelled:false},error);}catch{/* Reload guards precede display and role notification. */}
 }
 return completed;
}
function undoJump(){
 if(undoOperation?.pending)return false;
 assertUndoReady();
 const eligibility=S.jumpUndoEligibility(state);if(!eligibility.allowed)throw Error(eligibility.reason);
 const revision=state.revision;
 modal('Undo Jump · one mulligan',`<p>Return to <strong>${esc(world(eligibility.jump.from)?.name||eligibility.jump.from)}</strong> and restore the pre-jump date, fuel, life support, route, contracts and insurance?</p><p>This uses this departure’s only mulligan. The next jump initiation generates one fresh roll. Cancel, reopening and reloading will keep that new roll. The repeated jump cannot be undone again.</p><p class="help">Saved suppliers and cargo are retained. Jump history remains available for audit. A later campaign change makes Undo Jump unavailable.</p>`,()=>{
  const owner={revision,session:activeModal,dedicated:true,pending:false,invalidated:false,uiFailure:false,promise:null};
  return completeUndoWrite(owner,()=>campaignWrites.undoJump(revision),()=>{clearJumpPreviews();render();message('Jump undone. Returned to the departure world. One fresh attempt remains.');});
 },'Use mulligan & return',true,{awaitSave:true,saveName:'Undo Jump',saveContext:'undo-jump-save'});
 activeModal.undoCommit=true;syncModalSubmit();
}
function undoLatestChange(){
 if(undoOperation?.pending)return false;
 assertUndoReady();
 const label=state.undo.at(-1)?.label,isJump=!!state.undo.at(-1)?.jumpEventId||label?.startsWith('Jump: '),eligibility=isJump&&S.jumpUndoEligibility(state),mulligan=eligibility?.attempt;
 if(isJump&&mulligan&&!eligibility.allowed)throw Error('Cannot undo this protected jump. '+eligibility.reason+' Nothing was changed. Use individual World Changes corrections for eligible world fields.');
 const owner={revision:state.revision,session:null,pending:false,invalidated:false,uiFailure:false,promise:null};
 try{
  const result=completeUndoWrite(owner,()=>campaignWrites.undo(owner.revision),()=>{
   passengers.clear();
   if(isJump)clearJumpPreviews();
   else if(label==='Mail check'){contractDrafts=contractDrafts.filter(c=>c.kind!=='mail');mailCheck=null;}
   else if(['Contract search','Contract offer edited'].includes(label)){contractDrafts=[];mailCheck=null;}
   render();message(isJump?'Jump undone. Returned to the departure world.'+(mulligan?' One fresh attempt remains.':''):'Latest action undone.');
  });
  if(result&&typeof result.then==='function')return awaitImmediateUndo(owner,result);
 }catch(error){return immediateUndoFailure(owner,error);}
}
function routeStops(){
 const ids=routeDraft?routeDraft.path:state.route;
 return ids.map((id,i)=>{
  const current=routeDraft?i===0&&id===state.actual:i===state.routeIndex&&id===state.actual;
  const next=!routeDraft&&i===state.routeIndex+1;
  const badge=current?'Current':next?'Next':'';
  const button=btn((i+1)+'. '+world(id)?.name,'world',id,false,(current?'current ':next?'next ':'')+(!routeDraft&&i<state.routeIndex?'done':''))
   .replace('<button','<button '+(!routeDraft?'data-player-route-index="'+i+'" ':'')+(current?'aria-current="location"':''))
   .replace('</button>',badge?' <span class="route-stop-status">'+badge+'</span></button>':'</button>');
  return '<li>'+button+(i<ids.length-1?'<span class="route-arrow" aria-hidden="true">→</span>':'')+'</li>';
 }).join('');
}
function mapPanel(){queueMapGeometry();updateMapGeometry();const w=viewed();if(!w)return '';if(mapAnchor!==w.id){mapAnchor=w.id;mapPan={x:0,y:0};scheduleMapAreas();}const worlds=visibleMapWorlds(Object.values({...mapAreas.worlds,...known,...state.worlds}),camera(w,mapPan,mapZoom),50*mapZoom);const cx=MAP_GEOMETRY.originX,cy=MAP_GEOMETRY.originY,scale=50*mapZoom;const point=x=>[cx+(x.x-w.x)*scale*Math.sqrt(3)/2,cy+((x.y+((x.x%2+2)%2)*.5)-(w.y+((w.x%2+2)%2)*.5))*scale];const route=(routeDraft?routeDraft.path:state.route).map(id=>world(id)).filter(Boolean);const path=route.map(x=>point(x).join(',')).join(' ');const savedPath=state.route.map(id=>world(id)).filter(Boolean).map(x=>point(x).join(',')).join(' ');const level=mapLevel(mapZoom),overview=level!=='world';const svg=`<svg data-map-level="${level}" class="world-map" aria-describedby="map-zoom-hint" viewBox="0 0 ${MAP_GEOMETRY.width} ${MAP_GEOMETRY.height}" role="img" aria-label="${overview?(level==='subsector'?'Subsector map; drag to pan, zoom in to browse worlds':'Sector map; drag to pan, zoom in to browse worlds'):'Local world map; drag to pan, click a world to browse'}"><defs><pattern id="stars" width="37" height="43" patternUnits="userSpaceOnUse"><circle cx="7" cy="13" r=".6" fill="#376076"/></pattern></defs><rect width="${MAP_GEOMETRY.width}" height="${MAP_GEOMETRY.height}" fill="url(#stars)"/><g class="map-content" transform="translate(${mapPan.x} ${mapPan.y})">${overview?overviewMarkup({anchor:w,pan:mapPan,zoom:mapZoom,sectors:mapOverview.sectors||[],catalogs:mapOverview.cache,showTerritories,measure:(name,size)=>{mapLabelMeasure.font='600 '+size+'px system-ui, sans-serif';return mapLabelMeasure.measureText(name).width;}}):(showTerritories?mapTerritories({anchor:w,pan:mapPan,zoom:mapZoom,sectors:mapOverview.sectors||[],catalogs:mapOverview.cache}):'')+(mapZoom>=.2&&mapZoom<=.8?overviewMarkup({anchor:w,pan:mapPan,zoom:mapZoom,sectors:mapOverview.sectors||[],catalogs:mapOverview.cache,worldOverlay:true,measure:(name,size)=>{mapLabelMeasure.font='600 '+size+'px system-ui, sans-serif';return mapLabelMeasure.measureText(name).width;}}):'')+selectedWorldHex(cx,cy,scale)+mapHexGrid(w,point,scale)}${showTerritories&&state.campaignPolitics?campaignTerritoryMarkup(state.campaignPolitics,(x,y)=>[cx+(x-w.x)*scale*Math.sqrt(3)/2,cy+(y-w.y-((w.x%2+2)%2)*.5)*scale]):''}<polyline class="planned-route-line" points="${savedPath}" fill="none" stroke="#62d3dd" stroke-width="1.5" opacity=".85"/>${routeDraft?`<polyline class="draft-route-line" points="${path}" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="5 3"/>`:""}${(overview?[]:worlds).map(x=>{const[p,q]=point(x);return `<g class="${x.id===w.id?'selected-world':''}" role="button" tabindex="0" aria-label="Browse ${esc(x.name)}" data-action="map-world" data-arg="${x.id}"><title>${esc(x.name)} · ${esc(x.hex)}</title><circle class="world-hit" cx="${p}" cy="${q}" r="${Math.min(20,scale*.4)}" fill="transparent" stroke="none" pointer-events="all"/>${publishedWorldBody(x,p,q,{radius:mapZoom>=2.0?Math.min(12,scale/10):(x.id===state.actual?(scale<24?4:7):(scale<24?2:4)),selected:x.id===w.id})}${worldSymbols(x,p,q,{close:mapZoom>=2.0,zones:mapZoom>=1.4,selected:x.id===w.id,actual:x.id===state.actual,scale})}${mapWorldLabel(x,p,q,scale)}</g>`;}).join('')}${overview&&actual()?`<circle class="overview-location" cx="${point(actual())[0]}" cy="${point(actual())[1]}" r="2.5"><title>Actual location: ${esc(actual().name)}</title></circle>`:''}</g></svg>`;return `<section id="overview-navigation" class="panel navigation-panel" aria-label="Navigation"><div class="map-caption"><span class="map-location">${esc(w.sector)} · ${esc(w.hex)} · <strong>${w.id===state.actual?'Viewing current location':'Browsing '+esc(w.name)+' · ship at '+esc(actual()?.name)}</strong><span id="map-load-status" role="status"></span>${showTerritories&&state.campaignPolitics?.claims.length?'<span class="campaign-allegiance">Campaign territory: Drinax · violet / lavender</span>':''}</span><div class="map-zoom-slider"><label for="map-zoom-range">Zoom</label><input id="map-zoom-range" type="range" min="${MIN_MAP_ZOOM*100}" max="${MAX_MAP_ZOOM*100}" step="any" value="${mapZoom*100}" aria-valuetext="${Math.round(mapZoom*100)}%" aria-describedby="map-zoom-hint"><output id="map-zoom-value" for="map-zoom-range">${Math.round(mapZoom*100)}%</output></div>${btn(mapExpanded?'Restore panels':'Expand map','map-expand','',false,'map-expand-toggle').replace('<button','<button aria-expanded="'+mapExpanded+'" aria-controls="overview-navigation"')}</div><div class="map-viewport">${svg}</div><div class="map-toolbar"><div class="map-tools">${btn('Find world','find')}${btn('Campaign territory','campaign-territory','',true)}<details id="route-menu" class="route-menu"><summary>Route <span aria-hidden="true">▾</span></summary><div class="route-menu-items">${btn('Plot route','route','',true)}${btn('Auto plot','route-auto','',true)}${btn('Build route','route-build','',true)}${btn('Clear planned route','route-clear','',true)}</div></details>${btn('Current system','world',state.actual)}<label class="map-switch">UWP<input type="checkbox" role="switch" id="map-uwp" aria-label="Show UWP" ${showUwp?'checked':''}></label><label class="map-switch">Political<input type="checkbox" role="switch" id="map-territories" aria-label="Political territory" ${showTerritories?'checked':''}></label>${btn('↻','nearby').replace('<button','<button aria-label="Refresh nearby" title="Refresh nearby"')}</div><div class="map-toolbar-row"><div class="map-zoom-controls" role="group" aria-label="Map zoom">${btn('−','map-zoom-out').replace('<button','<button aria-label="Zoom out"')}${btn('+','map-zoom-in').replace('<button','<button aria-label="Zoom in"')}${btn('Reset view','map-zoom-reset')}<span class="help" aria-live="polite">${Math.round(mapZoom*100)}%</span><span class="map-level-label">${overview?(level==='subsector'?'Subsectors':'Sectors'):(showUwp&&mapZoom>=2.0?'Worlds + UWP':'Worlds')}</span></div><div class="jump-bar"><div class="row">${btn('Previous','browse-prev')}${btn('Next','browse-next')}<span class="help">Browse route</span></div></div><span id="map-zoom-hint" class="map-zoom-hint">Ctrl + scroll to zoom.</span></div></div>${routeFuelAlert(route.map(w=>w.id)).replace('class="notice"','class="notice planned-route-review"')}<details class="map-hint"><summary>Map controls &amp; data</summary><p>Drag to pan; click a world to browse, or choose stops during Auto plot / Build route. Ctrl + scroll to zoom. Current system returns to the ship; Reset view recenters the viewed world and resets zoom. Browsing never moves the ship. The cyan planned route remains visible; a white dashed line previews unsaved route changes. Nearby areas load as you pan. Subsector names and boundaries display from 16% through 80%; below 20%, they take priority; below 16%, sector names and A–P letters give the wider view. Political territory uses real M1105 borders; unshaded space is not a sovereignty claim. Published world appearance, capital names, allegiance codes, starport, gas-giant, Naval/Scout base and travel-zone symbols display at close zoom (200–288%); the key is below World data. Missing symbols do not establish missing data. UWP labels use calculator overrides when set. Hex numbers hide below 80% and use sector-local coordinates. Route planning still loads 12 parsecs around each stop.</p></details><div class="panel-body world-correction">${btn('Make current world','make-current-world',w.id,true).replace('<button','<button '+(w.id===state.actual?'data-unavailable disabled':''))}${btn('Clear Route','route-clear','',true)}<span class="help">GM location correction. The planned route will be cleared.</span></div>${mapRouteControls()}<div class="planned-route" role="group" aria-label="${routeDraft?'Route preview':'Planned route'}"><div class="route-heading"><div class="route-title"><strong>${routeDraft?'Route preview':'Planned route'} · ${route.length} ${route.length===1?'stop':'stops'}</strong><span class="briefing-actions">${btn('Copy Player Briefing','player-briefing','',false,'small')}${ruleInfo('player-briefing')}</span><span class="help">Choose a stop to browse. Your ship stays at ${esc(actual()?.name)}.</span></div><div class="route-jump">${routeJumpControl()}</div></div><ol class="route-list" aria-label="${routeDraft?'Route preview':'Planned route'}">${routeStops()}</ol></div></section>`;}
// Keep one logical map unit equal to one CSS pixel. A taller adjacent service
// changes the visible bounds, never the zoom or geographic center. The SVG stays
// absolutely positioned so its old aspect cannot feed back into the slot size.
function updateMapGeometry(){
 const viewport=document.querySelector('.map-viewport');
 if(viewport){
  const {width,height}=viewport.getBoundingClientRect();
  if(width>0&&height>0)return setMapGeometry(width,height);
 }
 const main=$('main'),style=getComputedStyle(main),available=Math.max(1,main.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight));
 const width=!mapExpanded&&window.innerWidth>=1100?Math.max(1,(available-18)*.61-2):Math.max(1,available-2);
 const height=mapExpanded?Math.max(window.innerWidth<=620?540:620,Math.min(1100,window.innerHeight*.8)):Math.max(400,Math.min(600,width*.43));
 return setMapGeometry(width,height);
}
let mapViewportElement=null,mapGeometryFrame=0;
const mapViewportObserver=typeof ResizeObserver==='undefined'?null:new ResizeObserver(()=>{
 if(tab==='Overview'&&viewed()&&updateMapGeometry()){scheduleMapPaint();scheduleMapAreas();}
});
function queueMapGeometry(){
 if(mapGeometryFrame)return;
 mapGeometryFrame=requestAnimationFrame(()=>{
  mapGeometryFrame=0;
  const viewport=document.querySelector('.map-viewport');
  if(viewport!==mapViewportElement){mapViewportObserver?.disconnect();mapViewportElement=viewport;if(viewport)mapViewportObserver?.observe(viewport);}
  if(tab==='Overview'&&viewport&&updateMapGeometry()){scheduleMapPaint();scheduleMapAreas();}
 });
}

function tradeLocation(){return '<div class="trade-location"><span>Trading at: <strong>'+esc(actual()?.name)+'</strong></span>'+btn('Current system','world',state.actual)+btn('Browse map','tab','Overview')+'</div>';}

function tradeTable(kind,headers,widths,rows,cls=''){
 if(kind==='sale'||kind==='owned-sale')rows=labelSaleCells(headers,rows);
 return '<div class="scroll '+cls+'"'+(kind==='sale'?' role="region" tabindex="0" aria-label="Cargo sale lots, quantities and actions"':'')+'><table class="trade-table '+kind+'-table'+(kind==='owned-sale'?' cargo-table':'')+'"><colgroup>'+widths.map(w=>'<col style="width:'+w+(typeof w==='number'?'px':'')+'">').join('')+'</colgroup><thead><tr>'+headers.map((h,i)=>'<th scope="col" class="'+([1,2,3,4].includes(i)&&kind!=='freight'||kind==='freight'&&[1,3,4].includes(i)?'number':'')+'">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table></div>';
}
// Narrow Sell tables expose every field as a labelled card, preserving table DOM.
function labelSaleCells(headers,rows){return rows.map(row=>{let i=0;return row.replace(/<td(?=[ >])/g,()=>'<td data-sale-label="'+esc(headers[i++])+'"');});}
function saleReviewTable(headers,rows){return table(headers,labelSaleCells(headers,rows),'sale-review-fields');}
function pricingOptions(illegalGood=false){return {...R.priceLimits(state.settings),maxBaseRetailEnabled:!!state.settings.maxBaseRetailEnabled,maxBaseRetail:state.settings.maxBaseRetail,useRawIllegalPrices:!!state.settings.useRawIllegalPrices,illegalGood:!!illegalGood};}
function effectiveRetailValue(commodity,illegalGood=false){const g=good(commodity);if(!g||g.baseCreditsPerTon==null)return null;return R.effectiveBasePrice(g,pricingOptions(illegalGood)).effective;}
function retail(commodity,illegalGood=false){const value=effectiveRetailValue(commodity,illegalGood);return value==null?'Referee':money(value)+' / t';}
function currentQuote(id){const q=saleQuotes.get(id);return q&&q.worldId===state.actual&&q.revision===state.revision?q:null;}
function auditFacts(rows){return '<div class="preview"><dl>'+rows.map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+esc(v??'Not recorded')+'</dd>').join('')+'</dl></div>';}
function tradeComplicationResult(a){
 return a?.tradeComplication?.version===1?a.tradeComplication.result:null;
}
function tradeComplicationLabel(a){
 const result=tradeComplicationResult(a);
 return result==='severe'?'SEVERE COMPLICATION':result==='complication'?'COMPLICATION':result==='none'?'None (no matching dice)':result==='unknown'?'Unknown · natural dice not recorded':'Not recorded for this quote';
}
function tradeComplicationFlag(a,detail=false){
 const result=tradeComplicationResult(a);
 if(!['complication','severe'].includes(result))return '';
 return '<span class="trade-complication" data-complication="'+result+'" title="House rule · GM decides the issue and consequences">'+tradeComplicationLabel(a)+'</span>'+(detail?'<p class="help">House rule · GM decides the issue and consequences. '+ruleInfo('complication')+'</p>':'');
}
const signedDM=n=>n==null?'Not recorded':(n>=0?'+':'')+n;
function tradeFootnotes(){return '<p class="help"><a href="'+ROOT+'RULES_VERIFICATION.md" target="_blank" rel="noopener">Rules verification and source evidence</a> · Saved terms and missing historical evidence are preserved.</p>';}
function priceAudit(a={},effective,commodity,snap){
 const sell=a.side==='sell',g=good(commodity),worldInfo=a.world||snap?.world;
 const groups=[['Purchase trade-code DM',a.purchase,sell?-1:1],['Sale trade-code DM',a.sale,sell?1:-1]];
 const rows=groups.map(([label,part,sign])=>{
  const matches=(part?.applicable||[]).map(x=>tradeCodeLabel(x.code)+': '+signedDM(x.value));
  if(part?.localIllegalDM!=null)matches.push('Local illegality (Law Level minus ban threshold): '+signedDM(part.localIllegalDM));
  return '<tr><td>'+label+'</td><td>'+esc(matches.join('; ')||'None recorded')+'</td><td class="number">'+esc(part?.selected??'Not recorded')+'</td><td class="number">'+esc(part?signedDM(sign*part.selected):'Not recorded')+'</td></tr>';
 });
 const known=[a.skill,a.localDM,a.counterparty,a.purchase?.selected,a.sale?.selected].every(Number.isFinite),total=known?a.skill+a.localDM-a.counterparty+(sell?a.sale.selected-a.purchase.selected:a.purchase.selected-a.sale.selected):null;
 const base=a.basePrice??g?.baseCreditsPerTon,rawBase=a.rawBasePrice??g?.baseCreditsPerTon,tablePercent=a.tablePercent??a.percent,tablePrice=base!=null&&tablePercent!=null?money(A.decimal(A.mul(base,A.div(tablePercent,100))))+' / ton':'Not recorded';
 return '<h3>'+(sell?'Sale':'Purchase')+' price calculation '+ruleInfo('trade-price')+'</h3>'+auditFacts([
 ['Pricing world',worldInfo?.world?.name],['Saved UWP',worldInfo?.uwp?.raw],['World trade codes',(worldInfo?.codes||[]).map(tradeCodeLabel).join(', ')||'None recorded'],['RAW base retail',rawBase==null?'Referee-defined':money(rawBase)+' / ton'],['Effective base retail',base==null?'Referee-defined':money(base)+' / ton'],['Retail cap',a.maxBaseRetail==null?'Off':money(a.maxBaseRetail)+' / ton'],['Cap applied',a.baseRetailCapApplied?'Yes':a.illegalRawPriceExempt?'No · illegal-goods RAW exception':'No'],['3D price roll',a.dice?.dice?.length?a.dice.dice.join(' + ')+' = '+a.dice.total:a.dice?.total!=null?'Entered total: '+a.dice.total+' (individual dice not recorded)':'Not recorded / referee-defined'],['Trade complication · house rule',tradeComplicationLabel(a)]
 ])+tradeComplicationFlag(a,true)+table(['Modifier group','Matching modifiers','Selected DM','Signed contribution'],rows)+'<p class="help">Home rule INT-024: select the greatest absolute DM in each group, retaining its sign (positive wins an equal opposing tie). '+(sell?'Selling adds the sale DM and subtracts the purchase DM.':'Buying adds the purchase DM and subtracts the sale DM.')+'</p>'+auditFacts([
 ['Trader / broker skill DM',signedDM(a.skill)],['Local broker bonus DM',signedDM(a.localDM)],['Counterparty skill DM (subtracted)',a.counterparty==null?'Not recorded':signedDM(-a.counterparty)],['Total price DM',signedDM(total)],['Modified price roll',a.modified],['Table lookup result (after table limits)',a.tableResult],['Price table percentage',tablePercent==null?'Not recorded':tablePercent+'%'],['Reduced-profit price limits',a.reducedProfitLimitsEnabled?'On · minimum buy '+a.minPurchasePercent+'% / maximum sell '+a.maxSalePercent+'%':'Off'],['Effective limits for this market',a.effectiveMinPurchasePercent==null?'Not recorded':a.effectiveMinPurchasePercent+'% buy / '+a.effectiveMaxSalePercent+'% sell'],['Criminal-market limit house rule',a.criminalLimitWideningPoints?'-10 buy / +10 sell percentage points':'Not applied'],['Price limit applied',a.priceLimitApplied?'Yes':'No'],['Effective price percentage before fees',a.percent==null?'Not recorded':a.percent+'%'],['Base retail price',base==null?'Referee-defined':money(base)+' / ton'],['Calculated table price',tablePrice],['Effective '+(sell?'sale':'purchase')+' price',effective==null?'Not recorded':money(effective)+' / ton'],['Manual price override',a.manualPrice!=null?money(a.manualPrice)+' / ton':effective!=null&&base!=null&&a.percent!=null&&A.cmp(effective,A.mul(base,A.div(a.percent,100)))!==0?'Effective price differs from table; see recorded adjustments':'None recorded'],['Override reason',a.overrideReason||'None recorded']
 ])+((a.maxBaseRetail!=null||a.reducedProfitLimitsEnabled||a.illegalRawPriceExempt)?'<p class="help">Applied campaign price controls '+ruleInfo('profit')+'</p>':'')+(a.rounding?roundingFootnote([{label:'Price per ton',before:a.rounding.before,after:a.rounding.after}],a.rounding.creditStep):'')+(snap?.search?.localSkillDice?'<h3>Local broker skill roll '+ruleInfo('broker')+'</h3>'+auditFacts([['Broker 2D roll',(snap.search.localSkillDice.dice||[]).join(' + ')+' = '+snap.search.localSkillDice.total],['Applied broker skill',a.skill]]):'');
}
function availabilityAudit(offer,commodity){
 const a=offer.audit||{},rolls=Array.isArray(a.quantityRolls)?a.quantityRolls:[];
 const origin=source=>source?.kind==='common'?'Common stock':source?.kind==='trade-code'&&Array.isArray(source.codes)?'World trade codes: '+source.codes.map(tradeCodeLabel).join(', '):source?.kind==='random'&&Number.isInteger(source.draw)?'Random draw '+source.draw+' · d66 '+source.id:'Not recorded';
 const recorded=rolls.some(q=>q.source)||a.stockSource;
 return '<h3>Availability and quantity '+ruleInfo('commodity')+'</h3><p class="help">'+esc(recorded?'Stock origins below were recorded when this market was generated.':'Historical stock origin was not recorded; no origin is inferred from current world data.')+(Array.isArray(a.randomDraws)?' Recorded random results for this commodity: '+a.randomDraws.filter(id=>id===commodity).length+'.':'')+'</p>'+(rolls.length?table(['Stock source','Quantity dice','Population DM','Tonnage multiplier','Tons added'],rolls.map(q=>'<tr><td>'+esc(origin(q.source))+'</td><td>'+esc(q.dice.join(' + ')+' = '+q.dice.reduce((x,y)=>x+y,0))+'</td><td class="number">'+esc(signedDM(q.populationDM))+'</td><td class="number">× '+esc(q.multiplier)+'</td><td class="number">'+esc(q.tons)+' t</td></tr>')):'<p class="help">'+esc(origin(a.stockSource))+'. No generated quantity rolls recorded.</p>');
}
function offerAdjustments(offer){return '<h3>Recorded adjustments '+ruleInfo('rounding')+'</h3>'+((offer.overrides||[]).length?offer.overrides.map(o=>auditFacts([['When',displayDate(state.dateLabel,o.hours)],['Reason',o.reason],['Price before',o.before?.unitPrice==null?'Not recorded':money(o.before.unitPrice)+' / ton'],['Entered price after',o.after?.unitPrice==null?'Not recorded':money(o.after.unitPrice)+' / ton'],['Quantity before',o.before?.remaining==null?'Not recorded':o.before.remaining+' t'],['Quantity after',o.after?.remaining==null?'Not recorded':o.after.remaining+' t']])).join(''):'<p class="help">No offer adjustments recorded.</p>')+(offer.previousAudits||[]).map((a,i)=>'<details><summary>Earlier price calculation '+(i+1)+'</summary>'+priceAudit(a,null,offer.commodity)+'</details>').join('');}

function lotAudit(id){
 const lot=state.lots.find(l=>l.id===id);if(!lot)throw Error('Cargo lot no longer aboard');
 const offer=lot.audit?.price,snap=state.snapshots.find(s=>s.id===lot.snapshotId),quote=currentQuote(id),sales=state.ledger.filter(e=>e.type==='Sale'&&e.lotId===id&&e.audit);
 const corrections=state.events.filter(e=>e.before?.id===id&&e.after),manual=lot.audit?.manual===true||offer?.audit?.referee===true;
 const paid=purchaseFacts(lot),currentRetail=effectiveRetailValue(lot.commodity,lot.illegal),comparison=paid.base!==null?paid:purchaseFacts({audit:{price:{unitPrice:paid.unitPrice,audit:{basePrice:currentRetail}}}}),acquired=lot.audit?.acquisition;
 const receipt=auditFacts([['Commodity',good(lot.commodity)?.name],['Lot description',lot.description],['Tons held',lot.quantity+' t'],[paid.base===null?'Current retail reference / ton':'Recorded retail reference / ton',comparison.base===null?'Not recorded':money(comparison.base)],['Price paid / ton',paid.unitPrice===null?'Not recorded':money(paid.unitPrice)],['Paid / retail · derived comparison',comparison.percent===null?'Not available':comparison.percent+(paid.base===null?' (current retail)':' (recorded retail)')],['Remaining goods purchase value',money(lot.goodsValue)],...(lot.basis!==lot.goodsValue?[['Remaining cost basis',money(lot.basis)]]:[]),['Acquisition world',acquired?.worldName??(manual?'Not recorded':world(lot.world)?.name??'Not recorded')],['Acquisition date',acquired?.dateLabel??(manual||lot.hours==null?'Not recorded':displayDate(state.dateLabel,lot.hours))]]);
 let body='<p class="tag">'+(manual?'GM-added cargo':offer?'Recorded purchase':'Purchase history incomplete')+'</p>'+receipt;
 if(manual)body+='<p class="help">Entered directly by the GM. Market dice, negotiation modifiers and availability rolls do not apply. The percentage above is calculated from price and retail; it is not a recorded roll.</p>';
 else if(offer)body+='<details><summary>Purchase price calculation</summary>'+priceAudit(offer.audit,offer.unitPrice,lot.commodity,snap)+availabilityAudit(offer,lot.commodity)+(offer.overrides?.length||offer.previousAudits?.length?offerAdjustments(offer):'')+'</details>';
 else body+='<p class="help">Detailed purchase history was not recorded. No price rolls or modifiers are inferred from remaining costs.</p>';
 if(manual&&(offer?.overrides?.length||offer?.previousAudits?.length))body+='<details><summary>Recorded purchase adjustments</summary>'+offerAdjustments(offer)+'</details>';
 body+='<details><summary>Record details</summary>'+auditFacts([['Lot ID',lot.id],...(manual?[['Added to record at',world(lot.world)?.name??'Not recorded'],['Added to record on',lot.hours==null?'Not recorded':displayDate(state.dateLabel,lot.hours)]]:[]),['Remaining cost basis',money(lot.basis)],...(lot.audit?.reason?[['Acquisition note',lot.audit.reason]]:[]),...(lot.audit?.fee!=null?[['Acquisition broker fee',money(lot.audit.fee)]]:[]),...(lot.audit?.premium!=null?[['Acquisition insurance premium',money(lot.audit.premium)]]:[])])+'</details>';
 if(quote)body+='<details><summary>Current sale quote</summary>'+priceAudit(quote.audit,quote.unitPrice,lot.commodity,state.snapshots.find(s=>s.id===quote.buyerId))+'</details>';
 body+=sales.map(e=>'<details><summary>Recorded sale · '+esc(displayDate(state.dateLabel,e.hours))+'</summary>'+priceAudit(e.audit.audit,e.audit.unitPrice,lot.commodity)+auditFacts([['Tons sold',e.audit.quantity+' t'],['Gross proceeds',money(e.audit.gross)],['Allocated cost basis',money(e.audit.basis)],['Selling fee',money(e.audit.fee)],['Tax',money(e.audit.tax)],['RAW profit',money(e.audit.raw)],['Adjusted profit',money(e.audit.adjusted)]])+'</details>').join('');
 if(corrections.length)body+='<details><summary>Changes to cargo · '+corrections.length+'</summary>'+corrections.map(e=>'<h3>Cargo correction</h3>'+auditFacts([['Reason',e.reason],['Previous description',e.before.description],['New description',e.after.description],['Previous quantity',e.before.quantity+' t'],['New quantity',e.after.quantity+' t'],['Previous basis',money(e.before.basis)],['New basis',money(e.after.basis)]])).join('')+'</details>';
 modal('Cargo audit · '+lot.description,body,null);
}

function marketAvailabilityAudit(id){
 const snap=state.snapshots.find(s=>s.id===id);if(!snap?.offers?.length)throw Error('No generated goods for this search.');
 const a=snap.availability||marketAvailabilityRecord(snap.world,snap.options||{illegal:snap.criminal},snap.offers,core),seen=new Set(a.defaults.map(g=>g.id));
 let newTypes=0,duplicates=0;
 const draws=(a.draws||[]).map((id,i)=>{const g=good(id),duplicate=seen.has(id);if(duplicate)duplicates++;else newTypes++;seen.add(id);return '<tr><td>'+ (i+1)+'</td><td>'+esc(id)+'</td><td>'+esc(g?.name||id)+'</td><td>'+esc(g?.refereeDefined?'Referee-defined goods; quantity required':duplicate?'Repeat commodity: adds another quantity roll':'Additional commodity type')+'</td></tr>';});
 let body='<p>Recorded supplier search: <strong>'+esc(snap.partyName)+'</strong> · '+esc(snap.world.world?.name||'')+' · hour '+esc(snap.hours)+'. This audit does not reroll goods.</p>';
 body+=contactSearchDetails(snap.search);
 if(!snap.availability)body+='<p class="help">Older snapshot: default eligibility is reconstructed from its saved world and the current commodity definitions. Random draws and quantity rolls below are the saved results.</p>';
 body+=auditFacts([['Market',snap.criminal?'Black market (includes common legal goods by campaign agreement)':'Legal market'],['UWP at search',a.uwp],['Trade codes at search',a.codes.map(tradeCodeLabel).join(', ')||'None'],['Default commodity types',a.defaults.length],['Additional rolls required',a.population+' (one per population code point)'],['Additional rolls recorded',a.draws?.length??'Not recorded'],['New types from random draws',a.draws?newTypes:'Not recorded'],['Repeated commodity draws',a.draws?duplicates:'Not recorded'],['Total distinct offered types',snap.offers.length]]);
 body+='<h3>Default goods and why they qualify '+ruleInfo('commodity')+'</h3>'+table(['Commodity','Availability reason'],a.defaults.map(g=>'<tr><td>'+esc(g.name)+'</td><td>'+esc(g.reason)+'</td></tr>'));
 body+='<h3>Additional random goods</h3><p><strong>Population code '+esc(a.uwp?.[4]??'?')+' = '+esc(a.population)+' additional goods rolls.</strong> The number of rolls comes from the world’s UWP population code; it is not rolled randomly. Each roll selects a commodity, so duplicates may mean fewer new commodity types.</p><p class="help">'+(snap.criminal?'Black-market draws use the illegal-goods row (6 plus a D6).':'Legal-market draws use D66; illegal results 61–65 are rerolled. Rejected rolls were not stored.')+' Duplicate results add stock to the same commodity. Exotics need referee-entered terms.</p>'+(a.draws?draws.length?table(['Draw','Result','Commodity','Effect'],draws):'<p>No additional rolls: population code is zero.</p>':'<p>Random draws were not recorded for this snapshot.</p>');
 body+='<h3>Generated quantities</h3><p class="help">These are the original generation rolls, before purchases, expiry or manual adjustments. Each repeat receives its own quantity roll; negative modified rolls contribute zero tons.</p>'+snap.offers.map(o=>'<h4>'+esc(good(o.commodity)?.name||o.commodity)+'</h4>'+availabilityAudit(o,o.commodity)).join('');
 modal('Market availability audit',body+tradeFootnotes(),null);
}

function tradeTabs(){return '<div class="trade-subtabs" role="group" aria-label="Trade view">'+btn('Buy','trade-side','buy',false,tradeSide==='buy'?'active':'')+btn('Sell','trade-side','sell',false,tradeSide==='sell'?'active':'')+'</div>';}
function captureSupplierDraft(){const f=$('supplier-form');if(f)supplierDraft={worldId:f.supplierContext?.worldId,entries:[...new FormData(f)]};}
function tradeSupplier(){const snapshots=state.snapshots.filter(s=>s.worldId===state.actual&&s.kind!=='buyer');return {snapshots,snap:snapshots.find(s=>s.id===snapshotId)||snapshots.at(-1)};}
function matchesSaleDisplay(lot){return matchesSellRetailFilter(currentQuote(lot.id),hideLowSalePrices);}
function tradeToolbar(){
 const {snap}=tradeSupplier(),lots=state.lots.filter(l=>(tradeSide!=='sell'||matchesSaleDisplay(l))&&(l.description+' '+good(l.commodity)?.name).toLowerCase().includes(cargoSearch.toLowerCase())),hidden=selected.size-lots.filter(l=>selected.has(l.id)).length;
 const buyers=state.snapshots.some(s=>s.kind==='buyer'&&s.worldId===state.actual&&s.success&&(state.cooldowns[s.party]||0)<=state.hours);
 const market=tradeSide==='buy'?btn('Find supplier','search','',true,'primary')+(snap?.offers.length?btn('Availability audit','market-availability',snap.id):btn('Availability audit','market-availability').replace('<button','<button disabled')):'';
 const sale=(tradeSide==='sell'?btn('Get sale offers','sale-offers','',true,'primary'):'')+(tradeSide==='buy'?btn('Get sale offers','sale','',true,'primary'):btn(buyers&&selected.size?'Review sale':'Find buyer',buyers&&selected.size?'sale':'buyer-search','',true,'primary'));
 return '<div class="trade-action-toolbar" role="group" aria-label="Trade actions">'+market+'<span class="trade-selected-count" role="status">'+selected.size+' selected'+(hidden?' · '+hidden+' hidden by search'+(tradeSide==='sell'&&hideLowSalePrices?' / price filter':''):'')+'</span>'+btn('Select all cargo','sale-all','',true)+btn('Clear selection','sale-clear','',true)+sale+btn('Add trade good','add-lot','',true)+btn('View all '+state.lots.length+' lots','tab','Cargo')+btn('Reports / PDF','trade-reports')+'</div>';
}
function supplierPanel(){
 if(!supplierOpen)return '';
 const status=contactSearchStatus(state),method=ctx(state.actual).uwp.techLevel>=8?'online':'normal';
 return '<section class="supplier-inline panel-body" aria-labelledby="supplier-title"><div class="row"><h3 id="supplier-title">Find a supplier</h3>'+btn('Collapse','supplier-close')+'</div><p class="help">Review first; time advances only when you commit.</p><form id="supplier-form"><p class="help">Attempts: '+status.previous+' · Search penalty: −'+status.previous+' DM</p><details class="supplier-search-help"><summary>Search timing and rules</summary><p class="help">'+esc(contactSearchPeriodText(status))+' Home Rule · 28-day search period '+ruleInfo('contact-search')+'</p></details><div class="supplier-fields">'+field('party','Supplier identity','Supplier '+(status.previous+1))+select('method','Search method',[['normal','Broker · 1D days'],['blackMarket','Streetwise / black market · 1D days'],['online','Online Admin · 1D hours (TL8+)']],method)+select('characteristicChoice','Characteristic',[['edu','EDU · '+signedDM(R.characteristicDMs(state.trader).edu)],['soc','SOC · '+signedDM(R.characteristicDMs(state.trader).soc)]],method==='online'?'edu':R.characteristicDMs(state.trader).edu>=R.characteristicDMs(state.trader).soc?'edu':'soc')+field('counterparty','Counterparty Broker skill',2,'number','step="1"')+'</div><details class="supplier-overrides"><summary>Optional overrides · dice and search DM</summary><p class="help">Leave blank to generate dice at review and use the selected characteristic. Search time advances only when committed.</p><div class="supplier-fields">'+field('characteristic','Manual search DM override (blank uses characteristic)','','number','step="1"')+field('dice','Search 2D total (blank generates)','','number','min="2" max="12"')+field('duration','Duration 1D (blank generates)','','number','min="1" max="6"')+'</div></details><details><summary>Local broker / fixer (optional)</summary>'+check('local','Hire a local broker / fixer')+field('localSkill','Local skill override (blank uses 2D ÷ 3, rounded down)','','number','min="0" step="1"')+'<p class="help">Local negotiations use skill +2; commission defaults to 10% and can be adjusted when buying or selling. Natural 2 for a fixer is flagged for the referee. '+ruleInfo('broker')+'</p></details><details><summary>Referee / GM override (optional)</summary>'+check('success','Treat this search as successful')+'</details><p id="supplier-error" role="alert"></p><div class="dialog-actions">'+btn('Cancel','supplier-cancel').replace('<button','<button type="button"')+'<button type="submit" class="primary" data-mutate>Review Supplier Search</button></div></form></section>';
}
function mountSupplierForm(){const f=$('supplier-form');if(!f)return;f.supplierContext=captureContactSearchContext();if(supplierDraft?.worldId!==state.actual)supplierDraft=null;if(supplierDraft)for(const [name,value] of supplierDraft.entries){const el=f.elements.namedItem(name);if(el){if(el.type==='checkbox')el.checked=true;else el.value=value;}}const choice=f.elements.namedItem('characteristicChoice');choice.disabled=f.elements.namedItem('method').value==='online';if(choice.disabled)choice.value='edu';}
function sellPanel(){return sellCargoPanel();}
function navigateSale(id=null){if(purchaseWriteOperation?.pending||contactSearchWriteOperation?.pending||saleWriteOperation?.pending)return false;if(id){selected=new Set([id]);render();}if(tab==='Trade'&&tradeSide==='buy'||tab==='Cargo'){actions.tab('Trade');tradeSide='sell';render();return false;}return beginSale();}
function historicalPurchase(l){const recorded=l.audit?.price;if(!recorded)return {percent:null,unitPrice:null};return {percent:recorded.audit?.percent??null,unitPrice:recorded.unitPrice??null};}
function marketPanel(){if(actual()?.emptySpace)return panel('Empty space',empty('No world, starport or market here. Continue your route to trade.'));const {snapshots,snap}=tradeSupplier();const offers=(snap?.offers||[]).filter(o=>matchesBuyRetailFilter(o,hideHighPrices)&&(marketFilter==='all'||marketFilter==='expired'&&o.expired||marketFilter==='active'&&!o.expired||marketFilter==='illegal'&&o.illegal)&&(good(o.commodity)?.name+' '+o.description).toLowerCase().includes(marketSearch.toLowerCase()));const rows=offers.map(o=>`<tr class="${o.expired?'expired-row':''}"><td>${esc(good(o.commodity)?.name)} ${btn('ⓘ','offer-audit',o.id,false,'small commodity-info').replace('<button','<button aria-label="'+esc('Information and audit for '+(good(o.commodity)?.name||o.description))+'"')}${o.description&&o.description!==good(o.commodity)?.name?'<div class="help">'+esc(o.description)+'</div>':''}${o.illegal?'<span class="tag illegal">Illegal</span>':''}${o.manualRequired?'<span class="tag">Referee</span>':''}${tradeComplicationFlag(o.audit)}</td><td class="number">${esc(o.remaining)} t</td><td class="number">${retail(o.commodity,o.illegal)}</td><td class="number">${esc(buyOfferRetailLabel(o))}</td><td class="number">${money(o.unitPrice)} / t</td><td><span class="offer-status">${o.expired?'Expired':'Active'}</span></td><td class="table-actions">${inlinePurchaseControls(snap,o)}</td></tr>`);return panel('Market · '+esc(actual()?.name||''),`<div class="panel-body"><div class="toolbar">${snapshots.length?`<select id="snapshot-select" aria-label="Market search history">${snapshots.map(s=>`<option value="${s.id}" ${s.id===snap?.id?'selected':''}>${esc(s.partyName)} · hour ${esc(s.hours)} · ${s.criminal?'Black market':'Legal market'}</option>`).join('')}</select>`:''}</div>${supplierPanel()}<div class="toolbar"><input id="market-search" aria-label="Search market" placeholder="Find a commodity…" value="${esc(marketSearch)}"><select id="market-filter" aria-label="Filter offers">${[['active','Active'],['all','All'],['expired','Expired'],['illegal','Illegal']].map(([v,l])=>`<option value="${v}" ${marketFilter===v?'selected':''}>${l}</option>`).join('')}</select><label class="check"><input id="hide-high-prices" type="checkbox" ${hideHighPrices?'checked':''}>95% retail or less</label><span class="help">${offers.length} / ${snap?.offers.length||0} offers</span></div><p class="help">Current retail uses current settings. Price % and Purchase Price use the saved supplier quote and its original retail basis; see Audit for the calculation.</p><p class="help">The percentage follows the actual saved purchase price, including overrides. The optional 95% filter only hides offers above that threshold. Unknown percentages remain visible. Turn it off to view and buy any price, including 100% or more. This does not guarantee profit.</p><div class="market-expand-control">${btn(marketExpanded?'Collapse market':'Expand market','market-expand','',false,'small')}<span class="help">Owned cargo remains below</span></div></div><div class="market-goods ${marketExpanded?'expanded':''}">${rows.length?tradeTable('purchase',['Commodity','Available','Current retail','Price %','Purchase Price','Offer Status','Actions'],[210,85,125,70,125,90,330],rows):empty('No matching offers. Find a supplier at your actual world to create a market.')}</div><div class="panel-body row">${snap?btn('Expire all','expire-all',snap.id,true,'small'):''}${snap?btn('Reject supplier’s deal','reject',snap.id,true,'small'):''}<span class="help">Expire All marks this supplier’s offers expired. Reject Supplier’s Deal blocks this counterparty for 30 days (720 hours), without changing offer expiration. Browsing away does neither.</span></div>`);}
function tradeOtherCargoPanel(){
 const items=(state.otherCargo||[]).filter(item=>item.description.toLowerCase().includes(cargoSearch.toLowerCase()));
 if(!items.length)return '';
 const rows=items.map(item=>`<tr data-trade-other="${esc(item.id)}"><td>${esc(item.description)}</td><td class="number">${esc(item.quantity)} t</td><td>${item.saleValue==null?'Not recorded':money(item.saleValue)}</td><td>${btn('Details','other-details',item.id,false,'small')}${btn('Edit','other-adjust',item.id,true,'small')}</td></tr>`);
 return panel('Other cargo aboard',tradeTable('cargo',['Cargo','Tons held','Whole-lot sale value','Actions'],[300,100,180,180],rows));
}
function cargoPanel(full){
 if(full)return cargoManagementPanel(state,core,{retail:l=>effectiveRetailValue(l.commodity,l.illegal),search:cargoSearch,sort:cargoSort,removal:cargoRemoval.current(),busy:cargoRemoval.pending,error:cargoRemoval.error,removalMode:cargoRemovalMode});

 const compact=tab==='Trade'&&tradeSide==='sell';
 let lots=state.lots.filter(l=>(l.description+' '+good(l.commodity)?.name).toLowerCase().includes(cargoSearch.toLowerCase()));
 lots.sort((a,b)=>cargoSort==='quantity'?-A.cmp(a.quantity,b.quantity):a.description.localeCompare(b.description));
 const rows=lots.map(l=>{const q=currentQuote(l.id),buyView=tab==='Trade'&&tradeSide==='buy',paid=historicalPurchase(l);return `<tr><td>${buyView?`<label class="check"><input type="checkbox" aria-label="Select ${esc(l.description)}" data-lot="${l.id}" ${selected.has(l.id)?'checked':''}>${esc(good(l.commodity)?.name)}</label>`:esc(good(l.commodity)?.name)}${l.illegal?'<span class="tag illegal">Illegal</span>':''}</td><td class="number">${esc(l.quantity)} t</td><td class="number">${retail(l.commodity,l.illegal)}</td><td class="number">${buyView?(paid.percent==null?'Not recorded':esc(paid.percent)+'%'):(q?.audit.percent==null?'—':esc(q.audit.percent)+'%')}</td><td class="number">${buyView?(paid.unitPrice==null?'Not recorded':money(paid.unitPrice)+' / t'):(q?money(q.unitPrice)+' / t':'<span class="help">Not negotiated</span>')}${tradeComplicationFlag(buyView?l.audit?.price?.audit:q?.audit)}</td>${compact?'':`<td>${esc(l.description)}<div class="help">Lot ${esc(l.id)}<br>Cost basis: ${money(l.basis)}</div></td>`}<td class="table-actions">${btn('Sell','lot-sell',l.id,true,'small')}${btn('Audit','lot-audit',l.id,false,'small')}${btn('Edit','lot-correct',l.id,true,'small')}${state.settings.insurance?btn('Insure cargo','lot-insure',l.id,true,'small'):''}</td></tr>`;});
 return panel(full?'Owned trade goods':'Owned trade goods aboard',`${tradeSide==='sell'?'':`<div class="panel-body toolbar"><input id="cargo-search" aria-label="Search cargo" placeholder="Search cargo lots…" value="${esc(cargoSearch)}"><select id="cargo-sort" aria-label="Sort cargo"><option value="name">Name</option><option value="quantity" ${cargoSort==='quantity'?'selected':''}>Quantity</option></select><span class="help">${lots.length} / ${state.lots.length} lots</span></div>`}${rows.length?tradeTable(compact?'owned-sale':'cargo',['Commodity','Tons Held','Retail',tab==='Trade'&&tradeSide==='buy'?'Paid % retail':'Price %',tab==='Trade'&&tradeSide==='buy'?'Price paid / t':'Sale Price',...(compact?[]:['Lot / Description']),'Actions'],compact?['25%','10%','15%','10%','15%','25%']:[210,100,140,85,230,230,190],rows,full?'large-scroll':'cargo-scroll'):empty(state.lots.length?'No owned trade goods match this search.':'No owned trade goods aboard. Accepted freight/mail is listed under Contracts; passenger luggage is reserved separately.')}<div class="panel-body help">${holdBreakdown().map(([label,tons])=>esc(label)+': '+esc(tons)+' t').join(' · ')} · Available hold space: ${supportDisplay(A.sub(state.ship.capacity,S.used(state)))} t. Edit passengers in Ship, trader & options.<br>Historical paid price uses the original recorded goods quote, excluding fees and insurance. All-in cost basis stays in Audit and details. Missing imported or referee history is Not recorded. Sale prices appear after negotiation at the actual world. Quotes are previews for this session and become stale after campaign changes; reopening the same buyer’s offer keeps its price until the campaign changes.</div>`);
}
function saleQuantity(lot){
 if(saleQuantityCampaign!==state||saleQuantityRevision!==state.revision){saleQuantities.clear();saleQuantityCampaign=state;saleQuantityRevision=state.revision;}
 return saleQuantities.get(lot.id)??lot.quantity;
}
function saleEntryQuantity(lot){return normalizeAmount(saleQuantity(lot),{unit:'tons',exactRemainder:lot.quantity}).value;}
function sellCargoPanel(){
 const lots=state.lots.filter(l=>matchesSaleDisplay(l)&&(l.description+' '+good(l.commodity)?.name).toLowerCase().includes(cargoSearch.toLowerCase()));
 lots.sort((a,b)=>cargoSort==='quantity'?-A.cmp(a.quantity,b.quantity):a.description.localeCompare(b.description));
 const rows=lots.map(l=>{const q=currentQuote(l.id),name=good(l.commodity)?.name||l.commodity;return `<tr class="compact-sale-row" id="sale-row-${esc(l.id)}" data-inline-sale="${esc(l.id)}"><td><div class="sale-identity"><label class="check cargo-name"><input type="checkbox" aria-label="Select ${esc(l.description)}" data-lot="${esc(l.id)}" ${selected.has(l.id)?'checked':''}><span>${esc(name)}</span></label>${btn('ⓘ','inline-sale-info',l.id,false,'small commodity-info').replace('<button','<button aria-label="'+esc('Information and audit for '+l.description)+'"')}</div>${tradeComplicationFlag(q?.audit)}</td><td class="number">${esc(l.quantity)} t</td><td class="number">${q?.audit?.basePrice==null?'Unknown':money(q.audit.basePrice)}</td><td class="number">${esc(buyOfferRetailLabel(q))}</td><td class="number">${q?money(q.unitPrice)+' / t':'Not negotiated'}</td>${inlineSaleControls(l,q)}</tr>`;});
 return panel('Sale offers',`<div class="panel-body toolbar"><input id="cargo-search" aria-label="Search cargo" placeholder="Search cargo lots." value="${esc(cargoSearch)}"><select id="cargo-sort" aria-label="Sort cargo"><option value="name">Name</option><option value="quantity" ${cargoSort==='quantity'?'selected':''}>Quantity</option></select><label class="check"><input id="hide-low-sale-prices" type="checkbox" ${hideLowSalePrices?'checked':''}>100% retail or more</label><span class="help">${lots.length} / ${state.lots.length} lots shown</span></div>${rows.length?tradeTable('sale',['Commodity / Info','Aboard','Retail / t','Price %','Offer / t','Qty (t)','Net total','Actions'],['21%','7%','10%','6%','10%','16%','14%','16%'],rows,'sell-cargo-scroll'):empty('No cargo matches this search or price filter.')}<div class="panel-body help">Get sale offers quotes every eligible trade-good lot, including lots hidden by filters; selection is only for batch review. Quantity changes do not sell cargo. Sell commits only that row at the displayed net amount. Options retains batch review and referee overrides. The price filter excludes commission; unknown quotes stay visible and hidden selections remain selected. Info contains lot identity and the full proceeds breakdown; Audit retains acquisition costs. Owned cargo remains below.</div>`);
}

function policyPanel(){const policies=state.policies.filter(p=>p.status!=='closed');if(!policies.length)return '';return panel('Cargo insurance',policies.length?policies.map(p=>`<article class="contract-card"><div class="row"><h3>${esc(state.lots.find(l=>l.id===p.lotId)?.description||'Former cargo lot')}</h3><span class="tag">${esc(p.status)}</span></div><p>${esc(p.coverage)}% coverage · ${esc(p.remainingQuantity)} t remaining · destination ${esc(world(p.destination)?.name)} · premium ${money(p.premium)}</p><div class="row">${btn('Policy audit','policy-audit',p.id)}${btn('Loss / claim','claim',p.id,true)}${btn('Amend / close','amend',p.id,true)}</div></article>`).join(''):empty('Insurance is optional. Select Insurance in the purchase window to choose coverage and see the projected premium.'));}
function closedPolicyHistory(){
 const policies=state.policies.filter(p=>p.status==='closed');if(!policies.length)return '';
 return panel('Closed cargo insurance', '<div class="panel-body"><p class="help">Completed policies are retained for reference. Turning insurance off does not remove these records.</p></div>'+table(['Cargo / policy','Coverage','Destination','Premium','Actions'],policies.map(p=>'<tr><td>'+esc(state.lots.find(l=>l.id===p.lotId)?.description||'Former cargo lot')+'</td><td>'+esc(p.coverage)+'%</td><td>'+esc(world(p.destination)?.name||'Not recorded')+'</td><td class="number">'+money(p.premium)+'</td><td>'+btn('Policy audit','policy-audit',p.id,false,'small')+'</td></tr>')));
}
function mailSettingsSummary(){
 return '<p class="help">From Settings: armed ship '+(state.ship.armed?'Yes (+2)':'No (+0)')+' · highest Naval / Scout rank '+esc(state.trader.rank)+' · highest SOC DM '+esc(signedDM(state.trader.soc))+'. '+btn('Edit mail settings','settings-edit','',true,'small')+'</p>';
}
function mailRollSummary(a={}){
 a=a||{};
 if(a.manual)return '<div class="mail-roll-summary help"><p><strong>Availability roll:</strong> Not recorded (referee-entered terms).</p></div>';
 const recorded=value=>typeof value==='number'&&Number.isFinite(value);
 const modifiers=['freight','armed','lowTech','rank','soc'];
 const dm=recorded(a.modifierTotal)?a.modifierTotal:modifiers.every(key=>recorded(a.modifiers?.[key]))?modifiers.reduce((sum,key)=>sum+a.modifiers[key],0):null;
 const roll=(r,label)=>!recorded(r?.total)?'Not recorded':r.manual?'manual '+label+' total '+r.total:Array.isArray(r.dice)&&r.dice.length===(label==='2D'?2:1)&&r.dice.every(n=>Number.isInteger(n)&&n>=1&&n<=6)?label+' '+r.dice.join(' + ')+' = '+r.total:label+' total '+r.total+' (individual dice not recorded)';
 let text=roll(a.dice,'2D');
 if(recorded(a.dice?.total)&&recorded(dm)&&recorded(a.total))text+='; '+a.dice.total+(dm<0?' - ':' + ')+Math.abs(dm)+' DM = '+a.total+' (12+ required)';
 else text+='; total DM '+(recorded(dm)?signedDM(dm):'not recorded')+'; final result '+(recorded(a.total)?a.total:'not recorded')+' (12+ required)';
 return '<div class="mail-roll-summary help"><p><strong>Availability roll:</strong> '+esc(text)+'</p>'+(recorded(a.count?.total)?'<p><strong>Container roll:</strong> '+esc(roll(a.count,'1D'))+'</p>':'')+'</div>';
}
function mailCalculationDetails(record){
 const a=record.audit||{};
 return mailRollSummary(a)+contractRolls({kind:'mail',audit:a})+'<p class="help">Low-tech penalty uses the origin only (INT-002). All containers must be accepted together. Each is 5 tons and pays Cr 25,000 only on delivery. Mail has no automatic deadline or late penalty. This audit uses the recorded check, not current Settings or world values.</p>'+contractRules();
}
function reconciledMailCheck(campaign,drafts,check){
 const saved=latestMailCheck(campaign);
 const offer=saved?.offers.find(c=>c.kind==='mail');
 // Only this session's latest draft can be actionable. Saved audits are display
 // records, including after reload, import, cross-tab replacement and Undo.
 drafts=drafts.filter(c=>c.kind!=='mail'||c.offerId===offer?.offerId);
 if(!saved)return {drafts,check:null};
 if(check?.checkId!==saved.id)check={checkId:saved.id,historical:true,available:!!offer,origin:saved.world,destination:saved.destination,offerId:offer?.offerId,quantity:offer?.quantity,payment:offer?.payment,audit:structuredClone(saved.mailAudit),searchDice:saved.searchDice,searchSkill:saved.searchSkill,searchCharacteristic:saved.searchCharacteristic};
 return {drafts,check};
}
function syncMailCheck(){const next=reconciledMailCheck(state,contractDrafts,mailCheck);contractDrafts=next.drafts;mailCheck=next.check;}

function mailCheckStatusText(event){
 const status=mailCheckHistoryStatus(state,event.id);
 return status.status==='latest'?'Latest mail check':status.status==='superseded'?'Superseded mail check':'Historical mail check';
}
function mailCheckReferenceDetails(event){
 const status=mailCheckHistoryStatus(state,event.id);
 return '<h3>Mail check reference</h3>'+auditFacts([['Status',mailCheckStatusText(event)],['Check reference',event.id],['Replaces check',event.supersedesMailCheckId||'None recorded'],['Replaced by check',status.supersededById||'None']])+'<p class="help">Saved checks are read-only. New checks replace the displayed result; original dice and inputs remain in History. Accepted consignments keep their own contracts.</p>';
}
function cancelledMailHistory(){
 const cancelled=state.contracts.filter(c=>c.kind==='mail'&&c.status==='cancelled');
 if(!cancelled.length)return '';
 const rows=cancelled.map(c=>'<tr><td>'+esc(c.description||'Mail containers')+'<div class="help">'+esc(c.id)+'</div></td><td>'+esc(world(c.origin)?.name||c.origin)+' → '+esc(world(c.destination)?.name||c.destination)+'</td><td>'+esc(c.quantity)+' t</td><td>'+esc(displayDate(state.dateLabel,c.cancelledHours))+'</td><td>'+btn('Audit/View','contract-audit',c.id,false,'small')+'</td></tr>');
 return '<div id="cancelled-mail-history">'+panel('Cancelled mail archive','<div class="panel-body help">Cancelled consignments are kept here for audit. They reserve no cargo space and have no payment or penalty.</div>'+table(['Consignment','Route','Tons released','Cancelled at','Audit'],rows))+'</div>';
}

function mailAudit(){syncMailCheck();if(!mailCheck)throw Error('No mail check in this session.');modal('Mail roll audit','<div class="mail-audit">'+mailCalculationDetails(mailCheck)+'</div>',null);}
function mailCancellationControl(c){
 if(c.kind!=='mail'||c.status!=='accepted')return '';
 const eligibility=S.mailCancellationEligibility(state,c.id);
 return '<button class="small" data-action="mail-cancel" data-arg="'+esc(c.id)+'" data-mutate '+(eligibility.allowed?'':'data-unavailable disabled')+'>Cancel mail</button><p class="help">'+esc(eligibility.allowed?'Before the first committed jump only. Cancels this whole consignment with no income or penalty.':eligibility.reason)+'</p>';
}
function mailPanel(){
 syncMailCheck();
 let body=mailSettingsSummary(),summary='Not checked this session';
 if(!mailCheck)body+='<p>No mail check in this session.</p><p class="help">Check at the ship’s actual world. Unaccepted offers are session-only; previous checks remain read-only in History.</p>';
 else{
  const draft=mailCheck.offerId&&contractDrafts.find(c=>c.offerId===mailCheck.offerId),accepted=mailCheck.offerId&&state.contracts.find(c=>c.offerId===mailCheck.offerId),offer=draft||accepted,quantity=offer?.quantity||mailCheck.quantity,payment=offer?.payment||mailCheck.payment;
  const free=supportDisplay(A.sub(state.ship.capacity,S.used(state))),fits=quantity!=null&&A.cmp(quantity,A.sub(state.ship.capacity,S.used(state)))<=0;
  const status=!mailCheck.available?'No mail available':accepted?.status==='cancelled'?'Mail cancelled':accepted?.status==='delivered'?'Mail delivered':accepted?'Mail accepted':draft?'Mail available':'Previous mail result';
  summary=status;
  if(mailCheck.available){
   if(accepted?.status==='cancelled')summary+=' · '+quantity+' t released · No payment';
   else if(accepted?.status==='delivered')summary+=' · '+quantity+' t delivered · '+money(accepted.payout??payment)+' paid';
   else if(accepted||draft){
    summary+=' · '+quantity+' t'+(accepted?' reserved':'')+' · '+money(payment)+' on delivery';
    if(draft&&!fits)summary+=' · Does not fit';
    else if(draft&&state.actual!==draft.origin)summary+=' · Return to origin to accept';
   }else summary+=' · Offer no longer active';
  }
  if(accepted)body='';
  body+='<div class="mail-result"><h3>'+status+'</h3><p>'+esc(world(mailCheck.origin)?.name||'Origin')+' → '+esc(world(mailCheck.destination)?.name||'Destination')+'</p>'+mailRollSummary(mailCheck.audit)+btn('Audit','mail-audit','',false,'small');
  if(mailCheck.available){
   if(accepted)body+='<details id="mail-accepted-details" class="mail-accepted-details" '+(mailAcceptedDetailsOpen?'open':'')+'><summary>'+esc(accepted.status==='cancelled'?'Cancelled mail details · '+quantity+' t released':accepted.status==='delivered'?'Delivered mail details · '+money(accepted.payout??payment)+' paid':'Accepted mail details · '+quantity+' t reserved')+'</summary>'+mailSettingsSummary();
   body+=auditFacts([['Containers rolled',mailCheck.audit.count?.total??'Not recorded'],['Total tons',quantity+' t'],[accepted?.status==='cancelled'?'Original agreed payment': 'Payment on delivery',money(payment)],['Hold capacity',accepted?.status==='cancelled'?'Released after cancellation':accepted?.status==='delivered'?'Released after delivery':accepted?quantity+' t reserved':(fits?'Fits':'Does not fit')+' · '+free+' t free']]);
   if(draft){
    const canAccept=fits&&state.actual===draft.origin;
    body+='<div class="toolbar"><button data-action="contract-accept" data-arg="'+esc(draft.offerId)+'" data-mutate '+(canAccept?'':'data-unavailable disabled')+'>Accept whole mail consignment</button>'+btn('Edit / referee override','draft-edit',draft.offerId,true,'small')+'</div>';
    if(!canAccept)body+='<p class="help">'+(!fits?'The whole consignment must fit; partial acceptance is not available.':'Return to the origin world before accepting.')+'</p>';
   }else if(accepted?.status==='accepted')body+='<p class="help">'+(state.actual===accepted.destination?'At destination. Use Deliver on the contract below to receive payment.':'Deliver explicitly at the destination to receive payment.')+'</p>'+mailCancellationControl(accepted);
   else if(accepted?.status==='cancelled')body+='<p class="help">No income or penalty. Undo restores this whole consignment. Use Check for mail for a new offer.</p>';
   else if(!accepted)body+='<p class="help">This offer is no longer active. Check again for a new offer.</p>';
   if(offer?.overrides?.length)body+='<p class="help">Referee-edited terms shown above; original container roll and changes are retained in Audit/View.</p>';
   if(accepted)body+='</details>';
  }else body+='<p>Availability result '+esc(mailCheck.audit.total)+'; 12+ required. No containers or payment offered.</p>';
  body+='</div><details><summary>How was this calculated?</summary>'+mailCalculationDetails(mailCheck)+'</details>';
 }
 return '<details id="mail-card" class="mail-card" aria-label="Mail" '+(mailPanelOpen?'open':'')+'><summary class="panel-head mail-card-summary"><span class="mail-card-chevron" aria-hidden="true">▸</span><strong>Mail</strong><span class="mail-card-status" role="status">'+esc(summary)+'</span></summary><div class="panel-body">'+body+'</div></details>';
}
function contractsPanel(){
 const visibleContracts=state.contracts.filter(c=>c.kind!=='passenger'&&!(c.kind==='mail'&&c.status==='cancelled'));
 const contractTable=(items,draft=false)=>tradeTable('freight',['Freight Lot / Description','Tons','Destination','Rate / ton','Total Revenue','Due / Delivery Date','Status','Actions'],[225,90,170,145,145,195,170,230],items.map(c=>{
  const id=draft?c.offerId:c.id,rateQuantity=c.cargoLosses?.[0]?.before??c.quantity;let rate;try{rate=money(A.decimal(A.div(c.payment,rateQuantity)))+' / t';}catch{const r=A.auditNumber(A.div(c.payment,rateQuantity));rate='Cr '+r.numerator+' / '+r.denominator+' per t';}
  const due=c.dueHours==null?'No due date':'Due: '+displayDate(state.dateLabel,c.dueHours),date=c.status==='cancelled'?'Cancelled: '+displayDate(state.dateLabel,c.cancelledHours):c.deliveredHours==null?due:due+'<br>Delivered: '+displayDate(state.dateLabel,c.deliveredHours);
  return `<tr><td>${esc(c.description||c.type||c.kind)}<div class="help">${esc(c.kind==='mail'?'Mail contract':'Freight contract')} · ${esc(id)}</div>${c.kind==='mail'?mailRollSummary(c.audit):''}</td><td class="number">${esc(c.quantity)} t</td><td>${esc(world(c.destination)?.name||c.destination)}</td><td class="number">${rate}</td><td class="number">${money(c.payment)}</td><td>${date}</td><td>${c.cargoLosses?.length?'Cargo loss - delivery/payment blocked':draft?'Available · unpaid':c.status==='cancelled'?'Cancelled · no payment or penalty':c.status==='delivered'?'Delivered · paid '+money(c.payout):'Accepted · unpaid'}</td><td class="table-actions">${draft?btn('Accept','contract-accept',id,true,'small'):c.status==='accepted'&&!c.cargoLosses?.length?btn('Deliver','deliver',id,true,'small'):''}${btn('Audit/View',draft?'draft-audit':'contract-audit',id,false,'small')}${draft?btn('Edit','draft-edit',id,true,'small'):mailCancellationControl(c)}</td></tr>`;
 }));
 return passengers.panel()+panel('Freight & mail',`<div id="contract-actions" class="panel-body toolbar">${btn('Find contracts','contracts-search','',true,'primary')}${btn('Manual contract','contract-manual','',true,'primary')}${btn('Check for mail','mail-check','',true,'primary')}${btn('Find passengers','passenger-search','',true,'primary')}${btn(passengerCapacity(state).configured?'Review passenger capacity':'Set passenger capacity','passenger-setup','',true,'primary')}</div><p class="panel-body help">Freight and mail are transport contracts, separate from owned speculative cargo. Revenue is paid only on committed delivery. Edit available offers before acceptance; accepted terms remain auditable.</p>${mailPanel()}${visibleContracts.length?contractTable(visibleContracts):empty('No accepted or delivered contracts.')}<p class="panel-body help">Cancelled mail and older checks remain available in History.</p>`)+panel('Available contracts',contractDrafts.length?contractTable(contractDrafts,true):empty('Find contracts to generate offers.'))+policyPanel();
}
function editDraft(id){
 if(cargoRemoval.pending||plannedRouteBusy()||clearRouteBusy()||accountsBusy()||passengerWriteOperation?.pending||contractLifecycleWriteOperation?.pending||contractOfferWriteOperation?.pending)return false;
 const c=contractDrafts.find(c=>c.offerId===id);if(!c)throw Error('Offer no longer available');
 const owner=createContractOfferWriteOwner('edit');
 return openContractOfferWriteModal(owner,'Edit contract offer',()=>field('description','Freight lot / description',c.description||c.type||c.kind)+field('quantity','Tons',c.quantity,'text','','tons')+field('payment','Total revenue · Cr',c.payment,'text','','credits')+field('due','Due at elapsed campaign hour (blank for none)',c.dueHours??'')+field('reason','Required reason',''),f=>completeContractOfferWrite(owner,f,()=>{
  const reason=f.get('reason').trim(),quantity=A.positive(f.get('quantity')),payment=String(A.credit(f.get('payment'))),dueHours=f.get('due').trim()===''?null:Number(f.get('due'));
  if(!reason||A.cmp(payment,0)<0||dueHours!==null&&(!Number.isSafeInteger(dueHours)||dueHours<0))throw Error('Valid terms and reason required');
  const after={description:f.get('description'),quantity,payment,dueHours};
  const edited={...c,...after,overrides:[...(c.overrides||[]),{hours:state.hours,reason,before:{description:c.description||'',quantity:c.quantity,payment:c.payment,dueHours:c.dueHours},after}]};
  return {edited,event:{id:S.uid(),label:'Contract offer edit',hours:state.hours,offer:structuredClone(edited)}};
 }));
}

function bankLedger(){
 const report=projectAccountingPeriod(state,accountingPeriod,{commodityName:id=>good(id)?.name??''});
 const rows=report.rows.map(row=>{
  const amount=A.credit(row.amount);
  return '<tr><td>'+esc(row.date)+'</td><td>'+esc(row.world)+'</td><td><div class="ledger-entry">'+btn('Details',row.auditAction,row.auditId,false,'small')+'<span class="ledger-entry-label">'+esc(row.type)+'</span></div></td><td class="number bad">'+(amount<0n?money(-amount):'—')+'</td><td class="number good">'+(amount>0n?money(amount):'—')+'</td><td class="number"><strong>'+(row.balance===null?'Unknown':money(row.balance))+'</strong></td><td>'+esc(row.note||'—')+'</td></tr>';
 }).reverse();
 const maintenance=state.ledger.filter(e=>e.expense?.kind==='maintenance'&&A.credit(e.amount)<0n).reduce((sum,e)=>sum-A.credit(e.amount),0n);
 return '<div class="panel-body"><div class="toolbar"><strong>Ship Maintenance</strong> '+ruleInfo('maintenance')+' <span>'+money(maintenance)+'</span></div>'+accountingSummaryHtml(report)+'<p class="help">Newest ledger entries first. Balance shows funds after each transaction in the active period. All amounts are Credits. Undo removes the reversed payment from this ledger; the action log retains its history.</p></div>'+(rows.length?table(['Date/Time','Planet','Entry','Expenses','Deposit','Total Balance','Note'],rows,'large-scroll bank-ledger'):empty(report.mode==='all'?'No payments recorded yet.':'No payments recorded in this period.'));
}
function accountsPanel(){
 let report;try{report=projectAccountingPeriod(state,accountingPeriod,{commodityName:id=>good(id)?.name??''});}catch(error){accountingError=error.message;accountingPeriod={mode:'all'};report=projectAccountingPeriod(state,accountingPeriod,{commodityName:id=>good(id)?.name??''});}
 const unchanged=accountingDraft.from===accountingAppliedDates.from&&accountingDraft.to===accountingAppliedDates.to;
 if(unchanged&&report.mode==='visit')accountingDraft={from:report.from,to:report.to};
 accountingAppliedDates={from:report.from??'',to:report.to??''};
 const pending=accountingDraft.from!==accountingAppliedDates.from||accountingDraft.to!==accountingAppliedDates.to;
 return panel('Bank & ledger',`<div class="panel-body toolbar">${btn('Ship expenses','ship-expenses','',true)}${btn('Record expense','expense','',true)}${btn('Record deposit','deposit','',true)}${btn('Referee bank correction','bank-correct','',true)}${btn('Export report (TXT)','report')}${btn('Backup all ships','export')+btn('Export this ship','export-ship')}</div>${accountingControlsHtml(report,accountingDraft,accountingError)}${bankLedger()}${accountingPdfControlsHtml(accountingDetail,pending)}`);
}
function chooseAccountingPeriod(mode){
 try{const next={mode},report=projectAccountingPeriod(state,next,{commodityName:id=>good(id)?.name??''});accountingPeriod=next;accountingDraft={from:report.from??'',to:report.to??''};accountingError='';}catch(error){accountingError=error.message;}
 render();document.querySelector('[data-action="accounting-'+mode+'"]')?.focus();
}
function applyAccountingPeriod(){
 accountingDraft={from:$('accounting-from').value,to:$('accounting-to').value};
 try{const next=accountingRange(accountingDraft.from,accountingDraft.to),report=projectAccountingPeriod(state,next,{commodityName:id=>good(id)?.name??''});accountingPeriod=next;accountingDraft={from:report.from??'',to:report.to??''};accountingError='';}catch(error){accountingError=error.message;}
 render();(accountingError?$('accounting-from'):document.querySelector('[data-action="accounting-apply"]'))?.focus();
}
function previewAccounting(){
 if(accountingDraft.from!==accountingAppliedDates.from||accountingDraft.to!==accountingAppliedDates.to)throw Error('Apply the accounting dates before previewing.');
 openTradePrint(accountingPrint(projectAccountingPeriod(state,accountingPeriod,{commodityName:id=>good(id)?.name??''}),{includeTransactions:accountingDetail}));
}
function historyCategory(e){
 const label=e.label||'';
 if(/^Undo:/i.test(label))return 'Undo';
 if(e.worldChangeAudit||e.worldChangeEventId||label==='World override')return 'World Changes';
 if(/^Jump(?::| audit| roll)/i.test(label))return 'Jumps';
 if(/search|^Mail check/i.test(label))return 'Searches';
 if(/expense|^Paid |^Refilled life support|berthing rate/i.test(label))return 'Expenses';
 if(/^Passenger (acceptance|delivery)/i.test(label))return 'Trade';
 if(/purchase|sale|cargo|insurance|contract|^Accepted |^Delivered |^Cancelled mail|^Mail cancellation|^Mail acceptance|market override|^Rejected |offer/i.test(label))return 'Trade';
 if(/settings|setup|world override|time correction|time advanced|ship location|round|route/i.test(label))return 'Settings';
 return 'Other';
}
function historyPanel(){
 const filters=['All','Jumps','Searches','Trade','Expenses','World Changes','Settings','Undo','Other'];
 // A jump records its detailed audit immediately before the transition summary.
 // Keep stored events intact for history exports and undo.
 const visible=state.events.filter((e,i)=>{const audit=state.events[i-1];return !(e.label?.startsWith('Jump: ')&&audit?.label==='Jump audit'&&audit.hours===e.hours&&audit.to===e.world)&&!(e.worldChangeEventId&&e.worldChangeEventId===audit?.id&&isWorldChangeAudit(audit));});
 const events=[...visible].reverse().filter(e=>historyFilter==='All'||historyCategory(e)===historyFilter);
 const controls='<div class="panel-body"><div class="toolbar" role="group" aria-label="Filter history">'+filters.map(label=>btn(label+' ('+(label==='All'?visible.length:visible.filter(e=>historyCategory(e)===label).length)+')','history-filter',label,false,historyFilter===label?'primary active':'').replace('<button','<button aria-pressed="'+(historyFilter===label)+'"')).join('')+'</div><p class="help" role="status">'+events.length+' / '+visible.length+' entries shown. Filters only change this view. Undo always reverses the latest campaign change, regardless of the filter.</p></div>';
 const rows=events.map(e=>{
  const route=e.from&&e.to?(world(e.from)?.name||e.from)+' → '+(world(e.to)?.name||e.to):'';
  const changes=worldChangeFields(e).map(c=>c.label+': '+worldFieldValue(c.key,c.before)+' → '+worldFieldValue(c.key,c.after)).join('; ');
  const note=[changes,route,e.reason].filter(Boolean).join(' · ')||'—';
  return '<tr><td>'+esc(e.hours==null?'—':displayDate(state.dateLabel,e.hours))+'</td><td>'+esc(e.worldChangeAudit?.worldName||(e.label==='World override'?'Target not recorded':world(e.to||e.world)?.name||'Campaign'))+'</td><td>'+esc(e.label)+(e.mailAudit?'<div class="help">'+mailCheckStatusText(e)+'</div>':'')+'</td><td>'+esc(note)+'</td><td>'+btn('Details','event-audit',e.id,false,'small')+'</td></tr>';
 });
 return panel('Campaign history','<div class="panel-body row">'+btn('Undo latest change','undo','',true,'primary').replace('<button','<button aria-describedby="history-undo-help" '+(!state.undo.length?'data-unavailable disabled':''))+'<span id="history-undo-help" class="help">All recorded actions: jumps, searches, purchases, sales, expenses, refills, settings and undo. Money movements and balances are in Accounts. Undo restores bank, cargo, route, contracts and policy state together. Undoing a jump uses its one mulligan; '+esc(S.jumpUndoEligibility(state).reason)+' Protected jumps cannot be removed. World Changes offers separate corrections of eligible world fields without reversing earlier transactions.</span></div>'+controls+(rows.length?table(['Date/Time','Planet','Entry','Note',''],rows,'large-scroll action-history'):empty(state.events.length?'No entries match this filter.':'Your committed actions appear here.')))+cancelledMailHistory()+closedPolicyHistory();
}

function debugValidation(){
 try{S.validate(structuredClone(state));return {ok:true,message:'Campaign state validates successfully.'};}
 catch(error){return {ok:false,message:error.message};}
}
function debugReportObject(){
 const validation=debugValidation();
 let ledgerTotal='unavailable',ledgerMatchesBank=false;
 try{ledgerTotal=String(state.ledger.reduce((n,e)=>n+A.credit(e.amount),0n));ledgerMatchesBank=A.credit(ledgerTotal)===A.credit(state.bank);}catch{}
 const currentWorld=world(state.actual),viewWorld=viewed();
 return {
  generatedAt:new Date().toISOString(),
  application:{build:APP_BUILD,schema:state.schema,rulesVersion:R.VERSION,revision:state.revision,editable:!!store?.editable,storageKey:KEY},
  validation,
  campaign:{
   name:state.name,initialized:state.initialized,dateLabel:state.dateLabel,hours:state.hours,
   actualWorld:currentWorld?{id:currentWorld.id,name:currentWorld.name,uwp:currentWorld.overrideUWP||currentWorld.uwp,sector:currentWorld.sector,hex:currentWorld.hex}:null,
   viewedWorld:viewWorld?{id:viewWorld.id,name:viewWorld.name,uwp:viewWorld.overrideUWP||viewWorld.uwp,sector:viewWorld.sector,hex:viewWorld.hex}:null,
   bank:state.bank,ledgerTotal,ledgerMatchesBank,
   cargoUsed:supportDisplay(S.used(state)),cargoCapacity:state.ship.capacity,
   route:[...state.route],routeIndex:state.routeIndex
  },
  ship:structuredClone(state.ship),
  trader:structuredClone(state.trader),
  settings:structuredClone(state.settings),
  counts:{worlds:Object.keys(state.worlds||{}).length,knownWorlds:Object.keys(known||{}).length,lots:state.lots.length,contracts:state.contracts.length,policies:state.policies.length,ledger:state.ledger.length,snapshots:state.snapshots.length,events:state.events.length,undo:state.undo.length},
  cargo:state.lots.map(l=>({id:l.id,commodity:l.commodity,description:l.description,quantity:l.quantity,basis:l.basis,goodsValue:l.goodsValue,world:l.world,hours:l.hours,illegal:!!l.illegal,snapshotId:l.snapshotId,offerId:l.offerId})),
  contracts:structuredClone(state.contracts),
  policies:structuredClone(state.policies),
  marketSnapshots:structuredClone(state.snapshots.slice(-20)),
  recentLedger:structuredClone(state.ledger.slice(-50)),
  recentEvents:structuredClone(state.events.slice(-50)),
  currentSaleQuotes:[...saleQuotes.entries()].map(([lotId,q])=>({lotId,...structuredClone(q)})),
  interface:{tab,view,snapshotId,marketFilter,marketSearch,cargoSearch,cargoSort,selectedLots:[...selected],mapZoom,mapPan:{...mapPan},showHexes,showUwp,showTerritories,routeDraft:routeDraft?structuredClone(routeDraft):null},
  errors:structuredClone(debugErrors),
  changeLog:structuredClone(DEV_CHANGES)
 };
}
function debugReportText(){return JSON.stringify(debugReportObject(),null,2);}
async function copyDebugReport(){
 const text=debugReportText();
 try{await navigator.clipboard.writeText(text);message('Debug report copied to clipboard.');}
 catch(error){recordDebugError(error,'copy-debug-report');modal('Debug report','<p class="help">Clipboard access was unavailable. Select and copy the report below.</p><textarea id="debug-output" rows="18" readonly style="width:100%;font-family:monospace">'+esc(text)+'</textarea>',null);setTimeout(()=>{$('debug-output')?.select();},0);}
}
async function copyErrorReport(){
 const text=JSON.stringify(debugLog.safeReport(),null,2);
 try{await navigator.clipboard.writeText(text);message('Error report copied to clipboard.');}
 catch(error){recordDebugError(error,'copy-error-report',{newOccurrence:true});modal('Error report','<p class="help">Clipboard access was unavailable. Select and copy the report below. This report contains only app/error metadata; campaign contents and raw error messages are omitted.</p><textarea id="error-report-output" rows="18" readonly style="width:100%;font-family:monospace">'+esc(text)+'</textarea>',null);setTimeout(()=>{const output=$('error-report-output');output?.focus();output?.select();},0);}
}
function bytesToBase64Url(bytes){
 let binary='';for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000));
 return btoa(binary).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
async function encodeDebugPayload(text){
 const raw=new TextEncoder().encode(text);
 if(typeof CompressionStream==='function'){
  const stream=new Blob([raw]).stream().pipeThrough(new CompressionStream('gzip'));
  const compressed=new Uint8Array(await new Response(stream).arrayBuffer());
  return 'gz.'+bytesToBase64Url(compressed);
 }
 return 'raw.'+bytesToBase64Url(raw);
}
async function createDebugLink(){
 const payload=await encodeDebugPayload(debugReportText());
 const link=location.origin+location.pathname+'#debug='+payload;
 let copied=false;
 try{await navigator.clipboard.writeText(link);copied=true;}catch(error){recordDebugError(error,'copy-debug-link');}
 modal('Debug link',`<p class="help">${copied?'The debug link was copied to your clipboard. Paste the entire link into ChatGPT.':'Clipboard access was unavailable. Select and copy the entire link below.'} The report is stored in the URL fragment; the calculator does not upload it to a debug service.</p><textarea id="debug-link-output" rows="10" readonly style="width:100%;font-family:monospace">${esc(link)}</textarea><p class="help">Encoded report size: ${payload.length.toLocaleString()} characters.</p>`,null);
 setTimeout(()=>{$('debug-link-output')?.select();},0);
}
function exportDebugBundle(){
 const text=debugReportText(),url=URL.createObjectURL(new Blob([text],{type:'application/json;charset=utf-8'})),a=document.createElement('a');
 a.href=url;a.download='traveller-debug-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);
 message('Debug bundle download requested.');
}
function devTools(){
 const r=debugReportObject(),v=r.validation,errors=debugErrors.slice(-10).reverse();
 modal('TEMPORARY DEV TOOLS',`
 <p class="${v.ok?'help':'notice'}"><strong>Validation:</strong> ${esc(v.message)}</p>
 <div class="wide-actions">
  ${btn('Validate campaign','dev-validate')}
  ${btn('Copy Error Report','dev-copy-errors')}
  ${btn('Copy Debug Report','dev-copy')}
  ${btn('Create Debug Link','dev-link')}
  ${btn('Export Debug JSON','dev-export')}
  ${btn('Clear Error Log','dev-clear-errors')}
 </div>
 <p class="help">Copy Error Report includes only app/error metadata. Full Debug Report, Debug Link and Debug JSON include campaign details, cargo, finances, history and raw error text. Share full reports only with someone you trust.</p>
 <h3>Current diagnostics</h3>
 ${auditFacts([
  ['App build',APP_BUILD],
  ['Schema / rules',r.application.schema+' / '+r.application.rulesVersion],
  ['Revision',r.application.revision],
  ['Editing role',r.application.editable?'Editable':'Read-only'],
  ['Current world',r.campaign.actualWorld?.name||'None'],
  ['Campaign time',displayDate(state.dateLabel,state.hours)],
  ['Bank',money(state.bank)],
  ['Ledger total',r.campaign.ledgerTotal==='unavailable'?'Unavailable':money(r.campaign.ledgerTotal)],
  ['Ledger matches bank',r.campaign.ledgerMatchesBank?'Yes':'No'],
  ['Cargo used',r.campaign.cargoUsed+' / '+r.campaign.cargoCapacity+' t'],
  ['Lots / snapshots / ledger',r.counts.lots+' / '+r.counts.snapshots+' / '+r.counts.ledger],
  ['Loaded campaign worlds',r.counts.worlds],
  ['Known worlds this session',r.counts.knownWorlds],
  ['Captured errors',debugErrors.length]
 ])}
 <h3>Current settings</h3>
 <pre style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(JSON.stringify(state.settings,null,2))}</pre>
 <h3>Recent errors</h3>
 ${errors.length?errors.map(e=>'<details><summary>'+esc(e.time+' · '+e.context+' · '+e.message)+'</summary><pre style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(e.stack||'No stack recorded')+'</pre></details>').join(''):'<p class="help">No captured errors this session.</p>'}
 <h3>Temporary change log</h3>
 ${table(['Date','Change'],DEV_CHANGES.map(x=>'<tr><td>'+esc(x.date)+'</td><td>'+esc(x.change)+'</td></tr>'))}
 <p class="help">These tools are for development and diagnosis only. They do not edit campaign state.</p>
 `,null);
}

let settingsDraft=null,settingsFormRevision=0,settingsRounding=[];
// Session-only presentation state. Capture before a render as native toggle
// events can still be queued when Save, Revert or navigation replaces the DOM.
const settingsOpenGroups=new Map();
function captureSettingsDisclosures(){for(const section of document.querySelectorAll('#main details[data-settings-group]'))settingsOpenGroups.set(section.dataset.settingsGroup,section.open);}
function settingsUtilityPanel(id,title,body){return `<details class="panel settings-section" data-settings-group="${id}" ${(settingsOpenGroups.get(id)??false)?'open':''}><summary class="panel-head settings-section-heading" aria-label="${esc(title)}"><div><h2>${esc(title)}</h2></div><span class="settings-disclosure" aria-hidden="true">▸</span></summary>${body}</details>`;}
function settingsPanel(){return `<form id="settings-form" novalidate><div class="settings-heading"><div><h2>Campaign settings</h2><p class="help">One setting per row. Save changes to apply your edits.</p></div><div class="row"><button id="settings-reset" type="button" data-mutate>Revert changes</button><button id="settings-save" type="submit" class="primary" data-mutate>Save changes</button></div></div><p id="settings-error" role="alert" tabindex="-1"></p><div id="settings-fields">${settingsFields()}</div><div id="settings-rounding-note">${roundingFootnote(settingsRounding)}</div></form>`+
 settingsUtilityPanel('rounding-time','Rounding & time',`<div class="settings-aux-row"><div>Round existing Credits & tons<p class="help">Credits up to 100; tons up to whole. Review before applying.</p></div>${btn('Round up Credits to 100 & tons to whole','rounding-preview','',true)}</div><div class="settings-aux-row"><div>Campaign time<p class="help">${esc(displayDate(state.dateLabel,state.hours))}</p></div>${btn('Advance / correct time','time','',true)}</div>`)+
 settingsUtilityPanel('backup-data','Backup & data',`<div class="panel-body"><p class="help">Browser storage is local to this device and browser. Save a JSON backup before moving devices or clearing browser data.</p><div class="settings-data-actions">${btn('Backup all ships','export')+btn('Export this ship','export-ship')}${btn('Load campaign (JSON)','import','',true)}${btn('Export report (TXT)','report')}${btn('Rules & Notes','notes')}${btn('Reset campaign','reset','',true,'danger')}</div><div class="settings-legacy-actions">${btn('Ship, trader & options','settings-edit','',true)}${btn('TEMPORARY DEV TOOLS','dev-tools')}</div></div>`);}
function captureSettingsDraft(form){settingsDraft={revision:form.settingsRevision??settingsFormRevision,stale:!!form.settingsStale,fields:[...form.querySelectorAll('[name]')].map(el=>[el.name,el.type==='checkbox'?el.checked:el.value])};}
function normaliseSettingsFields(form){const previous=inputRounding;inputRounding=settingsRounding;try{normaliseFields(form);settingsRounding=inputRounding;}finally{inputRounding=previous;}replaceReferenceContent(form.querySelector('#settings-rounding-note'),roundingFootnote(settingsRounding));}
function updateSettingsForm(form){
 for(const [control,disabled]of form.settingsPendingControls||[])control.disabled=disabled;
 for(const input of form.querySelectorAll('[name]'))input.disabled=false;
 updateAccommodationEstimate(form);updateFuelSettingsEstimate(form);updateRecurringSettings(form);
 const readOnly=!store?.editable||campaignReloadRequired||services.active();syncSettingsControls(form,readOnly);
 if(settingsOperation?.pending){
  form.settingsPendingOwner=settingsOperation;
  form.settingsPendingControls=new Map([...form.querySelectorAll('input,select,textarea,button')].map(control=>[control,control.disabled]));
  syncSettingsControls(form,true);
 }
}
// Settings owns a submitted form/draft and the controller's exact publication.
// It never keeps a second campaign or recomputes settings at completion time.
function markSettingsDraftStale(){
 if(!settingsDraft)return;settingsDraft.stale=true;
 const form=$('settings-form')||suspendedSettings?.form;if(form)form.settingsStale=true;
}
function invalidateSettingsOperation(stale=false){
 if(stale)markSettingsDraftStale();
 const owner=settingsOperation;if(!owner)return;
 owner.invalidated=true;owner.publicationDeferred=false;
 if(owner.session)owner.session.cancelled=true;
 if(owner.session&&activeModal===owner.session&&$('modal').open){
  $('modal-error').textContent=campaignReloadRequired?campaignReloadMessage:'Campaign or editing ownership changed. Close and review the current Settings before continuing.';
  syncModalSubmit();
 }
}
function settingsOwnerCurrent(owner){
 if(settingsOperation!==owner||owner.invalidated||campaignReloadRequired||!store?.editable)return false;
 if(owner.session&&!modalCurrent(owner.session))return false;
 if(owner.inline)return settingsDraft===owner.draft&&settingsRounding===owner.rounding&&tab==='Settings'&&
  (($('settings-form')===owner.form&&owner.form.isConnected)||(suspendedSettings?.form===owner.form&&suspendedSettings.placeholder.isConnected));
 return owner.session?.settingsOwner===owner;
}
function freezeSettingsForm(owner){
 owner.controls=new Map([...owner.form.querySelectorAll('input,select,textarea,button')].map(control=>[control,control.disabled]));
 for(const control of owner.controls.keys())control.disabled=true;
 if(owner.inline){owner.form.settingsPendingOwner=owner;owner.form.settingsPendingControls=owner.controls;}
}
function restoreSettingsControls(owner){for(const [control,disabled]of owner.controls||[])control.disabled=disabled;}
function releaseSettingsPendingControls(owner){
 // A forced native close or foreign publication may leave a different current
 // form behind. Release only the temporary lock this operation put on that
 // exact mounted form, never its values, draft, disclosures, focus or view.
 if(settingsOperation!==owner)return;
 const form=$('settings-form')||(suspendedSettings?.placeholder.isConnected?suspendedSettings.form:null);
 if(!form||form.settingsPendingOwner!==owner)return;
 for(const [control,disabled]of form.settingsPendingControls||[])control.disabled=disabled;
 form.settingsPendingOwner=null;form.settingsPendingControls=null;
 syncSettingsControls(form,!store?.editable||campaignReloadRequired||services.active());
}
function completeSettingsWrite(owner,data){
 if(cargoRemoval.pending||plannedRouteBusy()||clearRouteBusy()||accountsBusy()||settingsOperation?.pending||worldWriteOperation?.pending)return false;
 if(!settingsOwnerCurrent(owner)||owner.revision!==state.revision)throw new SaveNotCommittedError(Error('Campaign changed. Revert changes or reopen Settings before editing again.'));
 if(services.active())throw new SaveNotCommittedError(Error('Finish or cancel the open ship service before changing Settings.'));
 owner.pending=true;owner.publication=null;owner.publicationDeferred=false;owner.candidatePrepared=false;
 const release=()=>{owner.pending=false;releaseSettingsPendingControls(owner);};
 const fail=error=>{
  // An observed durable publication outweighs a contradictory provider result.
  if(owner.publication&&error?.code!=='SAVE_COMMITTED_PUBLICATION_FAILED')error=new SaveCommittedPublicationError(owner.publication.revision,error);
  owner.publicationDeferred=false;release();throw error;
 };
 const finish=()=>{
  try{
   if(!owner.publication||owner.publication.revision!==owner.revision+1)throw Error('Settings completion did not publish the expected campaign.');
   if(owner.session)owner.session.savedRevision=owner.publication.revision;
   return settingsOwnerCurrent(owner)&&state===owner.publication;
  }catch(error){return fail(error);}finally{release();}
 };
 let result;
 try{
  freezeSettingsForm(owner);
  const previous=inputRounding;inputRounding=owner.rounding;
  // Candidate creation and rounding capture are synchronous even for a delayed
  // provider. Never leave another dialog bound to this form's rounding array.
  try{result=saveSettings(data,owner.revision,false,()=>{owner.candidatePrepared=true;});}finally{inputRounding=previous;}
 }catch(error){return fail(error);}
 if(result&&typeof result.then==='function')return Promise.resolve(result).then(finish,fail);
 const current=finish();
 if(current&&!owner.inline){finishSettingsOperation(owner);return false;}
 return current;
}
function finishSettingsOperation(owner){
 if(!settingsOwnerCurrent(owner)||state!==owner.publication)return false;
 const revision=owner.publication.revision;
 try{
  if(owner.session)owner.session.savedRevision=revision;
  // A saved form must not be reattached by closeModal. The following render
  // builds the current state (or a separately retained stale inline draft).
  suspendedSettings=null;owner.publicationDeferred=false;settingsOperation=null;
  if(owner.inline){settingsDraft=null;settingsRounding=[];}
  if(owner.session){owner.session.busy=false;closeModal();}
  render();if(owner.inline)$('settings-save')?.focus();
  message('Ship / trader settings saved.');
  return true;
 }catch(cause){throw new SaveCommittedPublicationError(revision,cause);}
}
function settingsSaveFailure(owner,error){
 if(owner.publication&&error?.code!=='SAVE_COMMITTED_PUBLICATION_FAILED')error=new SaveCommittedPublicationError(owner.publication.revision,error);
 recordSaveDebugError(error,'settings-save',owner);
 const session=owner.session;if(session)session.busy=false;
 if(owner.uiFailure){if(activeModal===session)syncModalSubmit();return;}
 const known=error?.code==='SAVE_NOT_COMMITTED'&&error.committed===false&&!owner.publication;
 if(!known){
  owner.invalidated=true;owner.publicationDeferred=false;
  // Terminal safety is independent of the dialog being attached. Reporting is
  // best effort only after the application and provider reload guards latch.
  try{terminalModalSaveFailure(session||{saveName:'Settings',saveContext:'settings-save'},error);}catch{/* Guards precede reporting. */}
  if(session&&activeModal===session)syncModalSubmit();
  return;
 }
 if(!settingsOwnerCurrent(owner))return;
 restoreSettingsControls(owner);
 if(!owner.candidatePrepared){for(const section of owner.form.querySelectorAll('details[data-settings-group]'))section.open=true;captureSettingsDisclosures();}
 if(session){
  $('modal-body').innerHTML='<p>Settings were not saved. Close this dialog to review your retained changes and try Save changes again.</p>';
  $('modal-error').textContent=error.message;syncModalSubmit();
 }else{
  const errorNode=owner.form.querySelector('#settings-error');errorNode.textContent=error.message;errorNode.focus();errorNode.scrollIntoView({block:'center'});
 }
}
function awaitInlineSettings(owner,result){
 // Observe fulfillment and rejection before constructing the pending screen.
 const completed=Promise.resolve(result).then(current=>{
  const session=owner.session;if(session)session.busy=false;
  if(owner.uiFailure){if(activeModal===session)syncModalSubmit();return;}
  try{if(current)finishSettingsOperation(owner);else if(session&&activeModal===session)syncModalSubmit();}
  catch(error){settingsSaveFailure(owner,error);}
 },error=>settingsSaveFailure(owner,error));
 owner.promise=completed;owner.pendingGeneration=modalGeneration+1;
 try{
  const opened=modal('Saving Settings','<p>Saving Settings. Wait for the result before continuing.</p>',null,undefined,true,{retainRounding:true,awaitSave:true,saveName:'Settings',saveContext:'settings-save',annotateRounding:false});
  if(opened===false)throw Error('Settings could not acquire its pending screen.');
  owner.session=activeModal;owner.session.busy=true;owner.session.mutates=true;syncModalSubmit();
 }catch(error){
  if(modalGeneration===owner.pendingGeneration&&activeModal?.saveContext==='settings-save')owner.session=activeModal;
  owner.uiFailure=true;owner.invalidated=true;owner.publicationDeferred=false;
  try{terminalModalSaveFailure(owner.session||{saveName:'Settings',saveContext:'settings-save'},error);}catch{/* Guards precede reporting. */}
 }
 return completed;
}
function mountSettingsForm(){
 const form=$('settings-form');if(!form)return;
 mountSettingsLayout(form,settingsOpenGroups);
 settingsFormRevision=settingsDraft?.revision??state.revision;
 const revision=settingsFormRevision;form.settingsRevision=revision;form.settingsStale=!!settingsDraft?.stale;
 const current=()=>form.isConnected&&$('settings-form')===form&&!settingsOperation?.pending&&!campaignReloadRequired;
 if(settingsDraft){for(const [name,value]of settingsDraft.fields){const el=form.elements.namedItem(name);if(el){if(el.type==='checkbox')el.checked=value;else el.value=value;}}}
 else{settingsRounding=[];normaliseSettingsFields(form);}
 updateSettingsForm(form);
 form.addEventListener('input',()=>{if(!current())return;updateSettingsForm(form);captureSettingsDraft(form);});
 form.addEventListener('change',()=>{if(!current())return;normaliseSettingsFields(form);updateSettingsForm(form);captureSettingsDraft(form);});
 form.addEventListener('click',e=>{if(!current())return;const arrow=e.target.closest('[data-setting-step]');if(!arrow)return;stepSetting(arrow);});
 $('settings-reset').onclick=()=>{if(!current()||!store?.editable||$('modal').open)return;settingsDraft=null;settingsRounding=[];render();$('settings-reset')?.focus();};
 form.onsubmit=e=>{
  e.preventDefault();if(!current()||!store?.editable||$('modal').open)return;
  const error=form.querySelector('#settings-error');error.textContent='';let owner=null;
  try{
   if(form.settingsStale||revision!==state.revision)throw Error('Campaign changed. Revert changes to load the latest settings before editing again.');
   normaliseSettingsFields(form);updateSettingsForm(form);captureSettingsDraft(form);captureSettingsDisclosures();
   const invalid=[...form.elements].find(el=>el.willValidate&&!el.validity.valid);
   if(invalid){for(let node=invalid.parentElement;node&&node!==form;node=node.parentElement)if(node.tagName==='DETAILS')node.open=true;invalid.reportValidity();invalid.focus();return;}
   const data=new FormData(form);
   owner={inline:true,form,revision,draft:settingsDraft,rounding:settingsRounding,session:null,pending:false,invalidated:false,publication:null,publicationDeferred:false};
   settingsOperation=owner;
   const result=completeSettingsWrite(owner,data);
   if(result&&typeof result.then==='function')return awaitInlineSettings(owner,result);
   if(result)finishSettingsOperation(owner);
  }catch(err){
   if(owner)return settingsSaveFailure(owner,err);
   error.textContent=err.message;error.focus();error.scrollIntoView({block:'center'});
  }
 };
}

// Setup and location share only their save-completion boundary. Lookup remains
// dismissible; the prepared candidate locks this exact dialog before save().
function createWorldWriteOwner(session){
 const owner={session,form:$('modal-form'),campaign:state,revision:state.revision,epoch:campaignPublicationEpoch,editing:editingLossEpoch,pending:false,invalidated:false,publication:null,publicationDeferred:false,rounding:null};
 worldWriteOperation=owner;return owner;
}
function invalidateWorldWriteOperation(){
 const owner=worldWriteOperation;if(!owner)return;
 owner.invalidated=true;owner.publicationDeferred=false;owner.session.cancelled=true;
 if(activeModal===owner.session&&$('modal').open){
  $('modal-error').textContent=campaignReloadRequired?campaignReloadMessage:'Campaign or editing ownership changed. Close and review the current campaign before continuing.';
  syncModalSubmit();
 }
}
function worldWriteOwnerCurrent(owner){
 return worldWriteOperation===owner&&!owner.invalidated&&!campaignReloadRequired&&store?.editable&&editingLossEpoch===owner.editing&&modalCurrent(owner.session)&&
  (owner.publication?state===owner.publication&&campaignPublicationEpoch===owner.epoch+1:state===owner.campaign&&state.revision===owner.revision&&campaignPublicationEpoch===owner.epoch);
}
function beginWorldWriteLookup(owner){
 if(!worldWriteOwnerCurrent(owner)||owner.pending)throw new SaveNotCommittedError(Error('Campaign changed. Reopen this dialog before saving.'));
 // FormData and rounding belong to this submission, not edits during lookup.
 owner.rounding=structuredClone(inputRounding);owner.publication=null;owner.publicationDeferred=false;
}
function restoreWorldWriteControls(owner){
 if(activeModal!==owner.session||!$('modal').open)return;
 for(const [control,disabled]of owner.controls||[])control.disabled=disabled;
 owner.controls=null;syncModalSubmit();
}
function worldWriteFailure(owner,error){
 if(owner.publication&&error?.code!=='SAVE_COMMITTED_PUBLICATION_FAILED')error=new SaveCommittedPublicationError(owner.publication.revision,error);
 recordSaveDebugError(error,'world-save',owner);
 owner.pending=false;owner.publicationDeferred=false;owner.session.busy=false;
 const known=error?.code==='SAVE_NOT_COMMITTED'&&error.committed===false&&!owner.publication;
 if(known){
  owner.session.awaitSave=false;
  if(!worldWriteOwnerCurrent(owner))return false;
  restoreWorldWriteControls(owner);throw error;
 }
 // A failed native close may leave this same dialog open after ownership was
 // cleared. Recover only its exact closing generation, never a newer dialog.
 if(!activeModal&&$('modal').open&&modalGeneration===owner.closingGeneration)activeModal=owner.session;
 // Terminal safety does not depend on the old dialog still being mounted.
 owner.invalidated=true;
 try{terminalModalSaveFailure(owner.session,error);}catch{/* Reload guards precede reporting. */}
 restoreWorldWriteControls(owner);return false;
}
function finishWorldWrite(owner,label,after){
 const published=owner.publication;
 if(!published||published.revision!==owner.revision+1)throw Error('Save completion did not publish the expected campaign.');
 owner.session.savedRevision=published.revision;
 if(!worldWriteOwnerCurrent(owner))return false;
 owner.publicationDeferred=false;
 after();syncMailCheck();owner.session.busy=false;
 owner.closingGeneration=modalGeneration+1;closeModal();
 if(state!==published||campaignPublicationEpoch!==owner.epoch+1||editingLossEpoch!==owner.editing||!store?.editable||campaignReloadRequired||activeModal||modalGeneration!==owner.closingGeneration)return false;
 render();message(label+' saved.');
 return true;
}
function completeWorldWrite(owner,label,change,after,nearby=null){
 if(!worldWriteOwnerCurrent(owner)||owner.pending)throw new SaveNotCommittedError(Error('Campaign changed. Reopen this dialog before saving.'));
 const fail=error=>worldWriteFailure(owner,error);
 const finish=()=>{
  try{
   const current=finishWorldWrite(owner,label,after);
   owner.pending=false;owner.publicationDeferred=false;
   if(current&&nearby)refreshWorldNearby(nearby,{setupOwner:owner});
   return false; // This owner already closed its dialog, never close a newer one.
  }catch(error){return fail(error);}
  finally{owner.pending=false;owner.publicationDeferred=false;owner.session.busy=false;}
 };
 let result;
 try{
  const previous=inputRounding;inputRounding=owner.rounding;
  try{result=act(label,change,owner.revision,{announce:false,onPrepared:()=>{
   if(!worldWriteOwnerCurrent(owner))throw Error('Campaign changed. Reopen this dialog before saving.');
   owner.pending=true;owner.session.awaitSave=true;
   owner.controls=new Map([...owner.form.querySelectorAll('input,select,textarea,button')].map(control=>[control,control.disabled]));
   for(const control of owner.controls.keys())control.disabled=true;
   syncModalSubmit();
  }});}finally{inputRounding=previous;}
 }catch(error){return fail(error);}
 return result&&typeof result.then==='function'?Promise.resolve(result).then(finish,fail):finish();
}
async function refreshWorldNearby(w,{setupOwner=null}={}){
 // Nearby loading is read-only enrichment. Saving setup has already completed;
 // any newer navigation/modal/publication permanently retires this request.
 const request={};worldNearbyRequest=request;
 const campaign=state,epoch=campaignPublicationEpoch,editing=editingLossEpoch,generation=modalGeneration;
 const current=()=>worldNearbyRequest===request&&state===campaign&&campaignPublicationEpoch===epoch&&editingLossEpoch===editing&&!campaignReloadRequired&&modalGeneration===generation&&view===w.id&&(!setupOwner||state===setupOwner.publication&&store?.editable);
 try{const rows=await M.nearby(w,12);if(!current())return;rows.forEach(x=>known[x.id]=x);render();if(!setupOwner)message('Live nearby worlds loaded.');}
 catch(error){if(current()){try{message((setupOwner?'Campaign setup saved. Could not load nearby worlds: ':'Could not refresh nearby worlds: ')+error.message+'. Use Refresh nearby to retry.',true);}catch{/* Optional map reporting cannot undo a completed save. */}}}
 finally{if(worldNearbyRequest===request)worldNearbyRequest=null;}
}
async function setup(){
 if(worldWriteOperation?.pending)return false;
 let picker,owner;
 const opened=modal('Start your campaign',`<div class="split">${field('name','Campaign name','My trading campaign')}${field('ship','Ship name',state.ship.name)}${field('bank','Opening bank · Cr','100000','text','','credits')}${field('capacity','Cargo capacity · tons','60','text','','tons')}${field('jump','Jump rating','2','number','min="1" max="6"')}${field('date','Starting Imperial date · day-year','001-1105')}</div>${fuelFields()}${accommodationFields()}<div id="setup-world"></div>${check('scoops','Ship has fuel scoops',true)}<p class="help">Existing cargo is added separately and will not debit this opening bank.</p>`,async f=>{
  beginWorldWriteLookup(owner);
  let w,bank;
  try{w=await picker.resolve();if(!worldWriteOwnerCurrent(owner))return false;parseDate(f.get('date'));bank=A.credit(f.get('bank'));if(bank<0n)throw Error('Opening bank cannot be negative');}
  catch(error){if(!worldWriteOwnerCurrent(owner))return false;throw new SaveNotCommittedError(error);}
  known[w.id]=w;
  return completeWorldWrite(owner,'Campaign setup',s=>{s.initialized=true;s.name=f.get('name');s.ship.name=f.get('ship');s.ship.capacity=A.decimal(f.get('capacity'));s.ship.accommodation=readAccommodation(f);s.ship.fuel=readFuel(f);s.ship.lifeSupport=readSupport(f,s.ship);if(s.ship.lifeSupport?.stockUnits!==undefined)s.ship.lifeSupport.roundCargoSpace=true;s.ship.staterooms=roomTotal(s.ship);s.ship.roundTons=true;s.ship.jump=Number(f.get('jump'));s.ship.scoops=f.has('scoops');s.bank=String(bank);s.dateLabel=f.get('date');s.actual=w.id;s.worlds[w.id]=w;s.route=[w.id];s.ledger.push({id:S.uid(),type:'Opening bank',amount:String(bank),hours:0,world:w.id});},()=>{view=w.id;},w);
 },'Start campaign',true,{saveName:'Campaign setup',saveContext:'setup-save'});
 if(opened===false)return false;
 owner=createWorldWriteOwner(activeModal);
 updateAccommodationEstimate();updateFuelSettingsEstimate();picker=createWorldPicker($('setup-world'),{initial:{sector:'Spinward Marches',hex:'1910'},title:'Current world'});
}
async function refreshNearby(show=true,isCurrent=()=>true){const w=viewed(),clearEpoch=clearRouteWriteEpoch,plannedEpoch=plannedRouteWriteEpoch;if(!w)return;let rows;try{rows=await M.nearby(w,12);}catch(error){if(plannedEpoch!==plannedRouteWriteEpoch||plannedRoutePresentationHeld()||clearEpoch!==clearRouteWriteEpoch||clearRoutePresentationHeld())return;throw error;}if(!isCurrent())return;rows.forEach(x=>known[x.id]=x);if(plannedEpoch!==plannedRouteWriteEpoch||plannedRoutePresentationHeld()||clearEpoch!==clearRouteWriteEpoch||accountsBusy()||clearRoutePresentationHeld())return;render();if(show)message('Live nearby worlds loaded.');}
function editCampaignTerritory(){
 const campaign=state,revision=state.revision;let editor,session;
 const current=()=>activeModal===session&&modalCurrent(session)&&!session.busy&&!session.terminal&&state===campaign&&state.revision===revision;
 const opened=modal('Campaign territory','<p>Manual Drinax campaign layer. Published politics are unchanged.</p><details><summary>Find another world to center the editor</summary><div id="campaign-territory-picker"></div><button type="button" id="campaign-territory-center">Center on chosen world</button></details><div id="campaign-territory-editor"></div>',async()=>{
  const value=projectCampaignPolitics(editor.value());editor.lock();
  try{return await act('Campaign territory',s=>{s.campaignPolitics=value;},revision);}
  finally{editor.unlock();}
 },'Save territory',true,{awaitSave:true,annotateRounding:false,saveName:'Campaign territory',saveContext:'campaign-territory-save'});
 if(opened===false)return false;session=activeModal;
 editor=mountPoliticsEditor($('campaign-territory-editor'),{value:state.campaignPolitics,center:viewed(),worlds:Object.values({...mapAreas.worlds,...known,...state.worlds}),loadWorlds:w=>M.nearby(w,6),isCurrent:current,canPaint:()=>activeModal===session&&modalCurrent(session)&&!session.terminal&&state===campaign&&state.revision===revision});
 const picker=createWorldPicker($('campaign-territory-picker'),{initial:viewed(),title:'Center the editing map'});let request=0;
 $('campaign-territory-center').addEventListener('click',async()=>{if(!current())return;const token=++request;try{const w=await picker.resolve();if(current()&&token===request)editor.center(w);}catch(e){if(current()&&token===request)$('modal-error').textContent=e.message;}});
}
function findWorld(){
 let picker,selectionVersion=0;
 const claimIntent=()=>{const version=++selectionVersion;return()=>version===selectionVersion;};
 const opened=modal('Find a world','<div id="global-world-search"></div><div id="find-world"></div><p class="help">Browse to inspect this world, or use it as your ship’s starting position. For a loaded world, World override still allows manual entry of its effective UWP.</p><button type="button" id="choose-starting-world">Use as starting world</button>',async(f,isCurrent)=>{
  const ownsIntent=claimIntent(),current=()=>isCurrent()&&ownsIntent();
  try{const w=await picker.resolve();if(!current())return false;const rows=await M.nearby(w,12);if(!current())return false;
   rows.forEach(x=>known[x.id]=x);known[w.id]=w;view=w.id;render();scheduleMapAreas();
  }catch(e){if(!current())return false;throw e;}
 },'Browse world',false);
 if(opened===false)return false;
 const campaign=state,epoch=campaignPublicationEpoch,editing=editingLossEpoch,editable=!!store?.editable;
 const mutationCurrent=()=>editable&&store?.editable&&!campaignReloadRequired&&state===campaign&&campaignPublicationEpoch===epoch&&editingLossEpoch===editing;
 picker=createWorldPicker($('find-world'),{initial:viewed()||{sector:'Spinward Marches',hex:'1910'},title:'Or choose by location'});
 const session=activeModal;
 createGlobalWorldSearch($('global-world-search'),{claimIntent,onDismiss:closeModal,isCurrent:()=>modalCurrent(session),onBrowse:async(w,isCurrent)=>{
  const rows=await M.nearby(w,12);if(!isCurrent())return;
  // Browsing stays session-only: no act/save, route change, or ship movement.
  rows.forEach(x=>known[x.id]=x);known[w.id]=w;view=w.id;mapPan={x:0,y:0};mapZoom=Math.max(1,mapZoom);rememberWorld(w);
  closeModal();render();scheduleMapAreas();
 }});
 const starting=$('choose-starting-world');starting.disabled=!mutationCurrent();
 starting.onclick=async()=>{
  if(!modalCurrent(session)||starting.disabled||!mutationCurrent())return;
  const ownsIntent=claimIntent(),current=()=>modalCurrent(session)&&ownsIntent()&&mutationCurrent();starting.disabled=true;
  try{const w=await picker.resolve();if(!current())return;known[w.id]=w;setLocation(w);}
  catch(e){if(current())$('modal-error').textContent=e.message;}
  finally{if(modalCurrent(session))starting.disabled=!mutationCurrent();}
 };
}
const planetCache=new Map();
function planetInfoBody(w){
 const data=planetInformation(w),rows=rs=>table(['Field','Code','Meaning'],rs.map(row=>'<tr>'+row.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>'),'planet-info-table');
 return '<div class="planet-info">'+auditFacts(data.summary)+'<h3>Universal World Profile · '+esc(data.uwp)+'</h3>'+rows(data.decoded)+'<h3>System</h3>'+auditFacts(data.system)+data.sections.map(([title,items])=>'<details><summary>'+esc(title)+'</summary>'+rows(items)+'</details>').join('')+'<h3>Remarks and trade codes '+ruleInfo('commodity')+'</h3>'+(data.remarks.length?table(['Code','Meaning'],data.remarks.map(([code,meaning])=>'<tr><td>'+esc(code)+'</td><td>'+esc(meaning)+'</td></tr>'),'planet-info-table'):'<p class="help">None recorded.</p>')+'</div>';
}
async function showPlanetInfo(id){
 const w=world(id);if(!w)throw Error('Select a world first.');
 const key=w.sector+'|'+w.hex,cached=planetCache.get(key),source=worldSheetURL(w);
 const override=w.overrideUWP||w.zone!==(w.raw?.Zone==='A'?'Amber':w.raw?.Zone==='R'?'Red':'Safe');
 modal('Planet information · '+w.name,'<p class="help">Traveller Map · M1105 · '+esc(w.sector)+' '+esc(w.hex)+'</p>'+(override?'<p class="notice">This window shows Traveller Map’s published data. Campaign overrides used by the calculator remain separate.</p>':'')+'<p id="planet-load-status" role="status">'+(cached?'Loaded this session.':'Showing available data; refreshing from Traveller Map…')+'</p><div id="planet-information">'+planetInfoBody(cached||w)+'</div><p class="help rule-footnote">Source: <a href="'+esc(source)+'" target="_blank" rel="noopener">Traveller Map world sheet</a>. Decoded descriptions use Traveller Map’s definitions; missing data is marked as not supplied.</p>',null);
 const generation=modalGeneration;if(cached)return;
 try{
  const fresh=await M.loadWorld(w.sector,w.hex);
  if(fresh.id!==w.id)throw Error('World coordinates did not match the selected world.');
  planetCache.set(key,fresh);while(planetCache.size>32)planetCache.delete(planetCache.keys().next().value);
  if(generation!==modalGeneration||!$('modal').open)return;
  $('planet-information').innerHTML=planetInfoBody(fresh);$('planet-load-status').textContent='Loaded from Traveller Map.';
 }catch(error){
  if(generation!==modalGeneration||!$('modal').open)return;
  $('planet-load-status').innerHTML='Could not refresh: '+esc(error.message)+'. Available data is still shown. '+btn('Retry','planet-info',id);
 }
}
function overrideWorld(id){const w=world(id);if(!w)throw Error('Choose a world first.');known[id]=w;modal('World override · '+w.name,`${field('uwp','Effective UWP',w.overrideUWP||w.uwp)}<p class="help">Original Traveller Map UWP: ${esc(w.uwp)}</p>${select('zone','Travel zone',[['Safe','Safe'],['Amber','Amber'],['Red','Red']],w.zone)}${select('fuel','Fuel availability',[['auto','Use known facilities / ship scoops'],['yes','Referee: fuel available'],['no','Referee: unavailable']],w.fuelOverride===true?'yes':w.fuelOverride===false?'no':'auto')}${check('water','Accessible water suitable for fuel collection',w.accessibleWater)}${field('reason','Reason for override','')}`,f=>{R.parseUWP(f.get('uwp'),core);if(!f.get('reason').trim())throw Error('Reason required');return act('World override',s=>recordWorldOverride(s,id,{uwp:f.get('uwp'),zone:f.get('zone'),fuelOverride:f.get('fuel')==='yes'?true:f.get('fuel')==='no'?false:null,accessibleWater:f.has('water'),reason:f.get('reason')},core));});}
function startMapRoute(mode){
 if(!store.editable)throw Error('Take over editing first.');
 routeDraft={mode,origin:state.actual,revision:state.revision,stops:[],selections:[],selection:0,path:[state.actual],loading:false,error:'',request:0};render();
}
function mapRouteControls(){
 const d=routeDraft;if(!d)return '';
 const stopRow=(id,number,index=null)=>{
  const w=world(id),status=index===null?'':d.selections[index]?.pending?'Checking…':d.selections[index]?.error?'Lookup failed':'';
  return `<div class="route-edit-row${index===null?' route-edit-origin':''}"${index===null?' aria-label="Current world; fixed route origin"':''}><span class="route-planet"><strong>${number+1}. ${esc(w?.name||'Hex '+id)}</strong>${index===null?'<span class="route-stop-status">Current</span>':''}${status?'<span class="help">'+esc(status)+'</span>':''}</span><span class="route-world-details"><span class="route-field-label">Sector + hex</span>${esc([w?.sector,w?.hex].filter(Boolean).join(' · ')||'Hex '+id)}</span><span class="route-uwp mono"><span class="route-field-label">UWP</span>${esc(w?.uwp||'—')}</span>${index===null?'<span class="help route-origin-note">Fixed origin</span>':btn('Remove stop','route-remove',index,true).replace('<button','<button aria-label="'+esc('Remove stop '+(number+1)+': '+(w?.name||'Hex '+id))+'"')}</div>`;
 };
 const unavailable=d.loading||!d.stops.length||!!d.error;
 const save=btn('Save planned route','route-save','',true,'primary').replace('<button','<button '+(unavailable?'data-unavailable disabled':''));
 return `<section class="panel-body route-draft" aria-label="Route planning"><h3>${d.mode==='auto'?'Auto plot':'Build route'} · Jump-${state.ship.jump} <span class="tag">Planning active</span></h3><p>${d.mode==='auto'?'Click a destination on the map.':'Click each next world or empty hex on the map. Your exact order is kept; no automatic stops are inserted.'} ${d.mode==='auto'?'The planner connects your destination using the ship’s jump rating. Fuel availability produces alerts only.':'Each direct leg must fit your ship’s jump rating. Fuel availability produces alerts only.'} Save when ready.</p><p class="help">Starting at ${esc(world(d.origin)?.name)}. Map clicks plan this route; they do not move the ship.</p><details><summary>How to use ${d.mode==='auto'?'Auto plot':'Build route'}</summary><ol>${d.mode==='auto'?'<li>Click your destination on the map. The app finds connecting stops.</li>':'<li>Click the first world you want to jump to, then click each following world in order.</li><li>Every click adds that exact next stop. The app does not insert connecting worlds.</li>'}<li>Drag to pan and scroll to zoom. Your route starts at the ship’s actual location.</li><li>Use Remove stop or Remove last stop to correct a choice. If a leg is too long, remove or change stops before saving. Fuel warnings do not block the route.</li><li>Select Save planned route, review it, then select Save route. Cancel planning leaves the saved route unchanged.</li><li>Use Jump to your next destination, then COMMIT JUMP to travel one leg. Clear planned route removes the plan and leaves the ship at its current world.</li></ol></details><div class="route-edit-head" aria-hidden="true"><span>Planet name</span><span>Sector + hex</span><span>UWP</span><span>Action</span></div>${stopRow(d.origin,0)}<ol class="route-edit-stops" aria-label="Future route stops">${d.stops.map((id,i)=>'<li>'+stopRow(id,i+1,i)+'</li>').join('')}</ol><p role="status">${d.error?esc(d.error):d.loading?(d.selections.some(s=>s.pending)?'Checking selected hexes…':'Calculating route…'):d.stops.length?d.path.map(id=>esc(world(id)?.name)).join(' → '):'Choose a world to begin.'}</p><div class="wide-actions">${save}${d.stops.length?btn('Remove last stop','route-last','',true):''}${d.error?btn('Retry route','route-retry','',true):''}${btn('Cancel planning','route-cancel')}</div></section>`;
}
function currentMapDraft(d){return !plannedRouteBusy()&&!clearRouteBusy()&&routeDraft===d&&state.revision===d.revision&&store.editable;}
function selectMapStop(d,id,pending=false){
 if(!currentMapDraft(d))throw Error('Route planning changed. Start a new plan after taking over editing.');
 // Reserve click order before any lookup awaits. Each occurrence owns its own
 // token, so removing a stop or choosing a newer Auto destination retires it.
 const selection={id,sequence:++d.selection,pending,error:'',anchor:pending?viewed():null};
 if(d.mode==='auto')d.selections=id===d.origin?[]:[selection];
 else if(id!==(d.stops.at(-1)||d.origin))d.selections.push(selection);
 else return null;
 d.stops=d.selections.map(s=>s.id);
 return d.selections.includes(selection)?selection:null;
}
async function loadMapSelection(d,selection){
 const current=()=>currentMapDraft(d)&&d.selections.includes(selection);
 if(!current())return;
 selection.pending=true;selection.error='';
 // This also invalidates any earlier route calculation before the lookup.
 await calculateMapRoute();{let hold;while((hold=clearRouteDraftWait(d)||plannedRouteDraftWait(d)))await hold;}if(!current())return;
 const [x,y]=selection.id.split(',').map(Number);message('Checking the selected hex...');
 try{
  const w=await M.loadMapHex(x,y,selection.anchor);{let hold;while((hold=clearRouteDraftWait(d)||plannedRouteDraftWait(d)))await hold;}if(!current())return;
  known[w.id]=w;selection.id=w.id;selection.pending=false;d.stops=d.selections.map(s=>s.id);
  await calculateMapRoute();if(current())message(w.emptySpace?'Empty-space stop selected.':'World selected: '+w.name);
 }catch(e){
  {let hold;while((hold=clearRouteDraftWait(d)||plannedRouteDraftWait(d)))await hold;}if(!current())return;
  selection.pending=false;selection.error='Could not check hex '+selection.id+': '+e.message+'. Use Retry route or remove this stop.';
  await calculateMapRoute();if(current())throw Error(selection.error);
 }
}
async function mapEmpty(id){
 if(world(id))return mapWorld(id);const d=routeDraft;if(!d)return;
 const selection=selectMapStop(d,id,true);if(!selection)return calculateMapRoute();
 return loadMapSelection(d,selection);
}
function mapWorld(id){
 worldNearbyRequest=null;
 if(!routeDraft){known[id]=world(id);view=id;mapPan={x:0,y:0};render();scheduleMapAreas();return;}
 const d=routeDraft;selectMapStop(d,id);return calculateMapRoute();
}
function removeMapStop(index){
 if(!routeDraft)return;
 routeDraft.selections.splice(Number(index),1);routeDraft.stops=routeDraft.selections.map(s=>s.id);return calculateMapRoute();
}
function retryMapRoute(){
 const d=routeDraft;if(!d)return;
 const failed=d.selections.filter(s=>s.error&&!s.pending);
 return failed.length?Promise.all(failed.map(s=>loadMapSelection(d,s))):calculateMapRoute();
}
async function calculateMapRoute(){
 const d=routeDraft;if(!d||!currentMapDraft(d))return;
 const request=++d.request,stops=[d.origin,...d.stops];
 const current=()=>!plannedRouteBusy()&&!clearRouteBusy()&&routeDraft===d&&request===d.request&&state.revision===d.revision&&store.editable;
 d.path=[d.origin];d.error=d.selections.find(s=>s.error)?.error||'';d.loading=d.selections.some(s=>s.pending);
 if(d.loading||d.error){render();return;}
 d.loading=d.stops.length>0;render();if(!d.loading)return;
 try{
  const all={...mapAreas.worlds,...known,...state.worlds};
  if(d.mode==='build'){
   d.path=[...stops];
   for(let i=0;i<stops.length;i++){
    const w=all[stops[i]];
    if(!w)throw Error('Selected world is unavailable. Remove it and choose again.');
    if(i){const from=all[stops[i-1]],distance=M.distance(from,w);if(distance>state.ship.jump)throw Error(from.name+' → '+w.name+' is '+distance+' parsecs, beyond Jump-'+state.ship.jump+'. Add or change stops manually; no automatic stops will be inserted.');}
   }
   known={...known,...all};return;
  }
  for(const id of stops){const rows=await M.nearby(all[id],12);{let hold;while((hold=clearRouteDraftWait(d)||plannedRouteDraftWait(d)))await hold;}if(!current())return;for(const w of rows)all[w.id]??=w;}
  const path=M.plan(all,stops,state.ship,core);if(!current())return;
  known={...known,...all};d.path=path;
 }catch(e){{let hold;while((hold=clearRouteDraftWait(d)||plannedRouteDraftWait(d)))await hold;}if(current())d.error='Cannot connect this route: '+e.message;}
 finally{if(current()){d.loading=false;render();}}
}
function saveMapRoute(){
 if(cargoRemoval.pending||plannedRouteBusy()||clearRouteBusy())return false;
 const d=routeDraft;if(!d||d.loading||d.error||!d.stops.length)throw Error('Choose a valid route first.');
 const path=[...d.path],stops=[...d.stops],revision=d.revision;
 return openPlannedRouteWrite({kind:'map',title:'Save planned route',body:()=>`<p class="planned-route-review">${path.map(id=>esc(world(id)?.name)).join(' → ')}</p>${routeFuelAlert(path).replace('class="notice"','class="notice planned-route-review"')}<p>${path.length-1} jumps · Jump-${state.ship.jump} ship</p><p>Legs: ${path.slice(1).map((id,i)=>M.distance(world(path[i]),world(id))+' pc').join(' → ')}</p><p class="help">This replaces future planned stops. Your ship, time, bank and cargo stay unchanged. Insurance keeps its original terms; review whether an amendment is needed.</p>`,label:'Route planned from map',path,stops,revision,change:s=>{s.worlds={...known,...s.worlds};s.route=[...s.route.slice(0,s.routeIndex),...path];s.mandatoryStops=stops;}});
}
// The two planned-route save reviews own their accepted terms and exact draft.
function plannedRouteBusy(){const o=plannedRouteWriteOperation;return !!o&&!o.invalidated&&(o.constructing||o.pending||o.recovering);}
function plannedRoutePresentationHeld(){const o=plannedRouteWriteOperation;return !!plannedRouteSaveOperation?.attempt.recovering||!!o&&(o.recovering||!o.invalidated&&!o.retired&&!o.presenting);}
function plannedRouteDraftWait(d){const o=plannedRouteWriteOperation;return o&&!o.invalidated&&!o.retired&&o.draft===d?o.draftHold:null;}
function plannedRoutePresentationCurrent(o){
 return tab===o.tab&&view===o.view&&mapExpanded===o.mapExpanded&&cargoHoldOpen===o.cargoHoldOpen&&mapZoom===o.mapZoom&&mapAnchor===o.mapAnchor&&JSON.stringify(mapPan)===o.pan&&routeDraft===(o.draftCleared?null:o.draft)&&(o.draftCleared||JSON.stringify(routeDraft)===o.draftBaseline);
}
function plannedRouteTerms(o){return JSON.stringify({path:o.path,stops:o.stops,worlds:o.worlds||o.worldIds.map(id=>[id,world(id)])});}
function plannedRouteContextCurrent(o){return !o.invalidated&&!campaignReloadRequired&&store?.editable&&editingLossEpoch===o.editing&&plannedRoutePresentationCurrent(o)&&state===o.campaign&&state.revision===o.revision&&state.actual===o.worldId&&campaignPublicationEpoch===o.epoch&&JSON.stringify(state)===o.baseline&&actual()===o.actualWorld&&JSON.stringify(actual())===o.worldBaseline&&plannedRouteTerms(o)===o.termsBaseline;}
function plannedRouteReviewCurrent(o){return !o.review||o.review.nodes.every(([id,node])=>$(id)===node)&&$('modal-body').innerHTML===o.review.body&&$('modal-title').textContent===o.review.title&&$('modal-submit').textContent===o.review.label;}
function plannedRouteReportsCurrent(o){return plannedRouteWriteOperation===o&&$('modal')===o.dialog&&(!o.review||o.review.nodes.every(([id,node])=>$(id)===node))&&(activeModal===o.session&&(modalGeneration===o.generation||modalGeneration===o.closingGeneration)||!activeModal&&modalGeneration===o.closingGeneration);}
function plannedRouteWriteOwnerCurrent(o){
 const a=o.attempt;
 return plannedRouteWriteOperation===o&&$('modal')===o.dialog&&$('modal-form')===o.form&&o.form.isConnected&&o.dialog.contains(o.form)&&activeModal===o.session&&modalGeneration===o.generation&&modalCurrent(o.session)&&plannedRouteReviewCurrent(o)&&!o.invalidated&&!campaignReloadRequired&&store?.editable&&editingLossEpoch===o.editing&&plannedRoutePresentationCurrent(o)&&state.actual===o.worldId&&plannedRouteTerms(o)===o.termsBaseline&&(a?.publication?state===a.publication&&state.revision===o.revision+1&&campaignPublicationEpoch===o.epoch+1&&JSON.stringify(state)===a.publicationBaseline:plannedRouteContextCurrent(o));
}
function assertPlannedRouteCurrent(o){if(!plannedRouteWriteOwnerCurrent(o))throw Error('Campaign, route planning or editing ownership changed. Close and review the route before continuing.');}
function invalidatePlannedRouteWriteOperation(notify=true,o=plannedRouteWriteOperation){
 if(!o)return;o.invalidated=true;o.retired=true;o.releaseDraft?.();
 if(o.session){o.session.cancelled=true;o.session.awaitSave=false;}
 if(notify&&o.session&&plannedRouteReportsCurrent(o)&&activeModal===o.session&&$('modal').open){
  $('modal-error').textContent=campaignReloadRequired?campaignReloadMessage:'Campaign, route planning or editing ownership changed. Close and review the current route before continuing.';
  if(plannedRouteReportsCurrent(o)&&activeModal===o.session)syncModalSubmit();
 }
}
function plannedRouteEntryCurrent(o,session,generation){
 if(plannedRouteWriteOperation!==o||$('modal')!==o.dialog||$('modal-form')!==o.form||!o.form.isConnected||!o.dialog.contains(o.form)||!plannedRouteContextCurrent(o))return false;
 if(session){if(!o.session){o.session=session;session.plannedRouteOwner=o;}return o.session===session&&activeModal===session&&modalGeneration===generation&&generation===o.generation;}
 return activeModal===o.entrySession&&modalGeneration===o.generation-1;
}
function restorePlannedRouteDismissal(o){
 const current=()=>plannedRouteWriteOperation===o&&activeModal===o.session&&o.session.terminal&&(modalGeneration===o.generation||modalGeneration===o.closingGeneration)&&$('modal')===o.dialog&&o.dialog.open&&$('modal-form')===o.form&&o.form.isConnected&&o.dialog.contains(o.form);
 for(const [id,disabled]of [['modal-submit',true],['modal-cancel',false],['modal-close',false]]){
  try{
   if(!current())return;
   const control=o.review?.nodes.find(([name])=>name===id)?.[1];
   if(!control||$(id)!==control||!control.isConnected||!o.dialog.contains(control))continue;
   if(!current()||$(id)!==control)return;
   control.disabled=disabled;
  }catch{/* One failed control must not prevent restoring the other dismissal control. */}
 }
}
function plannedRouteWriteFailure(o,a,error){
 if(a.publication)error=new SaveCommittedPublicationError(a.publication.revision,error);
 else if(error?.code==='SAVE_COMMITTED_PUBLICATION_FAILED'&&!(error.committed===true&&error.revision===o.revision+1))error=Error('Planned route save outcome could not be confirmed.');
 recordSaveDebugError(error,'planned-route-save',o);
 const known=error?.code==='SAVE_NOT_COMMITTED'&&error.committed===false&&!a.publication;
 a.retired=true;a.recovering=true;o.recovering=true;o.pending=false;
 if(o.session)o.session.busy=false;
 try{
  if(known){
   if(o.retired||!plannedRouteWriteOwnerCurrent(o)){invalidatePlannedRouteWriteOperation(true,o);return false;}
   let same=false;try{same=JSON.stringify(store.read())===o.baseline;}catch{/* Retry requires a readable durable baseline. */}
   assertPlannedRouteCurrent(o);
   if(!same){
    o.session.terminal=true;
    const guidance='The route was not saved. The saved campaign could not be verified. Reload before reviewing the route again.';
    try{requireCampaignReload(error,guidance,'planned-route-save');}catch{/* Reload guards precede reporting. */}
    if(plannedRouteReportsCurrent(o))$('modal-error').textContent=guidance;
    invalidatePlannedRouteWriteOperation(false,o);return false;
   }
   o.attempt=null;o.session.awaitSave=false;syncModalSubmit();assertPlannedRouteCurrent(o);
   $('modal-error').textContent=error.message;assertPlannedRouteCurrent(o);return false;
  }
  // Publication and unknown outcomes remain terminal after a native close or
  // replacement dialog. Never attach the old owner to a newer generation.
  if(!activeModal&&$('modal').open&&modalGeneration===o.closingGeneration)activeModal=o.session;
  try{terminalModalSaveFailure(o.session,error,()=>plannedRouteReportsCurrent(o));}catch{/* Already terminal. */}
  invalidatePlannedRouteWriteOperation(false,o);return false;
 }catch(reportError){
  invalidatePlannedRouteWriteOperation(false,o);
  if(!known){try{terminalModalSaveFailure(o.session,a.publication?new SaveCommittedPublicationError(a.publication.revision,reportError):reportError,()=>plannedRouteReportsCurrent(o));}catch{/* Keep reload protection. */}}
  else if(plannedRouteReportsCurrent(o)){
   o.session.terminal=true;o.session.awaitSave=false;
  }
  return false;
 }finally{try{restorePlannedRouteDismissal(o);}finally{a.recovering=false;o.recovering=false;if(plannedRouteSaveOperation?.attempt===a)plannedRouteSaveOperation=null;}}
}
function finishPlannedRouteWrite(o,a,candidate){
 a.retired=true;
 if(!a.publication||a.publication.revision!==o.revision+1)throw Error('Planned route completion did not publish the expected campaign.');
 o.session.savedRevision=a.publication.revision;
 if(JSON.stringify(candidate)!==a.publicationBaseline)throw Error('Planned route completion did not publish the accepted change.');
 if(!plannedRouteWriteOwnerCurrent(o))throw new SaveCommittedPublicationError(a.publication.revision,Error('The saved route confirmation changed before completion.'));
 if(JSON.stringify(store.read())!==a.publicationBaseline)throw new SaveCommittedPublicationError(a.publication.revision,Error('The saved campaign changed before planned route completion.'));
 assertPlannedRouteCurrent(o);syncMailCheck();assertPlannedRouteCurrent(o);
 $('modal-error').textContent='';assertPlannedRouteCurrent(o);
 routeDraft=null;o.draftCleared=true;o.session.terminal=true;
 // Preserve the original native write/announcement stack and next-microtask
 // modal close; the pending claim still consumes reentrant and queued input.
 o.presenting=true;try{render();}finally{o.presenting=false;}
 assertPlannedRouteCurrent(o);message(o.label+' saved.');assertPlannedRouteCurrent(o);
 return Promise.resolve().then(()=>{
  assertPlannedRouteCurrent(o);o.session.busy=false;o.closingGeneration=modalGeneration+1;closeModal();return false;
 });
}
function submitPlannedRoute(o){
 if(plannedRouteWriteOperation!==o||o.retired||plannedRouteBusy()||!o.session.valid||o.session.terminal)return false;
 // Claim before any DOM getter, normalization or provider can reenter.
 o.pending=true;plannedRouteWriteEpoch++;o.session.busy=true;o.session.awaitSave=true;
 const a={publication:null,publicationArmed:false,retired:false};o.attempt=a;
 const fail=error=>plannedRouteWriteFailure(o,a,error),settled=()=>{if(plannedRouteSaveOperation?.attempt===a)plannedRouteSaveOperation=null;o.pending=false;o.session.busy=false;},finish=candidate=>{
  let result;try{result=finishPlannedRouteWrite(o,a,candidate);}catch(error){const value=fail(error);settled();return value;}
  return Promise.resolve(result).then(value=>{settled();return value;},error=>{const value=fail(error);settled();return value;});
 };
 let result,attempted=false;
 try{
  assertPlannedRouteCurrent(o);syncModalSubmit();assertPlannedRouteCurrent(o);
  normaliseFields(o.form);assertPlannedRouteCurrent(o);
  if(JSON.stringify(store.read())!==o.baseline)throw Error('The saved campaign changed. Reload before saving this route.');assertPlannedRouteCurrent(o);
  attempted=true;result=act(o.label,o.change,o.revision,{announce:false,onPrepared:()=>{
   assertPlannedRouteCurrent(o);if(JSON.stringify(store.read())!==o.baseline)throw Error('The saved campaign changed. Reload before saving this route.');assertPlannedRouteCurrent(o);
   a.publicationArmed=true;plannedRouteSaveOperation={owner:o,attempt:a};
  }});
 }catch(error){const value=fail(attempted?error:new SaveNotCommittedError(error));settled();return value;}
 return result&&typeof result.then==='function'?Promise.resolve(result).then(finish,error=>{const value=fail(error);settled();return value;}):finish(result);
}
function openPlannedRouteWrite({kind,title,body,label,path,stops,worlds=null,change,revision=state.revision,retainRounding=false}){
 if(cargoRemoval.pending||plannedRouteBusy()||clearRouteBusy()||accountsBusy()||activeModal?.awaitSave&&activeModal.busy||campaignReloadRequired)return false;
 if(!store?.editable)throw Error('Take over editing first.');
 const o={kind,label,path,stops,worlds,change,worldIds:[...new Set([state.actual,...path,...stops])],campaign:state,baseline:JSON.stringify(state),revision,worldId:state.actual,actualWorld:actual(),worldBaseline:JSON.stringify(actual()),epoch:campaignPublicationEpoch,editing:editingLossEpoch,tab,view,mapExpanded,cargoHoldOpen,mapZoom,mapAnchor,pan:JSON.stringify(mapPan),draft:routeDraft,draftBaseline:JSON.stringify(routeDraft),form:$('modal-form'),dialog:$('modal'),entrySession:activeModal,session:null,generation:modalGeneration+1,constructing:true,pending:false,invalidated:false,retired:false};
 o.termsBaseline=plannedRouteTerms(o);invalidatePlannedRouteWriteOperation(false);plannedRouteWriteOperation=o;plannedRouteWriteEpoch++;
 o.draftHold=new Promise(resolve=>{o.releaseDraft=resolve;});
 try{
  const html=body();
  const opened=modal(title,html,()=>false,'Save route',true,{retainRounding,saveName:'Planned route',saveContext:'planned-route-save',constructionGuard:(session,generation)=>plannedRouteEntryCurrent(o,session,generation)});
  if(opened===false||!plannedRouteWriteOwnerCurrent(o)){invalidatePlannedRouteWriteOperation(false,o);return false;}
  o.review={nodes:['modal-body','modal-title','modal-error','modal-submit','modal-cancel','modal-close'].map(id=>[id,$(id)]),body:$('modal-body').innerHTML,title:$('modal-title').textContent,label:$('modal-submit').textContent};
  assertPlannedRouteCurrent(o);o.form.onsubmit=e=>{e.preventDefault();if(e.currentTarget!==o.form)return false;return submitPlannedRoute(o);};
  assertPlannedRouteCurrent(o);o.constructing=false;return true;
 }catch(error){
  o.constructing=false;invalidatePlannedRouteWriteOperation(false,o);
  if(o.session&&plannedRouteReportsCurrent(o)){o.session.terminal=true;o.session.busy=false;try{syncModalSubmit();$('modal-error').textContent='The route was not saved. Close and reopen this confirmation.';}catch{/* A partial review has no save authority. */}}
  else if(!o.session)throw error;
  return false;
 }
}
// Plot lookup is cancellable; it never obtains final-save dismissal authority.
function routePlanContextCurrent(o){return routePlanOperation===o&&!o.invalidated&&!campaignReloadRequired&&store?.editable&&editingLossEpoch===o.editing&&state===o.campaign&&state.revision===o.revision&&campaignPublicationEpoch===o.epoch&&JSON.stringify(state)===o.baseline&&tab===o.tab&&view===o.view&&routeDraft===o.draft&&JSON.stringify(routeDraft)===o.draftBaseline&&mapExpanded===o.mapExpanded&&cargoHoldOpen===o.cargoHoldOpen;}
function routePlanCurrent(o){return routePlanContextCurrent(o)&&activeModal===o.session&&modalGeneration===o.generation&&modalCurrent(o.session)&&$('modal')===o.dialog&&$('modal-form')===o.form&&o.form.isConnected&&o.dialog.contains(o.form)&&(!o.nodes||o.nodes.every(([id,node])=>$(id)===node&&node.isConnected))&&(!o.title||$('modal-title').textContent===o.title);}
function routePlanEntryCurrent(o,session,generation){
 if(!routePlanContextCurrent(o)||$('modal')!==o.dialog||$('modal-form')!==o.form||!o.form.isConnected||!o.dialog.contains(o.form))return false;
 if(session){if(!o.session)o.session=session;return o.session===session&&activeModal===session&&generation===o.generation&&modalGeneration===generation;}
 return activeModal===o.entrySession&&modalGeneration===o.generation-1;
}
function invalidateRoutePlanOperation(notify=true,o=routePlanOperation){
 if(!o)return;o.invalidated=true;
 if(o.session){o.session.cancelled=true;if(notify&&activeModal===o.session&&modalGeneration===o.generation&&$('modal')===o.dialog&&o.dialog.open){$('modal-error').textContent=campaignReloadRequired?campaignReloadMessage:'Campaign, selections or editing ownership changed. Close and reopen route planning.';if(activeModal===o.session&&modalGeneration===o.generation)syncModalSubmit();}}
}


function retireRoutePlanConstruction(o,error){
 o.ready=false;invalidateRoutePlanOperation(false,o);
 if(o.session){o.session.terminal=true;o.session.busy=false;o.session.awaitSave=false;}
 const formOwned=()=>routePlanOperation===o&&$('modal')===o.dialog&&$('modal-form')===o.form&&o.form.isConnected&&o.dialog.contains(o.form);
 const ownerCurrent=()=>formOwned()&&activeModal===o.session&&modalGeneration===o.generation;
 let closingGeneration=null;
 if(o.session&&ownerCurrent()){
  closingGeneration=o.generation+1;
  try{closeModal();}catch{/* A partial form stays terminal if native dismissal fails. */}
  if(formOwned()&&!activeModal&&modalGeneration===closingGeneration&&o.dialog.open)activeModal=o.session;
 }
 const retained=()=>formOwned()&&activeModal===o.session&&o.session?.terminal&&(modalGeneration===o.generation||modalGeneration===closingGeneration)&&o.dialog.open;
 for(const [id,disabled]of [['modal-submit',true],['modal-cancel',false],['modal-close',false]]){
  try{const control=o.chrome.find(([name])=>name===id)?.[1];if(retained()&&$(id)===control&&control.isConnected&&o.dialog.contains(control))control.disabled=disabled;}catch{/* Restore each original dismissal control independently. */}
 }
 const closed=()=>formOwned()&&!activeModal&&modalGeneration===closingGeneration&&!o.dialog.open;
 if(closed()){try{restoreSettingsForm();}catch{/* The retired owner cannot submit even if restoration fails. */}}
 if(!o.session&&formOwned()&&activeModal===o.entrySession&&modalGeneration===o.generation-1&&!o.dialog.open){try{restoreSettingsForm();}catch{/* No partial owner can submit. */}}
 if(retained()){try{const control=o.chrome.find(([name])=>name==='modal-error')?.[1];if($('modal-error')===control)control.textContent='Route planning could not open. Close and reopen it.';}catch{/* The owner is already terminal. */}}
 if(retained()||closed()){recordDebugError(error,'route-plan-entry');message(error.message,true);}
}

// Clear owns one confirmation and its exact local draft, not route planning.
function clearRouteBusy(){const o=clearRouteWriteOperation;return !!o&&!o.invalidated&&(o.constructing||o.pending||o.recovering);}
function clearRoutePresentationHeld(){const o=clearRouteWriteOperation;return !!clearRouteSaveOperation?.attempt.recovering||!!o&&(o.recovering||!o.invalidated&&!o.retired&&!o.presenting);}
function clearRouteDraftWait(d){const o=clearRouteWriteOperation;return o&&!o.invalidated&&!o.retired&&o.draft===d?o.draftHold:null;}
function clearRoutePresentationCurrent(o){
 return tab===o.tab&&view===o.view&&mapExpanded===o.mapExpanded&&cargoHoldOpen===o.cargoHoldOpen&&mapZoom===o.mapZoom&&mapAnchor===o.mapAnchor&&JSON.stringify(mapPan)===o.pan&&routeDraft===(o.draftCleared?null:o.draft)&&(o.draftCleared||JSON.stringify(routeDraft)===o.draftBaseline);
}
function clearRouteContextCurrent(o){return !o.invalidated&&!campaignReloadRequired&&store?.editable&&editingLossEpoch===o.editing&&clearRoutePresentationCurrent(o)&&state===o.campaign&&state.revision===o.revision&&state.actual===o.worldId&&campaignPublicationEpoch===o.epoch&&JSON.stringify(state)===o.baseline&&actual()===o.actualWorld&&JSON.stringify(actual())===o.worldBaseline;}
function clearRouteReviewCurrent(o){return !o.review||o.review.nodes.every(([id,node])=>$(id)===node)&&$('modal-body').innerHTML===o.review.body&&$('modal-title').textContent===o.review.title&&$('modal-submit').textContent===o.review.label;}
function clearRouteReportsCurrent(o){return clearRouteWriteOperation===o&&$('modal')===o.dialog&&(!o.review||o.review.nodes.every(([id,node])=>$(id)===node))&&(activeModal===o.session&&(modalGeneration===o.generation||modalGeneration===o.closingGeneration)||!activeModal&&modalGeneration===o.closingGeneration);}
function clearRouteWriteOwnerCurrent(o){
 const a=o.attempt;
 return clearRouteWriteOperation===o&&$('modal')===o.dialog&&$('modal-form')===o.form&&o.form.isConnected&&o.dialog.contains(o.form)&&activeModal===o.session&&modalGeneration===o.generation&&modalCurrent(o.session)&&clearRouteReviewCurrent(o)&&!o.invalidated&&!campaignReloadRequired&&store?.editable&&editingLossEpoch===o.editing&&clearRoutePresentationCurrent(o)&&state.actual===o.worldId&&(a?.publication?state===a.publication&&state.revision===o.revision+1&&campaignPublicationEpoch===o.epoch+1&&JSON.stringify(state)===a.publicationBaseline:clearRouteContextCurrent(o));
}
function assertClearRouteCurrent(o){if(!clearRouteWriteOwnerCurrent(o))throw Error('Campaign, route planning or editing ownership changed. Close and review the route before continuing.');}
function invalidateClearRouteWriteOperation(notify=true,o=clearRouteWriteOperation){
 if(!o)return;o.invalidated=true;o.retired=true;o.releaseDraft?.();
 if(o.session){o.session.cancelled=true;o.session.awaitSave=false;}
 if(notify&&o.session&&clearRouteReportsCurrent(o)&&activeModal===o.session&&$('modal').open){
  $('modal-error').textContent=campaignReloadRequired?campaignReloadMessage:'Campaign, route planning or editing ownership changed. Close and review the current route before continuing.';
  if(clearRouteReportsCurrent(o)&&activeModal===o.session)syncModalSubmit();
 }
}
function clearRouteEntryCurrent(o,session,generation){
 if(clearRouteWriteOperation!==o||$('modal')!==o.dialog||$('modal-form')!==o.form||!o.form.isConnected||!o.dialog.contains(o.form)||!clearRouteContextCurrent(o))return false;
 if(session){if(!o.session){o.session=session;session.clearRouteOwner=o;}return o.session===session&&activeModal===session&&modalGeneration===generation&&generation===o.generation;}
 return activeModal===o.entrySession&&modalGeneration===o.generation-1;
}
function restoreClearRouteDismissal(o){
 const current=()=>clearRouteWriteOperation===o&&activeModal===o.session&&o.session.terminal&&(modalGeneration===o.generation||modalGeneration===o.closingGeneration)&&$('modal')===o.dialog&&o.dialog.open&&$('modal-form')===o.form&&o.form.isConnected&&o.dialog.contains(o.form);
 for(const [id,disabled]of [['modal-submit',true],['modal-cancel',false],['modal-close',false]]){
  try{
   if(!current())return;
   const control=o.review?.nodes.find(([name])=>name===id)?.[1];
   if(!control||$(id)!==control||!control.isConnected||!o.dialog.contains(control))continue;
   if(!current()||$(id)!==control)return;
   control.disabled=disabled;
  }catch{/* One failed control must not prevent restoring the other dismissal control. */}
 }
}
function clearRouteWriteFailure(o,a,error){
 if(a.publication)error=new SaveCommittedPublicationError(a.publication.revision,error);
 else if(error?.code==='SAVE_COMMITTED_PUBLICATION_FAILED'&&!(error.committed===true&&error.revision===o.revision+1))error=Error('Clear route save outcome could not be confirmed.');
 recordSaveDebugError(error,'clear-route-save',o);
 const known=error?.code==='SAVE_NOT_COMMITTED'&&error.committed===false&&!a.publication;
 a.retired=true;a.recovering=true;o.recovering=true;o.pending=false;
 if(o.session)o.session.busy=false;
 try{
  if(known){
   if(o.retired||!clearRouteWriteOwnerCurrent(o)){invalidateClearRouteWriteOperation(true,o);return false;}
   let same=false;try{same=JSON.stringify(store.read())===o.baseline;}catch{/* Retry requires a readable durable baseline. */}
   assertClearRouteCurrent(o);
   if(!same){
    o.session.terminal=true;
    const guidance='The route was not cleared. The saved campaign could not be verified. Reload before reviewing the route again.';
    try{requireCampaignReload(error,guidance,'clear-route-save');}catch{/* Reload guards precede reporting. */}
    if(clearRouteReportsCurrent(o))$('modal-error').textContent=guidance;
    invalidateClearRouteWriteOperation(false,o);return false;
   }
   o.attempt=null;o.session.awaitSave=false;syncModalSubmit();assertClearRouteCurrent(o);
   $('modal-error').textContent=error.message;assertClearRouteCurrent(o);return false;
  }
  // Publication and unknown outcomes remain terminal after a native close or
  // replacement dialog. Never attach the old owner to a newer generation.
  if(!activeModal&&$('modal').open&&modalGeneration===o.closingGeneration)activeModal=o.session;
  try{terminalModalSaveFailure(o.session,error,()=>clearRouteReportsCurrent(o));}catch{/* Already terminal. */}
  invalidateClearRouteWriteOperation(false,o);return false;
 }catch(reportError){
  invalidateClearRouteWriteOperation(false,o);
  if(!known){try{terminalModalSaveFailure(o.session,a.publication?new SaveCommittedPublicationError(a.publication.revision,reportError):reportError,()=>clearRouteReportsCurrent(o));}catch{/* Keep reload protection. */}}
  else if(clearRouteReportsCurrent(o)){
   o.session.terminal=true;o.session.awaitSave=false;
  }
  return false;
 }finally{try{restoreClearRouteDismissal(o);}finally{a.recovering=false;o.recovering=false;if(clearRouteSaveOperation?.attempt===a)clearRouteSaveOperation=null;}}
}
function finishClearRouteWrite(o,a,candidate){
 a.retired=true;
 if(!a.publication||a.publication.revision!==o.revision+1)throw Error('Clear route completion did not publish the expected campaign.');
 o.session.savedRevision=a.publication.revision;
 if(JSON.stringify(candidate)!==a.publicationBaseline)throw Error('Clear route completion did not publish the accepted change.');
 if(!clearRouteWriteOwnerCurrent(o))throw new SaveCommittedPublicationError(a.publication.revision,Error('The saved route confirmation changed before completion.'));
 if(JSON.stringify(store.read())!==a.publicationBaseline)throw new SaveCommittedPublicationError(a.publication.revision,Error('The saved campaign changed before clear route completion.'));
 assertClearRouteCurrent(o);syncMailCheck();assertClearRouteCurrent(o);
 $('modal-error').textContent='';assertClearRouteCurrent(o);
 routeDraft=null;o.draftCleared=true;o.session.terminal=true;
 // Preserve the original native write/announcement stack and next-microtask
 // modal close; the pending claim still consumes reentrant and queued input.
 o.presenting=true;try{render();}finally{o.presenting=false;}
 assertClearRouteCurrent(o);message('Cleared planned route saved.');assertClearRouteCurrent(o);
 return Promise.resolve().then(()=>{
  assertClearRouteCurrent(o);o.session.busy=false;o.closingGeneration=modalGeneration+1;closeModal();return false;
 });
}
function submitClearRoute(o){
 if(clearRouteWriteOperation!==o||o.retired||clearRouteBusy()||!o.session.valid||o.session.terminal)return false;
 // Claim before any DOM getter, normalization or provider can reenter.
 o.pending=true;clearRouteWriteEpoch++;o.session.busy=true;o.session.awaitSave=true;
 const a={publication:null,publicationArmed:false,retired:false};o.attempt=a;
 const fail=error=>clearRouteWriteFailure(o,a,error),settled=()=>{if(clearRouteSaveOperation?.attempt===a)clearRouteSaveOperation=null;o.pending=false;o.session.busy=false;},finish=candidate=>{
  let result;try{result=finishClearRouteWrite(o,a,candidate);}catch(error){const value=fail(error);settled();return value;}
  return Promise.resolve(result).then(value=>{settled();return value;},error=>{const value=fail(error);settled();return value;});
 };
 let result,attempted=false;
 try{
  assertClearRouteCurrent(o);syncModalSubmit();assertClearRouteCurrent(o);
  normaliseFields(o.form);assertClearRouteCurrent(o);
  if(JSON.stringify(store.read())!==o.baseline)throw Error('The saved campaign changed. Reload before clearing this route.');assertClearRouteCurrent(o);
  attempted=true;result=act('Cleared planned route',s=>{s.route=[s.actual];s.routeIndex=0;s.mandatoryStops=[];},o.revision,{announce:false,onPrepared:()=>{
   assertClearRouteCurrent(o);if(JSON.stringify(store.read())!==o.baseline)throw Error('The saved campaign changed. Reload before clearing this route.');assertClearRouteCurrent(o);
   a.publicationArmed=true;clearRouteSaveOperation={owner:o,attempt:a};
  }});
 }catch(error){const value=fail(attempted?error:new SaveNotCommittedError(error));settled();return value;}
 return result&&typeof result.then==='function'?Promise.resolve(result).then(finish,error=>{const value=fail(error);settled();return value;}):finish(result);
}
function clearPlannedRoute(){
 if(cargoRemoval.pending||plannedRouteBusy()||clearRouteBusy()||accountsBusy()||activeModal?.awaitSave&&activeModal.busy||campaignReloadRequired)return false;
 if(!store?.editable)throw Error('Take over editing first.');
 const o={campaign:state,baseline:JSON.stringify(state),revision:state.revision,worldId:state.actual,actualWorld:actual(),worldBaseline:JSON.stringify(actual()),epoch:campaignPublicationEpoch,editing:editingLossEpoch,tab,view,mapExpanded,cargoHoldOpen,mapZoom,mapAnchor,pan:JSON.stringify(mapPan),draft:routeDraft,draftBaseline:JSON.stringify(routeDraft),form:$('modal-form'),dialog:$('modal'),entrySession:activeModal,session:null,generation:modalGeneration+1,constructing:true,pending:false,invalidated:false,retired:false};
 invalidateClearRouteWriteOperation(false);clearRouteWriteOperation=o;clearRouteWriteEpoch++;
 o.draftHold=new Promise(resolve=>{o.releaseDraft=resolve;});
 try{
  const opened=modal('Clear planned route',`<p class="clear-route-location">Clear future stops and start a new route from <strong>${esc(o.actualWorld?.name)}</strong>, the ship’s actual location?</p><p class="help">This does not return the ship to its original campaign starting world. Time, cargo, bank, completed travel history and insurance terms stay unchanged. You can undo this change.</p>`,()=>false,'Clear route',true,{saveName:'Clear route',saveContext:'clear-route-save',constructionGuard:(session,generation)=>clearRouteEntryCurrent(o,session,generation)});
  if(opened===false||!clearRouteWriteOwnerCurrent(o)){invalidateClearRouteWriteOperation(false,o);return false;}
  o.review={nodes:['modal-body','modal-title','modal-error','modal-submit','modal-cancel','modal-close'].map(id=>[id,$(id)]),body:$('modal-body').innerHTML,title:$('modal-title').textContent,label:$('modal-submit').textContent};
  assertClearRouteCurrent(o);o.form.onsubmit=e=>{e.preventDefault();if(e.currentTarget!==o.form)return false;return submitClearRoute(o);};
  assertClearRouteCurrent(o);o.constructing=false;
 }catch(error){
  o.constructing=false;invalidateClearRouteWriteOperation(false,o);
  if(o.session&&clearRouteReportsCurrent(o)){o.session.terminal=true;o.session.busy=false;try{syncModalSubmit();$('modal-error').textContent='The route was not cleared. Close and reopen this confirmation.';}catch{/* A partial confirmation has no save authority. */}}
  else if(!o.session)throw error;
 }
}
function plotRoute(){
 if(cargoRemoval.pending||plannedRouteBusy()||clearRouteBusy()||accountsBusy()||activeModal?.awaitSave&&activeModal.busy||campaignReloadRequired)return false;
 if(!store?.editable)throw Error('Take over editing first.');
 routeDraft=null;
 const origin=actual(),previous=(state.mandatoryStops||[]).map(id=>world(id)).filter(Boolean);
 const destination=previous.at(-1)||(viewed()?.id!==origin.id?viewed():{sector:origin.sector,subsector:M.subsectorForHex(origin.hex)});
 let destinationPicker,destinationRecord;const stopRows=[];
 invalidateRoutePlanOperation(false);
 const o={campaign:state,baseline:JSON.stringify(state),revision:state.revision,epoch:campaignPublicationEpoch,editing:editingLossEpoch,tab,view,draft:routeDraft,draftBaseline:JSON.stringify(routeDraft),mapExpanded,cargoHoldOpen,form:$('modal-form'),dialog:$('modal'),entrySession:activeModal,session:null,generation:modalGeneration+1,invalidated:false,ready:false,chrome:['modal-submit','modal-cancel','modal-close','modal-body','modal-error'].map(id=>[id,$(id)])};routePlanOperation=o;

 const abandon=()=>{if(o.session)retireRoutePlanConstruction(o,Error('Route planning changed while opening. Close and reopen it.'));else invalidateRoutePlanOperation(false,o);return false;};
 const fields=host=>[...host.querySelectorAll('input,select,textarea,button')];
 const record=host=>({host,fields:fields(host)});
 const attached=r=>r&&r.host.isConnected&&o.form.contains(r.host)&&fields(r.host).length===r.fields.length&&r.fields.every((field,i)=>fields(r.host)[i]===field&&field.isConnected&&r.host.contains(field));
 const inputsCurrent=()=>attached(destinationRecord)&&stopRows.every(row=>row.element.isConnected&&o.form.contains(row.element)&&attached(row.record))&&[...$('route-stops').children].length===stopRows.length&&stopRows.every((row,i)=>$('route-stops').children[i]===row.element);
 const values=()=>JSON.stringify([...stopRows.flatMap(row=>row.record.fields),...destinationRecord.fields].map(field=>[field.value,field.checked]));
 try{
 const opened=modal('Plan route · fewest jumps',`<div class="route-origin"><span class="eyebrow">Starting world · ship's actual location</span><p class="planned-route-review"><strong>${esc(origin.name)}</strong> · ${esc(origin.sector)} · Hex ${esc(origin.hex)}</p></div><p class="help">Ship limit from Settings: <strong>Jump-${state.ship.jump}</strong> (${state.ship.jump} parsecs per jump). Automatic routing minimizes jumps and prefers longer legs first when routes tie. Shorter legs are allowed where needed to reach the destination or a required stop.</p><div id="route-stops"></div><button type="button" id="add-route-stop">Add stop</button><div id="route-destination"></div><p class="help">Use Add stop to require a visit to a particular world. Searches up to 12 parsecs around each requested stop, with alerts for unconfirmed fuel supplies. Planning does not move the ship.</p>`,async(f,isCurrent)=>{
  if(!o.ready||!routePlanCurrent(o)||!inputsCurrent())return false;
  const revision=modalRevision,selectionRows=[...stopRows];
  // Capture every selection before making requests; incomplete dropdowns cannot submit an old world.
  const selections=[...stopRows.map(row=>row.picker.selection()),destinationPicker.selection()];
  const selectionBaseline=JSON.stringify(selections),valueBaseline=values(),current=()=>{
   try{
    if(!routePlanCurrent(o)||!inputsCurrent()){invalidateRoutePlanOperation(true,o);return false;}
    return isCurrent()&&stopRows.length===selectionRows.length&&selectionRows.every((row,i)=>stopRows[i]===row)&&values()===valueBaseline&&JSON.stringify([...stopRows.map(row=>row.picker.selection()),destinationPicker.selection()])===selectionBaseline;
   }catch{invalidateRoutePlanOperation(true,o);return false;}
  };
  try{
  if(!current())return false;
  const stops=[origin];for(const choice of selections){if(!current())return false;const w=await M.loadWorld(choice.sector,choice.hex);if(!current())return false;rememberWorld(w);if(!current())return false;known[w.id]=w;if(!current())return false;stops.push(w);}
  for(const w of stops){if(!current())return false;const rows=await M.nearby(w,12);if(!current())return false;for(const x of rows){if(!current())return false;known[x.id]=x;}}
  if(!current())return false;const all={...known,...state.worlds},path=M.plan(all,stops.map(w=>w.id),state.ship,core);if(!current())return false;
  const distance=path.slice(1).reduce((n,id,i)=>n+M.distance(all[path[i]],all[id]),0);
  if(!current())return false;openPlannedRouteWrite({kind:'plot',title:'Review route',body:()=>`<p class="planned-route-review">${path.map(id=>esc(all[id].name)).join(' → ')}</p>${routeFuelAlert(path,all).replace('class="notice"','class="notice planned-route-review"')}<div class="preview"><dl><dt>Ship limit (Settings)</dt><dd>Jump-${state.ship.jump}</dd><dt>Jumps</dt><dd>${path.length-1}</dd><dt>Leg distances</dt><dd>${path.slice(1).map((id,i)=>M.distance(all[path[i]],all[id])+' pc').join(' → ')}</dd><dt>Total distance</dt><dd>${distance} pc</dd></dl></div><p class="help">Changing the plan does not move the ship. Insurance keeps its original route until amended.</p>`,label:'Route planned',path,stops:stops.slice(1).map(w=>w.id),worlds:all,revision,retainRounding:true,change:s=>{s.worlds={...all};s.route=[...s.route.slice(0,s.routeIndex),...path];s.mandatoryStops=stops.slice(1).map(w=>w.id);}});return false;
  }catch(error){if(!current())return false;throw error;}
 },'Calculate route',true,{constructionGuard:(session,generation)=>routePlanEntryCurrent(o,session,generation)});
 if(opened===false||!routePlanCurrent(o))return abandon();
 const calculate=o.form.onsubmit;o.form.onsubmit=e=>{e.preventDefault();if(e.currentTarget!==o.form||!o.ready)return false;if(!routePlanCurrent(o)||!inputsCurrent()){invalidateRoutePlanOperation(true,o);return false;}return calculate(e);};
 o.title=$('modal-title').textContent;o.nodes=['modal-title','modal-body','modal-error','modal-submit','modal-cancel','modal-close','route-stops','route-destination','add-route-stop'].map(id=>[id,$(id)]);
 function arrange(){
  if(!routePlanCurrent(o))return;stopRows.forEach((row,i)=>{if(!routePlanCurrent(o))return;row.title.textContent='Stop '+(i+1);row.up.disabled=i===0;row.down.disabled=i===stopRows.length-1;$('route-stops').append(row.element);});
 }
 function addStop(initial={sector:origin.sector,subsector:M.subsectorForHex(origin.hex)}){
  if(!routePlanCurrent(o))return;
  const element=document.createElement('section');element.className='route-stop';
  const title=document.createElement('h3'),actions=document.createElement('div');actions.className='row';
  const host=document.createElement('div');element.append(title,actions,host);$('route-stops').append(element);
  const row={element,title,picker:createWorldPicker(host,{initial,title:'Stop world'})};
  for(const [label,key,offset] of [['Move up','up',-1],['Move down','down',1],['Remove stop','remove',0]]){
   const button=document.createElement('button');button.type='button';button.textContent=label;row[key]=button;actions.append(button);
   button.onclick=()=>{if(!routePlanCurrent(o))return;const i=stopRows.indexOf(row);if(!offset){stopRows.splice(i,1);element.remove();}else{const j=i+offset;if(j<0||j>=stopRows.length)return;[stopRows[i],stopRows[j]]=[stopRows[j],stopRows[i]];}arrange();};
  }
  row.record=record(host);stopRows.push(row);arrange();
 }
 if(!routePlanCurrent(o))return abandon();$('add-route-stop').onclick=()=>addStop();
 for(const w of previous.slice(0,-1)){if(!routePlanCurrent(o))return abandon();addStop(w);}
 if(!routePlanCurrent(o))return abandon();destinationPicker=createWorldPicker($('route-destination'),{initial:destination,title:'Destination world'});
 if(!routePlanCurrent(o))return abandon();destinationRecord=record($('route-destination'));o.ready=true;
 }catch(error){retireRoutePlanConstruction(o,error);return false;}
}
function routeFuelAlert(path,worlds=null){
 const missing=[...new Set(path)].map(id=>worlds?.[id]||world(id)).filter(w=>w&&!M.fuel(w,state.ship,core));
 return missing.length?'<p class="notice" role="alert"><strong>Fuel alert:</strong> Supply is unconfirmed or unavailable at '+missing.map(w=>esc(w.name)).join(', ')+'. You can continue this route; arrange fuel in play.</p>':'';
}
// Only preparation with a delayed provider needs a pending screen. The local
// synchronous path still opens the ordinary jump confirmation immediately.
function invalidateJumpPreparation(){
 const owner=jumpPreparation;
 if(owner){owner.invalidated=true;if(owner.session)owner.session.cancelled=true;}
 if(activeModal?.jumpCommit)activeModal.cancelled=true;
 if(activeModal&&$('modal').open&&(activeModal.jumpCommit||activeModal===owner?.session)){
  if(campaignReloadRequired)$('modal-error').textContent=campaignReloadMessage;
  else if(!activeModal.terminal)$('modal-error').textContent='Campaign or editing ownership changed. Reopen Jump from the current campaign.';
  syncModalSubmit();
 }
}
function preparationSession(owner){return owner.session||{saveName:'Prepared jump roll',saveContext:'jump-prepare',terminal:false,cancelled:false};}
function finishBrokenJumpPreparation(owner){
 owner.pending=false;if(owner.session){owner.session.busy=false;if(activeModal===owner.session)syncModalSubmit();}
 if(jumpPreparation===owner)jumpPreparation=null;return false;
}
function failJumpPreparation(owner,error){
 recordSaveDebugError(error,'jump-prepare',owner);
 owner.pending=false;
 const session=owner.session;if(session)session.busy=false;
 if(error?.code==='SAVE_NOT_COMMITTED'&&error.committed===false){
  if(session&&activeModal===session&&$('modal').open){
   $('modal-error').textContent=error.message+(!store?.editable||owner.invalidated?' Reopen Jump from the current campaign after taking over editing.':'');
   $('modal-body').innerHTML='<p>The jump dice were not saved. Retry preparation to use the same rolled dice, or cancel. The ship has not moved.</p>';
   $('modal-submit').hidden=false;syncModalSubmit();return false;
  }
  if(jumpPreparation===owner)jumpPreparation=null;throw error;
 }
 terminalModalSaveFailure(preparationSession(owner),error);
 if(session&&activeModal===session)syncModalSubmit();
 if(jumpPreparation===owner)jumpPreparation=null;return false;
}
function finishJumpPreparation(owner,prepared){
 owner.pending=false;if(owner.session)owner.session.busy=false;
 if(owner.invalidated||!store?.editable||jumpPreparation!==owner){
  if(activeModal===owner.session&&$('modal').open){
   owner.session.cancelled=true;$('modal-body').innerHTML='<p>The campaign or editor changed while the jump dice were saving. Reopen Jump from the current campaign. No journey is confirmed by this screen.</p>';syncModalSubmit();
  }
  if(jumpPreparation===owner)jumpPreparation=null;return false;
 }
 if(state.revision!==prepared.state.revision||state.actual!==owner.from.id)return failJumpPreparation(owner,Error('Jump preparation completion did not publish the expected campaign.'));
 try{
  owner.confirmationGeneration=modalGeneration+1;showJumpConfirmation(prepared,owner);
  if(jumpPreparation===owner)jumpPreparation=null;
 }catch(cause){
  // A prepared roll is not a committed journey. Its own saved revision is
  // nevertheless durable and must not become a fresh-roll retry on UI failure.
  if(modalGeneration===owner.confirmationGeneration&&activeModal?.saveContext==='jump-commit'){owner.session=activeModal;owner.session.saveName='Prepared jump roll';owner.session.saveContext='jump-prepare';}
  return failJumpPreparation(owner,new SaveCommittedPublicationError(prepared.state.revision,cause));
 }
 return;
}
function saveJumpPreparation(owner){
 try{
  if(campaignReloadRequired||owner.invalidated||jumpPreparation!==owner||!store?.editable||state.revision!==owner.revision||state.actual!==owner.from.id)throw new SaveNotCommittedError(Error('Campaign or editing ownership changed. Reopen Jump from the current campaign.'));
  owner.pending=true;
  const result=campaignWrites.prepareJump(()=>{owner.roll??=R.roll(6);return structuredClone(owner.roll);},owner.revision);
  if(!result||typeof result.then!=='function')return finishJumpPreparation(owner,result);
  // Observe the result before rendering: even a pending-screen failure must
  // not abandon an in-flight durable write or create an unhandled rejection.
  owner.promise=Promise.resolve(result).then(prepared=>owner.uiFailure?finishBrokenJumpPreparation(owner):finishJumpPreparation(owner,prepared),error=>owner.uiFailure?finishBrokenJumpPreparation(owner):failJumpPreparation(owner,error));
  try{
   if(!owner.session){
    const opened=modal('Preparing jump','<p>Saving the jump dice. Wait for confirmation before continuing. This prepares a roll only; the ship has not moved.</p>',()=>saveJumpPreparation(owner),'Retry preparation',true,{awaitSave:true,saveName:'Prepared jump roll',saveContext:'jump-prepare',annotateRounding:false});
    if(opened===false)throw Error('Jump preparation could not acquire its pending screen.');
    owner.session=activeModal;
   }
   owner.session.busy=true;$('modal-submit').hidden=true;syncModalSubmit();
  }catch(error){
   owner.uiFailure=true;owner.invalidated=true;
   try{terminalModalSaveFailure(preparationSession(owner),error);}catch{/* Reload guards are set before publication/display reporting. */}
  }
  return owner.promise;
 }catch(error){return failJumpPreparation(owner,error);}
}
function jump(){
 if(jumpPreparation?.pending)return jumpPreparation.promise||false;
 if(campaignReloadRequired)throw new SaveNotCommittedError(Error('Reload this page before editing the campaign again.'));
 if(!store?.editable)throw new SaveNotCommittedError(Error('This tab is read-only. Take over editing first.'));
 if(activeModal?.awaitSave&&activeModal.busy)throw new SaveNotCommittedError(Error('Wait for the current campaign save to finish.'));
 if(services.active())throw new SaveNotCommittedError(Error('Finish or cancel the open ship service before preparing a jump.'));
 const to=world(state.route[state.routeIndex+1]);if(!to)throw Error('Plan a route first');const from=actual(),distance=M.distance(from,to);if(distance>state.ship.jump)throw Error('Route leg exceeds this ship’s jump rating.');const fuel=jumpFuel(state.ship,distance);
 const owner={base:state,revision:state.revision,from,to,distance,fuel,roll:null,session:null,pending:true,invalidated:false,promise:null,uiFailure:false};jumpPreparation=owner;
 return saveJumpPreparation(owner);
}
function showJumpConfirmation(prepared,owner){const {from,to,distance,fuel}=owner,revision=prepared.state.revision;const dice=prepared.roll,hours=148+dice.total,attemptId=prepared.attempt.id;modal('Commit jump · '+from.name+' → '+to.name,`<div class="preview"><dl><dt>Distance</dt><dd>${distance} pc</dd><dt>Jump dice ${ruleInfo('jump-duration')}</dt><dd>${dice.dice.join(' + ')}</dd><dt>Elapsed time</dt><dd>${hours} hours</dd></dl></div>${routeFuelAlert([from.id,to.id])}${fuel?.shortfall?'<p class="notice" role="alert"><strong>Insufficient fuel:</strong> Need '+fuel.tons+' tons; '+fuel.before+' aboard; shortfall '+fuel.shortfall+' tons. You may still commit this jump. The tank will show 0 tons; resolve the missing fuel in play.</p>':''}${fuel?auditFacts([['Ship displacement',fuel.displacementTons+' tons'],['Jump fuel required',fuel.tons+' tons'],['Fuel aboard before',fuel.before+' tons'],['Fuel aboard after',fuel.after+' tons']])+'<p class="help rule-footnote">Jump fuel '+ruleInfo('jump-fuel')+'</p>':'<p class="help">Fuel tracking is not configured. Enter ship size and fuel in Ship settings.</p>'}${field('hours','Elapsed hours · referee override',hours,'number','min="0" step="1"')}<p class="help">${ruleInfo('jump-undo')} ${prepared.attempt.mulliganUsed?'Mulligan used: this is the final attempt.':'One mulligan is available immediately after committing, before any later campaign change.'} Cancel, reopening and reloading keep these dice.</p><p class="help">This moves the ship and advances time. A policy covering a different route requires an amendment before it covers the changed route.</p>`,(f,isCurrent=()=>true)=>{
 let elapsed;try{elapsed=Number(f.get('hours'));if(!Number.isSafeInteger(elapsed)||elapsed<0)throw Error('Enter whole nonnegative hours');}catch(cause){throw new SaveNotCommittedError(cause);}
 const next=act('Jump: '+from.name+' → '+to.name,s=>{let playerSnapshot=null;try{playerSnapshot=campaignPlayerSnapshot(s,core,{saleQuotes});}catch{/* This visit will be explicitly unavailable; travel remains valid. */}S.commitJump(s,{attemptId,elapsed,playerSnapshot});},revision);
 const finish=saved=>{if(isCurrent()){try{view=to.id;render();}catch(cause){throw new SaveCommittedPublicationError(saved.revision,cause);}}return saved;};
 return next&&typeof next.then==='function'?Promise.resolve(next).then(finish):finish(next);
 },'COMMIT JUMP',true,{awaitSave:true,saveName:'Jump',saveContext:'jump-commit'});activeModal.jumpCommit=true;syncModalSubmit();}
// A map selection is only a browsing position. Offer a visible way back to the
// ship before opening a search or sale; never move the ship or trade remotely.
function contactSearchPeriodText(status=contactSearchStatus(state)){
 const period=status.period;
 return status.active?'Current period: '+displayDate(state.dateLabel,period.startedHours)+'. All search penalties reset: '+displayDate(state.dateLabel,period.resetsHours)+'.':period?'Previous period ended '+displayDate(state.dateLabel,period.resetsHours)+'. All penalties cleared. The next committed search starts a new 28-day period.':'No active period. The first committed search starts this planet’s 28-day period.';
}
function contactSearchDetails(search,dateLabel=search?.dateLabel||state.dateLabel){
 if(!search)return '<p class="help">Search inputs were not recorded for this older snapshot.</p>';
 const period=search.contactPeriod;
 return '<h3>Contact search '+ruleInfo('contact-search')+'</h3>'+auditFacts([['Search dice total used',search.effectiveTotal],['Earlier attempts / penalty',search.previous==null?'Not recorded':search.previous+' / DM −'+search.previous],['Search total / target',search.total==null?'Not recorded':search.total+' / 8'],['Elapsed time',search.hours==null?'Not recorded':search.hours+' hours'],...(period?[['Timing rule',period.rule],['Period started',displayDate(dateLabel,period.startedHours)],['All penalties reset',displayDate(dateLabel,period.resetsHours)]]:[])])+'<p class="help">'+esc(period?contactSearchRule:'Legacy search: original inputs and totals are preserved. Current penalty periods are reconstructed in committed-search order from saved start times using the campaign’s 28-day Home Rule; this does not recalculate this historic result.')+'</p>';
}
// Search completion owns the accepted generated snapshot, never the next
// preparation's dice. The state helper remains the sole accounting mutation.
function retainedContactSearchInput(value){
 const copy=structuredClone(value),freeze=input=>{if(input&&typeof input==='object'){for(const child of Object.values(input))freeze(child);Object.freeze(input);}return input;};
 return freeze(copy);
}
function captureContactSearchContext(){
 return {campaign:state,baseline:JSON.stringify(state),revision:state.revision,epoch:campaignPublicationEpoch,editing:editingLossEpoch,worldId:state.actual,tab,view,mapExpanded,cargoHoldOpen,snapshotId,selectedIds:[...selected]};
}
function contactSearchPresentationCurrent(owner,completed=false){
 return tab===(completed?'Trade':owner.tab)&&view===owner.view&&mapExpanded===owner.mapExpanded&&cargoHoldOpen===owner.cargoHoldOpen&&snapshotId===(completed?owner.snapshot.id:owner.snapshotId)&&selected.size===owner.selectedIds.length&&owner.selectedIds.every(id=>selected.has(id));
}
function contactSearchWriteContextCurrent(owner){
 return !campaignReloadRequired&&store?.editable&&editingLossEpoch===owner.editing&&contactSearchPresentationCurrent(owner)&&state.actual===owner.worldId&&state===owner.campaign&&state.revision===owner.revision&&campaignPublicationEpoch===owner.epoch&&JSON.stringify(state)===owner.baseline;
}
function createContactSearchWriteOwner(snapshot,context){
 const owner={...context,session:null,form:$('modal-form'),entrySession:activeModal,generation:modalGeneration+1,label:snapshot.kind+' search: '+snapshot.partyName,pending:false,recovering:false,constructing:true,retired:false,invalidated:false,publication:null,publicationDeferred:false};
 Object.defineProperties(owner,{snapshot:{value:retainedContactSearchInput(snapshot),enumerable:true},rounding:{value:retainedContactSearchInput(inputRounding),enumerable:true}});
 return owner;
}
function contactSearchWriteEntryCurrent(owner){return modalGeneration===owner.generation-1&&activeModal===owner.entrySession&&$('modal-form')===owner.form&&contactSearchWriteContextCurrent(owner);}
function openContactSearchWriteModal(owner,title,body){
 if(!contactSearchWriteEntryCurrent(owner))return false;
 try{
  const html=body();if(!contactSearchWriteEntryCurrent(owner))return false;
  const opened=modal(title,html,()=>completeContactSearchWrite(owner),'Commit search',true,{retainRounding:true,saveName:owner.snapshot.kind==='buyer'?'Buyer search':'Supplier search',saveContext:'contact-search-save',contactSearchOwner:owner});
  if(opened!==false&&contactSearchWriteOwnerCurrent(owner))owner.constructing=false;
  else if(activeModal===owner.session&&modalGeneration===owner.generation)invalidateContactSearchWriteOperation(true,owner);
  return opened;
 }catch(error){
  if(!owner.session)throw error;
  // No save can start during construction. A partial review is safely unsaved
  // but cannot be retried through an incomplete or previous form handler.
  owner.retired=true;owner.invalidated=true;owner.constructing=false;owner.session.cancelled=true;owner.session.terminal=true;owner.session.busy=false;owner.session.awaitSave=false;
  const current=()=>contactSearchWriteOperation===owner&&activeModal===owner.session&&modalGeneration===owner.generation&&$('modal-form')===owner.form;
  const guidance='This contact search was not saved. The review could not be prepared. Close and reopen a new search.';
  for(const report of [()=>{$('modal-submit').disabled=true;},()=>{$('modal-cancel').disabled=false;},()=>{$('modal-close').disabled=false;},()=>{$('modal-cancel').textContent='Close';},()=>{$('modal-error').textContent=guidance;},()=>{if(!$('modal').open)$('modal').showModal();}]){
   if(!current())return false;
   try{report();}catch{/* Retired authority survives a second presentation fault. */}
  }
  return false;
 }
}
function invalidateContactSearchWriteOperation(notify=true,owner=contactSearchWriteOperation){
 if(!owner)return;
 owner.invalidated=true;owner.publicationDeferred=false;if(owner.session)owner.session.cancelled=true;
 if(notify&&activeModal===owner.session&&$('modal').open){
  $('modal-error').textContent=campaignReloadRequired?campaignReloadMessage:'Campaign or editing ownership changed. Close and review a new contact search before continuing.';
  if(activeModal===owner.session&&modalGeneration===owner.generation)syncModalSubmit();
 }
}
function contactSearchWriteOwnerCurrent(owner){
 return contactSearchWriteOperation===owner&&$('modal-form')===owner.form&&!owner.invalidated&&!campaignReloadRequired&&store?.editable&&editingLossEpoch===owner.editing&&modalGeneration===owner.generation&&modalCurrent(owner.session)&&contactSearchPresentationCurrent(owner)&&state.actual===owner.worldId&&
  (owner.publication?state===owner.publication&&state.revision===owner.revision+1&&campaignPublicationEpoch===owner.epoch+1&&JSON.stringify(state)===owner.publicationBaseline:contactSearchWriteContextCurrent(owner));
}
function restoreContactSearchWriteControls(owner){
 if(activeModal!==owner.session||!$('modal').open||modalGeneration!==owner.generation)return;
 for(const [control,disabled]of owner.controls||[]){control.disabled=disabled;if(!contactSearchWriteOwnerCurrent(owner))return;}
 owner.controls=null;syncModalSubmit();
}
function contactSearchWriteFailure(owner,error){
 const recovering=owner.recovering;owner.recovering=true;
 try{return reportContactSearchWriteFailure(owner,error);}finally{owner.recovering=recovering;}
}
function reportContactSearchWriteFailure(owner,error){
 if(!owner.publication&&error?.code==='SAVE_COMMITTED_PUBLICATION_FAILED'&&!(error.committed===true&&error.revision===owner.revision+1))error=Error(error.message||'Contact-search save outcome could not be confirmed.');
 if(owner.publication&&!(error?.code==='SAVE_COMMITTED_PUBLICATION_FAILED'&&error.committed===true&&error.revision===owner.publication.revision))error=new SaveCommittedPublicationError(owner.publication.revision,error);
 recordSaveDebugError(error,'contact-search-save',owner);
 owner.pending=false;owner.publicationDeferred=false;owner.session.busy=false;
 const known=error?.code==='SAVE_NOT_COMMITTED'&&error.committed===false&&!owner.publication&&!owner.retired;
 if(known&&!owner.uiFailure){
  try{
   if(!contactSearchWriteOwnerCurrent(owner)){if(!owner.invalidated)invalidateContactSearchWriteOperation(true,owner);return false;}
   let unchanged=false,checked=false;try{unchanged=JSON.stringify(store.read())===owner.baseline;checked=true;}catch{/* Unreadable storage cannot authorize a retry. */}
   if(!contactSearchWriteOwnerCurrent(owner))return false;
   if(!unchanged){
    const guidance='This contact search was not saved. '+(checked?'The saved campaign no longer matches this review.':'The saved campaign could not be checked.')+' Reload this page before preparing a new search.';
    owner.retired=true;owner.invalidated=true;owner.session.cancelled=true;owner.session.terminal=true;
    try{requireCampaignReload(error,guidance,'contact-search-save');}catch{/* Guards precede reporting. */}
    try{if(activeModal===owner.session&&$('modal').open)$('modal-error').textContent=guidance;message(guidance,true);}catch{/* Keep the retired review and reload guard. */}
    return false;
   }
   owner.session.awaitSave=false;restoreContactSearchWriteControls(owner);
   if(!contactSearchWriteOwnerCurrent(owner))return false;
   $('modal-error').textContent=error.message;return false;
  }catch(reportError){error=reportError;}
 }
 // Retire save authority before yield, close or any fallible reporter. Reclaim
 // only this exact failed close, never a newer modal or its actual handler.
 owner.retired=true;owner.invalidated=true;owner.session.terminal=true;owner.session.cancelled=true;
 if(!activeModal&&$('modal').open&&modalGeneration===owner.closingGeneration)activeModal=owner.session;
 try{terminalModalSaveFailure(owner.session,error);}catch{/* Reload guards precede reporting. */}
 return false;
}
function finishContactSearchWrite(owner){
 // Provider completion retires duplicate-save authority before presentation.
 owner.retired=true;owner.session.terminal=true;
 const published=owner.publication;
 if(!published||published.revision!==owner.revision+1)throw Error('Contact-search save completion did not publish the expected campaign.');
 owner.session.savedRevision=published.revision;
 if(!contactSearchWriteOwnerCurrent(owner)){if(!owner.invalidated)invalidateContactSearchWriteOperation(true,owner);return false;}
 const installed=published.snapshots.find(snapshot=>snapshot.id===owner.snapshot.id);
 if(!installed||JSON.stringify(installed)!==JSON.stringify(owner.snapshot))throw Error('Contact-search save completion did not install the accepted snapshot.');
 $('modal-error').textContent='';if(!contactSearchWriteOwnerCurrent(owner))return false;
 syncMailCheck();if(!contactSearchWriteOwnerCurrent(owner))return false;
 owner.publicationDeferred=false;owner.pending=false;owner.session.busy=false;owner.closingGeneration=modalGeneration+1;closeModal();
 const completedCurrent=(session=null,generation=owner.closingGeneration)=>contactSearchWriteOperation===owner&&$('modal-form')===owner.form&&state===published&&JSON.stringify(state)===owner.publicationBaseline&&campaignPublicationEpoch===owner.epoch+1&&editingLossEpoch===owner.editing&&store?.editable&&!campaignReloadRequired&&state.actual===owner.worldId&&contactSearchPresentationCurrent(owner,owner.presentationCommitted)&&activeModal===session&&modalGeneration===generation;
 if(!completedCurrent())return false;
 snapshotId=installed.id;tab='Trade';owner.presentationCommitted=true;
 render();if(!completedCurrent())return false;
 if(installed.kind==='buyer'&&installed.success){
  // Quote every eligible hold lot independently of batch-sale selection.
  saleForm(installed,null,completedCurrent,true);if(!completedCurrent())return false;
  if(!selected.size){message('Buyer found. Offers are ready for eligible cargo; choose a quantity and Sell to confirm.');return false;}
  // A normal buyer cannot buy illegal cargo. This expected validation does
  // not undo the saved search or turn it into an uncertain save/retry.
  if(!installed.criminal&&state.lots.some(lot=>selected.has(lot.id)&&lot.illegal)){message('Illegal cargo needs a black-market buyer.',true);return false;}
  message(owner.label+' saved.');if(!completedCurrent())return false;
  saleForm(installed,null,completedCurrent);return false;
 }
 message(owner.label+' saved.');return false;
}
function completeContactSearchWrite(owner){
 if(owner.pending||owner.recovering||owner.constructing||owner.retired)return false;
 if(!contactSearchWriteOwnerCurrent(owner))throw new SaveNotCommittedError(Error('Campaign changed. Reopen this contact search before saving.'));
 owner.attempted=true;owner.pending=true;contactSearchWriteEpoch++;owner.session.awaitSave=true;owner.session.busy=true;
 owner.publication=null;owner.publicationDeferred=false;
 const fail=error=>contactSearchWriteFailure(owner,error),finish=()=>{
  try{return finishContactSearchWrite(owner);}catch(error){return fail(error);}
  finally{owner.pending=false;owner.publicationDeferred=false;owner.session.busy=false;}
 };
 let result,submitted=false;
 try{
  owner.controls=new Map([...owner.form.querySelectorAll('input,select,textarea,button')].map(control=>[control,control.disabled]));
  for(const control of owner.controls.keys()){control.disabled=true;if(!contactSearchWriteOwnerCurrent(owner))throw Error('Campaign changed. Reopen this contact search before saving.');}
  syncModalSubmit();
  if(!contactSearchWriteOwnerCurrent(owner))throw Error('Campaign changed. Reopen this contact search before saving.');
  const previous=inputRounding;inputRounding=owner.rounding;
  try{submitted=true;result=act(owner.label,s=>S.commitContactSearch(s,owner.snapshot,{revision:owner.revision}),owner.revision,{announce:false,onPrepared:()=>{
   if(!contactSearchWriteOwnerCurrent(owner))throw Error('Campaign changed. Reopen this contact search before saving.');
   if(JSON.stringify(store.read())!==owner.baseline)throw Error('The saved campaign changed. Reload before saving this contact search.');
   if(!contactSearchWriteOwnerCurrent(owner))throw Error('Campaign changed. Reopen this contact search before saving.');
  }});}finally{if(inputRounding===owner.rounding)inputRounding=previous;}
 }catch(error){return fail(submitted?error:new SaveNotCommittedError(error));}
 return result&&typeof result.then==='function'?Promise.resolve(result).then(finish,fail):finish();
}
function searchDialog(kind='supplier',inlineData=null){
 if(cargoRemoval.pending||plannedRouteBusy()||clearRouteBusy()||accountsBusy()||saleWriteOperation?.pending||contactSearchWriteOperation?.pending||passengerWriteOperation?.pending||contractLifecycleWriteOperation?.pending||contractOfferWriteOperation?.pending)return false;
 if(actual()?.emptySpace)throw Error('No local market or supplies in empty space. Continue to a world first.');
 const context=captureContactSearchContext(),entrySession=activeModal,entryGeneration=modalGeneration,form=$('modal-form');
 const entryCurrent=(session=entrySession,generation=entryGeneration)=>activeModal===session&&modalGeneration===generation&&$('modal-form')===form&&contactSearchWriteContextCurrent(context);
 const c=ctx(state.actual);let dice={total:''},time={total:''},brokerDice={total:'',dice:[]},localSkill='';const status=contactSearchStatus(state),previous=status.previous,revision=state.revision;
 const initialMethod=c.uwp.techLevel!==null&&c.uwp.techLevel>=8?'online':'normal';
 if(!entryCurrent())return false;
const prepare=f=>{
  const preparationSession=activeModal,preparationGeneration=modalGeneration;
  const preparedCurrent=()=>entryCurrent(preparationSession,preparationGeneration)&&(inlineData?!!$('supplier-form'):modalCurrent(preparationSession));
  if(!preparedCurrent())return false;
  dice=R.roll(2);time=R.roll(1);brokerDice=R.roll(2);localSkill=Math.floor(brokerDice.total/3);
  const method=f.get('method'),m=core.search.methods[method];if(!m)throw Error('Invalid search method');
  if(method==='online'&&(c.uwp.techLevel===null||c.uwp.techLevel<8))throw Error('Online search requires TL8+');
  const partyName=f.get('party').trim();if(!partyName)throw Error('Counterparty identity required');
  const key=partyKey(state.actual,partyName);if((state.cooldowns[key]||0)>state.hours)throw Error('This counterparty is still in rejection cooldown.');
  const chosenLocalSkill=String(f.get('localSkill')??'').trim()===''?localSkill:Number(f.get('localSkill'));
  const useLocal=f.has('local'),skill=useLocal&&method!=='online'?chosenLocalSkill:Number(state.trader[m.skill.toLowerCase()]),rolled=Number(f.get('dice')||dice.total),duration=Number(f.get('duration')||time.total),characteristic=String(f.get('characteristic')||'').trim()!==''?Number(f.get('characteristic')):method==='online'?R.characteristicDMs(state.trader).edu:f.get('characteristicChoice')?R.characteristicDMs(state.trader)[f.get('characteristicChoice')]:R.tradeSearchCharacteristic(state.trader,method),counterparty=Number(f.get('counterparty'));
  const {port,total,success,hours}=prepareContactSearchOutcome({skill,rolled,duration,characteristic,counterparty,starport:c.uwp.starport,starportDM:core.search.starportDM,previous,durationUnit:m.durationUnit,successOverride:f.has('success')});
  const illegal=method==='blackMarket';
  const options={creditStep:creditStep(state),illegal,skill:useLocal?chosenLocalSkill:state.trader.broker,local:useLocal,counterparty,...pricingOptions(false)};
  const snap=prepareContactSearchResult({kind,party:key,partyName,worldId:state.actual,world:c,startedHours:state.hours,dateLabel:state.dateLabel,snapshots:state.snapshots,options,core,success,search:{method,generatedDice:dice,localSkillDice:brokerDice,useLocal,effectiveTotal:rolled,skill,characteristic,port,previous,total,successOverride:f.has('success'),durationDie:duration,hours}},{rules:R,uid:S.uid});
  const {offers,search:{contactPeriod}}=snap;
  if(!preparedCurrent())return false;
  const owner=createContactSearchWriteOwner(snap,context);
  openContactSearchWriteModal(owner,'Review '+kind+' search',()=>`<div class="preview"><dl><dt>Search total / target</dt><dd>${total} / 8</dd><dt>Result</dt><dd>${success?'Contact found':'No contact found'}</dd><dt>Elapsed time</dt><dd>${hours} hours</dd><dt>Goods offered</dt><dd>${offers.length}</dd><dt>Home Rule · earlier attempts</dt><dd>${previous} (DM −${previous})</dd><dt>28-day period starts</dt><dd>${esc(displayDate(state.dateLabel,contactPeriod.startedHours))}</dd><dt>All penalties reset</dt><dd>${esc(displayDate(state.dateLabel,contactPeriod.resetsHours))}</dd></dl></div>${snap.search.fixerWarning?'<p class="notice">Natural 2: the fixer may be an informer. Referee adjudication required.</p>':''}<p class="help">Committing records this attempt and its elapsed time. It does not buy or sell cargo. The penalty uses the search’s start time, even when the search finishes after the reset.</p>`);return false;

 };
 if(inlineData)return prepare(inlineData);
 const opened=modal('Find a '+kind,`<p class="help">${esc(actual().name)} · previous attempts in this period: ${previous} (DM −${previous}). Search duration advances campaign time only when committed.</p><p class="help">${esc(contactSearchPeriodText(status))}</p><p class="help">Home Rule · 28-day search period ${ruleInfo('contact-search')}</p><div class="split">${field('party',kind==='buyer'?'Buyer identity':'Supplier identity',(kind==='buyer'?'Buyer ':'Supplier ')+(previous+1))}${select('method','Search method',[['normal','Broker · 1D days'],['blackMarket','Streetwise / black market · 1D days'],['online','Online Admin · 1D hours (TL8+)']],initialMethod)}${field('dice','Search 2D total',dice.total,'number','min="2" max="12"')}${field('duration','Duration die (1–6)',time.total,'number','min="1" max="6"')}${field('characteristic','Manual search DM override · EDU / SOC (online: EDU)',R.tradeSearchCharacteristic(state.trader,initialMethod),'number','step="1"')}${field('counterparty','Counterparty Broker skill',2,'number','step="1"')}</div>${check('local','Hire a local broker / fixer')}${field('localSkill','Local skill: 2D ÷ 3, rounded down',localSkill,'number','min="0" step="1"')}<p class="help">Local broker ${ruleInfo('broker')} · Skill dice: ${brokerDice.dice.join(' + ')}. Negotiations use local skill +2; commission defaults to 10% and can be adjusted when buying or selling. A natural 2 for a fixer is flagged for the referee.</p>${check('success','Referee override: treat this search as successful')}`,prepare,'Review Buyer Search',true,{contactSearchGuard:entryCurrent});
 if(opened===false)return false;
 const searchForm=$('modal-form'),searchSession=activeModal,searchGeneration=modalGeneration;
 const method=document.querySelector('#modal [name="method"]'),dm=document.querySelector('#modal [name="characteristic"]');
 if(method&&dm){let overridden=false;dm.addEventListener('input',()=>{overridden=true;});method.addEventListener('change',()=>{if(!overridden&&entryCurrent(searchSession,searchGeneration)&&$('modal-form')===searchForm){dm.value=String(R.tradeSearchCharacteristic(state.trader,method.value));syncModalSubmit();}});}
}
function findOffer(id){for(const snap of state.snapshots){const offer=snap.offers.find(o=>o.id===id);if(offer)return {snap,offer};}throw Error('Offer missing');}
function commodityAudit(id){const {snap,offer}=findOffer(id);modal('Commodity audit · '+offer.description,priceAudit(offer.audit,offer.unitPrice,offer.commodity,snap)+availabilityAudit(offer,offer.commodity)+auditFacts([['Available quantity',offer.remaining+' t'],['Offer status',offer.expired?'Expired':'Active'],['Expiration note',offer.expirationNote||'None']])+offerAdjustments(offer)+tradeFootnotes(),null);}
function editOffer(id){const {snap,offer}=findOffer(id);modal('Referee market override',`<p>${esc(offer.description)}</p><div class="split">${field('quantity','Remaining tons',offer.remaining,'text','','tons')}${field('price','Price per ton · Cr',offer.unitPrice,'text','','credits')}</div>${field('roll','Pricing 3D total · optional override',offer.audit.dice?.total||10,'number','step="1"')}${check('useRoll','Recalculate price from this roll instead of the price field')}${field('expirationNote','Expiration / date note',offer.expirationNote||'')}${field('description','Description',offer.description)}${check('illegal','Illegal on this world',offer.illegal)}${field('reason','Reason','')}`,f=>{const prepared=prepareMarketOfferOverride({values:{reason:f.get('reason'),quantity:f.get('quantity'),price:f.get('price'),roll:f.get('roll'),useRoll:f.has('useRoll'),illegal:f.has('illegal'),expirationNote:f.get('expirationNote'),description:f.get('description')},commodity:offer.commodity,world:snap.world,options:{...snap.options,criminalMarket:!!snap.criminal},creditStep:creditStep(state),core},R);act('Market override',s=>applyMarketOfferOverride(s.snapshots.find(x=>x.id===snap.id).offers.find(x=>x.id===id),s.hours,prepared));});}
function purchaseInsurance(f,offer,insuredValue=null){
 const plannedRoute=state.route.slice(state.routeIndex);
 const cost=insuredValue===null?up(A.mul(String(up(f.get('quantity'))),offer.unitPrice),creditStep(state)):A.credit(insuredValue);
 return prepareInsuranceTerms({requested:f.has('insure'),enabled:state.settings.insurance,insuredValue:cost,remainingRoute:plannedRoute.map(id=>({id,world:world(id)})),creditStep:creditStep(state),mp,values:{
  legs:f.get('insuranceLegs'),distance:f.get('insuranceDistance'),distanceReason:f.get('distanceReason'),coverage:f.get('coverage'),manualPremium:f.get('manualPremium')
 }},R);
}
function updateInsuranceEstimate(){
 if(purchaseWriteOperation?.args&&purchaseWriteOperation.session===activeModal)return;
 const target=$('insurance-estimate');if(!target)return;
 try{const f=new FormData($('modal-form'));if(!f.has('insure')){target.innerHTML='';return;}
  const lot=target.dataset.lot?state.lots.find(l=>l.id===target.dataset.lot):null;const p=lot?purchaseInsurance(f,null,lot.goodsValue):purchaseInsurance(f,findOffer(target.dataset.offer).offer);
  target.innerHTML='<dl><dt>Projected insurance premium</dt><dd class="total">'+money(p.premium)+'</dd><dt>Potential payout for total insured loss</dt><dd>'+money(p.potentialPayout)+'</dd><dt>Premium basis</dt><dd>'+ (p.manual?'Referee-entered premium':esc(p.rate)+'% of '+money(p.insuredValue))+'</dd></dl><p class="help">Charged only when you confirm. Coverage ends at '+esc(world(p.destination)?.name)+'.</p>';
 }catch(e){target.textContent=e.message;}
}
// Insurance owns accepted terms and one save completion. Accounting still runs
// only through the existing state mutations and the campaign controller.
function retainedInsuranceInput(value){
 const copy=structuredClone(value),freeze=input=>{if(input&&typeof input==='object'){for(const child of Object.values(input))freeze(child);Object.freeze(input);}return input;};
 return freeze(copy);
}
function captureInsuranceContext(lotId,policyId=null){
 return {campaign:state,baseline:JSON.stringify(state),revision:state.revision,epoch:campaignPublicationEpoch,editing:editingLossEpoch,worldId:state.actual,lotId,policyId,lot:state.lots.find(l=>l.id===lotId),policy:policyId?state.policies.find(p=>p.id===policyId):null,tab,view,mapExpanded,cargoHoldOpen};
}
function insuranceWriteContextCurrent(owner){
 return !campaignReloadRequired&&store?.editable&&editingLossEpoch===owner.editing&&tab===owner.tab&&view===owner.view&&mapExpanded===owner.mapExpanded&&cargoHoldOpen===owner.cargoHoldOpen&&state.actual===owner.worldId&&state===owner.campaign&&state.revision===owner.revision&&campaignPublicationEpoch===owner.epoch&&state.lots.find(l=>l.id===owner.lotId)===owner.lot&&(!owner.policyId||state.policies.find(p=>p.id===owner.policyId)===owner.policy)&&JSON.stringify(state)===owner.baseline;
}
function acceptInsuranceWriteInput(owner,args){
 if(owner.args)return;
 Object.defineProperties(owner,{args:{value:retainedInsuranceInput(args),enumerable:true},rounding:{value:retainedInsuranceInput(inputRounding),enumerable:true}});
}
function createInsuranceWriteOwner(kind,args,context){
 const owner={...context,kind,session:null,form:$('modal-form'),entrySession:activeModal,generation:modalGeneration+1,label:kind==='insure'?'Insured cargo: '+context.lot.description:kind==='claim'?'Insurance claim':'Insurance amended',pending:false,recovering:false,constructing:true,invalidated:false,publication:null,publicationDeferred:false};
 if(args)acceptInsuranceWriteInput(owner,args);
 return owner;
}
function insuranceWriteEntryCurrent(owner){return modalGeneration===owner.generation-1&&activeModal===owner.entrySession&&$('modal-form')===owner.form&&insuranceWriteContextCurrent(owner);}
function openInsuranceWriteModal(owner,title,body,submit,label,options={}){
 if(!insuranceWriteEntryCurrent(owner))return false;
 const html=body();if(!insuranceWriteEntryCurrent(owner))return false;
 const opened=modal(title,html,submit,label,true,{...options,insurance:true,saveName:owner.kind==='insure'?'Cargo insurance':owner.kind==='claim'?'Insurance claim':'Insurance amendment',saveContext:'insurance-save',insuranceOwner:owner});
 if(opened!==false&&insuranceWriteOwnerCurrent(owner))owner.constructing=false;
 else if(activeModal===owner.session&&modalGeneration===owner.generation)invalidateInsuranceWriteOperation(true,owner);
 return opened;
}
function invalidateInsuranceWriteOperation(notify=true,owner=insuranceWriteOperation){
 if(!owner)return;
 owner.invalidated=true;owner.publicationDeferred=false;if(owner.session)owner.session.cancelled=true;
 if(notify&&activeModal===owner.session&&$('modal').open){
  $('modal-error').textContent=campaignReloadRequired?campaignReloadMessage:owner.retiredReason||'Campaign or editing ownership changed. Close and review the current insurance terms before continuing.';
  if(activeModal===owner.session&&modalGeneration===owner.generation)syncModalSubmit();
 }
}
function insuranceWriteOwnerCurrent(owner){
 return insuranceWriteOperation===owner&&$('modal-form')===owner.form&&!owner.invalidated&&!campaignReloadRequired&&store?.editable&&editingLossEpoch===owner.editing&&modalGeneration===owner.generation&&modalCurrent(owner.session)&&tab===owner.tab&&view===owner.view&&mapExpanded===owner.mapExpanded&&cargoHoldOpen===owner.cargoHoldOpen&&state.actual===owner.worldId&&
  (owner.publication?state===owner.publication&&state.revision===owner.revision+1&&campaignPublicationEpoch===owner.epoch+1:insuranceWriteContextCurrent(owner));
}
function restoreInsuranceWriteControls(owner){
 if(activeModal!==owner.session||!$('modal').open||modalGeneration!==owner.generation)return;
 for(const [control,disabled]of owner.controls||[]){control.disabled=disabled;if(!insuranceWriteOwnerCurrent(owner))return;}
 owner.controls=null;syncModalSubmit();
}
function insuranceWriteFailure(owner,error){
 const recovering=owner.recovering;owner.recovering=true;
 try{return reportInsuranceWriteFailure(owner,error);}finally{owner.recovering=recovering;}
}
function reportInsuranceWriteFailure(owner,error){
 if(!owner.publication&&error?.code==='SAVE_COMMITTED_PUBLICATION_FAILED'&&!(error.committed===true&&error.revision===owner.revision+1))error=Error(error.message||'Insurance save outcome could not be confirmed.');
 if(owner.publication&&!(error?.code==='SAVE_COMMITTED_PUBLICATION_FAILED'&&error.committed===true&&error.revision===owner.publication.revision))error=new SaveCommittedPublicationError(owner.publication.revision,error);
 recordSaveDebugError(error,'insurance-save',owner);
 owner.pending=false;owner.publicationDeferred=false;owner.session.busy=false;
 const known=error?.code==='SAVE_NOT_COMMITTED'&&error.committed===false&&!owner.publication;
 if(known&&!owner.uiFailure){
  try{
   if(!insuranceWriteOwnerCurrent(owner)){if(!owner.invalidated)invalidateInsuranceWriteOperation(true,owner);return false;}
   let unchanged=false,checked=false;try{unchanged=JSON.stringify(store.read())===owner.baseline;checked=true;}catch{/* Unreadable storage cannot authorize a retry. */}
   if(!insuranceWriteOwnerCurrent(owner))return false;
   if(!unchanged){
    const guidance='This insurance change was not saved. '+(checked?'The saved campaign no longer matches this review.':'The saved campaign could not be checked.')+' Reload this page before reopening with current terms.';
    owner.invalidated=true;owner.session.cancelled=true;owner.session.terminal=true;
    try{requireCampaignReload(error,guidance,'insurance-save');}catch{/* Guards precede reporting. */}
    try{if(activeModal===owner.session&&$('modal').open)$('modal-error').textContent=guidance;message(guidance,true);}catch{/* Keep the retired review and reload guard. */}
    return false;
   }
   owner.session.awaitSave=false;restoreInsuranceWriteControls(owner);
   if(!insuranceWriteOwnerCurrent(owner))return false;
   $('modal-error').textContent=error.message;return false;
  }catch(reportError){error=reportError;}
 }
 if(!activeModal&&$('modal').open&&modalGeneration===owner.closingGeneration)activeModal=owner.session;
 owner.invalidated=true;
 try{terminalModalSaveFailure(owner.session,error);}catch{/* Reload guards precede reporting. */}
 return false;
}
function finishInsuranceWrite(owner){
 const published=owner.publication;
 if(!published||published.revision!==owner.revision+1)throw Error('Insurance save completion did not publish the expected campaign.');
 owner.session.savedRevision=published.revision;
 if(!insuranceWriteOwnerCurrent(owner)){if(!owner.invalidated)invalidateInsuranceWriteOperation(true,owner);return false;}
 $('modal-error').textContent='';if(!insuranceWriteOwnerCurrent(owner))return false;
 syncMailCheck();if(!insuranceWriteOwnerCurrent(owner))return false;
 owner.publicationDeferred=false;owner.session.busy=false;owner.closingGeneration=modalGeneration+1;closeModal();
 const closedCurrent=()=>insuranceWriteOperation===owner&&state===published&&campaignPublicationEpoch===owner.epoch+1&&editingLossEpoch===owner.editing&&store?.editable&&!campaignReloadRequired&&tab===owner.tab&&view===owner.view&&mapExpanded===owner.mapExpanded&&cargoHoldOpen===owner.cargoHoldOpen&&!activeModal&&modalGeneration===owner.closingGeneration;
 if(!closedCurrent())return false;
 render();if(!closedCurrent())return false;
 message(owner.label+' saved.');return false;
}
function applyInsuranceWrite(s,owner){
 const args=structuredClone(owner.args);
 if(owner.kind==='insure')return S.insureLot(s,args.lotId,args.quote);
 if(owner.kind==='claim')return S.claim(s,args);
 return S.amendInsurancePolicy(s,{id:args.id,adjustment:args.adjustment,route:args.route,mode:args.form.mode??null,reason:args.form.reason??null});
}
function completeInsuranceWrite(owner){
 if(owner.pending||owner.recovering||owner.constructing)return false;
 if(!owner.args||!insuranceWriteOwnerCurrent(owner))throw new SaveNotCommittedError(Error('Campaign changed. Reopen the insurance terms before saving.'));
 owner.attempted=true;owner.publication=null;owner.publicationDeferred=false;
 const fail=error=>insuranceWriteFailure(owner,error),finish=()=>{
  try{return finishInsuranceWrite(owner);}catch(error){return fail(error);}
  finally{owner.pending=false;owner.publicationDeferred=false;owner.session.busy=false;}
 };
 let result;
 try{
  const previous=inputRounding;inputRounding=owner.rounding;
  try{result=act(owner.label,s=>applyInsuranceWrite(s,owner),owner.revision,{announce:false,onPrepared:()=>{
   if(!insuranceWriteOwnerCurrent(owner))throw Error('Campaign changed. Reopen the insurance terms before saving.');
   if(JSON.stringify(store.read())!==owner.baseline)throw Error('The saved campaign changed. Reload before saving insurance.');
   if(!insuranceWriteOwnerCurrent(owner))throw Error('Campaign changed. Reopen the insurance terms before saving.');
   owner.pending=true;insuranceWriteEpoch++;owner.session.awaitSave=true;owner.session.busy=true;
   owner.controls=new Map([...owner.form.querySelectorAll('input,select,textarea,button')].map(control=>[control,control.disabled]));
   for(const control of owner.controls.keys()){control.disabled=true;if(!insuranceWriteOwnerCurrent(owner))throw Error('Campaign changed. Reopen the insurance terms before saving.');}
   syncModalSubmit();
   if(!insuranceWriteOwnerCurrent(owner))throw Error('Campaign changed. Reopen the insurance terms before saving.');
  }});}finally{if(inputRounding===owner.rounding)inputRounding=previous;}
 }catch(error){return fail(error);}
 return result&&typeof result.then==='function'?Promise.resolve(result).then(finish,fail):finish();
}
function insureHeldCargo(id){
 if(insuranceWriteOperation?.pending)return false;
 if(!state.settings.insurance)throw Error('Insurance is disabled. Enable it in Settings before adding coverage.');
 const lot=state.lots.find(l=>l.id===id);if(!lot)throw Error('Cargo lot no longer aboard');
 if(state.policies.some(p=>p.lotId===id&&['active','amendment-required'].includes(p.status)&&A.cmp(p.remainingQuantity,0)>0))throw Error('This cargo already has coverage. Amend or close that policy first.');
 const context=captureInsuranceContext(id),owner=createInsuranceWriteOwner('insure',null,context),route=state.route.slice(state.routeIndex);
 openInsuranceWriteModal(owner,'Insure cargo · '+lot.description,()=>`<p>${esc(lot.quantity)} tons aboard · insured goods value ${money(lot.goodsValue)}.</p><p class="help">Cover this lot from your current world through the selected stop. Choose one jump to cover only the next leg, including a Red-zone leg. Only the new premium is charged.</p><input type="hidden" name="insure" value="yes"><div id="insurance-estimate" class="preview" role="status" aria-live="polite" data-lot="${esc(id)}"></div>${select('coverage','Coverage',mp.insurance.coveragePercent.map(x=>[x,x+'%']),70)}${select('insuranceLegs','Insure through',route.slice(1).map((id,i)=>[i+1,(i+1)+' jump'+(i?'s':'')+' · '+world(id).name]),1)}${field('insuranceDistance','Insured distance · parsecs',route.length>1?M.distance(world(route[0]),world(route[1])):'','number','min="0" step="any"')}${field('distanceReason','Reason if different from planned distance','')}${field('manualPremium','Referee premium · Cr (blank uses table)','','text','','credits')}`,f=>{
  if(!insuranceWriteOwnerCurrent(owner))throw new SaveNotCommittedError(Error('Campaign changed. Reopen the insurance terms before saving.'));
  const quote=purchaseInsurance(f,null,lot.goodsValue);S.insureLot(structuredClone(state),id,quote);
  if(!insuranceWriteOwnerCurrent(owner))return false;
  const review=createInsuranceWriteOwner('insure',{lotId:id,quote},context);
  openInsuranceWriteModal(review,'Confirm cargo insurance',()=>`<div class="preview"><dl><dt>Coverage</dt><dd>${quote.coverage}%</dd><dt>Destination</dt><dd>${esc(world(quote.destination).name)}</dd><dt>Distance</dt><dd>${quote.distance} parsecs</dd><dt>Premium to pay</dt><dd class="total">${money(quote.premium)}</dd><dt>Potential total-loss payout</dt><dd>${money(quote.potentialPayout)}</dd></dl></div><p class="help">The premium is added to this lot's cost basis. Your cargo quantity and goods purchase value stay unchanged.</p>`,()=>completeInsuranceWrite(review),'COMMIT INSURANCE',{retainRounding:true});return false;
 },'Preview insurance');if(insuranceWriteOwnerCurrent(owner))updateInsuranceEstimate();updatePurchaseTotals();
}
function policyAudit(id){
 const p=state.policies.find(p=>p.id===id);if(!p)throw Error('Policy no longer exists');
 const lot=state.lots.find(l=>l.id===p.lotId),date=h=>h==null?'Not recorded':displayDate(state.dateLabel,h),route=r=>(r||[]).map(id=>world(id)?.name||id).join(' → ');
 const statuses={active:'Active',closed:'Closed',arrived:'Arrived — coverage ended','amendment-required':'Route changed — amendment required'};
 const row=(label,value)=>'<dt>'+esc(label)+'</dt><dd>'+esc(value)+'</dd>';
 const remainingPayout=up(A.mul(A.mul(p.insuredValue,A.div(p.remainingQuantity,p.initialQuantity)),A.div(p.coverage,100)),creditStep(state));
 modal('Insurance policy', '<h3>'+esc(lot?.description||'Former cargo lot')+'</h3><div class="preview"><dl>'+[
  ['Status',statuses[p.status]||p.status],['Coverage',p.coverage+'%'],['Insured destination',world(p.destination)?.name||p.destination],['Current insured route',route(p.route)],['Purchased',date(p.createdHours)],['Original insured cargo',p.initialQuantity+' t'],['Remaining insured cargo',p.remainingQuantity+' t'],['Original insured goods value',money(p.insuredValue)],['Remaining recorded goods value',money(p.remainingValue)],['Original premium paid',money(p.premium)],['Maximum payout on remaining cargo',p.status==='active'?money(remainingPayout):'No active coverage']
 ].map(([k,v])=>row(k,v)).join('')+'</dl></div><h3>Original premium calculation</h3><div class="preview"><dl>'+[
 ['Quoted distance',p.distance+' parsecs'],['Calculated route distance',p.plannedDistance==null?'Not separately recorded':p.plannedDistance+' parsecs'],['Travel zones used',(p.zones||[]).join(', ')],['Premium calculation',p.manual?'Referee-entered premium':p.rate+'% × '+money(p.insuredValue)+' ('+(p.roundingStep===100?'rounded up to the next Cr100':p.roundingStep===1?'rounded up to whole Credits':'rounding increment not recorded; saved premium retained')+')'],['Distance adjustment',p.distanceOverrideReason||'None']
 ].map(([k,v])=>row(k,v)).join('')+'</dl></div><p class="help">Insurance covers the goods value, excluding broker fees and insurance premiums. Claims require referee approval. Arrival at the insured destination ends coverage; it does not refund the premium.</p><h3>Claims</h3>'+((p.claims||[]).length?table(['Date','Lost cargo','Payout','Reason'],p.claims.map(c=>'<tr><td>'+esc(date(c.hours))+'</td><td class="number">'+esc(c.quantity)+' t</td><td class="number">'+money(c.payout)+'</td><td>'+esc(c.reason)+'</td></tr>')):'<p class="help">No claims recorded.</p>')+'<h3>Amendments</h3>'+((p.amendments||[]).length?p.amendments.map(a=>'<div class="preview"><p>'+esc(date(a.hours))+' · '+esc(a.reason)+'</p><p>Premium adjustment: '+money(a.adjustment)+' (negative means a refund)</p><p class="help">Previous destination: '+esc(world(a.previous?.destination)?.name||a.previous?.destination)+'<br>Previous route: '+esc(route(a.previous?.route))+'</p></div>').join(''):'<p class="help">No amendments recorded.</p>')+'<p class="help">Insurance uses the optional rules referenced below. <a href="'+ROOT+'OPTIONAL_RULES.md" target="_blank" rel="noopener">Insurance rules and notes</a> · <a href="'+ROOT+'RULES_VERIFICATION.md" target="_blank" rel="noopener">Rules verification</a></p>',null,undefined,true,{insurance:true});
}
// Row drafts are ephemeral: quotes and campaign bytes are never edited by inputs.
const inlinePurchaseDrafts=new Map();
function inlinePurchaseDraft(snap,offer){
 let draft=inlinePurchaseDrafts.get(offer.id);
 if(!draft||draft.campaign!==state||draft.revision!==state.revision){draft={campaign:state,revision:state.revision,baseline:JSON.stringify(state),quantity:A.cmp(offer.remaining,1)<0?offer.remaining:'1',fee:String(localBrokerFeePercent(snap))};inlinePurchaseDrafts.set(offer.id,draft);}
 return draft;
}
function inlinePurchaseControls(snap,offer){
 const d=inlinePurchaseDraft(snap,offer),disabled=offer.expired||offer.manualRequired||!store.editable;
 return `<div class="inline-purchase" id="purchase-row-${esc(offer.id)}" data-purchase-row="${esc(offer.id)}"><label>Buy tons<input aria-label="Buy tons of ${esc(offer.description)}" name="quantity" data-round="tons" data-round-label="Buy tons" type="number" min="0" max="${esc(offer.remaining)}" step="any" value="${esc(d.quantity)}" ${disabled?'disabled':''}></label>${snap.options?.local?`<label title="Local broker commission percentage">Broker %<input name="fee" aria-label="Broker commission for ${esc(offer.description)}" type="number" min="0" max="100" step="any" value="${esc(d.fee)}" ${disabled?'disabled':''}></label>`:''}<span id="purchase-row-total-${esc(offer.id)}" class="help">${inlinePurchaseSummary(snap,offer,d)}</span>${btn('Buy','inline-buy',offer.id,true,'small').replace('<button','<button '+(disabled?'data-unavailable disabled':''))}${btn(state.settings.insurance?'Insurance / options':'Options','buy',offer.id,true,'small')}${btn('Edit','offer-edit',offer.id,true,'small')}<span id="purchase-row-error-${esc(offer.id)}" role="status" class="help"></span></div>`;
}
function inlinePurchaseSummary(snap,offer,draft){
 try{const q=String(up(draft.quantity)),{cost,fee}=preparePurchaseAmounts({quantity:q,fee:localBrokerFeePercent(snap,draft.fee),unitPrice:offer.unitPrice,creditStep:creditStep(state)});return esc(q+' t · Goods '+money(cost)+' + broker '+money(fee)+' = '+money(cost+fee));}catch(error){return esc(error.message);}
}
function updateInlinePurchase(row){
 if(purchaseWriteOperation?.pending)return;
 const id=row.dataset.purchaseRow,{snap,offer}=findOffer(id),d=inlinePurchaseDraft(snap,offer);
 if(d.owner?.args)return;
 d.quantity=row.querySelector('[name="quantity"]').value;d.fee=row.querySelector('[name="fee"]')?.value??'0';
 $('purchase-row-total-'+id).innerHTML=inlinePurchaseSummary(snap,offer,d);
}
function buyInline(id){
 if(purchaseWriteOperation?.pending||activeModal||campaignReloadRequired||!store.editable)return false;
 const {snap,offer}=findOffer(id),row=$('purchase-row-'+id),draft=inlinePurchaseDrafts.get(id);
 if(!row||!draft||draft.campaign!==state||draft.revision!==state.revision||draft.baseline!==JSON.stringify(state))throw Error('Campaign changed. Refresh this market before buying.');
 let owner=draft.owner;
 if(!owner){
  updateInlinePurchase(row);owner=createPurchaseWriteOwner(null,snap,offer,true);owner.inline=true;owner.form=row;owner.session={cancelled:false,busy:false};owner.draft=draft;purchaseWriteOperation=owner;
  const previousRounding=inputRounding;inputRounding=[];
  try{normaliseFields(row);updateInlinePurchase(row);const values=new Map([['quantity',draft.quantity],['fee',draft.fee],['description',offer.description]]);acceptPurchaseWrite(owner,{get:key=>values.get(key)??null,has:key=>values.has(key)});}catch(error){$('purchase-row-error-'+id).textContent=error.message;return false;}finally{inputRounding=previousRounding;}
  draft.owner=owner;
 }
 return completePurchaseWrite(owner);
}
function inlinePurchaseFailure(owner,error){
 owner.pending=false;owner.publicationDeferred=false;owner.session.busy=false;
 const known=error?.code==='SAVE_NOT_COMMITTED'&&error.committed===false&&!owner.publication;
 if(known&&purchaseWriteOwnerCurrent(owner)){
  let same=false;try{same=JSON.stringify(store.read())===owner.baseline;}catch{}
  if(same&&purchaseWriteOwnerCurrent(owner)){
   for(const [control,disabled]of owner.controls||[]){control.disabled=disabled;if(control.tagName==='INPUT')control.readOnly=true;}
   owner.controls=null;$('purchase-row-error-'+owner.offer.id).textContent=error.message+' Accepted terms are fixed; Buy retries the same purchase. Reload to discard this attempt.';return false;
  }
 }
 owner.invalidated=true;owner.session.cancelled=true;
 requireCampaignReload(error,'Purchase save outcome or campaign ownership changed. Reload before buying again.','purchase-save');
 return false;
}
function finishInlinePurchase(owner){
 if(!purchaseWriteOwnerCurrent(owner))throw Error('Campaign changed during purchase completion.');
 const published=owner.publication;if(!published||published.revision!==owner.revision+1)throw Error('Purchase publication was not confirmed.');
 owner.pending=false;owner.publicationDeferred=false;owner.session.busy=false;
 inlinePurchaseDrafts.delete(owner.offer.id);render();
 if(state!==published||campaignReloadRequired||!store.editable)throw Error('Campaign changed during purchase presentation.');
 message(owner.label+' saved.');return false;
}

function buyForm(id){if(purchaseWriteOperation?.pending)return false;const {snap,offer}=findOffer(id);S.assertWorld(state,snap.worldId);if(offer.expired||offer.manualRequired)throw Error('Offer is expired or needs referee values.');const plannedRoute=state.route.slice(state.routeIndex),plannedDistance=plannedRoute.length>1?plannedRoute.slice(1).reduce((n,x,i)=>n+M.distance(world(plannedRoute[i]),world(x)),0):null;const defaultFee=localBrokerFeePercent(snap);const entry={campaign:state,revision:state.revision,epoch:campaignPublicationEpoch,editing:editingLossEpoch,worldId:snap.worldId,tab,view,mapExpanded,cargoHoldOpen};let accepted=null;const opened=modal('Review purchase · '+offer.description,`${tradeComplicationFlag(offer.audit,true)}<div class="split">${field('quantity','Tons to buy',A.cmp(offer.remaining,1)<0?offer.remaining:'1','number','min="0" max="'+esc(offer.remaining)+'" step="any"','tons')}${snap.options.local?field('fee','Broker commission · %',defaultFee,'number','min="0" max="100" step="any"'):'<input type="hidden" name="fee" value="0">'}</div>${field('description','Cargo-lot description',offer.description)}<p class="help">Price: ${money(offer.unitPrice)} per ton. Each purchase creates a separate lot.</p>${state.settings.insurance?`<fieldset class="preview"><legend>Optional</legend>${check('insure','Insurance · insure this cargo')}<div id="purchase-insurance-options" hidden><div id="insurance-estimate" class="preview" role="status" aria-live="polite" data-offer="${esc(id)}"></div>${select('coverage','Coverage',mp.insurance.coveragePercent.map(x=>[x,x+'%']),70)}${select('insuranceLegs','Insure through',plannedRoute.slice(1).map((id,i)=>[i+1,(i+1)+' jump'+(i?'s':'')+' · '+world(id).name+' · '+plannedRoute.slice(1,i+2).reduce((n,x,j)=>n+M.distance(world(plannedRoute[j]),world(x)),0)+' pc']),Math.max(1,plannedRoute.length-1))}${field('insuranceDistance','Insured distance · parsecs',plannedDistance??'','number','min="0" step="any"')}<p class="help">Distance across the selected insured legs, not the jump count. Two Jump-2 legs = 4 parsecs. Coverage ends at the selected stop; later legs and their travel zones are excluded. Plan a route first to choose a stop.</p>${field('distanceReason','Reason if different from planned distance','')}${field('manualPremium','Referee premium · Cr (required beyond 6 pc; blank uses table)','','text','','credits')}<p class="help">Uses the selected part of the planned route and its destination. Changes to the insured route require an amendment. New coverage is available while cargo insurance is enabled in Settings.</p>${optionalRuleFootnote('insurance')}</div></fieldset>`:''}<div id="purchase-totals" class="preview" role="status" aria-live="polite" data-offer="${esc(id)}"></div><p id="purchase-accepted-note" class="help" hidden>Accepted terms are fixed for this save attempt. Retry uses these values. Close and reopen the purchase to edit them.</p>`,f=>{acceptPurchaseWrite(accepted,f);return completePurchaseWrite(accepted);},'COMMIT PURCHASE',true,{saveName:'Purchase',saveContext:'purchase-save'});
 if(opened!==false){accepted=createPurchaseWriteOwner(null,snap,offer,true);accepted.session=activeModal;activeModal.purchaseOwner=accepted;purchaseWriteOperation=accepted;updatePurchaseTotals();}
}
function acceptPurchaseWrite(owner,f){
 if(owner.args)return;
 try{
 if(!purchaseWriteOwnerCurrent(owner))throw new SaveNotCommittedError(Error('Campaign changed. Reopen this purchase before saving.'));
 const {quantity,feePercent}=preparePurchaseAmounts({quantity:f.get('quantity'),fee:localBrokerFeePercent(owner.snapshot,f.get('fee')),unitPrice:owner.offer.unitPrice,creditStep:creditStep(state)});
 const insurance=purchaseInsurance(f,owner.offer),args={snapshotId:owner.snapshot.id,offerId:owner.offer.id,quantity,feePercent,description:f.get('description'),insurance};
 S.buy(structuredClone(state),args);
 owner.label='Purchase: '+args.description;
 Object.defineProperties(owner,{args:{value:retainedPurchaseInput(args),enumerable:true},rounding:{value:retainedPurchaseInput(inputRounding),enumerable:true}});
 }catch(error){throw error?.code==='SAVE_NOT_COMMITTED'?error:new SaveNotCommittedError(error);}
}
function updatePurchaseTotals(){
 const target=$('purchase-totals');if(!target||purchaseWriteOperation?.pending)return;
 try{
  const f=new FormData($('modal-form')),{snap,offer}=findOffer(target.dataset.offer),accepted=purchaseWriteOperation?.session===activeModal?purchaseWriteOperation.args:null,quantity=accepted?.quantity??String(up(f.get('quantity')));
  const {cost,fee}=preparePurchaseAmounts({quantity,fee:accepted?.feePercent??localBrokerFeePercent(snap,f.get('fee')),unitPrice:offer.unitPrice,creditStep:creditStep(state)}),insurance=accepted?accepted.insurance:purchaseInsurance(f,offer),premium=A.credit(insurance?.premium||0),total=cost+fee+premium;
  target.innerHTML=auditFacts([['Retail percentage (saved quote)',offer.audit?.percent==null?'Not recorded':offer.audit.percent+'%'],['Quote per ton',money(offer.unitPrice)],['Goods',money(cost)],['Broker fee',money(fee)],['Insurance',money(premium)],['Total debit',money(total)],['Cash after',money(A.credit(state.bank)-total)],['Cargo used / capacity before',A.decimal(S.used(state))+' / '+state.ship.capacity+' t'],['Cargo used / capacity after',A.decimal(A.add(S.used(state),quantity))+' / '+state.ship.capacity+' t']]);
 }catch(error){target.textContent=error.message;}
}
// Purchase owns its accepted arguments, including optional insurance, as one
// atomic transaction. Completion never recalculates prices, coverage or dice.
function retainedPurchaseInput(value){
 const copy=structuredClone(value),freeze=input=>{if(input&&typeof input==='object'){for(const child of Object.values(input))freeze(child);Object.freeze(input);}return input;};
 return freeze(copy);
}
function createPurchaseWriteOwner(args,snapshot,offer,currentGeneration=false){
 const owner={session:null,form:$('modal-form'),snapshot,offer,campaign:state,baseline:JSON.stringify(state),revision:state.revision,epoch:campaignPublicationEpoch,editing:editingLossEpoch,generation:modalGeneration+(currentGeneration?0:1),worldId:snapshot.worldId,label:'Purchase: '+(args?.description||offer.description),tab,view,mapExpanded,cargoHoldOpen,pending:false,invalidated:false,publication:null,publicationDeferred:false};
 if(args)Object.defineProperties(owner,{args:{value:retainedPurchaseInput(args),enumerable:true},rounding:{value:retainedPurchaseInput(inputRounding),enumerable:true}});
 return owner;
}
function invalidatePurchaseWriteOperation(notify=true,owner=purchaseWriteOperation){
 if(!owner)return;
 owner.invalidated=true;owner.publicationDeferred=false;owner.session.cancelled=true;
 if(notify&&activeModal===owner.session&&$('modal').open){
  $('modal-error').textContent=campaignReloadRequired?campaignReloadMessage:'Campaign or editing ownership changed. Close and review the current purchase before continuing.';
  syncModalSubmit();
 }
}
function purchaseWriteOwnerCurrent(owner){
 return purchaseWriteOperation===owner&&!owner.invalidated&&!campaignReloadRequired&&store?.editable&&editingLossEpoch===owner.editing&&modalGeneration===owner.generation&&(owner.inline?(!activeModal&&owner.form===$('purchase-row-'+owner.offer.id)):modalCurrent(owner.session))&&tab===owner.tab&&view===owner.view&&mapExpanded===owner.mapExpanded&&cargoHoldOpen===owner.cargoHoldOpen&&state.actual===owner.worldId&&
  (owner.publication?state===owner.publication&&state.revision===owner.revision+1&&campaignPublicationEpoch===owner.epoch+1:state===owner.campaign&&state.revision===owner.revision&&campaignPublicationEpoch===owner.epoch&&state.snapshots.find(s=>s.id===owner.snapshot.id)===owner.snapshot&&owner.snapshot.offers.find(o=>o.id===owner.offer.id)===owner.offer&&JSON.stringify(state)===owner.baseline);
}
function restorePurchaseWriteControls(owner){
 if(activeModal!==owner.session||!$('modal').open||modalGeneration!==owner.generation)return;
 for(const [control,disabled]of owner.controls||[]){
  control.disabled=disabled;
  if(!purchaseWriteOwnerCurrent(owner))return;
 }
 // A known-unwritten retry reuses the accepted terms. Keep the visible inputs
 // fixed too; closing and reopening is the explicit way to edit a new attempt.
 if(owner.args)for(const control of owner.form.querySelectorAll('input,select,textarea')){
  if(control.tagName==='SELECT'||control.type==='checkbox')control.disabled=true;else control.readOnly=true;
  if(!purchaseWriteOwnerCurrent(owner))return;
 }
 const note=$('purchase-accepted-note');if(note&&owner.args)note.hidden=false;
 owner.controls=null;syncModalSubmit();
}
function purchaseWriteFailure(owner,error){
 // Recovery presentation is still part of this attempt. Control setters and
 // error reporters must not turn a known-unsaved result into an implicit retry.
 const recovering=owner.recovering;owner.recovering=true;
 try{return reportPurchaseWriteFailure(owner,error);}finally{owner.recovering=recovering;}
}
function reportPurchaseWriteFailure(owner,error){
 // A provider's committed classification must identify this expected save.
 // Missing or contradictory metadata cannot prove that this purchase saved.
 if(!owner.publication&&error?.code==='SAVE_COMMITTED_PUBLICATION_FAILED'&&!(error.committed===true&&error.revision===owner.revision+1))error=Error(error.message||'Purchase save outcome could not be confirmed.');
 if(owner.publication&&!(error?.code==='SAVE_COMMITTED_PUBLICATION_FAILED'&&error.committed===true&&error.revision===owner.publication.revision))error=new SaveCommittedPublicationError(owner.publication.revision,error);
 recordSaveDebugError(error,'purchase-save',owner);
 if(owner.inline)return inlinePurchaseFailure(owner,error);
 owner.pending=false;owner.publicationDeferred=false;owner.session.busy=false;
 const known=error?.code==='SAVE_NOT_COMMITTED'&&error.committed===false&&!owner.publication;
 if(known&&!owner.uiFailure){
  try{
   // A legitimate foreign publication retires only the obsolete review.
   if(!purchaseWriteOwnerCurrent(owner)){if(!owner.invalidated)invalidatePurchaseWriteOperation(true,owner);return false;}
   let unchanged=false,checked=false;try{unchanged=JSON.stringify(store.read())===owner.baseline;checked=true;}catch{/* Unreadable storage cannot authorize a retry. */}
   if(!purchaseWriteOwnerCurrent(owner))return false;
   if(!unchanged){
    const guidance='This purchase was not saved. '+(checked?'The saved campaign no longer matches this review.':'The saved campaign could not be checked.')+' Reload this page before reopening the purchase with current values.';
    owner.invalidated=true;owner.session.cancelled=true;owner.session.terminal=true;
    // Latch both guards before role callbacks or any fallible presentation.
    try{requireCampaignReload(error,guidance,'purchase-save');}catch{/* Guards already precede reporting. */}
    try{if(activeModal===owner.session&&$('modal').open)$('modal-error').textContent=guidance;message(guidance,true);}catch{/* Keep the retired review and reload guard. */}
    return false;
   }
   owner.session.awaitSave=false;restorePurchaseWriteControls(owner);
   if(!purchaseWriteOwnerCurrent(owner))return false;
   $('modal-error').textContent=error.message;return false;
  }catch(reportError){error=reportError;}
 }
 // Native close may detach before throwing; never reclaim a newer dialog.
 if(!activeModal&&$('modal').open&&modalGeneration===owner.closingGeneration)activeModal=owner.session;
 owner.invalidated=true;
 try{terminalModalSaveFailure(owner.session,error);}catch{/* Reload guards precede reporting. */}
 return false;
}
function finishPurchaseWrite(owner){
 if(owner.inline)return finishInlinePurchase(owner);
 const published=owner.publication;
 if(!published||published.revision!==owner.revision+1)throw Error('Purchase save completion did not publish the expected campaign.');
 owner.session.savedRevision=published.revision;
 if(!purchaseWriteOwnerCurrent(owner)){if(!owner.invalidated)invalidatePurchaseWriteOperation(true,owner);return false;}
 $('modal-error').textContent='';if(!purchaseWriteOwnerCurrent(owner))return false;
 syncMailCheck();if(!purchaseWriteOwnerCurrent(owner))return false;
 owner.publicationDeferred=false;owner.session.busy=false;owner.closingGeneration=modalGeneration+1;closeModal();
 const closedCurrent=()=>purchaseWriteOperation===owner&&state===published&&campaignPublicationEpoch===owner.epoch+1&&editingLossEpoch===owner.editing&&store?.editable&&!campaignReloadRequired&&tab===owner.tab&&view===owner.view&&mapExpanded===owner.mapExpanded&&cargoHoldOpen===owner.cargoHoldOpen&&!activeModal&&modalGeneration===owner.closingGeneration;
 if(!closedCurrent())return false;
 render();if(!closedCurrent())return false;
 message(owner.label+' saved.');return false;
}
function completePurchaseWrite(owner){
 if(owner.pending||owner.recovering)return false;
 if(!purchaseWriteOwnerCurrent(owner))throw new SaveNotCommittedError(Error('Campaign changed. Reopen this purchase before saving.'));
 owner.publication=null;owner.publicationDeferred=false;
 const fail=error=>purchaseWriteFailure(owner,error);
 const finish=()=>{
  try{return finishPurchaseWrite(owner);}catch(error){return fail(error);}
  finally{owner.pending=false;owner.publicationDeferred=false;owner.session.busy=false;}
 };
 let result;
 try{
  const previous=inputRounding;inputRounding=owner.rounding;
  try{result=act(owner.label,s=>S.buy(s,structuredClone(owner.args)),owner.revision,{announce:false,onPrepared:()=>{
   if(!purchaseWriteOwnerCurrent(owner))throw Error('Campaign changed. Reopen this purchase before saving.');
   if(JSON.stringify(store.read())!==owner.baseline)throw Error('The saved campaign changed. Reload before purchasing.');
   if(!purchaseWriteOwnerCurrent(owner))throw Error('Campaign changed. Reopen this purchase before saving.');
   owner.pending=true;purchaseWriteEpoch++;owner.session.awaitSave=true;owner.session.busy=true;
   owner.controls=new Map([...owner.form.querySelectorAll('input,select,textarea,button')].map(control=>[control,control.disabled]));
   for(const control of owner.controls.keys()){control.disabled=true;if(!purchaseWriteOwnerCurrent(owner))throw Error('Campaign changed. Reopen this purchase before saving.');}
   syncModalSubmit();
   if(!purchaseWriteOwnerCurrent(owner))throw Error('Campaign changed. Reopen this purchase before saving.');
  }});}finally{if(inputRounding===owner.rounding)inputRounding=previous;}
 }catch(error){return fail(error);}
 return result&&typeof result.then==='function'?Promise.resolve(result).then(finish,fail):finish();
}
// Existing fractional stock may be sold in full without creating an extra ton.
// Any other entered quantity still follows the whole-ton house rule.
// Inline sale drafts contain presentation only; the existing sale engine owns money and saves.
const inlineSaleDrafts=new Map();
function inlineSaleDraft(lot,quote){
 let d=inlineSaleDrafts.get(lot.id);
 if(!d||d.campaign!==state||d.quote!==quote){d={campaign:state,revision:state.revision,baseline:JSON.stringify(state),quote,quoteBytes:JSON.stringify(quote),fee:String(localBrokerFeePercent(state.snapshots.find(s=>s.id===quote?.buyerId)))};inlineSaleDrafts.set(lot.id,d);}
 return d;
}
function inlineSaleContext(lot,quote,d){
 const buyer=state.snapshots.find(s=>s.id===quote?.buyerId);
 if(!quote||!buyer||buyer.worldId!==state.actual||quote.revision!==state.revision||(state.cooldowns[buyer.party]||0)>state.hours)throw Error('Get a current buyer offer first.');
 return {buyer,lots:[lot],quotes:{[lot.id]:quote},context:ctx(state.actual),worldId:state.actual,party:buyer.party,revision:state.revision};
}
function inlineSalePreview(lot,quote,d,allowRoll=false){
 const context=inlineSaleContext(lot,quote,d),values=new Map([['qty_'+lot.id,saleQuantity(lot)],['price_'+lot.id,quote.unitPrice],['benchmark_'+lot.id,effectiveRetailValue(lot.commodity,lot.illegal)],['fee',d.fee],['taxRate',state.settings.tax?'':'0'],['reason','']]);
 const current=()=>d.campaign===state&&d.revision===state.revision&&currentQuote(lot.id)===quote&&JSON.stringify(quote)===d.quoteBytes&&JSON.stringify(state)===d.baseline;
 return saleReviewPreview(context,{get:k=>values.get(k)==null?'':String(values.get(k))},allowRoll,current);
}
function inlineSaleSummary(lot,quote,d){
 if(activeModal?.saleOwner?.accepted)return {error:Error('Finish or cancel the current sale review.'),text:'Finish or cancel the current sale review.'};
 const key=JSON.stringify([saleQuantity(lot),d.fee,saleTaxDice.get(quote?.buyerId+':'+state.revision)||[],JSON.stringify(quote),JSON.stringify(state)]);
 if(d.summaryKey===key)return d.summary;
 let result;
 try{const p=inlineSalePreview(lot,quote,d);result={preview:p,text:money(p.gross)+' gross · broker '+money(p.fee)+' · tax '+money(p.tax.amount)+' · profit adjustment '+money(p.lines.reduce((n,l)=>n+BigInt(l.adjustment),0n))+' = '+money(p.bankDelta)+' net'};}catch(error){result={error,text:error.message};}
 d.summaryKey=key;d.summary=result;return result;
}
function inlineSaleNet(result,quote){return !quote?'—':result.preview?money(result.preview.bankDelta)+' net':result.text;}
function inlineSaleControls(lot,quote){
 const d=inlineSaleDraft(lot,quote),buyer=state.snapshots.find(s=>s.id===quote?.buyerId),result=inlineSaleSummary(lot,quote,d),disabled=!store.editable||!!result.error;
 return `<td><div class="sale-inputs"><input name="quantity" data-sale-quantity="${esc(lot.id)}" aria-label="Sell quantity for ${esc(lot.description)}" type="number" min="0" max="${esc(lot.quantity)}" step="any" data-round="tons" data-round-exact="${esc(lot.quantity)}" value="${esc(saleQuantity(lot))}" ${!store.editable?'disabled':''}>${buyer?.options?.local?`<label title="Local broker commission percentage">Broker %<input name="fee" aria-label="Broker commission for ${esc(lot.description)}" type="number" min="0" max="100" step="any" value="${esc(d.fee)}" ${!store.editable?'disabled':''}></label>`:''}</div></td><td class="number"><span data-inline-sale-total aria-live="polite">${esc(inlineSaleNet(result,quote))}</span></td><td><div class="sale-actions">${btn('Sell','inline-sell',lot.id,true,'small').replace('<button','<button '+(disabled?'data-unavailable disabled':''))}${btn('Options','lot-sell',lot.id,true,'small')}${btn('Resolve tax dice','inline-sale-tax',lot.id,true,'small').replace('<button','<button '+(result.error?.code==='SALE_TAX_DICE_REQUIRED'?'':'hidden'))}</div><span class="help" role="status" data-inline-sale-error></span></td>`;
}
function updateInlineSale(row,allowRoll=false){
 if(!row||!store.editable||campaignReloadRequired||saleWriteOperation?.pending)return;
 const lot=state.lots.find(l=>l.id===row.dataset.inlineSale);if(!lot)return;
 const quote=currentQuote(lot.id),d=inlineSaleDraft(lot,quote);if(d.owner?.accepted)return;
 saleQuantity(lot);saleQuantities.set(lot.id,row.querySelector('[name="quantity"]').value);d.fee=row.querySelector('[name="fee"]')?.value??'0';
 if(allowRoll){try{inlineSalePreview(lot,quote,d,true);}catch(error){row.querySelector('[data-inline-sale-error]').textContent=error.message;}}
 const result=inlineSaleSummary(lot,quote,d);row.querySelector('[data-inline-sale-total]').textContent=inlineSaleNet(result,quote);
 row.querySelector('[data-action="inline-sell"]').disabled=!store.editable||!!result.error;
 row.querySelector('[data-action="inline-sale-tax"]').hidden=result.error?.code!=='SALE_TAX_DICE_REQUIRED';
}
function sellInline(id){
 if(activeModal||saleWriteOperation?.pending||purchaseWriteOperation?.pending||campaignReloadRequired||!store.editable)return false;
 const lot=state.lots.find(l=>l.id===id),quote=currentQuote(id),row=$('sale-row-'+id),d=inlineSaleDrafts.get(id);
 if(!lot||!row||!d||d.campaign!==state||d.quote!==quote||JSON.stringify(quote)!==d.quoteBytes||d.baseline!==JSON.stringify(state))throw Error('Campaign changed. Refresh the sale offer.');
 let owner=d.owner;
 if(!owner){
  const previous=inputRounding;inputRounding=[];
  try{normaliseFields(row);updateInlineSale(row);const context=inlineSaleContext(lot,quote,d),preview=inlineSalePreview(lot,quote,d);
   owner=createSaleWriteOwner({cancelled:false,busy:false},retainedPurchaseInput(preview),context.buyer,state.revision);
   Object.assign(owner,context,{inline:true,combined:true,accepted:true,form:row,draft:d,lotId:id,quote,quoteBytes:d.quoteBytes,baseline:d.baseline,rounding:retainedPurchaseInput(inputRounding)});d.owner=owner;
   for(const input of row.querySelectorAll('input'))input.readOnly=true;
  }catch(error){row.querySelector('[data-inline-sale-error]').textContent=error.message;return false;}finally{inputRounding=previous;}
 }
 return completeSaleWrite(owner);
}
function inlineSaleFailure(owner,error){
 owner.pending=false;owner.publicationDeferred=false;owner.session.busy=false;
 const known=error?.code==='SAVE_NOT_COMMITTED'&&error.committed===false&&!owner.publication;
 if(known&&saleWriteOwnerCurrent(owner)){
  let same=false;try{same=JSON.stringify(store.read())===owner.baseline;}catch{}
  if(same&&saleWriteOwnerCurrent(owner)){for(const [control,disabled]of owner.controls||[]){control.disabled=disabled;if(control.tagName==='INPUT')control.readOnly=true;}owner.controls=null;owner.selection=null;owner.form.querySelector('[data-inline-sale-error]').textContent=error.message+' Accepted terms are fixed; Sell retries the same sale. Reload to discard this attempt.';return false;}
 }
 owner.invalidated=true;owner.session.cancelled=true;requireCampaignReload(error,'Sale save outcome or campaign ownership changed. Reload before selling again.','sale-save');return false;
}
function finishInlineSale(owner){
 if(!saleWriteOwnerCurrent(owner))throw Error('Campaign changed during sale completion.');
 const published=owner.publication;if(!published||published.revision!==owner.revision+1)throw Error('Sale publication was not confirmed.');
 owner.pending=false;owner.publicationDeferred=false;owner.session.busy=false;
 selected.delete(owner.lotId);inlineSaleDrafts.delete(owner.lotId);render();
 if(state!==published||campaignReloadRequired||!store.editable)throw Error('Campaign changed during sale presentation.');message(owner.label+' saved.');return false;
}
function inlineSaleInfo(id){const lot=state.lots.find(l=>l.id===id),quote=currentQuote(id);if(!lot)return;if(!quote)return lotAudit(id);modal('Sale information · '+lot.description,auditFacts([['Lot ID',lot.id],['Lot description',lot.description],['Tons aboard',lot.quantity+' t'],['Cost basis',money(lot.basis)],['Entered sale quantity',saleQuantity(lot)+' t'],['Proceeds breakdown',inlineSaleSummary(lot,quote,inlineSaleDraft(lot,quote)).text]])+priceAudit(quote.audit,quote.unitPrice,lot.commodity,state.snapshots.find(s=>s.id===quote.buyerId))+tradeFootnotes(),null);}

function saleQuantityField(lot){
 const fractional=A.cmp(lot.quantity,up(lot.quantity))!==0;
 return field('qty_'+lot.id,'Tons to sell',saleQuantity(lot),'number',fractional?'min="0" max="'+esc(lot.quantity)+'" step="any" data-round="tons" data-round-label="Tons to sell" data-round-exact="'+esc(lot.quantity)+'"':'min="1" max="'+esc(lot.quantity)+'" step="1"',fractional?null:'tons')+(fractional?'<p class="help">The exact remaining '+esc(lot.quantity)+' t can be sold without rounding. Other new quantities round up to whole tons.</p>':'');
}
function prepareSaleFormLine(lot,buyer,context,quote,form){
 return prepareSaleLine({lot,buyer,context,quote,commodity:good(lot.commodity),pricing:pricingOptions(),creditStep:creditStep(state),core,values:{
  ban:form.get('ban_'+lot.id),price:form.get('price_'+lot.id),benchmark:form.get('benchmark_'+lot.id),quantity:form.get('qty_'+lot.id),taxRate:form.get('taxRate'),reason:form.get('reason')
 }},R);
}
// Sale confirmation owns only this write and its presentation. Existing quote
// and tax-dice caches still belong to the unchanged preparation/edit flow.
function createSaleWriteOwner(session,preview,buyer,revision){
 const owner={session,form:$('modal-form'),preview,campaign:state,revision,epoch:campaignPublicationEpoch,editing:editingLossEpoch,generation:modalGeneration,worldId:buyer.worldId,buyerId:buyer.id,party:buyer.party,label:'Sale to '+buyer.partyName,tab,view,selectedIds:[...selected],selection:null,selectionCleared:false,rounding:structuredClone(inputRounding),pending:false,invalidated:false,publication:null,publicationDeferred:false};
 session.saleOwner=owner;saleWriteOperation=owner;return owner;
}
function invalidateSaleWriteOperation(notify=true,owner=saleWriteOperation){
 if(!owner)return;
 owner.invalidated=true;owner.publicationDeferred=false;owner.session.cancelled=true;
 if(notify&&activeModal===owner.session&&$('modal').open){
  $('modal-error').textContent=campaignReloadRequired?campaignReloadMessage:'Campaign or editing ownership changed. Close and review the current sale before continuing.';
  syncModalSubmit();
 }
}
function saleWriteOwnerCurrent(owner){
 return (!owner.combined||owner.publication||JSON.stringify(state)===owner.baseline)&&saleWriteOperation===owner&&!owner.invalidated&&!campaignReloadRequired&&store?.editable&&editingLossEpoch===owner.editing&&modalGeneration===owner.generation&&(owner.inline?(!activeModal&&owner.form===$('sale-row-'+owner.lotId)&&(owner.publication||currentQuote(owner.lotId)===owner.quote&&JSON.stringify(owner.quote)===owner.quoteBytes)):modalCurrent(owner.session))&&tab===owner.tab&&view===owner.view&&state.actual===owner.worldId&&
  (!owner.selection||selected===owner.selection)&&(owner.selectionCleared?selected.size===0:selected.size===owner.selectedIds.length&&owner.selectedIds.every(id=>selected.has(id)))&&
  (owner.publication?state===owner.publication&&campaignPublicationEpoch===owner.epoch+1:state===owner.campaign&&state.revision===owner.revision&&campaignPublicationEpoch===owner.epoch);
}
function restoreSaleWriteControls(owner){
 if(activeModal!==owner.session||!$('modal').open||modalGeneration!==owner.generation)return;
 for(const [control,disabled]of owner.controls||[])control.disabled=disabled;
 owner.controls=null;syncModalSubmit();
}
function saleWriteFailure(owner,error){
 if(owner.publication&&!(error?.code==='SAVE_COMMITTED_PUBLICATION_FAILED'&&error.committed===true&&error.revision===owner.publication.revision))error=new SaveCommittedPublicationError(owner.publication.revision,error);
 recordSaveDebugError(error,'sale-save',owner);
 if(owner.inline)return inlineSaleFailure(owner,error);
 owner.pending=false;owner.publicationDeferred=false;owner.session.busy=false;
 // A foreign publication plus a typed prewrite rejection retires the old
 // review without declaring that legitimate external write a provider fault.
 const known=error?.code==='SAVE_NOT_COMMITTED'&&error.committed===false&&!owner.publication;
 if(known&&!owner.uiFailure){
  try{
   if(!saleWriteOwnerCurrent(owner)){if(!owner.invalidated)invalidateSaleWriteOperation(true,owner);return false;}
   owner.session.awaitSave=false;restoreSaleWriteControls(owner);
   if(!saleWriteOwnerCurrent(owner))return false;
   // Once known unsaved, ordinary renders may replace the unchanged Set. A
   // deliberate retry captures its new identity only after rechecking IDs.
   owner.selection=null;$('modal-error').textContent=error.message;return false;
  }catch(reportError){error=reportError;}
 }
 // A native close can detach the old session before throwing. Reclaim only
 // that exact failed close; terminal guards also survive a newer dialog.
 if(!activeModal&&$('modal').open&&modalGeneration===owner.closingGeneration)activeModal=owner.session;
 owner.invalidated=true;
 try{terminalModalSaveFailure(owner.session,error);}catch{/* Reload guards precede reporting. */}
 return false;
}
function finishSaleWrite(owner){
 if(owner.inline)return finishInlineSale(owner);
 const published=owner.publication;
 if(!published||published.revision!==owner.revision+1)throw Error('Sale save completion did not publish the expected campaign.');
 owner.session.savedRevision=published.revision;
 if(!saleWriteOwnerCurrent(owner)){if(!owner.invalidated)invalidateSaleWriteOperation(true,owner);return false;}
 // Clear only this review's retry error and selection. Every UI boundary can
 // yield ownership to newer presentation through a callback, so recheck it.
 $('modal-error').textContent='';if(!saleWriteOwnerCurrent(owner))return false;
 owner.selection.clear();owner.selectionCleared=true;if(!saleWriteOwnerCurrent(owner))return false;
 syncMailCheck();if(!saleWriteOwnerCurrent(owner))return false;
 owner.publicationDeferred=false;owner.session.busy=false;owner.closingGeneration=modalGeneration+1;closeModal();
 const closedCurrent=()=>saleWriteOperation===owner&&state===published&&campaignPublicationEpoch===owner.epoch+1&&editingLossEpoch===owner.editing&&store?.editable&&!campaignReloadRequired&&tab===owner.tab&&view===owner.view&&!activeModal&&modalGeneration===owner.closingGeneration;
 if(!closedCurrent())return false;
 render();if(!closedCurrent())return false;
 message(owner.label+' saved.');return false;
}
function completeSaleWrite(owner){
 if(owner.pending)return false;
 if(!saleWriteOwnerCurrent(owner))throw new SaveNotCommittedError(Error('Campaign changed. Reopen this sale before saving.'));
 owner.publication=null;owner.publicationDeferred=false;
 const fail=error=>saleWriteFailure(owner,error);
 const finish=()=>{
  try{return finishSaleWrite(owner);}catch(error){return fail(error);}
  finally{owner.pending=false;owner.publicationDeferred=false;owner.session.busy=false;}
 };
 let result;
 try{
  const previous=inputRounding;inputRounding=owner.rounding;
  try{result=act(owner.label,s=>S.sell(s,owner.preview,owner.worldId,owner.party),owner.revision,{announce:false,onPrepared:()=>{
   if(!saleWriteOwnerCurrent(owner))throw Error('Campaign changed. Reopen this sale before saving.');
   if(owner.inline&&JSON.stringify(store.read())!==owner.baseline)throw Error('The saved campaign changed. Reload before selling.');
   owner.pending=true;owner.selection=selected;saleWriteEpoch++;owner.session.awaitSave=true;owner.session.busy=true;
   owner.controls=new Map([...owner.form.querySelectorAll('input,select,textarea,button')].map(control=>[control,control.disabled]));
   for(const control of owner.controls.keys())control.disabled=true;
   syncModalSubmit();
  }});}finally{if(inputRounding===owner.rounding)inputRounding=previous;}
 }catch(error){return fail(error);}
 return result&&typeof result.then==='function'?Promise.resolve(result).then(finish,fail):finish();
}
function saleForm(buyer,draft=null,contactSearchGuard=null,offersOnly=false){
 if(contactSearchGuard&&!contactSearchGuard())return false;
 if(cargoRemoval.pending||plannedRouteBusy()||clearRouteBusy()||accountsBusy()||saleWriteOperation?.pending||contactSearchWriteOperation?.pending||passengerWriteOperation?.pending||contractLifecycleWriteOperation?.pending||contractOfferWriteOperation?.pending)return false;
 if(!offersOnly&&!selected.size)throw Error('Select at least one cargo lot');S.assertWorld(state,buyer.worldId);
 const c=ctx(state.actual),lots=state.lots.filter(l=>offersOnly?A.cmp(l.quantity,0)>0&&(!l.illegal||buyer.criminal):selected.has(l.id)),quotes={};
 if(lots.some(l=>l.illegal)&&!buyer.criminal)throw Error('Illegal cargo needs a black-market buyer.');
 for(const l of lots){if(contactSearchGuard&&!contactSearchGuard())return false;try{const previous=currentQuote(l.id);quotes[l.id]=previous?.buyerId===buyer.id?previous:R.quote(good(l.commodity),c,{...buyer.options,criminalMarket:!!buyer.criminal,creditStep:creditStep(state),side:'sell',...pricingOptions(l.illegal)},core);}catch(e){quotes[l.id]={unitPrice:'0',audit:{manualRequired:true,reason:e.message}};}}
 if(contactSearchGuard&&!contactSearchGuard())return false;
 for(const l of lots)saleQuotes.set(l.id,{...quotes[l.id],worldId:state.actual,revision:state.revision,buyerId:buyer.id});render();
 if(offersOnly)return true;
 if(contactSearchGuard&&!contactSearchGuard())return false;
 let owner;const opened=modal('Review sale — '+buyer.partyName,`<div class="sale-review"><div class="toolbar">${btn('Find another buyer','buyer-search','',true)}${btn('Reject offer','reject',buyer.id,true)}</div><p class="help">One buyer: ${esc(buyer.partyName)}. Only these ${lots.length} selected lots enter this batch, including selected lots hidden by cargo search. Edit quantities below; Commit Sale saves the entire valid batch once. Cancel keeps the offer; Reject blocks this buyer for 30 days.</p>${saleReviewTable(['Cargo / lot','Held','Sell quantity','Retail / sale percentage','Offer / ton'],lots.map(l=>`<tr><td>${esc(l.description)}<div class="help">Lot ${esc(l.id)} · Paid ${historicalPurchase(l).percent==null?'Not recorded':esc(historicalPurchase(l).percent)+'% retail'}</div>${tradeComplicationFlag(quotes[l.id].audit,true)}</td><td class="number">${esc(l.quantity)} t</td><td>${saleQuantityField(l)}</td><td class="number">${retail(l.commodity,l.illegal)}<div class="help">${quotes[l.id].audit?.percent==null?'Sale % not recorded':esc(quotes[l.id].audit.percent)+'% retail (quoted)'}</div></td><td class="number">${money(quotes[l.id].unitPrice)}</td></tr>`))}<div class="split">${buyer.options.local?field('fee','Broker commission — %',localBrokerFeePercent(buyer),'number','min="0" max="100" step="any"'):'<input type="hidden" name="fee" value="0">'}</div><details><summary>GM adjustments</summary>${lots.map(l=>`<details><summary>Referee options for this lot — ${esc(l.description)}</summary><div class="split">${field('price_'+l.id,'Sale price / ton — Cr',quotes[l.id].unitPrice,'text','','credits')}${field('benchmark_'+l.id,'Normal market value / ton — Cr',effectiveRetailValue(l.commodity,l.illegal)??'','text','','credits')}${field('ban_'+l.id,'Local ban Law Level (blank if not applicable)','')}</div><p class="help">Remaining all-in cost basis: ${money(l.basis)}. Local bans and manual prices need GM reasons.</p></details>`).join('')}${field('taxRate','GM tax rate — % (blank uses automatic setting)',state.settings.tax?'':'0','number','min="0" max="100" step="any"')}${field('reason','Reason for manual price / benchmark / tax overrides','')}<p class="help">Automatic Merchant Prince tax is ${state.settings.tax?'ON':'OFF: defaults to zero; a deliberate GM percentage applies only to this sale'}. Manual percentages require a reason. Existing broker fees remain separate.</p></details><div id="sale-live-preview" class="preview" role="status" aria-live="polite"></div><p id="sale-review-error" role="alert"></p><div id="sale-tax-action" hidden>${btn('Resolve required tax dice','sale-tax-roll','',true)}<p class="help">The published government/bracket rate requires dice. Resolve them explicitly before committing. Edits reuse recorded dice; additional required dice need this action again.</p></div><p id="sale-accepted-note" class="help" hidden>Accepted sale terms are fixed for this save attempt. Retry uses these quantities, prices, fees and reviewed dice. Close and reopen to change them.</p>${tradeFootnotes()}<p class="help">One batch, one save and one Undo. Historical purchase cost is not debited again.</p></div>`,f=>{acceptSaleReview(owner,f);return completeSaleWrite(owner);},'COMMIT SALE',true,{saveName:'Sale',saveContext:'sale-save',contactSearchGuard});
 if(opened===false)return false;
 owner=createSaleWriteOwner(activeModal,null,buyer,state.revision);Object.assign(owner,{buyer,lots,quotes,context:c,combined:true,accepted:false,baseline:JSON.stringify(state)});
 if(draft)for(const [name,value]of draft){const el=owner.form.elements.namedItem(name);if(el)el.value=value;}
 for(const region of owner.form.querySelectorAll('.scroll')){region.tabIndex=0;region.setAttribute('role','region');region.setAttribute('aria-label','Sale detail table; scroll horizontally for all columns');}
 editSale=()=>{if(owner.accepted||owner.pending||!saleWriteOwnerCurrent(owner))return false;return saleForm(buyer,new FormData(owner.form));};
 updateSaleReview();return false;
}
function saleReviewPreview(owner,f,allowRoll=false,isCurrent=()=>saleWriteOwnerCurrent(owner)){
 if(!isCurrent())throw Error('Campaign changed. Reopen this sale before saving.');
 const raw=(f.get('taxRate')||'').trim(),manual=raw===''||!state.settings.tax&&Number(raw)===0?null:Number(raw);
 const values={get:name=>{if(name==='taxRate'&&manual===null)return null;const raw=f.get(name);return /^(price_|benchmark_)/.test(name)&&raw!==null&&String(raw).trim()!==''?normalizeAmount(raw,{unit:'credits',creditStep:creditStep(state)}).value:raw;}};
 const lines=owner.lots.map(l=>{const line=prepareSaleFormLine(l,owner.buyer,owner.context,owner.quotes[l.id],values);line.quantity=normalizeAmount(line.quantity,{unit:'tons',exactRemainder:l.quantity}).value;return line;});
 const key=owner.buyer.id+':'+owner.revision,dice=saleTaxDice.get(key)||[];let index=0;
 const p=R.salePreview(state.lots,lines,{creditStep:creditStep(state),percent:state.settings.profit,feePercent:localBrokerFeePercent(owner.buyer,f.get('fee')),government:owner.context.uwp.government===null?'?':core.uwp.numericAlphabet[owner.context.uwp.government],criminal:owner.buyer.criminal,taxEnabled:state.settings.tax,manualTaxRate:manual},core,mp,()=>{if(!isCurrent())throw Error('Campaign changed. Reopen this sale.');if(dice[index]===undefined){if(!allowRoll){const e=Error('Resolve the required tax dice before committing this sale.');e.code='SALE_TAX_DICE_REQUIRED';throw e;}dice[index]=R.die();saleTaxDice.set(key,dice);}return dice[index++];});
 p.tax.provenance=manual!==null?'GM percentage override':state.settings.tax?(owner.buyer.criminal?'Existing criminal-market exemption (house rule)':'Merchant Prince government / taxable-profit table'):'Automatic taxes off; zero tax';
 S.sell(structuredClone(state),p,owner.worldId,owner.party);return p;
}
function updateSaleReview(allowRoll=false){
 const owner=saleWriteOperation;if(!owner?.combined||owner.pending||owner.accepted||owner.session!==activeModal)return;
 const target=$('sale-live-preview');if(!target)return;
 try{
  const p=saleReviewPreview(owner,new FormData(owner.form),allowRoll);owner.preview=p;previewSale={...p,worldId:state.actual,party:owner.party,revision:owner.revision};
  const sold=p.lines.reduce((n,l)=>A.add(n,l.quantity),A.rat(0)),used=S.used(state),after=A.sub(used,sold);
  const actualPercent=l=>l.audit?.basePrice!=null&&A.cmp(l.audit.basePrice,0)>0?A.decimal(A.mul(A.div(l.unitPrice,l.audit.basePrice),100))+'%':'Not recorded';
  target.innerHTML=saleReviewTable(['Cargo','Tons','Cost basis','Offer / ton','Sale % retail','Gross','Net proceeds','Profit / loss'],p.lines.map(l=>`<tr><td>${esc(l.description)}</td><td class="number">${esc(l.quantity)}</td><td class="number">${money(l.basis)}</td><td class="number">${money(l.unitPrice)}</td><td class="number">${esc(actualPercent(l))}</td><td class="number">${money(l.gross)}</td><td class="number">${money(l.bankDelta)}</td><td class="number">${money(l.adjusted)}</td></tr>`))+auditFacts([['Gross sale',money(p.gross)],['Broker fees',money(p.fee)],['Tax — '+p.tax.rate+'%',money(p.tax.amount)],['Tax source',p.tax.provenance],['Profit adjustment — '+state.settings.profit+'% of positive profit retained',money(p.lines.reduce((n,l)=>n+BigInt(l.adjustment),0n))],['Net proceeds / bank credit',money(p.bankDelta)],['Bank before',money(state.bank)],['Bank after sale',money(BigInt(state.bank)+BigInt(p.bankDelta))],['Cargo before / capacity',A.decimal(used)+' / '+state.ship.capacity+' t · '+A.decimal(A.sub(state.ship.capacity,used))+' t free'],['Cargo after / capacity',A.decimal(after)+' / '+state.ship.capacity+' t · '+A.decimal(A.sub(state.ship.capacity,after))+' t free']])+`<details><summary>Price rolls and modifiers</summary>${p.lines.map(l=>'<h3>'+esc(l.description)+'</h3>'+priceAudit(l.audit,l.unitPrice,owner.lots.find(x=>x.id===l.lotId).commodity,owner.buyer)).join('')}</details>`+(state.settings.tax||p.tax.manual?'<details><summary>Tax calculation '+ruleInfo('tax')+'</summary>'+auditFacts([['Tax source',p.tax.provenance],['Government code',p.options.government],['Taxable profit against normal market value',money(A.decimal(A.rat(p.tax.taxable.numerator,p.tax.taxable.denominator)))],['Tax-rate dice',p.tax.dice?p.tax.dice.dice.join(' + ')+' = '+p.tax.dice.total:'No tax dice used'],['GM reason',p.lines[0]?.audit.overrideReason||'Not applicable']])+'</details>':'');
  if(!saleWriteOwnerCurrent(owner))return;$('sale-review-error').textContent='';if(!saleWriteOwnerCurrent(owner))return;$('sale-tax-action').hidden=true;if(!saleWriteOwnerCurrent(owner))return;owner.reviewInvalid=false;
 }catch(error){if(!saleWriteOwnerCurrent(owner))return;owner.preview=null;previewSale=null;owner.reviewInvalid=true;target.textContent='Sale preview unavailable. No cargo or bank changes have been made.';$('sale-review-error').textContent=error.message;$('sale-tax-action').hidden=error.code!=='SALE_TAX_DICE_REQUIRED';}
 syncModalSubmit();
}
function acceptSaleReview(owner,f){
 if(owner.accepted)return;
 try{
  const p=saleReviewPreview(owner,f);owner.preview=retainedPurchaseInput(p);owner.rounding=retainedPurchaseInput(inputRounding);owner.accepted=true;
  for(const control of owner.form.querySelectorAll('input,select,textarea')){if(!saleWriteOwnerCurrent(owner))throw Error('Campaign changed. Reopen this sale.');if(control.tagName==='SELECT'||control.type==='checkbox')control.disabled=true;else control.readOnly=true;}
  if(!saleWriteOwnerCurrent(owner))throw Error('Campaign changed. Reopen this sale.');if($('sale-accepted-note'))$('sale-accepted-note').hidden=false;
 }catch(error){throw new SaveNotCommittedError(error);}
}
function beginSale(offersOnly=false){if(cargoRemoval.pending||plannedRouteBusy()||clearRouteBusy()||accountsBusy()||saleWriteOperation?.pending||contactSearchWriteOperation?.pending||passengerWriteOperation?.pending||contractLifecycleWriteOperation?.pending||contractOfferWriteOperation?.pending)return false;if(actual()?.emptySpace)throw Error('No local market or supplies in empty space. Continue to a world first.');if(!offersOnly&&!selected.size)throw Error('Select cargo first');const buyers=state.snapshots.filter(s=>s.kind==='buyer'&&s.worldId===state.actual&&s.success&&(state.cooldowns[s.party]||0)<=state.hours);if(!buyers.length){searchDialog('buyer');return;}if(buyers.length===1){saleForm(buyers[0],null,null,offersOnly);return;}modal('Choose a buyer',`${select('buyer','Previous buyer',buyers.map(b=>[b.id,b.partyName+' · hour '+b.hours]),buyers.at(-1).id)}<p class="help">Previously found buyers remain usable unless rejected. Existing offers retain their prices while the campaign is unchanged.</p>${btn('Find another buyer','buyer-search','',true)}`,f=>{const chooser=activeModal,current=()=>modalCurrent(chooser);const generated=saleForm(buyers.find(b=>b.id===f.get('buyer')),null,current,offersOnly);return offersOnly&&generated===true&&current();},'Negotiate sale');}
function reject(snapId){const snap=state.snapshots.find(s=>s.id===snapId);modal('Reject this deal?',`<p>${esc(snap.partyName)} will be unavailable for 30 days (720 hours). Browsing away does not trigger this restriction.</p>`,()=>act('Rejected '+snap.partyName,s=>{s.cooldowns[snap.party]=s.hours+720;}),'Reject deal');}
const refereeTypes=[['trade','Trade Goods'],['freight','Freight'],['mail','Mail'],['passenger','Passengers'],['other','Other']];
function refereeTypeField(type){return select('refereeType','Type',refereeTypes.map(([key,label])=>[key,key==='trade'?'Standard commodity (catalog)':key==='other'?'Other (custom item)':label]),type);}
function mountRefereeType(){const input=$('modal-form').elements.namedItem('refereeType');if(input)input.addEventListener('change',safely(()=>{if(input.isConnected&&!activeModal?.busy)return existingLot(input.value);}));}
function cargoEntryFields(lot=null){
 const paid=lot?purchaseFacts(lot).unitPrice:'0';
 return select('commodity','Commodity',core.commodities.map(g=>[g.id,g.name]),lot?.commodity??'11').replace('<select','<select '+(lot?'disabled':''))+field('description','Description'+(lot?'':' (optional)'),lot?.description??'','text',lot?'required':'')+'<div class="split">'+field('quantity',lot?'Tons aboard':'Whole tons aboard',lot?.quantity??'1',lot?'text':'number',lot?'':'min="1" step="1" required',lot?'tons':null)+(paid===null?'<p class="field">Price paid / ton<span>Not recorded</span></p>':field('purchasePrice',lot?'Recorded price paid / ton · Cr':'Price paid / ton · Cr (0 = free)',paid,'number','min="0" step="1" '+(lot?'readonly':'required')))+'</div>'+(lot?'<p class="help">Commodity and original price stay with this lot. Edit its description, quantity or remaining costs; use Add cargo for a different commodity.</p>':'<p class="help">Already-owned goods: the bank balance stays unchanged.</p>')+'<div id="cargo-entry-preview" role="status" aria-live="polite"></div>';
}
function updateCargoEntryPreview(){
 const target=$('cargo-entry-preview');if(!target)return;const form=$('modal-form'),owner=contractLifecycleWriteOperation;if(!owner||owner.pending||owner.args)return;
 try{const commodity=form.elements.namedItem('commodity').value,quantity=form.elements.namedItem('quantity').value,paid=form.elements.namedItem('purchasePrice')?.value,lot=owner.cargoId&&state.lots.find(l=>l.id===owner.cargoId),base=effectiveRetailValue(commodity,lot?.illegal??form.elements.namedItem('illegal')?.checked),facts=purchaseFacts({audit:{price:{unitPrice:paid,audit:{basePrice:base}}}});
 target.innerHTML=auditFacts([['Current retail / ton',base==null?'Referee-defined':money(base)],['Paid / retail · derived',facts.percent??'Not recorded'],[lot?'Price × tons · reference':'Goods total',paid==null?'Not recorded':money(A.decimal(A.mul(quantity,paid)))]])+(lot?'<p class="help">Price × tons is a reference from the original quote; remaining costs stay in More details.</p>':'');
 }catch(error){target.textContent=error.message;}
}
function existingLot(type='trade',otherId=null){
 if(cargoRemoval.pending||plannedRouteBusy()||clearRouteBusy()||accountsBusy()||expenseServices.committing()||settingsOperation?.pending||worldWriteOperation?.pending||timeWriteOperation?.pending||saleWriteOperation?.pending||purchaseWriteOperation?.pending||passengerWriteOperation?.pending||contractLifecycleWriteOperation?.pending||contractOfferWriteOperation?.pending||contactSearchWriteOperation?.pending||insuranceWriteOperation?.pending)return false;
 if(!refereeTypes.some(([key])=>key===type))type='trade';
 if(type==='freight'||type==='mail')return manualContract(type,true);
 if(type==='passenger'){const opened=passengers.manual('',{header:refereeTypeField(type)});mountRefereeType();return opened;}
 const item=otherId&&(state.otherCargo??[]).find(x=>x.id===otherId);if(otherId&&!item)throw Error('Other cargo no longer aboard.');
 const owner=createContractLifecycleWriteOwner('manual');owner.label=item?'Other cargo adjusted':type==='other'?'Other cargo added':'Referee trade cargo added';owner.saveName=owner.label;owner.annotateRounding=false;owner.debugAction=item?'cargo-correct':'cargo-add';owner.cargoId=item?.id;owner.cargoKind='other';
 const body=()=>'<p class="help">Record cargo already aboard. Choose a standard catalog commodity or Other for a custom item. This adds no supplier stock and does not debit the bank.</p>'+refereeTypeField(type)+(type==='trade'?cargoEntryFields():field('description','Item / description',item?.description??'','text','required')+'<div class="split">'+field('quantity','Whole tons aboard',item?.quantity??'1','number','min="1" step="1" required')+field('saleValue','Sale value — whole lot (Cr, optional)',item?.saleValue??'','number','min="0" step="1"')+'</div><p class="help">Leave sale value blank if unknown. Bank balance stays unchanged.</p>')+'<details><summary>More details</summary>'+field('reason','Acquisition / adjustment note',item?'Cargo correction':'Cargo already aboard','text','required')+(type==='trade'?field('acquisitionWorld','Acquired at (optional; blank = not recorded)','','text','maxlength="200"')+field('acquisitionDate','Acquisition date (optional; day-year, e.g. 001-1105)','','text')+check('illegal','Illegal cargo'):'')+'<p class="help">Added to the record at '+esc(actual()?.name??'current world')+' on '+esc(displayDate(state.dateLabel,state.hours))+'.</p></details>'+(item?'<div class="cargo-delete-action">'+btn('Delete cargo','other-delete',item.id,true,'danger')+'</div>':'');
 const opened=openContractLifecycleWriteModal(owner,item?'Edit Other cargo':'Add cargo',body,f=>completeContractLifecycleWrite(owner,f,()=>({input:{commodity:f.get('commodity'),description:f.get('description')?.trim()||(type==='trade'?good(f.get('commodity'))?.name:''),quantity:f.get('quantity'),purchasePrice:f.get('purchasePrice'),acquisitionWorld:f.get('acquisitionWorld'),acquisitionDate:f.get('acquisitionDate'),saleValue:f.get('saleValue'),reason:f.get('reason'),illegal:f.has('illegal')}}),(n,args)=>{if(type==='trade')S.addRefereeTradeCargo(n,args.input);else if(item)S.adjustOtherCargo(n,item.id,args.input);else S.addOtherCargo(n,args.input);}),item?'Confirm adjustment':'Add aboard');
 mountRefereeType();updateCargoEntryPreview();return opened;
}
function sellOther(id){
 if(cargoRemoval.pending||plannedRouteBusy()||clearRouteBusy()||accountsBusy()||expenseServices.committing()||settingsOperation?.pending||worldWriteOperation?.pending||timeWriteOperation?.pending||saleWriteOperation?.pending||purchaseWriteOperation?.pending||passengerWriteOperation?.pending||contractLifecycleWriteOperation?.pending||contractOfferWriteOperation?.pending||contactSearchWriteOperation?.pending||insuranceWriteOperation?.pending)return false;
 const item=(state.otherCargo??[]).find(x=>x.id===id);if(!item)throw Error('Other cargo no longer aboard.');
 const owner=createContractLifecycleWriteOwner('manual');owner.label='Other cargo sold';owner.saveName='Other whole-lot sale';owner.annotateRounding=false;owner.debugAction='sale-save';
 return openContractLifecycleWriteModal(owner,'Confirm whole-lot sale',()=>auditFacts([['Item',item.description],['Cargo space released',item.quantity+' t'],['Sale quantity','Entire lot']])+field('saleValue','Sale value — whole lot (Cr)',item.saleValue??'','number','min="0" step="1" required')+'<p class="help">'+(item.saleValue===undefined?'No sale value is recorded. Enter an explicit total, or 0 for a free transfer. ':'')+'Confirmation removes this whole lot and credits only this total. No commodity price roll, fee, tax or speculative profit calculation is applied.</p>',f=>completeContractLifecycleWrite(owner,f,()=>({id,value:f.get('saleValue')}),(n,args)=>S.sellOtherCargo(n,args.id,args.value)),'Confirm whole-lot sale');
}
function correctCargo(id){
 if(cargoRemoval.pending||plannedRouteBusy()||clearRouteBusy()||accountsBusy()||expenseServices.committing()||settingsOperation?.pending||worldWriteOperation?.pending||timeWriteOperation?.pending||saleWriteOperation?.pending||purchaseWriteOperation?.pending||passengerWriteOperation?.pending||contractLifecycleWriteOperation?.pending||contractOfferWriteOperation?.pending||contactSearchWriteOperation?.pending||insuranceWriteOperation?.pending)return false;
 const l=state.lots.find(l=>l.id===id);if(!l)throw Error('Cargo no longer aboard.');
 const owner=createContractLifecycleWriteOwner('manual');owner.label='Cargo correction';owner.saveName='Cargo correction';owner.debugAction='cargo-correct';owner.cargoId=id;owner.cargoKind='trade';
 const opened=openContractLifecycleWriteModal(owner,'Edit cargo · '+l.description,()=>cargoEntryFields(l)+`<details><summary>More details</summary><p class="help">The original purchase quote is kept as history. Correct remaining recorded costs below only when needed; no cash is charged or refunded.</p><div class="split">${field('basis','Remaining total cost · Cr (including fees)',l.basis,'text','','credits')}${field('goods','Remaining goods cost · Cr',l.goodsValue,'text','','credits')}</div>${field('reason','Reason for change','Cargo correction','text','required')}</details><div class="cargo-delete-action">${btn('Delete cargo','lot-delete',id,true,'danger')}<p class="help">Delete this lot without a sale or payment. A separate confirmation follows.</p></div>`,f=>completeContractLifecycleWrite(owner,f,()=>({id,quantity:f.get('quantity'),basis:f.get('basis'),goods:f.get('goods'),description:f.get('description'),reason:f.get('reason')}),(s,args)=>{
  S.correctLot(s,args.id,args.quantity,args.basis,args.goods,args.reason);const lot=s.lots.find(x=>x.id===args.id);if(lot){lot.description=args.description;s.events.at(-1).after=structuredClone(lot);}
 }),'Save');updateCargoEntryPreview();return opened;
}
function deleteCargo(id,kind='trade'){
 const previous=contractLifecycleWriteOperation;if(!previous||previous.pending||previous.args||previous.cargoId!==id||previous.cargoKind!==kind||!contractLifecycleWriteOwnerCurrent(previous))return false;
 const l=(kind==='other'?state.otherCargo??[]:state.lots).find(l=>l.id===id);if(!l)throw Error('Cargo no longer aboard.');
 const owner=createContractLifecycleWriteOwner('manual');owner.label='Cargo deleted';owner.saveName='Delete cargo';owner.debugAction='cargo-correct';owner.annotateRounding=false;
 return openContractLifecycleWriteModal(owner,'Delete cargo?',()=>`<p>Remove the entire <strong>${esc(l.description)}</strong> lot (${esc(l.quantity)} t)?</p>${auditFacts([...(kind==='trade'?[['Recorded cost written off',money(l.basis)]]:[]),['Bank change','Cr 0']])}<p>Only this lot is removed. No sale, proceeds or insurance claim is recorded. History and Undo retain the original lot. Unsaved edits are discarded.</p>${field('reason','Reason for deletion','Cargo removed by referee','text','required')}`,f=>completeContractLifecycleWrite(owner,f,()=>({id,reason:f.get('reason')}),(s,args)=>kind==='other'?S.deleteOtherCargo(s,args.id,args.reason):S.correctLot(s,args.id,'0','0','0',args.reason)),'Delete this cargo');
}
function claimForm(id){if(insuranceWriteOperation?.pending)return false;const p=state.policies.find(p=>p.id===id);if(!p)throw Error('Policy no longer exists');const context=captureInsuranceContext(p.lotId,id),owner=createInsuranceWriteOwner('claim',null,context);openInsuranceWriteModal(owner,'Record insured loss',()=>`<p class="help">Remaining insured cargo: ${esc(p.remainingQuantity)} t; goods value ${money(p.remainingValue)}. Coverage ${esc(p.coverage)}%.</p>${field('quantity','Lost insured tons','1','text',A.cmp(p.remainingQuantity,up(p.remainingQuantity))?'data-round-exempt':'',A.cmp(p.remainingQuantity,up(p.remainingQuantity))?null:'tons')}${field('reason','Loss / evidence description','')}${check('approved','Referee has approved this loss and claim')}`,f=>{if(!insuranceWriteOwnerCurrent(owner))throw new SaveNotCommittedError(Error('Campaign changed. Reopen the insurance terms before saving.'));const args={policyId:id,quantity:f.get('quantity'),reason:f.get('reason'),approved:f.has('approved')};const test=structuredClone(state);S.claim(test,args);const result=test.policies.find(p=>p.id===id).claims.at(-1);if(!insuranceWriteOwnerCurrent(owner))return false;const review=createInsuranceWriteOwner('claim',args,context);openInsuranceWriteModal(review,'Confirm loss and claim',()=>`<div class="preview"><dl><dt>Cargo removed</dt><dd>${esc(result.quantity)} t</dd><dt>Cost written off</dt><dd>${money(result.basisWrittenOff)}</dd><dt>Claim payout</dt><dd class="total">${money(result.payout)}</dd></dl></div><p class="help">Tax and profit reduction do not apply. This removes the lost cargo and records the payout together.</p>`,()=>completeInsuranceWrite(review),'Commit loss & claim',{retainRounding:true});return false;},'Preview claim');}
function insuranceAmendmentForm(f){return {mode:f.get('mode'),adjustment:f.get('adjustment'),reason:f.get('reason'),...(f.has('approved')?{approved:f.get('approved')}:{})};}
function amendPolicy(id){
 if(insuranceWriteOperation?.pending)return false;
 const p=state.policies.find(p=>p.id===id);if(!p)throw Error('Policy no longer exists');
 const context=captureInsuranceContext(p.lotId,id),owner=createInsuranceWriteOwner('amend',null,context);
 openInsuranceWriteModal(owner,'Amend insurance policy',()=>`${select('mode','Action',[['amend','Cover current remaining planned route'],['close','Close remaining coverage']], 'amend')}${field('adjustment','Premium adjustment · Cr (negative = refund)','0','text','','credits')}${field('reason','Amendment reason','')}${check('approved','Referee approves the amended terms')}<p class="help">Original terms stay in the audit. Premium adjustments change both the bank and remaining lot cost basis.</p>`,f=>{
  if(!insuranceWriteOwnerCurrent(owner))throw new SaveNotCommittedError(Error('Campaign changed. Reopen the insurance terms before saving.'));
  if(owner.args&&JSON.stringify(insuranceAmendmentForm(f))!==JSON.stringify(owner.args.form)){owner.retiredReason='Accepted insurance terms changed. Close and reopen the policy to review those changes before saving.';invalidateInsuranceWriteOperation(true,owner);return false;}
  if(!owner.args){
   if(!f.has('approved')||!f.get('reason').trim())throw new SaveNotCommittedError(Error('Referee approval and reason required'));
   const adjustment=A.credit(f.get('adjustment')),route=state.route.slice(state.routeIndex);
   if(f.get('mode')==='amend'&&route.length<2)throw new SaveNotCommittedError(Error('Plan a remaining route first'));
   acceptInsuranceWriteInput(owner,{id,adjustment,route,form:insuranceAmendmentForm(f)});
  }
  return completeInsuranceWrite(owner);
 });
}
function mailRollFields(){
 return '<details><summary>Manual mail rolls (optional)</summary><div class="split">'+field('mailAvailability','Mail availability · 2D total (blank rolls automatically)','','number','min="2" max="12" step="1"')+field('mailContainers','Mail containers · 1D roll (blank rolls automatically)','','number','min="1" max="6" step="1"')+'</div><p class="help">These are separate rolls. The container die is used only when mail is available. Entered totals are recorded as manual rolls.</p></details>';
}
// Freight/mail offers are session-only. A saved audit is evidence, never an
// actionable draft: publication of these accepted terms belongs to this caller.
function retainedContractOfferInput(value){
 const copy=structuredClone(value),freeze=input=>{if(input&&typeof input==='object'){for(const child of Object.values(input))freeze(child);Object.freeze(input);}return input;};
 return freeze(copy);
}
function captureContractOfferContext(){
 return {campaign:state,baseline:JSON.stringify(state),revision:state.revision,epoch:campaignPublicationEpoch,editing:editingLossEpoch,worldId:state.actual,tab,view,mapExpanded,cargoHoldOpen,drafts:[...contractDrafts],draftBaseline:JSON.stringify(contractDrafts),check:mailCheck,checkBaseline:JSON.stringify(mailCheck)};
}
function contractOfferPresentationCurrent(owner,completed=false){
 const drafts=completed?owner.publishedDrafts:owner.drafts,check=completed?owner.publishedCheck:owner.check;
 return tab===(completed&&owner.kind!=='edit'?'Contracts':owner.tab)&&view===owner.view&&mapExpanded===owner.mapExpanded&&cargoHoldOpen===owner.cargoHoldOpen&&contractDrafts.length===drafts.length&&drafts.every((draft,i)=>contractDrafts[i]===draft)&&JSON.stringify(contractDrafts)===(completed?owner.publishedDraftBaseline:owner.draftBaseline)&&mailCheck===check&&JSON.stringify(mailCheck)===(completed?owner.publishedCheckBaseline:owner.checkBaseline);
}
function contractOfferWriteContextCurrent(owner){
 return !owner.invalidated&&!campaignReloadRequired&&store?.editable&&editingLossEpoch===owner.editing&&contractOfferPresentationCurrent(owner)&&state.actual===owner.worldId&&state===owner.campaign&&state.revision===owner.revision&&campaignPublicationEpoch===owner.epoch&&JSON.stringify(state)===owner.baseline;
}
function createContractOfferWriteOwner(kind){
 const context=captureContractOfferContext(),owner={...context,kind,session:null,form:$('modal-form'),entrySession:activeModal,generation:modalGeneration+1,label:kind==='edit'?'Contract offer edited':kind==='mail'?'Mail check':'Contract search',pending:false,recovering:false,constructing:true,retired:false,invalidated:false,publication:null,publicationDeferred:false};
 // Claim the preparation before the first roll/markup callback. A newer entry
 // can replace this intent without letting the older constructor resume.
 contractOfferWriteOperation=owner;return owner;
}
function contractOfferWriteEntryCurrent(owner){return contractOfferWriteOperation===owner&&modalGeneration===owner.generation-1&&activeModal===owner.entrySession&&$('modal-form')===owner.form&&contractOfferWriteContextCurrent(owner);}
function openContractOfferWriteModal(owner,title,body,submit,label='Save'){
 if(!contractOfferWriteEntryCurrent(owner))return false;
 try{
  const html=body();if(!contractOfferWriteEntryCurrent(owner))return false;
  const opened=modal(title,html,submit,label,true,{saveName:owner.kind==='edit'?'Contract offer edit':owner.label,saveContext:'contract-offer-save',contractOfferOwner:owner});
  if(opened!==false&&contractOfferWriteOwnerCurrent(owner))owner.constructing=false;
  else if(activeModal===owner.session&&modalGeneration===owner.generation)invalidateContractOfferWriteOperation(true,owner);
  return opened;
 }catch(error){
  owner.retired=true;owner.invalidated=true;owner.constructing=false;
  if(!owner.session)throw error;
  owner.session.cancelled=true;owner.session.terminal=true;owner.session.busy=false;owner.session.awaitSave=false;
  const current=()=>contractOfferWriteOperation===owner&&activeModal===owner.session&&modalGeneration===owner.generation&&$('modal-form')===owner.form;
  const guidance='This contract change was not saved. The form could not be prepared. Close and reopen it.';
  for(const report of [()=>{$('modal-submit').disabled=true;},()=>{$('modal-cancel').disabled=false;},()=>{$('modal-close').disabled=false;},()=>{$('modal-cancel').textContent='Close';},()=>{$('modal-error').textContent=guidance;}]){
   if(!current())return false;try{report();}catch{/* The partial form has no save authority. */}
  }
  return false;
 }
}
function invalidateContractOfferWriteOperation(notify=true,owner=contractOfferWriteOperation){
 if(!owner)return;
 owner.invalidated=true;owner.publicationDeferred=false;if(owner.session)owner.session.cancelled=true;
 if(notify&&owner.session&&activeModal===owner.session&&$('modal').open){
  $('modal-error').textContent=campaignReloadRequired?campaignReloadMessage:owner.retiredReason||'Campaign, offer or editing ownership changed. Close and review the current contract terms before continuing.';
  if(activeModal===owner.session&&modalGeneration===owner.generation)syncModalSubmit();
 }
}
function contractOfferWriteOwnerCurrent(owner){
 return contractOfferWriteOperation===owner&&$('modal-form')===owner.form&&!owner.invalidated&&!campaignReloadRequired&&store?.editable&&editingLossEpoch===owner.editing&&modalGeneration===owner.generation&&modalCurrent(owner.session)&&contractOfferPresentationCurrent(owner)&&state.actual===owner.worldId&&
  (owner.publication?state===owner.publication&&state.revision===owner.revision+1&&campaignPublicationEpoch===owner.epoch+1&&JSON.stringify(state)===owner.publicationBaseline:contractOfferWriteContextCurrent(owner));
}
function restoreContractOfferWriteControls(owner){
 if(activeModal!==owner.session||!$('modal').open||modalGeneration!==owner.generation)return;
 for(const [control,disabled]of owner.controls||[]){control.disabled=disabled;if(!contractOfferWriteOwnerCurrent(owner))return;}
 owner.controls=null;syncModalSubmit();
}
function contractOfferWriteFailure(owner,error){
 const recovering=owner.recovering;owner.recovering=true;
 try{return reportContractOfferWriteFailure(owner,error);}finally{owner.recovering=recovering;}
}
function reportContractOfferWriteFailure(owner,error){
 if(!owner.publication&&error?.code==='SAVE_COMMITTED_PUBLICATION_FAILED'&&!(error.committed===true&&error.revision===owner.revision+1))error=Error(error.message||'Contract save outcome could not be confirmed.');
 if(owner.publication&&!(error?.code==='SAVE_COMMITTED_PUBLICATION_FAILED'&&error.committed===true&&error.revision===owner.publication.revision))error=new SaveCommittedPublicationError(owner.publication.revision,error);
 recordSaveDebugError(error,'contract-offer-save',owner);
 owner.pending=false;owner.publicationDeferred=false;owner.session.busy=false;
 const known=error?.code==='SAVE_NOT_COMMITTED'&&error.committed===false&&!owner.publication&&!owner.retired;
 if(known&&!owner.uiFailure){
  try{
   if(!contractOfferWriteOwnerCurrent(owner)){if(!owner.invalidated)invalidateContractOfferWriteOperation(true,owner);return false;}
   let unchanged=false,checked=false;try{unchanged=JSON.stringify(store.read())===owner.baseline;checked=true;}catch{/* Unreadable storage cannot authorize another attempt. */}
   if(!contractOfferWriteOwnerCurrent(owner))return false;
   if(!unchanged){
    const guidance='This contract change was not saved. '+(checked?'The saved campaign no longer matches this review.':'The saved campaign could not be checked.')+' Reload this page before preparing new terms.';
    owner.retired=true;owner.invalidated=true;owner.session.cancelled=true;owner.session.terminal=true;
    try{requireCampaignReload(error,guidance,'contract-offer-save');}catch{/* Guards precede reporting. */}
    try{if(activeModal===owner.session&&$('modal').open)$('modal-error').textContent=guidance;message(guidance,true);}catch{/* Retain the reload guard even if reporting fails. */}
    return false;
   }
   owner.session.awaitSave=false;restoreContractOfferWriteControls(owner);
   if(!contractOfferWriteOwnerCurrent(owner))return false;
   $('modal-error').textContent=error.message;return false;
  }catch(reportError){error=reportError;}
 }
 // Retire duplicate authority before yield and all fallible reporting. Only a
 // failed close of this exact dialog can be reclaimed, never a newer handler.
 owner.retired=true;owner.invalidated=true;owner.session.terminal=true;owner.session.cancelled=true;
 if(!activeModal&&$('modal').open&&modalGeneration===owner.closingGeneration)activeModal=owner.session;
 try{terminalModalSaveFailure(owner.session,error);}catch{/* Reload guards precede reporting. */}
 return false;
}
function finishContractOfferWrite(owner){
 owner.retired=true;owner.session.terminal=true;
 const published=owner.publication;
 if(!published||published.revision!==owner.revision+1)throw Error('Contract save completion did not publish the expected campaign.');
 owner.session.savedRevision=published.revision;
 if(!contractOfferWriteOwnerCurrent(owner)){if(!owner.invalidated)invalidateContractOfferWriteOperation(true,owner);return false;}
 const event=published.events.find(event=>event.id===owner.args.event.id),expected={...owner.args.event};
 if(owner.kind!=='edit'){
  const previous=latestMailCheck(owner.campaign);if(previous)expected.supersedesMailCheckId=previous.id;
  if(latestMailCheck(published)?.id!==expected.id)throw Error('Contract save completion did not install the accepted mail check.');
 }
 if(!event||JSON.stringify(event)!==JSON.stringify(expected))throw Error('Contract save completion did not install the accepted audit.');
 const args=structuredClone(owner.args);if(!contractOfferWriteOwnerCurrent(owner))return false;
 // The old synchronous receive path reconciled historical mail before editing
 // a draft. Preserve that cleanup, but stage it until this owned completion.
 const retained=owner.kind==='edit'?reconciledMailCheck(published,owner.drafts,owner.check):null;
 if(!contractOfferWriteOwnerCurrent(owner))return false;
 owner.publishedDrafts=owner.kind==='edit'?retained.drafts.map(draft=>draft.offerId===args.edited.offerId?args.edited:draft):owner.kind==='mail'?[...owner.drafts.filter(draft=>draft.kind!=='mail'),...args.generated]:args.generated;
 owner.publishedCheck=owner.kind==='edit'?retained.check:args.mailCheck;
 owner.publishedDraftBaseline=JSON.stringify(owner.publishedDrafts);owner.publishedCheckBaseline=JSON.stringify(owner.publishedCheck);
 $('modal-error').textContent='';if(!contractOfferWriteOwnerCurrent(owner))return false;
 owner.publicationDeferred=false;owner.pending=false;owner.session.busy=false;owner.closingGeneration=modalGeneration+1;closeModal();
 const completedCurrent=()=>contractOfferWriteOperation===owner&&$('modal-form')===owner.form&&state===published&&JSON.stringify(state)===owner.publicationBaseline&&campaignPublicationEpoch===owner.epoch+1&&editingLossEpoch===owner.editing&&store?.editable&&!campaignReloadRequired&&state.actual===owner.worldId&&contractOfferPresentationCurrent(owner,owner.presentationCommitted)&&!activeModal&&modalGeneration===owner.closingGeneration;
 if(!completedCurrent())return false;
 contractDrafts=owner.publishedDrafts;mailCheck=owner.publishedCheck;
 if(owner.kind!=='edit'){mailAcceptedDetailsOpen=true;tab='Contracts';}owner.presentationCommitted=true;
 render();if(!completedCurrent())return false;
 message(owner.kind==='edit'?owner.label+' saved.':args.mail.available?'Mail available: '+args.mail.audit.count.total+' containers, '+args.mail.quantity+' tons.':'No mail available this check.');return false;
}
function completeContractOfferWrite(owner,f,prepare){
 if(owner.pending||owner.recovering||owner.constructing||owner.retired)return false;
 if(!contractOfferWriteOwnerCurrent(owner))throw new SaveNotCommittedError(Error('Campaign or offer changed. Reopen these contract terms before saving.'));
 const form=Object.fromEntries(f);
 if(owner.args&&JSON.stringify(form)!==JSON.stringify(owner.args.form)){
  owner.retired=true;owner.session.terminal=true;owner.retiredReason='Accepted contract terms changed. Close and reopen the form to review those changes before saving.';invalidateContractOfferWriteOperation(true,owner);return false;
 }
 // Generation and provider entry are both callback boundaries. Own the
 // pending intent before either; a safe retry reuses the accepted result.
 owner.pending=true;contractOfferWriteEpoch++;owner.session.awaitSave=true;owner.session.busy=true;owner.publication=null;owner.publicationArmed=false;owner.publicationDeferred=false;
 const fail=error=>contractOfferWriteFailure(owner,error),finish=()=>{
  try{return finishContractOfferWrite(owner);}catch(error){return fail(error);}
  finally{owner.pending=false;owner.publicationDeferred=false;owner.session.busy=false;}
 };
 let result,submitted=false;
 try{
  owner.controls=new Map([...owner.form.querySelectorAll('input,select,textarea,button')].map(control=>[control,control.disabled]));
  for(const control of owner.controls.keys()){control.disabled=true;if(!contractOfferWriteOwnerCurrent(owner))throw Error('Campaign or offer changed. Reopen these contract terms before saving.');}
  syncModalSubmit();if(!contractOfferWriteOwnerCurrent(owner))throw Error('Campaign or offer changed. Reopen these contract terms before saving.');
  if(!owner.args){
   const args=prepare();if(!contractOfferWriteOwnerCurrent(owner))throw Error('Campaign or offer changed while preparing the contract terms.');
   const accepted=retainedContractOfferInput({...args,form}),rounding=retainedContractOfferInput(inputRounding);
   if(!contractOfferWriteOwnerCurrent(owner))throw Error('Campaign or offer changed while preparing the contract terms.');
   Object.defineProperties(owner,{args:{value:accepted,enumerable:true},rounding:{value:rounding,enumerable:true}});
  }
  const previous=inputRounding;inputRounding=owner.rounding;
  try{owner.attempted=true;submitted=true;result=act(owner.label,s=>{
   if(owner.kind==='edit')s.events.push(structuredClone(owner.args.event));else recordMailCheck(s,owner.args.event);
  },owner.revision,{announce:false,onPrepared:()=>{
   if(!contractOfferWriteOwnerCurrent(owner))throw Error('Campaign or offer changed. Reopen these contract terms before saving.');
   if(JSON.stringify(store.read())!==owner.baseline)throw Error('The saved campaign changed. Reload before saving these contract terms.');
   if(!contractOfferWriteOwnerCurrent(owner))throw Error('Campaign or offer changed. Reopen these contract terms before saving.');
   owner.publicationArmed=true;
  }});}finally{if(inputRounding===owner.rounding)inputRounding=previous;}
 }catch(error){return fail(submitted?error:new SaveNotCommittedError(error));}
 return result&&typeof result.then==='function'?Promise.resolve(result).then(finish,fail):finish();
}
function contractSearch(mailOnly=false){
 if(cargoRemoval.pending||plannedRouteBusy()||clearRouteBusy()||accountsBusy()||passengerWriteOperation?.pending||contractLifecycleWriteOperation?.pending||contractOfferWriteOperation?.pending||contactSearchWriteOperation?.pending)return false;
 if(actual()?.emptySpace)throw Error('No local market or supplies in empty space. Continue to a world first.');
 if(viewed()?.id!==state.actual)throw Error('Search at the actual world');
 const destinations=Object.values({...known,...state.worlds}).filter(w=>w.id!==state.actual&&!w.emptySpace).sort((a,b)=>a.name.localeCompare(b.name));
 if(!destinations.length)throw Error('Load nearby worlds or a destination first');
 const owner=createContractOfferWriteOwner(mailOnly?'mail':'search'),dice=R.roll(2);
 if(!contractOfferWriteEntryCurrent(owner))return false;
 const opened=openContractOfferWriteModal(owner,mailOnly?'Check for mail':'Find freight & mail',()=>`${select('destination','Destination',destinations.map(w=>[w.id,w.name+' · '+w.hex]),state.route[state.routeIndex+1]||destinations[0].id)}<div class="split">${field('dice','Search 2D total',dice.total,'number','min="2" max="12" step="1" required')}${field('skill','Broker / Streetwise skill',Math.max(state.trader.broker,state.trader.streetwise),'number','step="1" required')}${field('characteristic','Search characteristic DM',state.trader.characteristic,'number','step="1" required')}${mailOnly?'':field('days','Freight deadline · days from now','14','number','min="0" step="1" required')}</div><div id="mail-dm-preview" class="preview" role="status"></div>${mailSettingsSummary()}${mailRollFields()}${mailOnly?'':`<details><summary>Override freight / mail dice</summary>${field('diceSequence','Optional dice in roll order (1–6, comma-separated)','')}<p class="help">Order: major, minor, incidental traffic (2 dice), then lot-count dice and each lot’s tonnage die; finally mail availability (2 dice) and container count. Unspecified dice roll normally. A separate manual mail total replaces that mail roll and consumes no sequence dice.</p></details><p class="help">Enter the referee-agreed freight deadline; 14 days is an editable suggestion, not a rulebook deadline. Freight uses direct origin-to-destination parsecs and requires manual terms beyond its payment table. Mail pays per container regardless of distance.</p>`}`,f=>completeContractOfferWrite(owner,f,()=>{
  const destination=f.get('destination'),to=world(destination),distance=M.distance(actual(),to),searchTotal=Number(f.get('dice')),searchSkill=Number(f.get('skill')),searchCharacteristic=Number(f.get('characteristic')),effect=searchTotal+searchSkill+searchCharacteristic-8,days=mailOnly?0:Number(f.get('days'));
  if(!Number.isInteger(searchTotal)||searchTotal<2||searchTotal>12||![searchSkill,searchCharacteristic].every(Number.isInteger))throw Error('Enter a search total from 2–12 and whole-number skill / characteristic DMs');
  if(!Number.isSafeInteger(days)||days<0)throw Error('Enter whole nonnegative days');
  const sequence=String(f.get('diceSequence')||'').trim(),manualDice=sequence?sequence.split(',').map(x=>Number(x.trim())):[];
  if(manualDice.some(x=>!Number.isInteger(x)||x<1||x>6))throw Error('Dice overrides must be numbers 1–6');
  let usedDice=0;const rng=()=>usedDice<manualDice.length?manualDice[usedDice++]:R.die();
  const a=ctx(state.actual),b=R.context(to,core),freight=mailOnly?[]:R.freightOffers(a,b,distance,effect,core,rng);
  if(!contractOfferWriteOwnerCurrent(owner))throw Error('Campaign or offer changed while generating freight.');
  const mail=R.mailOffer(a,b,distance,effect,state.ship,state.trader,core,rng,{availabilityTotal:f.get('mailAvailability'),containerRoll:f.get('mailContainers')});
  if(!contractOfferWriteOwnerCurrent(owner))throw Error('Campaign or offer changed while checking mail.');
  const searchDice=searchTotal===dice.total?dice:{dice:null,total:searchTotal,manual:true};
  Object.assign(mail.audit,{searchDice:structuredClone(searchDice),generatedSearchDice:structuredClone(dice),searchSkill,searchCharacteristic});
  const generated=[...freight,...(mail.available?[mail]:[])].map(o=>({...o,offerId:S.uid(),origin:state.actual,destination,dueHours:o.kind==='mail'?null:state.hours+days*24,generatedHours:state.hours,rulesVersion:R.VERSION}));
  const checkId=S.uid();
  const event={id:checkId,label:mailOnly?'Mail check audit':'Contract search audit',hours:state.hours,world:state.actual,destination,mailOnly,searchDice,generatedSearchDice:dice,effectiveSearchDice:searchTotal,searchSkill,searchCharacteristic,effect,manualDice,manualDiceConsumed:usedDice,mailAudit:mail.audit,offers:structuredClone(generated)};
  return {event,generated,mail,mailCheck:{...mail,checkId,origin:state.actual,destination,offerId:generated.find(c=>c.kind==='mail')?.offerId,searchDice,searchSkill,searchCharacteristic}};
 }),mailOnly?'Check for mail':'Generate offers');
 if(opened!==false&&contractOfferWriteOwnerCurrent(owner)){
  owner.constructing=true;
  try{updateMailEstimate();}finally{if(contractOfferWriteOwnerCurrent(owner))owner.constructing=false;}
 }
}

function updateMailEstimate(){
 const target=$('mail-dm-preview');if(!target)return;
 const form=$('modal-form'),value=name=>form.elements.namedItem(name)?.value;
 try{
  const destination=world(value('destination')),total=Number(value('dice')),skill=Number(value('skill')),characteristic=Number(value('characteristic'));
  if(![total,skill,characteristic].every(Number.isInteger)||total<2||total>12)throw Error('Enter valid search dice and whole-number DMs to calculate traffic.');
  const m=R.mailModifiers(ctx(state.actual),R.context(destination,core),M.distance(actual(),destination),total+skill+characteristic-8,state.ship,state.trader,core);
  target.textContent='Automatic freight traffic DM '+signedDM(m.dm.total)+' → mail freight-band DM '+signedDM(m.modifiers.freight)+'. All mail DMs '+signedDM(m.modifierTotal)+'; availability needs 2D + DMs ≥ 12.';
 }catch(error){target.textContent=error.message;}
}
// Reservations, cancellation and payout have their own completion boundary.
// Unlike offer generation, only generated acceptance removes a local draft.
function contractLifecyclePresentationCurrent(owner,completed=false){
 const drafts=completed?owner.publishedDrafts:owner.drafts,check=completed?owner.publishedCheck:owner.check;
 return tab===owner.tab&&view===owner.view&&mapExpanded===owner.mapExpanded&&cargoHoldOpen===owner.cargoHoldOpen&&contractDrafts.length===drafts.length&&drafts.every((draft,i)=>contractDrafts[i]===draft)&&JSON.stringify(contractDrafts)===(completed?owner.publishedDraftBaseline:owner.draftBaseline)&&mailCheck===check&&JSON.stringify(mailCheck)===(completed?owner.publishedCheckBaseline:owner.checkBaseline);
}
function contractLifecycleFormCurrent(owner){
 return !owner.formTerms||[...owner.formTerms].every(([control,terms])=>owner.form.elements.namedItem(control.name)===control&&control.value===terms.value&&control.checked===terms.checked);
}
function contractLifecycleWriteContextCurrent(owner){
 return !owner.invalidated&&!campaignReloadRequired&&store?.editable&&editingLossEpoch===owner.editing&&contractLifecyclePresentationCurrent(owner)&&state.actual===owner.worldId&&state===owner.campaign&&state.revision===owner.revision&&campaignPublicationEpoch===owner.epoch&&JSON.stringify(state)===owner.baseline&&(!owner.target||(owner.kind==='accept'?contractDrafts:state.contracts).includes(owner.target)&&JSON.stringify(owner.target)===owner.targetBaseline);
}
function createContractLifecycleWriteOwner(kind,target=null){
 const owner={...captureContractOfferContext(),kind,target,targetBaseline:JSON.stringify(target),session:null,form:$('modal-form'),entrySession:activeModal,generation:modalGeneration+1,label:kind==='manual'?'Manual contract accepted':kind==='accept'?'Accepted '+target.kind:kind==='cancel'?'Cancelled mail':'Delivered '+target.kind,pending:false,processing:false,recovering:false,constructing:true,retired:false,invalidated:false,publication:null,publicationDeferred:false};
 contractLifecycleWriteOperation=owner;return owner;
}
function contractLifecycleWriteEntryCurrent(owner){return contractLifecycleWriteOperation===owner&&modalGeneration===owner.generation-1&&activeModal===owner.entrySession&&$('modal-form')===owner.form&&contractLifecycleWriteContextCurrent(owner);}
function openContractLifecycleWriteModal(owner,title,body,submit,label='Save'){
 if(!contractLifecycleWriteEntryCurrent(owner))return false;
 try{
  const html=body();if(!contractLifecycleWriteEntryCurrent(owner))return false;
  const opened=modal(title,html,submit,label,true,{annotateRounding:owner.annotateRounding??true,saveName:owner.saveName??(owner.kind==='manual'||owner.kind==='accept'?'Contract acceptance':owner.kind==='cancel'?'Mail cancellation':'Contract delivery'),saveContext:'contract-lifecycle-save',contractLifecycleOwner:owner});
  if(opened!==false&&contractLifecycleWriteOwnerCurrent(owner))owner.constructing=false;
  else if(activeModal===owner.session&&modalGeneration===owner.generation)invalidateContractLifecycleWriteOperation(true,owner);
  return opened;
 }catch(error){
  owner.retired=true;owner.invalidated=true;owner.constructing=false;
  if(!owner.session)throw error;
  owner.session.cancelled=true;owner.session.terminal=true;owner.session.busy=false;owner.session.awaitSave=false;
  const current=()=>contractLifecycleWriteOperation===owner&&activeModal===owner.session&&modalGeneration===owner.generation&&$('modal-form')===owner.form;
  const guidance='This contract change was not saved. The form could not be prepared. Close and reopen it.';
  for(const report of [()=>{$('modal-submit').disabled=true;},()=>{$('modal-cancel').disabled=false;},()=>{$('modal-close').disabled=false;},()=>{$('modal-cancel').textContent='Close';},()=>{$('modal-error').textContent=guidance;}]){
   if(!current())return false;try{report();}catch{/* The partial form has no save authority. */}
  }
  return false;
 }
}
function invalidateContractLifecycleWriteOperation(notify=true,owner=contractLifecycleWriteOperation){
 if(!owner)return;
 owner.invalidated=true;owner.publicationDeferred=false;if(owner.session)owner.session.cancelled=true;
 if(notify&&owner.session&&activeModal===owner.session&&$('modal').open){
  $('modal-error').textContent=campaignReloadRequired?campaignReloadMessage:owner.retiredReason||'Campaign, contract terms or editing ownership changed. Close and review the current contract before continuing.';
  if(activeModal===owner.session&&modalGeneration===owner.generation)syncModalSubmit();
 }
}
function contractLifecycleWriteOwnerCurrent(owner){
 return contractLifecycleWriteOperation===owner&&$('modal-form')===owner.form&&!owner.invalidated&&!campaignReloadRequired&&store?.editable&&editingLossEpoch===owner.editing&&modalGeneration===owner.generation&&modalCurrent(owner.session)&&contractLifecyclePresentationCurrent(owner)&&contractLifecycleFormCurrent(owner)&&state.actual===owner.worldId&&
  (owner.publication?state===owner.publication&&state.revision===owner.revision+1&&campaignPublicationEpoch===owner.epoch+1&&JSON.stringify(state)===owner.publicationBaseline:contractLifecycleWriteContextCurrent(owner));
}
function restoreContractLifecycleWriteControls(owner){
 if(activeModal!==owner.session||!$('modal').open||modalGeneration!==owner.generation)return;
 for(const [control,disabled]of owner.controls||[]){control.disabled=disabled;if(!contractLifecycleWriteOwnerCurrent(owner))return;}
 owner.controls=null;syncModalSubmit();
}
function contractLifecycleWriteFailure(owner,error){
 const recovering=owner.recovering;owner.recovering=true;
 try{return reportContractLifecycleWriteFailure(owner,error);}finally{owner.recovering=recovering;}
}
function reportContractLifecycleWriteFailure(owner,error){
 if(!owner.publication&&error?.code==='SAVE_COMMITTED_PUBLICATION_FAILED'&&!(error.committed===true&&error.revision===owner.revision+1))error=Error(error.message||'Contract save outcome could not be confirmed.');
 if(owner.publication&&!(error?.code==='SAVE_COMMITTED_PUBLICATION_FAILED'&&error.committed===true&&error.revision===owner.publication.revision))error=new SaveCommittedPublicationError(owner.publication.revision,error);
 recordSaveDebugError(error,owner.debugAction??'contract-lifecycle-save',owner);
 owner.pending=false;owner.processing=false;owner.publicationDeferred=false;owner.session.busy=false;
 const known=error?.code==='SAVE_NOT_COMMITTED'&&error.committed===false&&!owner.publication&&!owner.retired;
 if(known&&!owner.uiFailure){
  try{
   if(!owner.args)owner.formTerms=null;
   if(!contractLifecycleWriteOwnerCurrent(owner)){if(!owner.invalidated)invalidateContractLifecycleWriteOperation(true,owner);return false;}
   let unchanged=false,checked=false;try{unchanged=JSON.stringify(store.read())===owner.baseline;checked=true;}catch{/* Unreadable storage cannot authorize another attempt. */}
   if(!contractLifecycleWriteOwnerCurrent(owner))return false;
   if(!unchanged){
    const guidance='This contract change was not saved. '+(checked?'The saved campaign no longer matches this review.':'The saved campaign could not be checked.')+' Reload this page before reviewing a new contract change.';
    owner.retired=true;owner.invalidated=true;owner.session.cancelled=true;owner.session.terminal=true;
    try{requireCampaignReload(error,guidance,'contract-lifecycle-save');}catch{/* Guards precede reporting. */}
    try{if(activeModal===owner.session&&$('modal').open)$('modal-error').textContent=guidance;message(guidance,true);}catch{/* Retain the reload guard even if reporting fails. */}
    return false;
   }
   owner.session.awaitSave=false;restoreContractLifecycleWriteControls(owner);
   if(!contractLifecycleWriteOwnerCurrent(owner))return false;
   $('modal-error').textContent=error.message;return false;
  }catch(reportError){error=reportError;}
 }
 // Completion and terminal errors consume duplicate authority before any
 // fallible reporting or editor-yield callback can re-enter this form.
 owner.retired=true;owner.invalidated=true;owner.session.terminal=true;owner.session.cancelled=true;
 if(!activeModal&&$('modal').open&&modalGeneration===owner.closingGeneration)activeModal=owner.session;
 try{terminalModalSaveFailure(owner.session,error);}catch{/* Reload guards precede reporting. */}
 return false;
}
function finishContractLifecycleWrite(owner,candidate){
 owner.retired=true;owner.session.terminal=true;
 const published=owner.publication;
 if(!published||published.revision!==owner.revision+1)throw Error('Contract save completion did not publish the expected campaign.');
 owner.session.savedRevision=published.revision;
 if(JSON.stringify(candidate)!==owner.publicationBaseline)throw Error('Contract save completion did not publish the accepted change.');
 if(!contractLifecycleWriteOwnerCurrent(owner)){if(!owner.invalidated)invalidateContractLifecycleWriteOperation(true,owner);return false;}
 // Preserve the existing mail-history reconciliation. Remove only the exact
 // generated draft this review accepted; manual contracts have no draft.
 const retained=reconciledMailCheck(published,owner.drafts,owner.check);
 if(!contractLifecycleWriteOwnerCurrent(owner))return false;
 owner.publishedDrafts=owner.kind==='accept'?retained.drafts.filter(draft=>draft!==owner.target):retained.drafts;
 owner.publishedCheck=retained.check;owner.publishedDraftBaseline=JSON.stringify(owner.publishedDrafts);owner.publishedCheckBaseline=JSON.stringify(owner.publishedCheck);
 $('modal-error').textContent='';if(!contractLifecycleWriteOwnerCurrent(owner))return false;
 owner.publicationDeferred=false;owner.pending=false;owner.session.busy=false;owner.closingGeneration=modalGeneration+1;closeModal();
 const completedCurrent=()=>contractLifecycleWriteOperation===owner&&$('modal-form')===owner.form&&state===published&&JSON.stringify(state)===owner.publicationBaseline&&campaignPublicationEpoch===owner.epoch+1&&editingLossEpoch===owner.editing&&store?.editable&&!campaignReloadRequired&&state.actual===owner.worldId&&contractLifecyclePresentationCurrent(owner,owner.presentationCommitted)&&!activeModal&&modalGeneration===owner.closingGeneration;
 if(!completedCurrent())return false;
 contractDrafts=owner.publishedDrafts;mailCheck=owner.publishedCheck;owner.presentationCommitted=true;
 render();if(!completedCurrent())return false;
 message(owner.label+' saved.');return false;
}
function beginContractLifecycleWrite(owner){
 if(owner.pending||owner.recovering||owner.constructing||owner.retired)return false;
 if(!contractLifecycleWriteOwnerCurrent(owner))throw new SaveNotCommittedError(Error('Campaign or contract terms changed. Reopen this contract before saving.'));
 // Own the intent before initial control/normalization callbacks and before
 // the delegated click handler can resume after its services.action await.
 owner.pending=true;contractLifecycleWriteEpoch++;owner.session.awaitSave=true;owner.session.busy=true;owner.attempted=false;owner.publication=null;owner.publicationArmed=false;owner.publicationDeferred=false;
 return true;
}
function completeContractLifecycleWrite(owner,f,prepare,apply){
 if(owner.processing||owner.recovering||owner.constructing||owner.retired)return false;
 if(!owner.pending&&!beginContractLifecycleWrite(owner))return false;
 owner.processing=true;
 const fail=error=>contractLifecycleWriteFailure(owner,error),finish=candidate=>{
  try{return finishContractLifecycleWrite(owner,candidate);}catch(error){return fail(error);}
  finally{owner.pending=false;owner.processing=false;owner.publicationDeferred=false;owner.session.busy=false;}
 };
 let result,submitted=false;
 try{
  if(!contractLifecycleWriteOwnerCurrent(owner))throw Error('Campaign or contract terms changed. Reopen this contract before saving.');
  const form=Object.fromEntries(f);
  if(owner.args&&JSON.stringify(form)!==JSON.stringify(owner.args.form)){
   owner.pending=false;owner.processing=false;owner.session.busy=false;owner.retired=true;owner.session.terminal=true;owner.retiredReason='Accepted contract terms changed. Close and reopen the form to review those changes before saving.';invalidateContractLifecycleWriteOperation(true,owner);return false;
  }
  owner.controls=new Map([...owner.form.querySelectorAll('input,select,textarea,button')].map(control=>[control,control.disabled]));
  owner.formTerms=new Map([...owner.controls.keys()].filter(control=>control.name).map(control=>[control,{value:control.value,checked:control.checked}]));
  for(const control of owner.controls.keys()){control.disabled=true;if(!contractLifecycleWriteOwnerCurrent(owner))throw Error('Campaign or contract terms changed. Reopen this contract before saving.');}
  syncModalSubmit();if(!contractLifecycleWriteOwnerCurrent(owner))throw Error('Campaign or contract terms changed. Reopen this contract before saving.');
  if(!owner.args){
   const args=prepare();if(!contractLifecycleWriteOwnerCurrent(owner))throw Error('Campaign or contract terms changed while preparing this change.');
   const accepted=retainedContractOfferInput({...args,form}),rounding=retainedContractOfferInput(inputRounding);
   if(!contractLifecycleWriteOwnerCurrent(owner))throw Error('Campaign or contract terms changed while preparing this change.');
   Object.defineProperties(owner,{args:{value:accepted,enumerable:true},rounding:{value:rounding,enumerable:true}});
  }
  const previous=inputRounding;inputRounding=owner.rounding;
  try{owner.attempted=true;submitted=true;result=act(owner.label,s=>apply(s,owner.args),owner.revision,{announce:false,onPrepared:()=>{
   if(!contractLifecycleWriteOwnerCurrent(owner))throw Error('Campaign or contract terms changed. Reopen this contract before saving.');
   if(JSON.stringify(store.read())!==owner.baseline)throw Error('The saved campaign changed. Reload before saving this contract change.');
   if(!contractLifecycleWriteOwnerCurrent(owner))throw Error('Campaign or contract terms changed. Reopen this contract before saving.');
   owner.publicationArmed=true;
  }});}finally{if(inputRounding===owner.rounding)inputRounding=previous;}
 }catch(error){return fail(submitted?error:new SaveNotCommittedError(error));}
 return result&&typeof result.then==='function'?Promise.resolve(result).then(finish,fail):finish(result);
}
function retainedPassengerInput(value){
 const copy=structuredClone(value),freeze=input=>{if(input&&typeof input==='object'){for(const child of Object.values(input))freeze(child);Object.freeze(input);}return input;};
 return freeze(copy);
}
// Passenger forms share durable completion ownership. Boarding first transfers
// a side-effect-free preview into an immutable final review under that owner.
function passengerPresentationCurrent(owner,completed=false){
 const drafts=completed?owner.publishedDrafts:owner.drafts,check=completed?owner.publishedCheck:owner.check;
 return tab===owner.tab&&view===owner.view&&mapExpanded===owner.mapExpanded&&cargoHoldOpen===owner.cargoHoldOpen&&contractDrafts.length===drafts.length&&drafts.every((draft,i)=>contractDrafts[i]===draft)&&JSON.stringify(contractDrafts)===(completed?owner.publishedDraftBaseline:owner.draftBaseline)&&mailCheck===check&&JSON.stringify(mailCheck)===(completed?owner.publishedCheckBaseline:owner.checkBaseline)&&(!owner.context||owner.context.current());
}
function passengerFormCurrent(owner){
 return !owner.formTerms||[...owner.formTerms].every(([control,terms])=>control.name===terms.name&&control.getAttribute('type')===terms.type&&owner.form.elements.namedItem(terms.name)===control&&control.value===terms.value&&control.checked===terms.checked);
}
function passengerWriteContextCurrent(owner){
 return !owner.invalidated&&!campaignReloadRequired&&store?.editable&&editingLossEpoch===owner.editing&&passengerPresentationCurrent(owner)&&state.actual===owner.worldId&&state===owner.campaign&&state.revision===owner.revision&&campaignPublicationEpoch===owner.epoch&&JSON.stringify(state)===owner.baseline;
}
function passengerWriteEntryCurrent(owner){return passengerWriteOperation===owner&&modalGeneration===owner.generation-1&&activeModal===owner.entrySession&&$('modal-form')===owner.form&&passengerWriteContextCurrent(owner);}
function openPassengerWrite(spec){
 if(cargoRemoval.pending||plannedRouteBusy()||clearRouteBusy()||accountsBusy()||passengerWriteOperation?.pending||contractLifecycleWriteOperation?.pending||contractOfferWriteOperation?.pending||contactSearchWriteOperation?.pending||insuranceWriteOperation?.pending||purchaseWriteOperation?.pending||saleWriteOperation?.pending||worldWriteOperation?.pending||timeWriteOperation?.pending||settingsOperation?.pending||undoOperation?.pending||replacementReview?.pending||jumpPreparation?.pending||activeModal?.awaitSave&&activeModal.busy||services.committing()||campaignReloadRequired)return false;
 if(services.active())throw Error('Finish or cancel the open ship service before changing the campaign.');
 const owner={...captureContractOfferContext(),kind:spec.kind,target:spec.target,session:null,form:$('modal-form'),entrySession:activeModal,generation:modalGeneration+1,label:({setup:'Passenger capacity settings',search:'Passenger search',manual:'Accepted manual passenger booking',board:'Accepted passenger booking',deliver:'Delivered passenger booking'})[spec.kind],stage:spec.preview?'preview':'review',pending:false,processing:false,recovering:false,constructing:true,retired:false,invalidated:false,publication:null,publicationDeferred:false};
 passengerWriteOperation=owner;
 owner.entryCurrent=()=>passengerWriteEntryCurrent(owner);owner.current=()=>passengerWriteOwnerCurrent(owner);owner.retain=retainedPassengerInput;
 try{
  if(!owner.entryCurrent())return false;
  owner.context=spec.capture(owner);if(!owner.context||!owner.entryCurrent())return false;
  const title=typeof spec.title==='function'?spec.title(owner):spec.title;if(!owner.entryCurrent())return false;
  const html=spec.body(owner);if(!owner.entryCurrent())return false;
  const opened=modal(title,html,f=>spec.preview?completePassengerPreview(owner,f,spec):completePassengerWrite(owner,f,()=>spec.prepare(f,owner),spec.apply,spec.success),spec.label,true,{saveName:owner.label,saveContext:'passenger-save',passengerOwner:owner});
  if(opened!==false&&owner.current())owner.constructing=false;
  else if(activeModal===owner.session&&modalGeneration===owner.generation)invalidatePassengerWriteOperation(true,owner);
  return opened;
 }catch(error){return failPassengerConstruction(owner,error);}
}
function failPassengerConstruction(owner,error){
 owner.retired=true;owner.invalidated=true;owner.constructing=false;owner.pending=false;owner.processing=false;
 if(!owner.session)throw error;
 owner.session.cancelled=true;owner.session.terminal=true;owner.session.busy=false;owner.session.awaitSave=false;
 const current=()=>passengerWriteOperation===owner&&activeModal===owner.session&&modalGeneration===owner.generation&&$('modal-form')===owner.form;
 const guidance='This passenger change was not saved. The form could not be prepared. Close and reopen it.';
 for(const report of [()=>{$('modal-submit').disabled=true;},()=>{$('modal-cancel').disabled=false;},()=>{$('modal-close').disabled=false;},()=>{$('modal-cancel').textContent='Close';},()=>{$('modal-error').textContent=guidance;}]){
  if(!current())return false;try{report();}catch{/* The partial form has no save authority. */}
 }
 return false;
}
function completePassengerPreview(owner,f,spec){
 if(owner.stage!=='preview'||owner.processing||owner.recovering||owner.constructing||owner.retired)return false;
 if(!owner.pending&&!beginPassengerWrite(owner))return false;
 owner.processing=true;
 let accepted,html;
 try{
  if(!owner.current())throw Error('Campaign or passenger terms changed. Reopen this passenger form before continuing.');
  if(JSON.stringify(store.read())!==owner.baseline)throw Error('The saved campaign changed. Reload before reviewing this passenger booking.');
  if(!owner.current())throw Error('Passenger review changed before preparing boarding.');
  // Copy and freeze every closed-over boarding term before preview or markup
  // can yield to callbacks. Final confirmation intentionally has no inputs.
  accepted=retainedPassengerInput(spec.prepare(f,owner));
  if(!owner.current())throw Error('Passenger review changed while preparing this change.');
  html=spec.review(owner,accepted);
  if(!owner.current())throw Error('Passenger review changed while preparing this change.');
  if(JSON.stringify(store.read())!==owner.baseline)throw Error('The saved campaign changed. Reload before reviewing this passenger booking.');
  if(!owner.current())throw Error('Passenger review changed before confirming boarding.');
 }catch(error){return passengerWriteFailure(owner,new SaveNotCommittedError(error));}
 // Consume the first form's authority before any final-dialog construction.
 // Its detached callback cannot turn a retired preview into a fresh review.
 const previous=owner.session;
 previous.terminal=true;previous.cancelled=true;previous.awaitSave=false;previous.busy=false;
 Object.defineProperty(owner,'reviewArgs',{value:accepted,enumerable:true});
 owner.stage='review';owner.entrySession=previous;owner.session=null;owner.generation++;
 owner.formTerms=null;owner.controls=null;owner.pending=false;owner.processing=false;owner.constructing=true;
 try{
  if(!owner.entryCurrent())return false;
  const opened=modal(spec.reviewTitle,html,f=>completePassengerWrite(owner,f,()=>owner.reviewArgs,spec.apply,spec.success),spec.reviewLabel,true,{saveName:owner.label,saveContext:'passenger-save',passengerOwner:owner});
  if(opened!==false&&owner.current())owner.constructing=false;
  else if(activeModal===owner.session&&modalGeneration===owner.generation)invalidatePassengerWriteOperation(true,owner);
  return false;
 }catch(error){
  // A failure before modal() installs the second session still belongs to the
  // retired first form. Never borrow a newer dialog's handlers for reporting.
  if(!owner.session){
   if(activeModal===previous&&modalGeneration===owner.generation-1){owner.session=previous;owner.generation=modalGeneration;}
   else{owner.retired=true;owner.invalidated=true;owner.constructing=false;return false;}
  }
  return failPassengerConstruction(owner,error);
 }
}
function invalidatePassengerWriteOperation(notify=true,owner=passengerWriteOperation){
 if(!owner)return;
 owner.invalidated=true;owner.publicationDeferred=false;if(owner.session)owner.session.cancelled=true;
 if(notify&&owner.session&&activeModal===owner.session&&$('modal').open){
  $('modal-error').textContent=campaignReloadRequired?campaignReloadMessage:owner.retiredReason||'Campaign, passenger terms or editing ownership changed. Close and review the current passenger form before continuing.';
  if(activeModal===owner.session&&modalGeneration===owner.generation)syncModalSubmit();
 }
}
function passengerWriteOwnerCurrent(owner){
 return passengerWriteOperation===owner&&$('modal-form')===owner.form&&!owner.invalidated&&!campaignReloadRequired&&store?.editable&&editingLossEpoch===owner.editing&&modalGeneration===owner.generation&&modalCurrent(owner.session)&&passengerPresentationCurrent(owner)&&passengerFormCurrent(owner)&&state.actual===owner.worldId&&
  (owner.publication?state===owner.publication&&state.revision===owner.revision+1&&campaignPublicationEpoch===owner.epoch+1&&JSON.stringify(state)===owner.publicationBaseline:passengerWriteContextCurrent(owner));
}
function restorePassengerWriteControls(owner){
 if(activeModal!==owner.session||!$('modal').open||modalGeneration!==owner.generation)return;
 for(const [control,disabled]of owner.controls||[]){control.disabled=disabled;if(!passengerWriteOwnerCurrent(owner))return;}
 owner.controls=null;syncModalSubmit();
}
function passengerWriteFailure(owner,error){
 const recovering=owner.recovering;owner.recovering=true;
 try{return reportPassengerWriteFailure(owner,error);}finally{owner.recovering=recovering;}
}
function reportPassengerWriteFailure(owner,error){
 if(!owner.publication&&error?.code==='SAVE_COMMITTED_PUBLICATION_FAILED'&&!(error.committed===true&&error.revision===owner.revision+1))error=Error(error.message||'Passenger save outcome could not be confirmed.');
 if(owner.publication&&!(error?.code==='SAVE_COMMITTED_PUBLICATION_FAILED'&&error.committed===true&&error.revision===owner.publication.revision))error=new SaveCommittedPublicationError(owner.publication.revision,error);
 recordSaveDebugError(error,'passenger-save',owner);
 owner.pending=false;owner.processing=false;owner.publicationDeferred=false;owner.session.busy=false;
 const known=error?.code==='SAVE_NOT_COMMITTED'&&error.committed===false&&!owner.publication&&!owner.retired;
 if(known&&!owner.uiFailure){
  try{
   if(!owner.args)owner.formTerms=null;
   if(!passengerWriteOwnerCurrent(owner)){if(!owner.invalidated)invalidatePassengerWriteOperation(true,owner);return false;}
   let unchanged=false,checked=false;try{unchanged=JSON.stringify(store.read())===owner.baseline;checked=true;}catch{/* Unreadable storage cannot authorize another attempt. */}
   if(!passengerWriteOwnerCurrent(owner))return false;
   if(!unchanged){
    const guidance='This passenger change was not saved. '+(checked?'The saved campaign no longer matches this review.':'The saved campaign could not be checked.')+' Reload this page before reviewing a new passenger change.';
    owner.retired=true;owner.invalidated=true;owner.session.cancelled=true;owner.session.terminal=true;
    try{requireCampaignReload(error,guidance,'passenger-save');}catch{/* Guards precede reporting. */}
    try{if(activeModal===owner.session&&$('modal').open)$('modal-error').textContent=guidance;message(guidance,true);}catch{/* Retain the reload guard even if reporting fails. */}
    return false;
   }
   owner.session.awaitSave=false;restorePassengerWriteControls(owner);
   if(!passengerWriteOwnerCurrent(owner))return false;
   $('modal-error').textContent=error.message;return false;
  }catch(reportError){error=reportError;}
 }
 // Completion and terminal errors consume duplicate authority before any
 // fallible reporting or editor-yield callback can re-enter this form.
 owner.retired=true;owner.invalidated=true;owner.session.terminal=true;owner.session.cancelled=true;
 if(!activeModal&&$('modal').open&&modalGeneration===owner.closingGeneration)activeModal=owner.session;
 try{terminalModalSaveFailure(owner.session,error);}catch{/* Reload guards precede reporting. */}
 return false;
}
function finishPassengerWrite(owner,candidate,success){
 owner.retired=true;owner.session.terminal=true;
 const published=owner.publication;
 if(!published||published.revision!==owner.revision+1)throw Error('Passenger save completion did not publish the expected campaign.');
 owner.session.savedRevision=published.revision;
 if(JSON.stringify(candidate)!==owner.publicationBaseline)throw Error('Passenger save completion did not publish the accepted change.');
 if(!passengerWriteOwnerCurrent(owner)){if(!owner.invalidated)invalidatePassengerWriteOperation(true,owner);return false;}
 // Match the original local publication's unrelated mail reconciliation only
 // after this passenger operation has genuinely completed.
 const retained=reconciledMailCheck(published,owner.drafts,owner.check);
 if(!passengerWriteOwnerCurrent(owner))return false;
 owner.publishedDrafts=retained.drafts;owner.publishedCheck=retained.check;owner.publishedDraftBaseline=JSON.stringify(retained.drafts);owner.publishedCheckBaseline=JSON.stringify(retained.check);
 $('modal-error').textContent='';if(!passengerWriteOwnerCurrent(owner))return false;
 owner.publicationDeferred=false;owner.pending=false;owner.session.busy=false;owner.closingGeneration=modalGeneration+1;closeModal();
 const completedCurrent=()=>passengerWriteOperation===owner&&$('modal-form')===owner.form&&state===published&&JSON.stringify(state)===owner.publicationBaseline&&campaignPublicationEpoch===owner.epoch+1&&editingLossEpoch===owner.editing&&store?.editable&&!campaignReloadRequired&&state.actual===owner.worldId&&passengerPresentationCurrent(owner,owner.presentationCommitted)&&!activeModal&&modalGeneration===owner.closingGeneration;
 if(!completedCurrent())return false;
 owner.completedCurrent=completedCurrent;
 if(!owner.context.publish(owner.args)||!completedCurrent())return false;
 contractDrafts=owner.publishedDrafts;mailCheck=owner.publishedCheck;owner.presentationCommitted=true;
 render();if(!completedCurrent())return false;
 message(success);return false;
}
function beginPassengerWrite(owner){
 if(owner.pending||owner.recovering||owner.constructing||owner.retired)return false;
 if(!passengerWriteOwnerCurrent(owner))throw new SaveNotCommittedError(Error('Campaign or passenger terms changed. Reopen this passenger form before saving.'));
 // Own the intent before initial control/normalization callbacks and before
 // the delegated click handler can resume after its services.action await.
 owner.pending=true;passengerWriteEpoch++;owner.session.awaitSave=true;owner.session.busy=true;owner.attempted=false;owner.publication=null;owner.publicationArmed=false;owner.publicationDeferred=false;
 if(!owner.formTerms)owner.formTerms=new Map([...owner.form.querySelectorAll('input,select,textarea,button')].filter(control=>control.name).map(control=>[control,{name:control.name,type:control.getAttribute('type'),value:control.value,checked:control.checked}]));
 if(!passengerWriteOwnerCurrent(owner))throw new SaveNotCommittedError(Error('Passenger review changed before submission.'));
 return true;
}
function completePassengerWrite(owner,f,prepare,apply,success){
 if(owner.processing||owner.recovering||owner.constructing||owner.retired)return false;
 if(!owner.pending&&!beginPassengerWrite(owner))return false;
 owner.processing=true;
 const fail=error=>passengerWriteFailure(owner,error),finish=candidate=>{
  try{return finishPassengerWrite(owner,candidate,success);}catch(error){return fail(error);}
  finally{owner.pending=false;owner.processing=false;owner.publicationDeferred=false;owner.session.busy=false;}
 };
 let result,submitted=false;
 try{
  if(!passengerWriteOwnerCurrent(owner))throw Error('Campaign or passenger terms changed. Reopen this passenger form before saving.');
  const form=Object.fromEntries(f);
  if(owner.args&&JSON.stringify(form)!==JSON.stringify(owner.args.form)){
   owner.pending=false;owner.processing=false;owner.session.busy=false;owner.retired=true;owner.session.terminal=true;owner.retiredReason='Accepted passenger terms changed. Close and reopen the form to review those changes before saving.';invalidatePassengerWriteOperation(true,owner);return false;
  }
  owner.controls=new Map([...owner.form.querySelectorAll('input,select,textarea,button')].map(control=>[control,control.disabled]));
  for(const control of owner.controls.keys()){control.disabled=true;if(!passengerWriteOwnerCurrent(owner))throw Error('Campaign or passenger terms changed. Reopen this passenger form before saving.');}
  syncModalSubmit();if(!passengerWriteOwnerCurrent(owner))throw Error('Campaign or passenger terms changed. Reopen this passenger form before saving.');
  if(!owner.args){
   const args=prepare();if(!passengerWriteOwnerCurrent(owner))throw Error('Campaign or passenger terms changed while preparing this change.');
   const accepted=retainedPassengerInput({...args,form}),rounding=retainedPassengerInput(inputRounding);
   if(!passengerWriteOwnerCurrent(owner))throw Error('Campaign or passenger terms changed while preparing this change.');
   Object.defineProperties(owner,{args:{value:accepted,enumerable:true},rounding:{value:rounding,enumerable:true}});
  }
  const previous=inputRounding;inputRounding=owner.rounding;
  try{owner.attempted=true;submitted=true;result=act(owner.label,s=>apply(s,owner.args),owner.revision,{announce:false,onPrepared:()=>{
   if(!passengerWriteOwnerCurrent(owner))throw Error('Campaign or passenger terms changed. Reopen this passenger form before saving.');
   if(JSON.stringify(store.read())!==owner.baseline)throw Error('The saved campaign changed. Reload before saving this passenger change.');
   if(!passengerWriteOwnerCurrent(owner))throw Error('Campaign or passenger terms changed. Reopen this passenger form before saving.');
   owner.publicationArmed=true;
  }});}finally{if(inputRounding===owner.rounding)inputRounding=previous;}
 }catch(error){return fail(submitted?error:new SaveNotCommittedError(error));}
 return result&&typeof result.then==='function'?Promise.resolve(result).then(finish,fail):finish(result);
}
function manualContract(initialKind='freight',referee=false){
 if(cargoRemoval.pending||plannedRouteBusy()||clearRouteBusy()||accountsBusy()||passengerWriteOperation?.pending||contractLifecycleWriteOperation?.pending||contractOfferWriteOperation?.pending||contactSearchWriteOperation?.pending)return false;
 const owner=createContractLifecycleWriteOwner('manual'),destinations=Object.values({...known,...state.worlds}).filter(w=>w.id!==owner.worldId);
 const opened=openContractLifecycleWriteModal(owner,referee?'Referee Add / Adjust':'Manual transport contract',()=>`${referee?refereeTypeField(initialKind):''}<p class="help">Referee terms ${ruleInfo('booking')}</p>${referee?'<input type="hidden" name="kind" value="'+initialKind+'">'+field('description','Description',initialKind==='mail'?'Mail containers':'Freight'):select('kind','Kind',[['freight','Freight'],['mail','Mail'],['passenger','Passengers']],'freight')}${select('destination','Destination',destinations.map(w=>[w.id,w.name]),destinations[0]?.id)}<div class="split">${field('quantity','Whole contract · tons','5','text','','tons')}${field('payment','Payment on delivery · Cr','1000','text','','credits')}${field('days','Due in days (freight)','14','number','min="0" step="1"')}${field('reason','Referee terms / reason','')}</div>`,f=>completeContractLifecycleWrite(owner,f,()=>{
  if(!f.get('reason').trim())throw Error('Reason required');
  return {contract:{offerId:S.uid(),kind:f.get('kind'),...(referee?{description:f.get('description')}:{}),origin:owner.worldId,destination:f.get('destination'),quantity:A.positive(f.get('quantity')),payment:String(A.credit(f.get('payment'))),dueHours:f.get('kind')==='mail'?null:owner.campaign.hours+Number(f.get('days'))*24,audit:{manual:true,reason:f.get('reason')},rulesVersion:R.VERSION}};
 },(s,args)=>S.acceptContract(s,structuredClone(args.contract))));
 if(referee)mountRefereeType();
 if(!referee&&opened!==false&&contractLifecycleWriteOwnerCurrent(owner)&&!owner.constructing){
  const kindControl=owner.form.elements.namedItem('kind'),destinationControl=owner.form.elements.namedItem('destination');let previousKind=kindControl.value;
  kindControl.addEventListener('change',safely(()=>{
   if(!contractLifecycleWriteOwnerCurrent(owner)||owner.pending||owner.form.elements.namedItem('kind')!==kindControl||owner.form.elements.namedItem('destination')!==destinationControl)return false;
   if(kindControl.value!=='passenger'){previousKind=kindControl.value;return;}
   try{const next=passengers.manual(destinationControl.value);if(next===false&&contractLifecycleWriteOwnerCurrent(owner))kindControl.value=previousKind;return next;}
   catch(error){if(contractLifecycleWriteOwnerCurrent(owner)){kindControl.value=previousKind;$('modal-error').textContent=error.message;syncModalSubmit();}throw error;}
  }));
 }
 return opened;
}
function accept(id){
 if(cargoRemoval.pending||plannedRouteBusy()||clearRouteBusy()||accountsBusy()||passengerWriteOperation?.pending||contractLifecycleWriteOperation?.pending||contractOfferWriteOperation?.pending||contactSearchWriteOperation?.pending)return false;
 syncMailCheck();const c=contractDrafts.find(c=>c.offerId===id);if(!c)throw Error('Offer no longer available');
 const owner=createContractLifecycleWriteOwner('accept',c);
 return openContractLifecycleWriteModal(owner,'Accept '+c.kind,()=>`<p>${esc(c.quantity)} tons to ${esc(world(c.destination).name)}, paying ${money(c.payment)} on delivery.</p><p class="help">The entire contract must fit. This reserves capacity; it does not pay you yet.</p>`,f=>completeContractLifecycleWrite(owner,f,()=>({contract:c}),(s,args)=>S.acceptContract(s,structuredClone(args.contract))),'Accept whole contract');
}
function cancelMail(id){
 if(cargoRemoval.pending||plannedRouteBusy()||clearRouteBusy()||accountsBusy()||passengerWriteOperation?.pending||contractLifecycleWriteOperation?.pending||contractOfferWriteOperation?.pending||contactSearchWriteOperation?.pending)return false;
 const c=state.contracts.find(c=>c.id===id),owner=createContractLifecycleWriteOwner('cancel',c),eligibility=S.mailCancellationEligibility(state,id);
 if(!eligibility.allowed)throw Error(eligibility.reason);
 return openContractLifecycleWriteModal(owner,'Cancel mail',()=>`<p>Cancel this whole accepted mail consignment before its first committed jump?</p>${auditFacts([['Consignment',c.description||'Mail containers'],['Origin',world(c.origin)?.name||c.origin],['Destination',world(c.destination)?.name||c.destination],['Cargo space released',c.quantity+' t'],['Income','Cr 0'],['Penalty','Cr 0'],['Bank after cancellation',money(state.bank)]])}<p class="help">There is no income or penalty. The original contract, rolls and cancellation stay in History and Audit/View. Undo restores the accepted consignment and its reserved space. Use Check for mail afterward to get a new offer.</p>`,f=>completeContractLifecycleWrite(owner,f,()=>({contract:c}),(s,args)=>S.cancelMail(s,args.contract.id)),'Cancel mail and start over');
}
function deliver(id){
 if(cargoRemoval.pending||plannedRouteBusy()||clearRouteBusy()||accountsBusy()||passengerWriteOperation?.pending||contractLifecycleWriteOperation?.pending||contractOfferWriteOperation?.pending||contactSearchWriteOperation?.pending)return false;
 const c=state.contracts.find(c=>c.id===id),owner=createContractLifecycleWriteOwner('deliver',c);
 S.assertWorld(state,c.destination);
 const late=c.kind==='freight'&&c.dueHours!==null&&state.hours>c.dueHours,d=R.roll(1);
 if(!contractLifecycleWriteEntryCurrent(owner))return false;
 const openingDie=retainedContractOfferInput(d);
 if(!contractLifecycleWriteEntryCurrent(owner))return false;
 return openContractLifecycleWriteModal(owner,'Deliver '+c.kind,()=>`<p class="help">Delivery terms ${ruleInfo(c.kind==='mail'?'mail':'freight-delivery')}</p><p>Destination: ${esc(world(c.destination).name)} · ${esc(c.quantity)} tons · contracted ${money(c.payment)}</p>${late?`<p class="notice">Late delivery: payment is reduced by (1D + 4) × 10%.</p>${field('die','Penalty die',openingDie.total,'number','min="1" max="6"')}`:'<p class="help">Full payment is due. Tax and profit reduction do not apply.</p>'}`,f=>completeContractLifecycleWrite(owner,f,()=>({contract:c,openingDie,penaltyDie:late?Number(f.get('die')):1}),(s,args)=>S.deliver(s,args.contract.id,args.penaltyDie)),'Commit delivery & payout');
}

// Legacy Accounts owns its retained form separately from each one-use save.
// In particular a completed rate hands the same DOM to a fresh form owner;
// no continuation belonging to that rate can unlock or clear a later payment.
function accountsBusy(){const o=accountsWriteOperation;return !!o&&!o.invalidated&&(o.pending||o.constructing||o.handoff||o.recovering||o.updating);}
function accountsControls(form){return [...form.querySelectorAll('input,select,textarea,button')].filter(c=>!c.hasAttribute('data-rule-info'));}
function accountsControlShape(c){return JSON.stringify([c.name,c.getAttribute('type'),c.dataset.action,c.dataset.arg,c.dataset.round,c.dataset.roundLabel,c.dataset.roundExact]);}
function accountsTerms(form){return new Map(accountsControls(form).filter(c=>!['modal-submit','modal-cancel','modal-close'].includes(c.id)).map(c=>[c,{name:c.name,type:c.getAttribute('type'),value:c.value,checked:c.checked,disabled:c.disabled}]));}
function accountsFormCurrent(owner,terms=owner.attempt?.terms){
 const controls=accountsControls(owner.form);
 if(owner.identity&&(controls.length!==owner.identity.length||controls.some((c,i)=>c!==owner.identity[i]||owner.structure?.get(c)!==accountsControlShape(c))))return false;
 return !terms||[...terms].every(([c,t])=>controls.includes(c)&&(!c.form||c.form===owner.form)&&c.name===t.name&&c.getAttribute('type')===t.type&&(!t.name||owner.form.elements.namedItem(t.name)===c)&&c.value===t.value&&c.checked===t.checked&&(owner.recovering||c.disabled===t.disabled));
}
function accountsPresentationCurrent(owner){return contractOfferPresentationCurrent(owner)&&services.selected()===owner.service;}
function accountsContextCurrent(owner){return !owner.invalidated&&!campaignReloadRequired&&store?.editable&&editingLossEpoch===owner.editing&&accountsPresentationCurrent(owner)&&state===owner.campaign&&state.actual===owner.worldId&&state.revision===owner.revision&&campaignPublicationEpoch===owner.epoch&&JSON.stringify(state)===owner.baseline&&actual()===owner.actualWorld&&JSON.stringify(actual())===owner.worldBaseline;}
function accountsReportsCurrent(owner){return accountsWriteOperation===owner&&$('modal')===owner.dialog&&(activeModal===owner.session&&$('modal').open&&(modalGeneration===owner.generation||modalGeneration===owner.closingGeneration)||!activeModal&&modalGeneration===owner.closingGeneration);}
function accountsWriteOwnerCurrent(owner){
 const a=owner.attempt;
 return accountsWriteOperation===owner&&$('modal')===owner.dialog&&owner.form.isConnected&&owner.dialog.contains(owner.form)&&$('modal-form')===owner.form&&activeModal===owner.session&&modalGeneration===owner.generation&&modalCurrent(owner.session)&&!owner.invalidated&&!campaignReloadRequired&&store?.editable&&editingLossEpoch===owner.editing&&accountsPresentationCurrent(owner)&&accountsFormCurrent(owner)&&state.actual===owner.worldId&&(a?.publication?state===a.publication&&state.revision===owner.revision+1&&campaignPublicationEpoch===owner.epoch+1&&JSON.stringify(state)===a.publicationBaseline:accountsContextCurrent(owner));
}
function assertAccountsCurrent(owner){if(!accountsWriteOwnerCurrent(owner))throw Error('Campaign, Accounts fields or editing ownership changed. Close and reopen this form before continuing.');}
function captureAccountsOwner(kind){return {...captureContractOfferContext(),kind,service:services.selected(),actualWorld:actual(),worldBaseline:JSON.stringify(actual()),session:null,dialog:$('modal'),form:$('modal-form'),entrySession:activeModal,generation:modalGeneration+1,constructing:true,pending:false,handoff:false,recovering:false,invalidated:false,retired:false,identity:null,attempt:null,retry:null};}
function accountsEntryCurrent(owner,session,generation){
 if($('modal')!==owner.dialog||!owner.form.isConnected||!owner.dialog.contains(owner.form))return false;
 if(session){if(!owner.session){owner.session=session;session.accountsOwner=owner;}return owner.session===session&&generation===owner.generation&&accountsWriteOperation===owner&&$('modal-form')===owner.form&&activeModal===session&&modalGeneration===generation&&accountsContextCurrent(owner);}
 return accountsWriteOperation===owner&&$('modal-form')===owner.form&&activeModal===owner.entrySession&&modalGeneration===owner.generation-1&&accountsContextCurrent(owner);
}
function invalidateAccountsWriteOperation(notify=true,owner=accountsWriteOperation){
 if(!owner)return;owner.invalidated=true;owner.retired=true;if(owner.session){owner.session.cancelled=true;owner.session.busy=false;owner.session.awaitSave=false;}
 if(notify&&owner.session&&activeModal===owner.session&&modalGeneration===owner.generation&&$('modal').open){
  $('modal-error').textContent=campaignReloadRequired?campaignReloadMessage:owner.retiredReason||(!store?.editable||editingLossEpoch!==owner.editing?'Editing moved to another tab. Reopen this dialog after taking over editing.':'Campaign, Accounts fields or editing ownership changed. Close and review the current campaign before continuing.');
  if(activeModal===owner.session&&modalGeneration===owner.generation)syncModalSubmit();
 }
}
function failAccountsConstruction(owner,error){
 owner.constructing=false;owner.retired=true;owner.invalidated=true;owner.pending=false;
 if(!owner.session)throw error;
 owner.session.cancelled=true;owner.session.terminal=true;owner.session.busy=false;owner.session.awaitSave=false;
 const current=()=>accountsWriteOperation===owner&&activeModal===owner.session&&modalGeneration===owner.generation&&$('modal-form')===owner.form;
 for(const report of [()=>{$('modal-submit').disabled=true;},()=>{$('modal-cancel').disabled=false;},()=>{$('modal-close').disabled=false;},()=>{$('modal-cancel').textContent='Close';},()=>{$('modal-error').textContent='This Accounts change was not saved. The form could not be prepared. Close and reopen it.';}]){if(!current())return false;try{report();}catch{/* A partial form has no save authority. */}}
 return false;
}
function normaliseAccountsFields(owner,attempt){
 for(const field of owner.form.querySelectorAll('[data-round]')){
  assertAccountsCurrent(owner);if(field.disabled||field.value==='')continue;
  const normalized=normalizeAmount(field.value,{unit:field.dataset.round,creditStep:creditStep(state),exactRemainder:field.dataset.roundExact});
  if(normalized.rounding){attempt.terms.get(field).value=normalized.value;inputRounding.push({label:field.dataset.roundLabel,...normalized.rounding});field.value=normalized.value;assertAccountsCurrent(owner);}
 }
 if($('rounding-input-note')){replaceReferenceContent($('rounding-input-note'),roundingFootnote(inputRounding));assertAccountsCurrent(owner);}
}
function installAccountsSubmit(owner){
 owner.form.onsubmit=e=>{e.preventDefault();if(e.currentTarget!==owner.form||accountsWriteOperation!==owner||owner.retired||accountsBusy()||!owner.session.valid||!accountsWriteOwnerCurrent(owner))return false;return submitAccounts(owner);};
}
function openAccountsModal(owner,title,body,label='Save',{retainRounding=false}={}){
 try{
  if(!accountsEntryCurrent(owner))return false;
  const html=typeof body==='function'?body():body;if(!accountsEntryCurrent(owner))return false;
  const opened=modal(title,html,()=>false,label,true,{retainRounding,annotateRounding:false,saveName:owner.kind==='correction'?'Bank correction':owner.kind==='manual'?'Manual expense':'Ship expenses',saveContext:'accounts-save',constructionGuard:(session,generation)=>accountsEntryCurrent(owner,session,generation)});
  if(opened===false||!accountsWriteOwnerCurrent(owner))return false;
  owner.identity=accountsControls(owner.form);owner.structure=new Map(owner.identity.map(c=>[c,accountsControlShape(c)]));
  // Match modal's existing initial normalization and disclosure, while guarded.
  const initial={terms:accountsTerms(owner.form)};owner.attempt=initial;normaliseAccountsFields(owner,initial);owner.attempt=null;
  assertAccountsCurrent(owner);$('modal-body').insertAdjacentHTML('beforeend','<div id="rounding-input-note">'+roundingFootnote(inputRounding)+'</div>');assertAccountsCurrent(owner);
  if(owner.kind==='bundle-preview')updateExpenseEstimate(owner);
  assertAccountsCurrent(owner);installAccountsSubmit(owner);assertAccountsCurrent(owner);owner.constructing=false;return opened;
 }catch(error){return failAccountsConstruction(owner,error);}
}
function startAccountsOwner(kind){
 if(cargoRemoval.pending||plannedRouteBusy()||clearRouteBusy()||accountsBusy()||passengerWriteOperation?.pending||contractLifecycleWriteOperation?.pending||contractOfferWriteOperation?.pending||contactSearchWriteOperation?.pending||insuranceWriteOperation?.pending||purchaseWriteOperation?.pending||saleWriteOperation?.pending||worldWriteOperation?.pending||timeWriteOperation?.pending||settingsOperation?.pending||undoOperation?.pending||replacementReview?.pending||jumpPreparation?.pending||activeModal?.awaitSave&&activeModal.busy||services.committing()||campaignReloadRequired)return null;
 if(services.active())throw Error('Finish or cancel the open ship service before changing the campaign.');
 const owner=captureAccountsOwner(kind);accountsWriteOperation=owner;accountsWriteEpoch++;return owner;
}
function beginAccountsAttempt(owner,kind){
 if(accountsWriteOperation!==owner||owner.retired||accountsBusy())return null;
 // Claim before DOM getters/setters, FormData, normalization or a die callback.
 owner.pending=true;accountsWriteEpoch++;
 const a={kind,terms:null,controls:null,attempted:false,publication:null,publicationArmed:false,retired:false};owner.attempt=a;
 owner.session.busy=true;owner.session.awaitSave=true;
 try{
  assertAccountsCurrent(owner);a.terms=accountsTerms(owner.form);assertAccountsCurrent(owner);
  if(owner.retry&&(!accountsFormCurrent(owner,owner.retry.terms)||owner.retry.kind!==kind)){owner.retiredReason='Accepted Accounts terms changed. Close and reopen the form to review those changes.';owner.retired=true;throw Error(owner.retiredReason);}
  if(JSON.stringify(store.read())!==owner.baseline)throw Error('The saved campaign changed. Reload before reviewing this Accounts change.');
  assertAccountsCurrent(owner);syncModalSubmit();assertAccountsCurrent(owner);return a;
 }catch(error){accountsWriteFailure(owner,a,new SaveNotCommittedError(error));return null;}
}
function lockAccountsControls(owner,a){
 a.controls=new Map([...a.terms].map(([c,t])=>[c,t.disabled]));
 a.referenceControls=new Map([...owner.form.querySelectorAll('[data-rule-info]')].map(c=>[c,c.disabled]));
 for(const c of a.referenceControls.keys()){c.disabled=true;assertAccountsCurrent(owner);}
 for(const c of a.controls.keys()){a.terms.get(c).disabled=true;c.disabled=true;assertAccountsCurrent(owner);}
 syncModalSubmit();assertAccountsCurrent(owner);
}
function restoreAccountsControls(owner,a){
 for(const [c,disabled]of a.referenceControls||[]){c.disabled=disabled;assertAccountsCurrent(owner);}
 for(const [c,disabled] of a.controls||[]){a.terms.get(c).disabled=disabled;c.disabled=disabled;assertAccountsCurrent(owner);}
}
function restoreAccountsDismissal(owner){
 const current=()=>accountsReportsCurrent(owner)&&activeModal===owner.session&&owner.session.terminal&&$('modal-form')===owner.form&&owner.dialog.contains(owner.form);
 for(const [id,disabled]of [['modal-submit',true],['modal-cancel',false],['modal-close',false]]){
  if(!current())return;
  const control=owner.identity?.find(c=>c.id===id);if(!control||$(id)!==control)continue;
  try{control.disabled=disabled;}catch{/* A failed dismissal control must not prevent restoring the other one. */}
 }
}
function accountsWriteFailure(owner,a,error){
 owner.session.saveName=a.kind==='rate'?'Starport berthing rate':owner.kind==='correction'?'Bank correction':owner.kind==='manual'?'Manual expense':'Ship expenses';
 if(a.publication&&!(error?.code==='SAVE_COMMITTED_PUBLICATION_FAILED'&&error.committed===true&&error.revision===a.publication.revision))error=new SaveCommittedPublicationError(a.publication.revision,error);
 if(!a.publication&&error?.code==='SAVE_COMMITTED_PUBLICATION_FAILED'&&!(error.committed===true&&error.revision===owner.revision+1))error=Error(error.message||'Accounts save outcome could not be confirmed.');
 recordSaveDebugError(error,'accounts-save',owner);
 const known=error?.code==='SAVE_NOT_COMMITTED'&&error.committed===false&&!a.publication&&!a.retired;
 a.retired=true;if(accountsSaveOperation?.attempt===a)accountsSaveOperation=null;
 if(owner.attempt!==a||accountsWriteOperation!==owner){if(!known){try{terminalModalSaveFailure(owner.session,error,()=>false);}catch{/* Global reload protection survives retirement and reporting faults. */}}return false;}
 owner.recovering=true;owner.pending=false;owner.session.busy=false;
 try{
  if(known){
   const accepted=!!a.args&&(a.kind==='rate'||a.prepared||!a.attempted);
   if(!accepted)a.terms=null;
   if(owner.retired||!accountsWriteOwnerCurrent(owner)){if(!owner.invalidated)invalidateAccountsWriteOperation(true,owner);owner.session.awaitSave=false;syncModalSubmit();return false;}
   let equal=false,readable=false;try{equal=JSON.stringify(store.read())===owner.baseline;readable=true;}catch{/* Retry requires an independent readable baseline. */}
   assertAccountsCurrent(owner);
   if(!equal){
    owner.retired=true;owner.invalidated=true;owner.session.terminal=true;owner.session.cancelled=true;
    const guidance='This Accounts change was not saved. '+(readable?'The saved campaign no longer matches this form.':'The saved campaign could not be checked.')+' Reload before reviewing a new Accounts change.';
    try{requireCampaignReload(error,guidance,'accounts-save');}catch{/* Guards are already latched. */}
    try{if(accountsReportsCurrent(owner)){$('modal-error').textContent=guidance;if(accountsReportsCurrent(owner))message(guidance,true);}}catch{/* Keep terminal guards. */}return false;
   }
   if(a.terms)restoreAccountsControls(owner,a);else for(const [c,disabled]of [...a.controls||[],...a.referenceControls||[]]){c.disabled=disabled;assertAccountsCurrent(owner);}
   assertAccountsCurrent(owner);
   owner.retry=accepted?{kind:a.kind,args:a.args,rounding:a.rounding,terms:accountsTerms(owner.form)}:null;
   owner.attempt=null;owner.session.awaitSave=false;syncModalSubmit();assertAccountsCurrent(owner);$('modal-error').textContent=error.message;assertAccountsCurrent(owner);return false;
  }
  owner.retired=true;owner.invalidated=true;owner.session.terminal=true;owner.session.cancelled=true;owner.session.awaitSave=false;
  if(!activeModal&&$('modal').open&&modalGeneration===owner.closingGeneration)activeModal=owner.session;
  try{terminalModalSaveFailure(owner.session,error,()=>accountsReportsCurrent(owner));}catch{/* Reload guards precede reporting. */}
  return false;
 }catch(reportError){
  owner.retired=true;owner.invalidated=true;owner.session.terminal=true;owner.session.cancelled=true;
  if(!known){try{terminalModalSaveFailure(owner.session,a.publication?new SaveCommittedPublicationError(a.publication.revision,reportError):reportError,()=>accountsReportsCurrent(owner));}catch{/* Already terminal. */}}
  else{owner.session.awaitSave=false;for(const report of [()=>{$('modal-submit').disabled=true;},()=>{$('modal-cancel').disabled=false;},()=>{$('modal-close').disabled=false;},()=>{$('modal-error').textContent='This Accounts change was not saved. Close and reopen the form before trying again.';}]){if(activeModal!==owner.session)break;try{report();}catch{/* Keep dismissal best-effort. */}}}
  return false;
 }finally{if(accountsWriteOperation===owner&&owner.attempt===a){owner.pending=false;owner.session.busy=false;restoreAccountsDismissal(owner);}owner.recovering=false;if(known&&!owner.invalidated)resumeAccountsPayments(owner);}
}
function acceptAccountsAttempt(a,args,rounding){Object.defineProperties(a,{args:{value:args,enumerable:true},rounding:{value:rounding,enumerable:true}});}
function submitAccounts(owner){
 const a=beginAccountsAttempt(owner,owner.kind);if(!a)return false;
 try{
  if(owner.kind!=='bundle')normaliseAccountsFields(owner,a);
  assertAccountsCurrent(owner);const data=new FormData(owner.form);assertAccountsCurrent(owner);
  if(owner.kind==='bundle-preview')return previewAccountsBundle(owner,a);
  acceptAccountsAttempt(a,owner.retry?.args||owner.accepted||retainedPassengerInput({amount:data.get('amount'),reason:data.get('reason')}),owner.retry?.rounding||owner.acceptedRounding||retainedPassengerInput(inputRounding));
  assertAccountsCurrent(owner);lockAccountsControls(owner,a);
  return saveAccountsAttempt(owner,a);
 }catch(error){return accountsWriteFailure(owner,a,new SaveNotCommittedError(error));}
}
function previewAccountsBundle(owner,a){
 const inputs=retainedPassengerInput(expenseInput(owner));assertAccountsCurrent(owner);
 if(!inputs.length)throw Error(owner.form.elements['include-salary']?'Nothing to pay. Select another expense or enter fuel to acquire.':'No fuel to acquire. Your tank may already be full.');
 const quotes=inputs.map(input=>E.expenseQuote(actual(),input)),total=quotes.reduce((n,q)=>n+A.credit(q.amount),0n);assertAccountsCurrent(owner);
 if(total>A.credit(state.bank))throw Error('Insufficient funds for the combined expenses');
 const accepted=retainedPassengerInput({inputs,quotes,total:String(total),before:state.bank,after:String(A.credit(state.bank)-total)}),rounding=retainedPassengerInput(inputRounding);
 const html=(owner.fuelOnly?expenseSummary(quotes[0]):expenseBundleSummary(quotes))+auditFacts([['Cash before payment',money(accepted.before)],['Cash remaining after payment',money(accepted.after)]]);assertAccountsCurrent(owner);
 if(JSON.stringify(store.read())!==owner.baseline)throw Error('The saved campaign changed. Reload before confirming these expenses.');assertAccountsCurrent(owner);
 a.retired=true;owner.retired=true;owner.pending=false;owner.session.terminal=true;owner.session.cancelled=true;owner.session.busy=false;owner.session.awaitSave=false;
 const next=captureAccountsOwner('bundle');Object.defineProperties(next,{accepted:{value:accepted,enumerable:true},acceptedRounding:{value:rounding,enumerable:true}});next.label='Paid '+quotes.length+' ship expense'+(quotes.length===1?'':'s');accountsWriteOperation=next;accountsWriteEpoch++;
 openAccountsModal(next,owner.fuelOnly?'Confirm refuelling':'Confirm ship expenses',html,'Pay '+money(accepted.total),{retainRounding:true});return false;
}
function saveAccountsAttempt(owner,a){
 const fail=error=>accountsWriteFailure(owner,a,error),settled=()=>{if(accountsSaveOperation?.attempt===a)accountsSaveOperation=null;if(accountsWriteOperation===owner&&owner.attempt===a){owner.pending=false;owner.session.busy=false;if(activeModal===owner.session){owner.recovering=true;try{syncModalSubmit();}catch(error){fail(error);}finally{owner.recovering=false;}}}},finish=candidate=>{
  let completion;try{completion=finishAccountsWrite(owner,a,candidate);}catch(error){const result=fail(error);settled();return result;}
  if(completion&&typeof completion.then==='function')return Promise.resolve(completion).then(value=>{settled();return value;},error=>{const result=fail(error);settled();return result;});
  settled();return completion;
 };
 let result,submitted=false;
 try{
  assertAccountsCurrent(owner);
  if(a.kind==='bundle'){
   const quotes=a.args.inputs.map(input=>E.expenseQuote(actual(),input));
   if(JSON.stringify(quotes)!==JSON.stringify(a.args.quotes)||state.bank!==a.args.before)throw Error('Accepted expense terms changed. Close and review the payment again.');
  }
  const previous=inputRounding;inputRounding=a.rounding;
  try{a.attempted=true;submitted=true;result=act(a.kind==='rate'?'Saved starport berthing rate':owner.label,s=>a.kind==='rate'?S.saveBerthingRate(s,a.args.die):a.kind==='bundle'?S.shipExpenses(s,a.args.inputs):owner.kind==='correction'?S.bankCorrection(s,a.args.amount,a.args.reason):S.expense(s,a.args.amount,a.args.reason),owner.revision,{announce:false,onPrepared:()=>{
   a.prepared=true;assertAccountsCurrent(owner);if(JSON.stringify(store.read())!==owner.baseline)throw Error('The saved campaign changed. Reload before saving this Accounts change.');assertAccountsCurrent(owner);a.publicationArmed=true;accountsSaveOperation={owner,attempt:a};
  }});}finally{if(inputRounding===a.rounding)inputRounding=previous;}
 }catch(error){return fail(submitted?error:new SaveNotCommittedError(error));}
 return result&&typeof result.then==='function'?Promise.resolve(result).then(finish,fail):finish(result);
}
function finishAccountsWrite(owner,a,candidate){
 a.retired=true;
 if(!a.publication||a.publication.revision!==owner.revision+1)throw Error('Accounts save completion did not publish the expected campaign.');
 owner.session.savedRevision=a.publication.revision;
 if(JSON.stringify(candidate)!==a.publicationBaseline)throw Error('Accounts save completion did not publish the accepted change.');
 if(!accountsWriteOwnerCurrent(owner)){if(activeModal===owner.session&&modalGeneration===owner.generation)throw new SaveCommittedPublicationError(a.publication.revision,Error('The saved Accounts form changed before completion.'));if(!owner.invalidated)invalidateAccountsWriteOperation(false,owner);return false;}
 if(JSON.stringify(store.read())!==a.publicationBaseline)throw new SaveCommittedPublicationError(a.publication.revision,Error('The saved campaign changed before Accounts completion. Reload and review the current campaign.'));
 assertAccountsCurrent(owner);
 if(a.kind==='rate')return finishAccountsRate(owner,a);
 owner.retired=true;owner.session.terminal=true;
 const retained=reconciledMailCheck(a.publication,owner.drafts,owner.check);assertAccountsCurrent(owner);
 $('modal-error').textContent='';assertAccountsCurrent(owner);
 contractDrafts=retained.drafts;mailCheck=retained.check;owner.drafts=[...contractDrafts];owner.draftBaseline=JSON.stringify(contractDrafts);owner.check=mailCheck;owner.checkBaseline=JSON.stringify(mailCheck);
 // The original one-form callback writes and announces before returning. Its
 // generic modal awaits that callback, then closes in the next microtask.
 owner.pending=false;owner.session.awaitSave=false;
 render();if(!accountsWriteOwnerCurrent(owner))return false;
 message(owner.label+' saved.');
 return Promise.resolve().then(()=>{
  if(!accountsWriteOwnerCurrent(owner))return false;
  owner.session.busy=false;owner.closingGeneration=modalGeneration+1;closeModal();return false;
 });
}

function finishAccountsRate(owner,a){
 // Retire the attempt first, while every entry point is still locked.
 owner.retired=true;owner.handoff=true;
 const retained=reconciledMailCheck(a.publication,owner.drafts,owner.check);assertAccountsCurrent(owner);
 const next=captureAccountsOwner('bundle-preview');next.fuelOnly=owner.fuelOnly;next.handoff=true;next.constructing=false;next.entrySession=null;next.session={...owner.session,accountsOwner:null,saveName:'Ship expenses',busy:true,awaitSave:true,terminal:false,cancelled:false};next.session.accountsOwner=next;
 next.generation=modalGeneration+1;next.identity=owner.identity;next.structure=owner.structure;
 assertAccountsCurrent(owner);owner.session.cancelled=true;owner.session.terminal=true;
 activeModal=next.session;modalGeneration=next.generation;modalRevision=state.revision;accountsWriteOperation=next;accountsWriteEpoch++;
 // All fallible handoff work belongs to the saved rate until fully established.
 try{
  assertAccountsCurrent(next);
  for(const [c,disabled]of [...a.controls||[],...a.referenceControls||[]]){c.disabled=disabled;assertAccountsCurrent(next);}
  const rate=next.form.querySelector('[data-action="berthing-rate"]');if(rate){rate.remove();next.identity=accountsControls(next.form);assertAccountsCurrent(next);}
  contractDrafts=retained.drafts;mailCheck=retained.check;next.drafts=[...contractDrafts];next.draftBaseline=JSON.stringify(contractDrafts);next.check=mailCheck;next.checkBaseline=JSON.stringify(mailCheck);
  assertAccountsCurrent(next);updateExpenseEstimate(next);assertAccountsCurrent(next);
  installAccountsSubmit(next);assertAccountsCurrent(next);$('modal-error').textContent='';assertAccountsCurrent(next);
  next.presenting=true;try{render();}finally{next.presenting=false;}assertAccountsCurrent(next);
  next.session.busy=false;next.session.awaitSave=false;syncModalSubmit();assertAccountsCurrent(next);
  next.handoff=false;owner.pending=false;message('Saved starport berthing rate saved.');return false;
 }catch(error){
  // Keep saved provenance even if rotating the retained form fails.
  if(accountsWriteOperation===next){next.attempt={...a,terms:null};next.recovering=true;return accountsWriteFailure(next,next.attempt,new SaveCommittedPublicationError(a.publication.revision,error));}
  return false;
 }
}

const expenseKinds=['berthing','fuel','salary','mortgage','maintenance'];
function updateAccountsDraft(control,normalize){
 const owner=accountsWriteOperation;if(!owner||accountsBusy()||!accountsWriteOwnerCurrent(owner)||!accountsControls(owner.form).includes(control))return false;
 owner.updating=true;accountsWriteEpoch++;
 try{
  if(normalize&&control.dataset.round){const a={terms:accountsTerms(owner.form)};owner.attempt=a;try{normaliseAccountsFields(owner,a);}finally{if(owner.attempt===a)owner.attempt=null;}}
  assertAccountsCurrent(owner);if(owner.kind==='bundle-preview')updateExpenseEstimate(owner);
 }finally{owner.updating=false;}
}
function accountsDraftAvailable(owner){return !!owner&&owner.kind==='bundle-preview'&&!owner.retired&&!accountsBusy()&&accountsWriteOwnerCurrent(owner);}
function expenseInput(owner=accountsWriteOperation){
 if(!owner||!accountsWriteOwnerCurrent(owner)||accountsBusy()&&arguments.length===0)return [];
 const f=new FormData(owner.form);assertAccountsCurrent(owner);
 return E.payableExpenses(expenseKinds.filter(kind=>f.has('include-'+kind)).map(kind=>({kind,fuelShip:state.ship,recurringShip:state.ship,mortgagePayments:f.get('mortgagePayments'),maintenancePayments:f.get('maintenancePayments'),creditStep:creditStep(state),weeks:f.get('weeks'),tons:f.get('fuelTons'),fuelType:f.get('fuelType'),monthly:f.get(kind),months:f.get(kind+'Months'),benefitEnabled:kind==='salary'&&f.has('benefitEnabled'),benefitPercent:f.get('benefitPercent'),notes:f.get('expenseNotes'),otherSupplier:f.has('otherSupplier'),staterooms:roomTotal(state.ship),rooms:roomCounts(state.ship),roomService:state.ship.accommodation?.roomService,period:f.get(kind+'Period'),units:f.get(kind+'Units'),passengers:occupants(passengerShip(state)).passengers,crew:occupants(passengerShip(state)).crew,bookedLowBerths:passengerTotals(state).low})));
}
function coveredPaymentsMarkup(expense){
 const q=expense.mortgage||expense.maintenance;if(!q)return '';
 return `<details class="covered-payments" data-payment-first="${esc(q.firstDueDate)}" data-payment-count="${q.periods}" data-payment-amount="${esc(q.before.payment)}" data-payment-rendered="0"><summary>${q.periods} installment${q.periods===1?'':'s'} covered</summary><div class="covered-payments-scroll"><table><thead><tr><th>Due date</th><th>Amount</th></tr></thead><tbody></tbody></table></div></details>`;
}
const coveredPaymentsWorking=new WeakSet();
function pauseAccountsPayments(details){const owner=accountsWriteOperation;if(!accountsBusy()||!owner.form.contains(details))return false;(owner.pausedPayments??=new Set()).add(details);return true;}
function resumeAccountsPayments(owner){if(accountsWriteOperation!==owner||!accountsWriteOwnerCurrent(owner)||accountsBusy())return;const paused=owner.pausedPayments;owner.pausedPayments=null;for(const details of paused||[])if(details.isConnected&&details.open)renderCoveredPayments(details).catch(error=>recordDebugError(error,'accounts-details'));}
async function renderCoveredPayments(details){
 if(!details.open||coveredPaymentsWorking.has(details)||pauseAccountsPayments(details))return;coveredPaymentsWorking.add(details);
 try{
  const count=Number(details.dataset.paymentCount),body=details.querySelector('tbody');
  while(details.isConnected&&details.open&&Number(details.dataset.paymentRendered)<count){
   if(pauseAccountsPayments(details))return;
   const start=Number(details.dataset.paymentRendered),end=Math.min(count,start+100),rows=[];
   for(let i=start;i<end;i++)rows.push('<tr><td>'+esc(advancePaymentDate(details.dataset.paymentFirst,i))+'</td><td class="number">'+money(details.dataset.paymentAmount)+'</td></tr>');
   body.insertAdjacentHTML('beforeend',rows.join(''));details.dataset.paymentRendered=String(end);
   if(end<count)await new Promise(requestAnimationFrame);
  }
 }finally{coveredPaymentsWorking.delete(details);}
}
function expenseSummary(q){const reference={berthing:'berthing',fuel:'refuel',staterooms:'support-cost',passengerSupport:'support-cost',salary:'salary',mortgage:'mortgage',maintenance:'maintenance',lifeSupportRefill:q.pricingModel==='compartments-v1'?'support-refill':'support-pricing'}[q.kind];return '<h3>Calculation '+(reference?ruleInfo(reference):'')+'</h3>'+coveredPaymentsMarkup(q)+auditFacts([['Expense',q.label],['Location',q.worldName],...E.recurringExpenseDetails(q),['Total charge',money(q.amount)],...(q.notes?[['Notes',q.notes]]:[])])+'<p class="help rule-footnote">Recorded reference: '+esc(q.reference)+'</p>'+(q.fixedAmount?'':roundingFootnote([],q.roundingStep||1));}
function expenseBundleSummary(quotes){
 const total=quotes.reduce((n,q)=>n+A.credit(q.amount),0n);
 return table(['Expense','Amount'],quotes.flatMap(q=>q.benefit?[['Crew salaries',q.benefit.salaryAmount],['Mustering-out benefit ('+q.benefit.percent+'%)',q.benefit.total]]:[[q.label,q.amount]]).map(([label,amount])=>'<tr><td>'+esc(label)+'</td><td class="number">'+money(amount)+'</td></tr>'))+auditFacts([['Combined total',money(String(total))]])+quotes.map(q=>'<details><summary>'+esc(q.label)+' calculation and rules</summary>'+expenseSummary(q)+'</details>').join('');
}
function updateFuelAvailability(owner=accountsWriteOperation){
 if(!owner||!accountsWriteOwnerCurrent(owner)||accountsBusy()&&arguments.length===0)return false;
 const box=$('fuel-availability');if(!box)return;
 const advisory=$('fuel-availability-advice');if(advisory){advisory.hidden=!state.settings.fuelAvailabilityAlert;advisory.innerHTML=esc(E.fuelAvailabilityAdvice(actual()))+' '+ruleInfo('fuel-availability');}
 const f=new FormData(owner.form),type=f.get('fuelType'),selected=f.has('include-fuel');assertAccountsCurrent(owner);
 const {port,water,standard}=E.fuelAvailability(actual(),type);
 const confirmed=f.has('otherSupplier')&&String(f.get('expenseNotes')||'').trim();
 let text='';
 if(selected&&!standard&&!confirmed){
  const source=type==='water'?'Usable water is not established at '+actual().name+'.':(type==='refined'?'Refined':'Purchased unrefined')+' fuel is not supplied by Starport '+port+' at '+actual().name+'.';
  const alternative=type!=='water'&&water?' Choose Collect water for free unrefined fuel, or':type==='refined'&&['C','D'].includes(port)?' Choose Purchased unrefined fuel, or':'';
  text=type==='water'?'Water availability is not established at '+actual().name+'. Advisory only: collection remains available. Access, equipment and time are resolved in play.':'Fuel unavailable: '+source+alternative+' tick Other supplier / referee confirms availability and describe the confirmed source in Notes / fuel source. Preview is disabled until a valid source is selected.';
 }
 if(box.textContent!==text){box.textContent=text;assertAccountsCurrent(owner);}
 box.hidden=!text;assertAccountsCurrent(owner);
 const select=owner.form.elements.fuelType;
 if(text)select.setAttribute('aria-describedby','fuel-availability');else select.removeAttribute('aria-describedby');assertAccountsCurrent(owner);
}
function updateExpenseEstimate(owner=accountsWriteOperation){
 if(!owner||!accountsWriteOwnerCurrent(owner)||accountsBusy()&&arguments.length===0||!$('expense-estimate'))return false;
 const wasUpdating=owner.updating;owner.updating=true;
 try{
  for(const e of owner.form.querySelectorAll('[data-expense-kind]')){const selected=owner.form.elements['include-'+e.dataset.expenseKind].checked;e.hidden=!selected;assertAccountsCurrent(owner);for(const x of e.querySelectorAll('input,select')){x.disabled=!selected;assertAccountsCurrent(owner);}}
  const fund=owner.form.elements.benefitEnabled,rate=owner.form.elements.benefitPercent,salary=owner.form.elements.salary;
  if(fund&&rate&&salary){rate.disabled=fund.disabled||!fund.checked;assertAccountsCurrent(owner);salary.disabled=fund.disabled||fund.checked;assertAccountsCurrent(owner);salary.closest('label').hidden=fund.checked;assertAccountsCurrent(owner);}
  updateFuelAvailability(owner);assertAccountsCurrent(owner);
  let html,valid;
  try{
   const inputs=expenseInput(owner);if(!inputs.length)throw Error(owner.form.elements['include-salary']?'Nothing to pay. Select another expense or enter fuel to acquire.':'No fuel to acquire. Your tank may already be full.');
   const quotes=inputs.map(input=>E.expenseQuote(actual(),input));assertAccountsCurrent(owner);
   const f=new FormData(owner.form),skipped=f.has('include-fuel')&&E.zeroFuel({kind:'fuel',tons:f.get('fuelTons')});assertAccountsCurrent(owner);
   html=(skipped?'<p class="help">No fuel to purchase (0 tons). Fuel is omitted; the other selected expenses can be paid.</p>':'')+expenseBundleSummary(quotes);valid=true;
  }catch(e){assertAccountsCurrent(owner);html='<p class="notice" role="alert"><strong>Cannot preview: </strong>'+esc(e.message)+'</p>';valid=false;}
  assertAccountsCurrent(owner);replaceReferenceContent($('expense-estimate'),html);assertAccountsCurrent(owner);owner.session.valid=valid;syncModalSubmit();assertAccountsCurrent(owner);
 }finally{owner.updating=wasUpdating;}
}

function expensePeriod(kind){return `<div class="split">${select(kind+'Period','Refill / billing period',[['week','Weeks'],['month','Months']],'week')}${field(kind+'Units','Number of periods',1,'number','min="1" step="1"')}</div><p class="help">Weekly cost is one quarter of the monthly rate (four-week billing month).</p>`;}
function recurringExpenseFields(){
 return ['mortgage','maintenance'].map(kind=>{
  const m=state.ship[kind],name=kind==='mortgage'?'Mortgage':'Monthly maintenance';
  if(!m)return `<fieldset class="expense-choice"><legend>${name}</legend><p class="help">Enter ${name.toLowerCase()} in Settings to track its cost and pay ahead.</p></fieldset>`;
  const paidOff=kind==='mortgage'&&!m.remainingPayments,status=kind==='mortgage'?mortgageStatus(state):maintenanceStatus(state);
  const due=status.calendarError||((Number(status.duePayments)>0?status.duePayments+' payment'+(Number(status.duePayments)===1?'':'s')+' due':'No payment due yet')+'.');
  return `<fieldset class="expense-choice"><legend>${paidOff?name:check('include-'+kind,name)}</legend><p><strong>${money(m.payment)}</strong> every 4 weeks (28 days)${paidOff?' · All scheduled payments paid':''}</p>${paidOff?'':`<p class="help">Next unpaid payment due ${esc(m.nextDueDate)}. ${esc(due)}${m.lastPaidDueDate?' Paid through installment due '+esc(m.lastPaidDueDate)+'.':''}</p><div data-expense-kind="${kind}" hidden>${field(kind+'Payments','Number of payments to pay now',1,'number','min="1" '+(kind==='mortgage'?'max="'+m.remainingPayments+'" ':'')+'step="1"')}<p class="help">Each payment covers the next unpaid installment, including overdue installments first. You may pay future installments in advance.</p></div>`}</fieldset>`;
 }).join('');
}
function shipExpenses(initialFuelType=null){
 if(!state.initialized)throw Error('Set up a campaign first.');
 const owner=startAccountsOwner('bundle-preview');if(!owner)return false;owner.fuelOnly=!!initialFuelType;
 const fuelOnly=!!initialFuelType;
 const w=actual(),port=E.starport(w),saved=w.berthingRate?.port===port,defaults=state.ship.expenses||{};
 return openAccountsModal(owner,fuelOnly?'Refuel':'Ship expenses',()=>`<p><strong>${esc(w.name)}</strong> · Actual ship location · Starport ${esc(port)}</p>${fuelOnly?'':`<p class="help">Select any or all expenses to pay together.</p>${btn('Select all expenses','expenses-all')}`}
 ${fuelOnly?'':`<fieldset class="expense-choice"><legend>${check('include-berthing','Berthing',!initialFuelType)}</legend><div data-expense-kind="berthing">${!saved&&E.berthMultipliers[port]?btn('Roll & save starport rate','berthing-rate','',true):''}${field('weeks','Weeks to pay',1,'number','min="1" step="1"')}<p class="help">One saved 1D roll per starport. The weekly rate is reused on later visits.</p></div></fieldset>`}
 <fieldset class="expense-choice"><legend>${fuelOnly?'<input type="checkbox" name="include-fuel" checked hidden>Fuel':check('include-fuel','Fuel',false)}</legend><div data-expense-kind="fuel" hidden>${fuelPlanning()}<div class="split">${select('fuelType','Fuel type',[['refined','Refined · Cr500/ton'],['unrefined','Purchased unrefined · Cr100/ton'],['water','Collect water · Free unrefined fuel']],initialFuelType||(['A','B'].includes(port)?'refined':'unrefined'))}${field('fuelTons','Fuel to acquire · tons',suggestedFuel(!!initialFuelType),'number','min="0" step="1"','tons')}</div>${state.settings.fuelAvailabilityAlert?'<p id="fuel-availability-advice" class="notice" role="status">'+esc(E.fuelAvailabilityAdvice(actual()))+' '+ruleInfo('fuel-availability')+'</p>':''}<p id="fuel-availability" class="notice" role="alert" hidden></p><p class="help">A/B list refined fuel; unrefined may be offered at referee discretion or under local policy. C/D list unrefined fuel. Usable water provides free unrefined fuel at any port, including E/X. Water collection is always selectable. Missing hydrographics or planet information is an advisory warning only. Confirming fuel expenses adds purchased or collected fuel to the configured fuel capacity. Collection equipment, time and fuel-grade effects are resolved in play. Power-plant and small-craft use are not tracked separately.</p>${check('otherSupplier','Other supplier / referee confirms purchased fuel availability (explain in notes)')}</div></fieldset>
 ${fuelOnly?'':`<fieldset class="expense-choice"><legend>${check('include-salary','Crew salaries')}</legend><div data-expense-kind="salary" hidden><div class="split">${field('salary','Total crew salaries · Cr per month',defaults.salary||'0','number','min="1" step="1"','credits')}${field('salaryMonths','Crew salaries · months to pay',1,'number','min="1" step="1"')}</div>${activeCrew(state.ship).length?crewBenefitFields(state.ship):''}</div></fieldset>`}
 ${fuelOnly?'':recurringExpenseFields()}
 ${fuelOnly?'':'<p class="help">Cabin and person support costs are included in Refill life support, not paid separately. Existing stock and historical payments are retained without automatic credit. Crew salary is remembered after payment.</p>'}${field('expenseNotes',fuelOnly?'Notes / fuel source (optional)':'Notes / billing period (optional)','')}<div id="expense-estimate" aria-live="polite"></div><p class="help">${fuelOnly?'Confirming records only this fuel purchase or collection. Undo reverses the fuel and bank changes.':'One confirmation pays the selected expenses together. Each charge has its own ledger entry; undo reverses the whole payment.'}</p>`,fuelOnly?'Preview fuel':'Preview expenses');
}
function selectAllExpenses(){
 const owner=accountsWriteOperation;if(!accountsDraftAvailable(owner))return false;
 owner.updating=true;accountsWriteEpoch++;
 try{for(const kind of expenseKinds){const control=owner.form.elements['include-'+kind];if(control&&!control.disabled){control.checked=true;assertAccountsCurrent(owner);}}updateExpenseEstimate(owner);}finally{owner.updating=false;}
}
function rollBerthingRate(control=null){
 const owner=accountsWriteOperation;if(!accountsDraftAvailable(owner))return false;
 const button=owner.form.querySelector('[data-action="berthing-rate"]');
 if(!button||button.disabled||control&&control!==button||!E.berthMultipliers[E.starport(actual())]||actual().berthingRate?.port===E.starport(actual()))return false;
 const a=beginAccountsAttempt(owner,'rate');if(!a)return false;
 try{
  // The inline action never normalizes unrelated typed expense fields.
  acceptAccountsAttempt(a,owner.retry?.args||retainedPassengerInput({die:R.roll(1).total,port:E.starport(actual()),worldId:state.actual}),owner.retry?.rounding||retainedPassengerInput(inputRounding));assertAccountsCurrent(owner);
  lockAccountsControls(owner,a);$('modal-error').textContent='Saving starport berthing rate…';assertAccountsCurrent(owner);return saveAccountsAttempt(owner,a);
 }catch(error){return accountsWriteFailure(owner,a,new SaveNotCommittedError(error));}
}

function ledgerAudit(id){
 const index=state.ledger.findIndex(l=>l.id===id),entry=state.ledger[index];if(!entry)throw Error('Ledger entry not found');
 if(entry.crewBenefitSettlement){const q=entry.crewBenefitSettlement;modal('Crew benefit settlement',auditFacts([['Crew member',q.name],['Recorded at',recordedPaymentDate(state,entry)],['Settlement',q.outcome==='died'?'Returned to ship':'Paid from reserved fund'],['Reserved amount settled',money(q.amount)],['Bank change',money(entry.amount)]]),null);return;}
 if(entry.expense){modal('Ship expense details',auditFacts([['Recorded at',recordedPaymentDate(state,entry)],['Bank change',money(entry.amount)]])+expenseSummary({...entry.expense,worldName:entry.expense.worldName||state.worlds[entry.world]?.name||entry.world||'Not recorded'}),null);return;}
 const later=state.ledger.slice(index+1).reduce((n,e)=>n+A.credit(e.amount),0n),after=A.credit(state.bank)-later,before=after-A.credit(entry.amount);
 const related=entry.lotId?state.ledger.slice(0,index+1).reverse().find(e=>e.lotId===entry.lotId&&['Sale','Purchase'].includes(e.type)):null;
 const purchase=entry.type==='Purchase'?entry:related?.type==='Purchase'?related:null;
 const sale=entry.type==='Sale'?entry:related?.type==='Sale'?related:null;
 const lot=state.lots.find(l=>l.id===entry.lotId),p=state.policies.find(p=>p.id===entry.policyId);
 const saved=purchase?.purchase,details=sale?.audit;
 const historicalSale=state.ledger.find(e=>entry.lotId&&e.lotId===entry.lotId&&e.type==='Sale')?.audit;
 const commodity=saved?.commodity??details?.commodity??lot?.commodity??historicalSale?.commodity;
 const historicalDescription=historicalSale?.description;
 const facts=[['Transaction',entry.type],['Recorded at',recordedPaymentDate(state,entry)],['World',world(entry.world)?.name||'Not recorded'],['Bank change',money(entry.amount)],['Bank before',money(String(before))],['Bank after',money(String(after))]];
 if(entry.lotId)facts.push(['Commodity',good(commodity)?.name||'Not recorded in this older entry'],['Cargo description',saved?.description??details?.description??lot?.description??historicalDescription??'Not recorded']);
 if(entry.reason)facts.push(['Reason / notes',entry.reason]);
 const cash=v=>v==null?'Not recorded':money(v);
 let body=auditFacts(facts),trade=false;
 if(entry.type==='Purchase'){
  trade=true;const offer=lot?.audit?.price,price=saved?.unitPrice??offer?.unitPrice;
  body+='<h3>Purchase</h3>'+auditFacts([['Tons purchased',saved?.quantity==null?'Not recorded in this older entry':saved.quantity+' t'],['Purchase price per ton',cash(price)],['Goods cost',money(String(-A.credit(entry.amount)))],['Purchase broker fee',cash(saved?.fee??lot?.audit?.fee)],['Broker commission percentage',(saved?.feePercent??lot?.audit?.feePercent)==null?'Not recorded':(saved?.feePercent??lot?.audit?.feePercent)+'%'],['Purchase insurance premium',cash(saved?.premium??lot?.audit?.premium)]]);
  body+='<p class="help">This bank entry pays for the goods. Broker fees and insurance premiums have separate ledger entries. Current cargo quantities may be lower after sales or losses.</p>';
  const priceData=saved?.priceAudit??offer?.audit;
  if(priceData)body+=priceAudit(priceData,price,commodity);else body+='<p class="help">The original price rolls and modifiers were not retained in this older entry.</p>';
 }else if(entry.type==='Sale'){
  trade=true;const a=entry.audit||{};
  body+='<h3>Sale calculation '+ruleInfo('profit')+'</h3>'+auditFacts([['Tons sold',a.quantity==null?'Not recorded':a.quantity+' t'],['Sale price per ton',cash(a.unitPrice)],['Gross sale proceeds',cash(a.gross??entry.amount)],['Cost basis of cargo sold',cash(a.basis)],['Sale broker fee',cash(a.fee)],['Broker commission percentage',a.feePercent==null?'Not recorded':a.feePercent+'%'],['Sale tax',cash(a.tax)],['Profit / loss before profit adjustment',cash(a.afterTax)],['Profit retained setting',a.profitPercent==null?'Not recorded in this older sale':a.profitPercent+'%'],['Profit adjustment',cash(a.adjustment)],['Realized profit / loss',cash(a.adjusted)],['Net bank credit after sale charges',cash(a.bankDelta)]]);
  body+='<p class="help">This entry records gross proceeds. Fees, taxes and profit adjustments appear separately in the ledger. The cargo cost was paid earlier and is not deducted from the bank again.</p>';
  if(a.audit)body+=priceAudit(a.audit,a.unitPrice,commodity);
 }else if(entry.type==='Profit adjustment'){
  trade=true;body+='<h3>Retained trading profit '+ruleInfo('profit')+'</h3>'+auditFacts([['Positive profit retained',entry.percent==null?'Not recorded':entry.percent+'%'],['Profit after fees and tax',cash(details?.afterTax)],['Amount removed from profit',money(String(-A.credit(entry.amount)))],['Final realized profit / loss',cash(details?.adjusted)]])+'<p class="help">The profit setting reduces positive profit after fees and taxes. It does not reduce the gross sale price or soften a trading loss. This is a campaign adjustment, not another purchase or tax.</p>';
 }else if(entry.type==='Broker fee'){
  trade=true;body+='<h3>Broker payment '+ruleInfo('broker')+'</h3>'+auditFacts([['Fee paid',money(String(-A.credit(entry.amount)))],['Related transaction',related?.type||'Not recorded']])+'<p class="help">Purchase broker fees become part of the cargo cost basis. Sale broker fees reduce the realized sale profit.</p>';
 }else if(entry.type==='Tax'){
  trade=true;const a=entry.audit||{};
  body+='<h3>Sale tax '+ruleInfo('tax')+'</h3>'+auditFacts([['Tax paid for this lot',money(String(-A.credit(entry.amount)))],['Tax rate',a.rate==null?'Not recorded':a.rate+'%'],['Tax roll',a.dice?.dice?.length?a.dice.dice.join(' + ')+' = '+a.dice.total:'No tax dice recorded'],['Referee override',a.manual?'Yes':'No'],['Tax outcome',a.reason||'Calculated using the applicable bracket']])+'<p class="help">Tax is applied before the positive-profit adjustment.</p>';
 }else if(['Insurance premium','Insurance claim','Insurance amendment'].includes(entry.type)){
  body+='<h3>Insurance '+ruleInfo('insurance')+'</h3>'+auditFacts([['Coverage',p?p.coverage+'%':'Not recorded'],['Original insured goods value',cash(p?.insuredValue)],['Insured destination',world(p?.destination)?.name||'Not recorded'],['Recorded premium rate',p?.manual?'Referee-entered':p?.rate==null?'Not recorded':p.rate+'%'],['Insured distance',p?.distance==null?'Not recorded':p.distance+' parsecs'],['Travel zones',(p?.zones||[]).join(', ')||'Not recorded'],...(entry.quantity?[['Lost cargo',entry.quantity+' t'],['Cost basis written off',cash(entry.basisWrittenOff)]]:[])]);
  body+='<p class="help">'+(entry.type==='Insurance premium'?'The premium is paid once and added to cargo cost basis.':entry.type==='Insurance claim'?'This is the payment recorded after referee approval. Claim processing and timing are outside this tool.':'This records the premium change or refund for an amended policy.')+'</p>';
 }else if(entry.contractId){
  const c=state.contracts.find(c=>c.id===entry.contractId);
  const linkedPenalty=c?.kind==='freight'&&c.status==='delivered'&&c.late===true&&c.deliveredHours===entry.hours&&c.payout===entry.amount?c.penaltyDie:null;
  const penalty=entry.late?(entry.penaltyDie??linkedPenalty??'Not recorded'):'Not required';
  if(c?.kind==='passenger')body+='<h3>Passenger payment</h3>'+passengers.details(c);else body+='<h3>Delivery payment '+ruleInfo(c?.kind==='mail'?'mail':'freight-delivery')+'</h3>'+auditFacts([['Cargo description',c?.description||c?.kind||'Not recorded'],['Tons delivered',c?.quantity==null?'Not recorded':c.quantity+' t'],['Destination',world(c?.destination)?.name||'Not recorded'],['Agreed payment',cash(c?.payment)],['Payment received',cash(entry.amount)],['Late delivery',entry.late?'Yes':'No'],['Late-penalty roll',penalty]])+'';
 }else if(entry.type==='Opening bank')body+='<p class="help">The funds entered when this campaign was set up. This is starting money, not trading income.</p>';
 else if(entry.type==='Manual expense')body+='<p class="help">An operating expense entered by the player. It reduces the bank balance and is kept separate from cargo cost basis.</p>';
 else if(entry.type==='Referee bank correction')body+='<p class="help">A referee adjustment to the bank balance for the reason recorded above. It is not a cargo sale.</p>';
 else if(entry.type==='Rounding adjustment')body+='<p class="help">This records the bank change from applying the previewed rounding option. It is not trading profit.</p>';
 else body+='<p class="help">Recorded bank transaction. Additional historical calculation details are not available.</p>';
 if(trade)body+=tradeFootnotes();
 if(entry.roundingStep)body+=roundingFootnote([],entry.roundingStep);
 modal(entry.type+' details',body,null);
}
function depositForm(){
 modal('Record deposit',`${field('amount','Deposit amount - Cr','0','number','min="1" step="1"','credits')}${field('reason','Description / source','')}`,f=>{
  const amount=up(f.get('amount'),creditStep(state)),reason=String(f.get('reason')||'').trim();
  if(amount<=0n||!reason)throw Error('Positive deposit and description required');
  modal('Confirm deposit',auditFacts([['Deposit',money(amount)],['Description / source',reason],['Location',actual().name],['Bank before',money(state.bank)],['Bank after',money(A.credit(state.bank)+amount)]])+roundingFootnote([],creditStep(state)),()=>act('Manual deposit',s=>S.deposit(s,String(amount),reason)),'Deposit '+money(amount),true,{retainRounding:true,awaitSave:true});return false;
 },'Preview deposit');
}
function expenseForm(correction=false){const owner=startAccountsOwner(correction?'correction':'manual');if(!owner)return false;owner.label=correction?'Bank correction':'Manual expense';return openAccountsModal(owner,correction?'Referee bank correction':'Record expense',()=>`${field('amount',correction?'Bank change · Cr (negative removes money)':'Expense · Cr','0','text','','credits')}${field('reason','Description / reason','')}`);}
function fuelFields(){const f=state.ship.fuel&&{...state.ship.fuel,...fuelCapacities(state.ship)};return `<fieldset class="expense-choice"><legend>Ship size & fuel ${ruleInfo('bladders')}</legend><div class="split">${field('shipTons','Ship displacement - tons',f?.displacementTons??'','number','min="1" step="1"')}${field('fuelCapacity','Base fuel tank capacity - tons',f?.baseCapacityTons??f?.capacityTons??'','number','min="1" step="1"')}${field('bladderTons','Fuel bladder capacity - tons',f?.bladderTons??0,'number','min="0" step="1"')}${field('fuelAboard','Fuel aboard - tons',f?.aboardTons??'','number','min="0" step="1"')}</div><p id="fuel-settings-estimate" class="help" role="status"></p><p class="help">Empty bladders use no cargo space. Only fuel above the base tank capacity occupies cargo space; this space is freed as fuel is consumed. Base tanks fill first and bladder fuel is used first. Bladder hardware is accounted for in ship specifications, not charged against cargo here. Enter the maximum bladder capacity directly in tons. This capacity stays fixed when the hull size or jump rating changes. Set zero for no bladders. Installing capacity does not add fuel or change jump range.</p><p class="help">Enter ship size, base tank and fuel aboard to enable tracking. Ship displacement is the entire hull, separate from cargo capacity. Enter the total base tank capacity you want tracked, including any power-plant or small-craft allowance. Optional bladders are added separately. Power-plant and small-craft use are not tracked separately. Initial stock and corrections here do not charge the bank. Buy or collect fuel through Ship expenses.</p><p class="help rule-footnote">Jump fuel ${ruleInfo('jump-fuel')} · Leave all fields blank only when fuel tracking is not configured.</p></fieldset>`;}
function readFuel(f){const values=['shipTons','fuelCapacity','fuelAboard'].map(k=>String(f.get(k)??'').trim());if(values.every(v=>v==='')){if(Number(f.get('bladderTons')||0)!==0)throw Error('Enter ship displacement, fuel tank capacity and fuel aboard before adding bladder capacity.');return undefined;}if(values.some(v=>v===''))throw Error('Enter ship displacement, fuel tank capacity and fuel aboard together.');const fuel=configureFuel(Number(values[0]),Number(values[1]),Number(values[2]),Number(f.get('bladderTons')||0),Number(f.get('jump'))),hold=f.get('capacity'),previous=fuelCapacities(state.ship);if(A.cmp(fuel.bladderTons,hold)>0&&!(previous?.bladderTons===fuel.bladderTons&&A.cmp(hold,state.ship.capacity)>=0))throw Error('Fuel bladder capacity exceeds cargo hold capacity. Enter no more than '+A.decimal(hold)+' tons. Empty bladders still use no cargo space.');return fuel;}
function updateFuelSettingsEstimate(form=$('modal-form')){const el=form?.querySelector('#fuel-settings-estimate');if(!el)return;try{const f=readFuel(new FormData(form));el.textContent=f?'Fuel in bladders: '+bladderSpace({fuel:f})+' t of '+f.bladderTons+' t capacity. Total fuel capacity: '+f.capacityTons+' t. Empty bladders use no cargo space.':'Fuel tracking not configured.';}catch(e){el.textContent=e.message;}}
function nextFuel(){const to=world(state.route[state.routeIndex+1]);return to&&actual()?jumpFuel(state.ship,M.distance(actual(),to)):null;}
function suggestedFuel(full=false){const f=state.ship.fuel;if(!f)return 1;let q=null;try{q=nextFuel();}catch{}return full||!q?f.capacityTons-f.aboardTons:Math.max(0,q.tons-f.aboardTons);}
function fuelPlanning(){if(!state.ship.fuel)return '<p class="help">Set ship displacement, tank capacity and fuel aboard in Ship settings to calculate and track jump fuel. Until configured, fuel expenses record payments only.</p>';const f=state.ship.fuel;let next='No next jump planned.';try{const q=nextFuel();if(q)next='Next jump: '+q.distance+' pc; '+q.displacementTons+' tons x 10% x '+q.distance+' = '+q.tons+' tons required. Need to acquire '+Math.max(0,q.tons-q.before)+' tons.'+(q.tons>f.capacityTons?' This jump needs more fuel than the tank can hold.':'');}catch(e){next=e.message;}return '<p>'+f.aboardTons+' / '+f.capacityTons+' tons aboard. '+esc(next)+'</p><div class="row">'+btn('Fuel for next jump','fuel-next')+btn('Fill tank','fuel-fill')+'</div><p class="help rule-footnote">Jump fuel '+ruleInfo('jump-fuel')+'</p>';}
function setFuelQuantity(full){const owner=accountsWriteOperation;if(!accountsDraftAvailable(owner))return false;owner.updating=true;accountsWriteEpoch++;try{const q=full?suggestedFuel(true):(nextFuel()?suggestedFuel():null);assertAccountsCurrent(owner);if(q===null)throw Error('Plan the next jump first.');owner.form.elements.fuelTons.value=q;assertAccountsCurrent(owner);updateExpenseEstimate(owner);}finally{owner.updating=false;}}
function supportFields(){const q=supportStock(passengerShip(state));return field('supportCapacity','Standard refill target · days',q.targetDays,'number','min="1" step="1"')+field('supportRemaining','Recorded endurance · days',q.remainingDays??q.legacyDays??0,'number','min="0" step="any"')+field('supportUnits','Set actual LSS aboard (optional; overrides days)','','number','min="0" step="any"')+'<p class="help">'+(q.remainingUnits==null?'Legacy recorded days need a confirmed complement or actual LSS count.':supportDisplay(q.stockUnits)+' LSS aboard. Endurance changes with the complement; saving unchanged days preserves those units.')+' '+(q.internalCapacityUnits==null?'Enter hull displacement to determine physical storage.':'Internal capacity: '+q.internalCapacityUnits+' LSS. Overflow: '+q.cargoTons+' t.')+'</p>';}
function readSupport(f,ship){
 const target=Number(f.get('supportCapacity')),remaining=String(f.get('supportRemaining')??'').trim(),units=String(f.get('supportUnits')??'').trim(),old=supportStock(passengerShip(state));
 if(!Number.isSafeInteger(target)||target<1)throw Error('Enter a positive whole-day standard refill target.');
 const options={targetDays:target};
 if(units!=='')options.stockUnits=units;
 else if(!state.ship.lifeSupport||remaining!==String(old.remainingDays??old.legacyDays??0)){if(remaining==='')throw Error('Enter recorded days or actual LSS aboard.');options.stockDays=remaining;}
 return configureSupport(passengerShip({...state,ship}),options);
}
function refillSupport(){if(!state.ship.lifeSupport){services.close();settings();return;}inputRounding=[];services.open('support');}
function totalAboard(a){return ['passengers','crew'].reduce((n,role)=>n+tiers.reduce((v,t)=>v+(a[role]?.[t]??0),0),0);}
function accommodationFields(){
 const a=occupants(state.ship),rooms=roomCounts(state.ship);
 return `<fieldset class="expense-choice"><legend>Cabins & people aboard ${ruleInfo('support-cost')}</legend>
 <h3>All installed cabins — crew and passengers combined</h3><p class="help">Count each cabin once, including empty cabins. These are cabin totals, not passenger numbers. Service levels determine the cabin charge.</p>
 ${tiers.map(t=>`<div class="split">${field('rooms-'+t,t[0].toUpperCase()+t.slice(1)+' service · cabins',rooms[t]??0,'number','min="0" step="1"')}${select('roomService-'+t,'Cabin running-cost rate',[['low','Low · Cr100/month (campaign)'],['middle','Standard · Cr1,000/month'],['high','High cabin · Cr1,000/month'],['luxury','Luxury cabin · Cr1,000/month'],['custom','Custom monthly cost']],state.ship.accommodation?.roomService?.[t]?.level??t)}${field('roomCustom-'+t,'Custom Cr/cabin/month',state.ship.accommodation?.roomService?.[t]?.monthly??E.supportRates[t],'number','min="0" step="1"','credits')}</div>`).join('')}
 <h3>Awake people aboard (including crew)</h3>${passengerTotals(state).total?'<p class="notice">These editable counts exclude the '+passengerTotals(state).total+' automatically booked passengers. Do not enter booked people twice. Review reserved crew cabins in Freight/Mail if this allocation changes.</p>':''}${field('people-middle','Awake people — Middle?',totalAboard(a)-(a.passengers?.high??0)-(a.crew?.high??0)-(a.passengers?.luxury??0)-(a.crew?.luxury??0),'number','min="0" step="1"')}${field('people-high','Awake people — High?',(a.passengers?.high??0)+(a.crew?.high??0),'number','min="0" step="1"')}${field('people-luxury','Awake people - Luxury?',(a.passengers?.luxury??0)+(a.crew?.luxury??0),'number','min="0" step="1"')}${field('occupiedLowBerths','Actual occupied low berths',state.ship.accommodation?.occupiedLowBerths??0,'number','min="0" step="1"')}<p class="help">Count frozen people only in occupied low berths, never in awake Middle/High/Luxury counts. Crew are included once in their awake service group. Low-service cabin billing does not identify frozen occupants. People are counted separately from cabins. Middle, High and Luxury refill rates are editable below per person per 28 days. Every occupied frozen Low berth costs Cr100 per 28 days. Include upgraded occupants in their selected High or Luxury service count. Enter each person in one group only. The total is Middle + High + Luxury; for example, 4 Middle + 2 High + 1 Luxury = 7 people. Sharing a cabin does not add cabins.</p>
 <p class="help">Default cargo reservation: High passengers × 1 ton + Luxury passengers × 2 tons. Middle passengers reserve no cargo space under your campaign rule.</p>${check('luggageOverride','Override total luggage tons',manualLuggage(state.ship))}${field('luggageTons','Total luggage · tons (automatic unless overridden)',state.ship.accommodation?.luggageTons??'0','number','min="0" step="1"','tons')}<p class="help">Leave the override off for the default. Two High passengers reserve 2 tons; two Luxury passengers reserve 4 tons, deducted from available cargo. An override is a total, not a per-person multiplier.</p>
 <div id="luggage-estimate" role="status" aria-live="polite"></div><h3>Life support supplies</h3>${['middle','high','luxury'].map(t=>field('refillRate-'+t,t[0].toUpperCase()+t.slice(1)+' refill - Cr/person/28 days',refillPersonRate(state.ship,t),'number','min="0" step="1"','credits')).join('')}${supportFields()}<p class="help">The standard refill target defaults to 28 days. Physical stock is measured in LSS: 1 per awake person/day, 0.1 per occupied low berth/day. Hourly consumption is exact. Changing the complement preserves supplies and recalculates endurance. Enter actual LSS to replace total inventory, or edit recorded days to set it at the entered complement. Total replacement allocates internal storage first; use GM Adjustment in Refill to change compartments independently. Hull storage holds 4 LSS per ton; overflow reserves 0.01 cargo tons per LSS. Empty supplies warn; survival effects are resolved by the referee.</p>
 <div id="accommodation-estimate" aria-live="polite"></div>
 <details><summary>Cabin charges — rules & campaign assumptions</summary><p>Campaign convention: middle, high and luxury cabins have a Cr1,000 monthly cost basis each. Cabin and configured person costs combine into the daily LSS tariff; no occupants means zero cabin charge. Middle-service people cost Cr1,000/month. Luxury service costs Cr5,000 per person per 28 days under the same campaign convention; its cabin charge remains Cr1,000. <strong>Campaign change: High-passenger life support is raised from the Core Rulebook’s Cr1,000 to Cr3,000 per person per month.</strong> This includes crew receiving high service and upgraded middle-cabin occupants. Crew and passengers are combined. Custom cabin rates replace only the cabin charge.</p><p>Core Rulebook Update 2022, pp. 154, 158, 184 and 238; High Guard Update 2022, p. 51. High Guard lists Cr3,000/month for a high stateroom; the campaign uses Cr1,000/month per high cabin. Separately, the Core Rulebook’s normal life-support charge is Cr1,000/month per person; this campaign raises it to Cr3,000/month for each person receiving high service. RAW high passage reserves 1 cargo ton per passenger. Campaign luggage reserves High and Luxury service people at the editable allowance; middle service reserves none.</p><p>Low-service cabin Cr100 and low-service person Cr1,000 remain campaign settings. RAW low berths instead cost Cr100 per occupied berth and exclude frozen occupants from the normal per-person charge. The combined monthly total is divided by 28 and rounded up to whole Credits per day. Final refill charges use the selected Cr1/Cr100 setting. Past payments do not change.</p></details></fieldset>`;
}
function readAccommodation(f){
 const middle=Number(f.get('people-middle')),high=Number(f.get('people-high')),luxury=Number(f.get('people-luxury')||0),occupiedLowBerths=Number(f.get('occupiedLowBerths')||0);if(!Number.isSafeInteger(occupiedLowBerths)||occupiedLowBerths<0)throw Error('Occupied low berths must be a non-negative whole number.');
 if(!Number.isSafeInteger(middle)||middle<0||!Number.isSafeInteger(high)||high<0||!Number.isSafeInteger(luxury)||luxury<0||!Number.isSafeInteger(middle+high+luxury))throw Error('Middle, High and Luxury service counts must be non-negative whole numbers.');
 if(f.has('luggageOverride')&&A.cmp(f.get('luggageTons'),0)<0)throw Error('Luggage override must be zero or more.');
 const groups={passengers:{low:0,middle,high,luxury},crew:{low:0,middle:0,high:0,luxury:0}};
 const includeLuxury=luxury>0||Number(f.get('rooms-luxury')||0)>0||String(f.get('refillRate-luxury')??'5000')!=='5000'||(f.get('roomService-luxury')??'luxury')!=='luxury'||['rooms','passengers','crew','refillRates','roomService'].some(k=>Object.hasOwn(state.ship.accommodation?.[k]??{},'luxury'));
 const accommodation={...state.ship.accommodation,...groups,refillRates:Object.fromEntries(['middle','high','luxury'].map(t=>[t,f.get('refillRate-'+t)??refillPersonRate(state.ship,t)])),occupiedLowBerths,combinedPeople:true,rooms:Object.fromEntries(tiers.map(t=>[t,Number(f.get('rooms-'+t)||0)])),roomService:Object.fromEntries(tiers.map(t=>[t,{level:f.get('roomService-'+t),monthly:f.get('roomCustom-'+t)??String(E.supportRates[t])}])),luggageMode:f.has('luggageOverride')?'manual':'auto',luggageTons:f.has('luggageOverride')?String(up(f.get('luggageTons'))):String(high+2*luxury)};
 if(!includeLuxury)for(const key of ['rooms','passengers','crew','refillRates','roomService'])delete accommodation[key].luxury;
 return accommodation;
}
function updateAccommodationEstimate(form=$('modal-form')){
 const estimate=id=>form?.querySelector('#'+id);
 // Other dialogs also have a mode selector (for example insurance actions).
 const profitMode=form?.elements.mode,customProfit=form?.elements.custom;
 if(profitMode&&customProfit)customProfit.disabled=profitMode.value!=='custom';
 if(!estimate('accommodation-estimate'))return;
 form.elements.luggageTons.disabled=!form.elements.luggageOverride.checked;if(!form.elements.luggageOverride.checked){const high=Number(form.elements['people-high'].value)+2*Number(form.elements['people-luxury'].value);form.elements.luggageTons.value=Number.isSafeInteger(high)&&high>=0?String(high):'';}for(const t of tiers)form.elements['roomCustom-'+t].disabled=form.elements['roomService-'+t].value!=='custom';
 try{
  const f=new FormData(form),a=readAccommodation(f),anchored=structuredClone(state.ship);anchorSupport(anchored,{complementShip:passengerShip(state)});const rawShip={...anchored,accommodation:a,fuel:readFuel(f),roundTons:true};rawShip.lifeSupport=readSupport(f,rawShip);const ship=passengerShip({...state,ship:rawShip}),effective=ship.accommodation;const luggage=passengerLuggage(ship),other=A.sub(S.used(state),A.sum([passengerLuggage(passengerShip(state)),bladderSpace(state.ship),supportCargo(passengerShip(state))])),available=A.sub(f.get('capacity'),A.sum([other,luggage,bladderSpace(ship),supportCargo(ship)]));
  if(!form.elements.luggageOverride.checked)form.elements.luggageTons.value=luggage;
  estimate('luggage-estimate').textContent='Luggage reserved: '+luggage+' tons'+(a.luggageMode==='manual'?' (total override)':passengerTotals(state).total?' (booked allowances included automatically)':' = '+a.passengers.high+' High × 1 ton + '+(a.passengers.luxury??0)+' Luxury × 2 tons')+'. Cargo space remaining: '+supportDisplay(available)+' tons.';
  const basis=supportCostBasis(ship),monthly=BigInt(basis.peopleMonthly),roomMonthly=BigInt(basis.cabinMonthly);
  estimate('accommodation-estimate').textContent=roomTotal(ship)+' total cabins ('+a.rooms.low+' low, '+a.rooms.middle+' middle, '+a.rooms.high+' high'+(a.rooms.luxury?', '+a.rooms.luxury+' luxury':'')+') · '+totalAboard(effective)+' total people · Cabin charges: '+money(roomMonthly)+' / month · People life support: '+money(monthly)+' / month · Combined: '+money(roomMonthly+monthly)+' / month · Luggage: '+luggage+' t'+(a.luggageMode==='manual'?' (total override)':passengerTotals(state).total?' (booked allowances included)':' ('+a.passengers.high+' High × 1 t + '+a.passengers.luxury+' Luxury × 2 t)')+' · Cargo space remaining: '+supportDisplay(available)+' t';
 }catch{estimate('accommodation-estimate').textContent='Enter valid counts and cargo capacity.';estimate('luggage-estimate').textContent='Enter valid passenger counts and cargo capacity.';}
}
function readMortgage(f){return configureMortgage({originalAmount:f.get('mortgageOriginal')??'',payment:f.get('mortgagePayment')??'',remainingPayments:f.get('mortgageRemaining')??'',totalPaid:f.get('mortgagePaid')??'',nextDueDate:f.get('mortgageDueDate')??''},state.ship.mortgage);}
function readMaintenance(f){return configureMaintenance({payment:f.get('maintenancePayment')??'',nextDueDate:f.get('maintenanceDueDate')??''},state.ship.maintenance);}
function mortgageFields(){
 const m=state.ship.mortgage,numeric='inputmode="numeric" pattern="[0-9]+"';
 return `<fieldset class="expense-choice"><legend>Mortgage ${ruleInfo('mortgage')}</legend><div class="split">${field('mortgageOriginal','Original mortgage amount · Cr',m?.originalAmount??'','text',numeric)}${field('mortgagePayment','Fixed payment · Cr every 4 weeks',m?.payment??'','text',numeric)}${field('mortgageRemaining','Payments remaining',m?.remainingPayments??'','number','min="0" step="1" placeholder="480 for a new mortgage"')}${field('mortgagePaid','Total paid so far · Cr',m?.totalPaid??'','text',numeric)}${field('mortgageDueDate','First / next unpaid payment due',m?.nextDueDate??'','text','placeholder="029-1105"')}</div><p id="mortgage-settings-summary" class="help" role="status"></p><p id="mortgage-settings-help" class="help">A new mortgage normally has 480 payments, each original amount ÷ 240. Enter the actual remaining count and prior total paid for an existing ship; use 0 paid for a new loan. Four-week (28-day) payment intervals are a campaign rule. These figures track scheduled payments, not principal or equity. Saving does not charge the bank. Pay through Ship expenses. Scheduled amounts stay exact. Credit rounding applies to the cash debit; the extra is recorded as incidental costs. Leave all five fields blank for no mortgage tracking.</p></fieldset>`;
}
function maintenanceFields(){
 const m=state.ship.maintenance;
 return `<fieldset class="expense-choice"><legend>Monthly maintenance ${ruleInfo('maintenance')}</legend><div class="split">${field('maintenancePayment','Maintenance · Cr every 4 weeks',m?.payment??'','text','inputmode="numeric" pattern="[0-9]+"')}${field('maintenanceDueDate','First / next unpaid maintenance due',m?.nextDueDate??'','text','placeholder="029-1105"')}</div><p id="maintenance-settings-summary" class="help" role="status"></p><p id="maintenance-settings-help" class="help">A fixed cost every 4 weeks (28 days), with its own payment schedule. Pay one or more periods ahead through Ship expenses. No annual overhaul, penalties or automatic charges are simulated. Saving does not charge the bank. Scheduled costs stay exact. Credit rounding applies to the cash debit; the extra is recorded as incidental costs. Leave both fields blank for no maintenance tracking.</p></fieldset>`;
}
function updateRecurringSettings(form=$('modal-form')){
 for(const kind of ['mortgage','maintenance']){
  const el=form?.querySelector('#'+kind+'-settings-summary');if(!el)continue;
  const names=kind==='mortgage'?['mortgageOriginal','mortgagePayment','mortgageRemaining','mortgagePaid','mortgageDueDate']:['maintenancePayment','maintenanceDueDate'];
  const fields=names.map(name=>form.elements.namedItem(name)),configured=fields.some(field=>field.value.trim()!=='');
  fields.forEach(field=>field.required=configured);
  try{
   const m=kind==='mortgage'?readMortgage(new FormData(form)):readMaintenance(new FormData(form));
   if(!m){el.textContent=kind==='mortgage'?'Mortgage tracking not configured.':'Monthly maintenance not configured.';continue;}
   el.textContent=kind==='mortgage'?'Remaining scheduled payments: '+money(String(A.credit(m.payment)*BigInt(m.remainingPayments)))+' ('+m.remainingPayments+' × '+money(m.payment)+'). Original ÷ 240: '+money(String(up(A.div(m.originalAmount,240))))+' per payment, rounded up to whole Credits.':'Recorded maintenance paid since tracking: '+money(m.paidSinceTracking)+'.';
   if(m.lastPaidDueDate)el.textContent+=' Paid through installment due '+m.lastPaidDueDate+'.';
  }catch(error){el.textContent=error.message;}
 }
}
function characteristicFields(){
 const d=R.characteristicDMs(state.trader);
 return `<details id="characteristic-dms" class="settings-notes" data-settings-group="characteristic-dms"><summary>Characteristic DMs</summary>${field('intDM','INT DM',d.int,'number','step="1" required')}${field('eduDM','EDU DM',d.edu,'number','step="1" required')}${field('tradeSocDM','SOC DM · trade',d.soc,'number','step="1" required')}<p class="help">Supplier and buyer searches default to the higher of EDU or trade SOC; online Admin uses EDU. Each search DM remains editable. INT is stored for future use. Price negotiations add no characteristic DM. Mail uses its separate highest SOC DM below.</p>${state.trader.characteristics===undefined?'<p class="help">Legacy search DM '+signedDM(state.trader.characteristic)+' is copied into both EDU and trade SOC as compatibility defaults, not inferred individual attributes. Mail SOC '+signedDM(state.trader.soc)+' is preserved independently. These defaults are recorded only when you Save changes.</p>':''}</details>`;
}
function settingsFields(){return `<div class="split">${field('name','Campaign',state.name)}${field('ship','Ship name',state.ship.name)}${field('capacity','Cargo capacity · tons',state.ship.capacity,'text','','tons')}${field('jump','Jump rating',state.ship.jump,'number','min="1" max="6"')}${field('broker','Broker skill',state.trader.broker,'number','step="1"')}${field('streetwise','Streetwise skill',state.trader.streetwise,'number','step="1"')}${field('admin','Admin skill',state.trader.admin,'number','step="1"')}${field('characteristic','Freight / passenger search DM',state.trader.characteristic,'number','step="1"')}${characteristicFields()}${field('rank','Highest Naval / Scout rank',state.trader.rank,'number','min="0" step="1"')}${field('soc','Mail · highest SOC DM',state.trader.soc,'number','step="1"')}${select('mode','Profit mode',[['100','RAW · 100%'],['75','Reduced · 75%'],['custom','Custom']],state.settings.profit===75||state.settings.profit===100?String(state.settings.profit):'custom')}${field('custom','Custom profit % — only used in Custom mode',state.settings.profit,'number','min="0" max="100" step="any"')}</div>${fuelFields()}${accommodationFields()}${mortgageFields()}${maintenanceFields()}${select('creditStep','Credit rounding for new entries',[['1','Up to whole Credits'],['100','Up to Cr100']],creditStep(state))}${check('scoops','Fuel scoops fitted',state.ship.scoops)}${check('armed','Ship is armed (mail modifier)',state.ship.armed)}${check('fuelAvailabilityAlert','Show informational fuel-availability alert',state.settings.fuelAvailabilityAlert===true)}${check('reducedProfitLimitsEnabled','Enable reduced-profit price limits',state.settings.reducedProfitLimitsEnabled)}<div class="split">${field('minPurchasePercent','Minimum buy · % of base retail',state.settings.minPurchasePercent??85,'number','min="0" max="400" step="1" required')}${field('maxSalePercent','Maximum sell · % of base retail',state.settings.maxSalePercent??115,'number','min="0" max="400" step="1" required')}</div><p class="help">Minimum buy is a purchase-price floor; maximum sell is a sale-price ceiling, before broker fees. Whole percentages 0–400, in one-point steps. Values stay editable and are retained while off. Applies to new quotes; saved offers retain their prices. This option is independent of profit mode and the base retail cap. Criminal-market contacts widen the configured limits by ten percentage points: buy floor minus 10, sale ceiling plus 10 (house rule). Limits OFF remains uncapped; commodity legality alone does not select this widening.</p>${check('maxBaseRetailEnabled','Cap commodity base retail price',state.settings.maxBaseRetailEnabled)}${field('maxBaseRetail','Maximum base retail · Cr / ton',state.settings.maxBaseRetail??'100000','number','min="1" step="1"','credits')}${check('useRawIllegalPrices','Use original RAW base prices for illegal goods',state.settings.useRawIllegalPrices)}${check('tax','Enable optional Merchant Prince taxes',state.settings.tax)}${check('insurance','Enable optional Merchant Prince cargo insurance',state.settings.insurance)}<p class="help">The retail cap changes the base price used before normal Traveller buy/sell percentages. Final sale prices may exceed the cap. The illegal-goods option bypasses the cap only for goods treated as illegal. Options affect future transactions. Turning cargo insurance off hides new-coverage controls. Existing policies, claims and amendments remain available; closed policies stay in History.</p>`;}
function saveSettings(f,expected,announce=true,onPrepared){return act('Ship / trader settings',s=>{S.setMortgage(s,readMortgage(f));S.setMaintenance(s,readMaintenance(f));s.name=f.get('name');s.ship={...s.ship,name:f.get('ship'),capacity:A.decimal(f.get('capacity')),staterooms:roomTotal({accommodation:readAccommodation(f)}),accommodation:readAccommodation(f),fuel:readFuel(f),roundTons:true,jump:Number(f.get('jump')),scoops:f.has('scoops'),armed:f.has('armed')};s.ship.lifeSupport=readSupport(f,s.ship);for(const key of ['broker','streetwise','admin','characteristic','rank','soc']){const n=Number(f.get(key));if(!Number.isInteger(n))throw Error('Skills and DMs must be whole numbers');s.trader[key]=n;}if(['intDM','eduDM','tradeSocDM'].every(name=>f.has(name))){s.trader.characteristics={int:Number(f.get('intDM')),edu:Number(f.get('eduDM')),soc:Number(f.get('tradeSocDM'))};R.characteristicDMs(s.trader);}const maxBaseRetail=Number(f.get('maxBaseRetail'));if(!Number.isFinite(maxBaseRetail)||maxBaseRetail<=0)throw Error('Maximum base retail must be a positive number');s.settings={...s.settings,...R.priceLimits({reducedProfitLimitsEnabled:f.has('reducedProfitLimitsEnabled'),minPurchasePercent:f.get('minPurchasePercent'),maxSalePercent:f.get('maxSalePercent')}),creditStep:Number(f.get('creditStep')),profit:Number(f.get('mode')==='custom'?f.get('custom'):f.get('mode')),maxBaseRetailEnabled:f.has('maxBaseRetailEnabled'),maxBaseRetail:String(Math.ceil(maxBaseRetail)),useRawIllegalPrices:f.has('useRawIllegalPrices'),tax:f.has('tax'),insurance:f.has('insurance'),...(f.has('fuelAvailabilityAlert')||s.settings.fuelAvailabilityAlert!==undefined?{fuelAvailabilityAlert:f.has('fuelAvailabilityAlert')}:{})};},expected,{announce,onPrepared});}
function settings(){
 if(cargoRemoval.pending||plannedRouteBusy()||clearRouteBusy()||accountsBusy()||settingsOperation?.pending||activeModal?.awaitSave&&activeModal.busy)return false;
 const owner={inline:false,revision:state.revision,form:null,session:null,pending:false,invalidated:false,publication:null,publicationDeferred:false};
 const opened=modal('Ship, trader & options',settingsFields(),f=>completeSettingsWrite(owner,f),'Save',true,{awaitSave:true,saveName:'Settings',saveContext:'settings-save'});
 if(opened===false)return false;
 owner.session=activeModal;owner.form=$('modal-form');owner.rounding=inputRounding;owner.session.settingsOwner=owner;settingsOperation=owner;
 updateAccommodationEstimate();updateFuelSettingsEstimate();updateRecurringSettings();
}
function timeForm(){
 if(timeWriteOperation?.pending)return false;
 let owner;const opened=modal('Campaign time',`${field('date','Starting Imperial date · day-year',state.dateLabel)}${field('hours','Total elapsed hours from starting date',state.hours,'number','min="0" step="1"')}${field('reason','Reason for time change','')}`,f=>{
  try{if(!f.get('reason').trim())throw Error('Reason required');parseDate(f.get('date'));}catch(error){throw new SaveNotCommittedError(error);}
  return completeTimeWrite(owner,'Time correction: '+f.get('reason'),s=>{s.dateLabel=f.get('date');s.hours=Number(f.get('hours'));});
 },'Save',true,{saveName:'Time correction',saveContext:'time-save'});
 if(opened===false)return false;
 owner=createTimeWriteOwner(activeModal);
}
function notes(){modal('Rules & Notes',`<div class="notes-list"><article><h3>Rules and verification</h3><p>UI 2026.10.21.113 · rules data ${R.VERSION} · reference catalogue ${REFERENCE_VERSION}. Source checks and runtime test results, with their applicable revisions and scope, are recorded in the public verification record.</p><p>Traveller Core Rulebook Update 2022, examined copyright 2024 revision. Book 7: Merchant Prince (Mongoose Traveller First Edition, 2010), insurance pp.82–83, taxation pp.86–87 (table p.87). Cluster Truck (Mongoose Publishing, ©2026), physical life-support supplies p.14. Optional first-edition adaptations are off by default.</p><p><a href="${ROOT}RULES_VERIFICATION.md" target="_blank" rel="noopener">Rules verification status and evidence</a> · <a href="${ROOT}rules/README.md" target="_blank" rel="noopener">Sources and worked examples</a></p></article><article><h3>Calculation references</h3><p>Published rules, Home rules, App conventions and Referee inputs are labelled separately. References explain the current policy; saved audits retain their recorded terms and missing evidence.</p>${referenceIndex()}</article><article><h3>House rules</h3><p>Each departure allows one jump mulligan before any later campaign change. Undo Jump returns to the origin and restores the pre-jump state. Reopening or reloading keeps saved jump dice; the mulligan permits one fresh roll and cannot be reset by Undo. On new purchase and sale price rolls, exactly two matching natural dice flag Complication; three matching dice flag Severe complication. The GM decides the issue and consequences. These flags do not change time, prices or cargo. Entered totals without natural dice are unknown; historical quotes are not flagged retroactively.</p><p>RAW retains 100% of positive actual profit; Reduced retains 75%; Custom accepts 0–100%. A configurable maximum commodity base retail value may be applied before normal purchase/sale percentage modifiers; final prices may exceed the cap. Illegal goods can optionally retain their original RAW base prices. Independent reduced-profit price limits optionally floor purchase percentages (default 85%) and ceiling sale percentages (default 115%) before broker fees, using the applicable base retail. Whole percentages 0–400 are retained when off. Existing offers and explicit referee price overrides retain their recorded terms. Tax is deducted first. Losses are unchanged by the profit setting. Each lot is adjusted separately. New monetary amounts round up to whole Credits, or Cr100 when enabled; new tons round up to whole tons. The Settings rounding button previews changes to existing values before applying them. Historical transactions are retained. Operating expenses remain separate.</p></article>${decisions.map(d=>`<article id="${esc(d.id)}"><h3>${esc(d.id)} · ${esc(d.topic)}</h3><p>${esc(d.conclusion)}</p>${d.id==='INT-021'?'<p class="help">Historical decision: later campaign rounding uses upward rounding for new final charges. Partial cost-basis allocation remains separate; saved amounts are not rewritten. '+ruleInfo('rounding')+'</p>':''}<p class="help">Agreed ${esc(d.date)} · revision ${d.revision}</p></article>`).join('')}<article><h3>Copyright and credits</h3><p>Traveller and the source publications are owned by Mongoose Publishing and their respective rights holders. This is an unofficial campaign tool, not a publisher-endorsed product. Rulebook PDFs, scans and descriptive source prose are not distributed with this tool.</p><p>Live world data: <a href="https://travellermap.com" target="_blank" rel="noopener">Traveller Map</a>. Source and calculation references are retained for review. The existing spec-trade tool is not a rules authority.</p></article><article><h3>Calendar and map era</h3><p>World data stays in the M1105 era. The campaign starts at its chosen Imperial day-year date, default 001-1105, and advances in 24-hour days and 365-day years as searches and jumps consume time. Advancing the campaign year never switches map eras. The +1 day control advances 24 hours and consumes life support. The -1 day control corrects the date without restoring supplies or reversing transactions; it cannot go before the campaign start. Both actions appear in History. Use Undo to reverse an accidental advance and restore supplies together. Browsing, route previews and setting a starting world do not advance time.</p></article><article><h3>About your data</h3><p>Your campaign stays in this browser’s local storage. Export JSON backups to keep a portable copy. Traveller Map requests disclose the worlds/sectors being requested; campaign bank and cargo data are not sent to it. Route searches cover a bounded loaded area. Route previews do not consume fuel; committed jumps track configured jump fuel under the campaign rules.</p></article></div>`,null);}
// Replacement owns completion separately from ordinary local saves: its
// publication still invalidates every old campaign offer and service session.
function invalidateReplacementReview(){
 const owner=replacementReview;if(!owner)return;
 owner.invalidated=true;owner.publicationDeferred=false;if(owner.session)owner.session.cancelled=true;
 if(activeModal===owner.session&&$('modal').open){
  $('modal-error').textContent=campaignReloadRequired?campaignReloadMessage:'Campaign or editing ownership changed. Close and review the replacement again.';
  syncModalSubmit();
 }
}
function invalidateReplacementEditing(){editingLossEpoch++;invalidateReplacementReview();}
function assertReplacementReady(session=null){
 if(replacementReview?.pending&&replacementReview.session!==session)throw new SaveNotCommittedError(Error('Wait for the current campaign replacement to finish.'));
 if(campaignReloadRequired)throw new SaveNotCommittedError(Error('Reload this page before editing the campaign again.'));
 if(!store?.editable)throw new SaveNotCommittedError(Error('This tab is read-only. Take over editing first.'));
 if(activeModal?.awaitSave&&activeModal.busy&&activeModal!==session)throw new SaveNotCommittedError(Error('Wait for the current campaign save to finish.'));
 if(services.active())throw new SaveNotCommittedError(Error('Finish or cancel the open ship service before replacing the campaign.'));
}
function saveReplacement(owner,next,form){
 assertReplacementReady(owner.session);
 if(replacementReview!==owner||owner.invalidated||!modalCurrent(owner.session))throw new SaveNotCommittedError(Error('Campaign changed. Close and review the replacement again.'));
 if(owner.pending)return false;
 if(!form.has('backed'))throw new SaveNotCommittedError(Error('Export a backup or explicitly choose to proceed without one'));
 owner.pending=true;owner.publication=null;
 const release=()=>{owner.pending=false;owner.publicationDeferred=false;};
 const fail=error=>{
  // An observed durable publication outranks a contradictory provider failure.
  if(owner.publication&&error?.code!=='SAVE_COMMITTED_PUBLICATION_FAILED')error=new SaveCommittedPublicationError(owner.revision+1,error);
  release();throw error;
 };
 const finish=()=>{
  try{
   const published=owner.publication;
   if(!published||published.revision!==owner.revision+1)throw Error('Campaign replacement completion did not publish the expected campaign.');
   owner.session.savedRevision=published.revision;
   if(owner.invalidated||!store?.editable||replacementReview!==owner||!modalCurrent(owner.session)||state!==published)return false;
   owner.publicationDeferred=false;
   try{known={...published.worlds};view=published.actual;selected.clear();contractDrafts=[];mailCheck=null;syncMailCheck();render();message('Campaign replaced.');}
   catch(cause){throw new SaveCommittedPublicationError(published.revision,cause);}
  }catch(error){return fail(error);}finally{release();}
 };
 let result;try{result=campaignWrites.replace(next,owner.revision);}catch(error){return fail(error);}
 return result&&typeof result.then==='function'?Promise.resolve(result).then(finish,fail):finish();
}
function backupReplace(title,next){
 if(replacementReview?.pending||activeModal?.awaitSave&&activeModal.busy)return false;
 assertReplacementReady();
 const owner={revision:state.revision,session:null,pending:false,invalidated:false,publication:null,publicationDeferred:false};
 const wholeGroup=isFleet(next),allShips=wholeGroup||store.recovery,reset=title==='Reset campaign';
 const scope=store.recovery?'This replaces the unreadable saved data, including any ships in that group. Other ships cannot be preserved automatically from damaged data.':wholeGroup?'Group backup: this replaces all '+store.listShips().length+' saved ships with the '+next.ships.length+' ships in this file.':(reset?'This resets only the selected ship, ':'Single-ship backup: this replaces only the selected ship, ')+esc(state.ship.name||state.name||'Unnamed ship')+'. Other ships are kept.';
 const incoming=reset?'':wholeGroup?'<p class="help">The file restores the entire saved group and its selected ship.</p>':'<p class="help">Incoming ship: <strong>'+esc(next.ship.name||next.name||'Unnamed ship')+'</strong>.</p>';
 const opened=modal(title,`<p class="notice">${scope} Export a backup before continuing.</p>${incoming}<div class="wide-actions">${btn('Backup all ships','export')}${!store.recovery?btn('Export this ship','export-ship'):''}</div>${check('backed','I saved a backup, or explicitly choose to proceed without one')}<p class="help">Cancel keeps every saved ship unchanged. The replacement is validated before it is saved.</p>`,f=>saveReplacement(owner,next,f),allShips?'Replace all ships':'Replace selected ship',true,{awaitSave:true,saveName:'Campaign replacement',saveContext:'campaign-replace',annotateRounding:false});
 if(opened===false)return false;
 owner.session=activeModal;replacementReview=owner;
}
async function importCampaignFile(e){
 // File reading is not a campaign write. A late read (including its error)
 // must not open a review on a newer campaign, dialog or editing tenure.
 const request={};importRead=request;
 const file=e.target.files[0];e.target.value='';if(!file)return;
 assertReplacementReady();
 const publication=campaignPublicationEpoch,generation=modalGeneration,editing=editingLossEpoch;
 const current=()=>importRead===request&&campaignPublicationEpoch===publication&&modalGeneration===generation&&editingLossEpoch===editing&&store?.editable&&!campaignReloadRequired;
 if(file.size>20000000)throw Error('Import exceeds the 20 MB review limit');
 let text;try{text=await file.text();}catch(error){if(current())throw error;return;}
 if(!current())return;
 const data=validateImport(JSON.parse(text));backupReplace(isFleet(data)?'Load ship group (JSON)':'Load campaign (JSON)',data);
}
function zoomMap(factor,reset=false,target=null){
 worldNearbyRequest=null;
 scheduleMapAreas();const previousZoom=mapZoom;mapZoom=reset?1:target===null?nextMapZoom(mapZoom,factor):Math.max(MIN_MAP_ZOOM,Math.min(MAX_MAP_ZOOM,target));
 mapPan=reset?{x:0,y:0}:{x:mapPan.x*mapZoom/previousZoom,y:mapPan.y*mapZoom/previousZoom};
 // Keep the existing map slot and tapped controls mounted: replacing the whole
 // Overview lets mobile focus/scroll anchoring move the page during zoom.
 if(!mapZoomFrame)mapZoomFrame=requestAnimationFrame(()=>{mapZoomFrame=0;if(cargoRemoval.pending||saleWriteOperation?.pending&&!saleWriteOperation.invalidated||timeWriteOperation?.publicationDeferred&&!timeWriteOperation.invalidated||settingsOperation&&!settingsOperation.invalidated&&(settingsOperation.pending||settingsOperation.publicationDeferred))return;if(!paintMap())return;const slider=$('map-zoom-range');if(slider){slider.value=String(mapZoom*100);slider.setAttribute('aria-valuetext',Math.round(mapZoom*100)+'%');$('map-zoom-value').textContent=Math.round(mapZoom*100)+'%';}const controls=document.querySelector('.map-zoom-controls');if(controls){controls.querySelector('.help').textContent=Math.round(mapZoom*100)+'%';const level=mapLevel(mapZoom);controls.querySelector('.map-level-label').textContent=level==='world'?(showUwp&&mapZoom>=2.0?'Worlds + UWP':'Worlds'):level==='subsector'?'Subsectors':'Sectors';}});
}
function makeCurrentWorld(id){
 // Bind this action to the highlighted world at activation, not a detached
 // button or a later selection. The existing owner guards the confirmation.
 if(!store?.editable||campaignReloadRequired||id!==viewed()?.id)return false;
 const w=world(id);if(!w||w.id===state.actual)return false;
 return setLocation(w,{mapCorrection:true});
}
function setLocation(w,{mapCorrection=false}={}){
 if(worldWriteOperation?.pending||activeModal?.awaitSave&&activeModal.busy)return false;
 worldNearbyRequest=null;
 if(typeof w==='string')w=world(w);
 if(!w)throw Error('Choose a world first');
 if(w.id===state.actual){view=w.id;return refreshWorldNearby(w);}
 const from=actual();let owner;
 const opened=modal(mapCorrection?'Make current world':'Set ship location',`<p>Use <strong>${esc(w.name)}</strong> · ${esc(w.sector)} · Hex ${esc(w.hex)} as the ship’s actual location?</p><p class="notice">This sets or corrects your starting position. It does not simulate a jump, advance time or consume fuel. The planned route will be cleared. Bank, cargo and contract payments stay unchanged. Active insurance will require a route amendment.</p>${field('reason','Reason',state.hours===0&&state.lots.length===0?'Choose campaign starting world':'')}`,async f=>{
  beginWorldWriteLookup(owner);
  const reason=f.get('reason').trim();let neighbors;
  try{if(!reason)throw Error('Enter a reason for changing the ship location.');neighbors=await M.nearby(w,12);if(!worldWriteOwnerCurrent(owner))return false;}
  catch(error){if(!worldWriteOwnerCurrent(owner))return false;throw new SaveNotCommittedError(error);}
  neighbors.forEach(x=>known[x.id]=x);
  return completeWorldWrite(owner,'Ship location set: '+w.name,s=>{s.worlds[w.id]=w;s.actual=w.id;s.route=[w.id];s.routeIndex=0;s.mandatoryStops=[];s.events.push({id:S.uid(),label:'Starting-world / location correction',from:from?.id||null,to:w.id,reason,hours:s.hours});for(const p of s.policies.filter(p=>p.status==='active'))p.status='amendment-required';},()=>{view=w.id;if(mapCorrection)routeDraft=null;contractDrafts=[];mailCheck=null;passengers.clear();});
 },mapCorrection?'Make current world':'Confirm starting world',true,{saveName:'Ship location',saveContext:'location-save'});
 if(opened===false)return false;
 owner=createWorldWriteOwner(activeModal);
}
function paintMap(){
 if(accountsBusy()||plannedRoutePresentationHeld()||clearRoutePresentationHeld())return;
 if(passengerWriteOperation?.pending&&!passengerWriteOperation.invalidated)return;if(contractLifecycleWriteOperation?.pending&&!contractLifecycleWriteOperation.invalidated)return;
 if(contractOfferWriteOperation?.pending&&!contractOfferWriteOperation.invalidated)return;
 if(contactSearchWriteOperation?.pending&&!contactSearchWriteOperation.invalidated)return;
 if(insuranceWriteOperation?.pending&&!insuranceWriteOperation.invalidated)return;
 if(purchaseWriteOperation?.pending&&!purchaseWriteOperation.invalidated)return;
 if(expenseServices.publicationDeferred())return;
 // Background map callbacks must respect the same owned-publication boundary
 // as render(), including ship/route markers drawn from the installed state.
 if(worldWriteOperation?.publicationDeferred&&!worldWriteOperation.invalidated)return;
 if(undoOperation?.pending&&undoOperation.publicationDeferred&&!undoOperation.invalidated)return;
 if(replacementReview?.pending&&replacementReview.publicationDeferred&&!replacementReview.invalidated)return;
 if(mapDrag||tab!=='Overview')return;
 const old=document.querySelector('.world-map');if(!old||!viewed())return;
 const mapFocus=captureMapFocus();
 const holder=document.createElement('div');holder.innerHTML=mapPanel();
 old.replaceWith(holder.querySelector('.world-map'));restoreMapFocus(mapFocus);
 const sources=mapLevel(mapZoom)==='world'?[mapAreas,...(showTerritories||showSubsectorNames(mapZoom)?[mapOverview]:[])]:[mapOverview];
 const status=$('map-load-status');if(status)status.textContent=sources.some(s=>s.error)?' Some map data could not load. Use Refresh nearby to retry.':sources.some(s=>s.pending)?' Loading map data…':'';
 return true;
}
function requestMapAreas(){
 if(tab!=='Overview'||!viewed()||mapDrag)return;
 mapOverview.request(viewed(),mapPan,mapZoom,showTerritories);
 mapAreas.request(mapLevel(mapZoom)==='world'?viewportTiles(viewed(),mapPan,mapZoom):[]);
}
function scheduleMapAreas(){
 clearTimeout(mapLoadTimer);mapLoadTimer=setTimeout(requestMapAreas,250);
}
// Move only the map layer during dragging, preserving pointer capture and the rest of the UI.
function mapPosition(svg,event){return new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM().inverse());}
document.addEventListener('pointerdown',e=>{
 suppressMapClick=false;
 const svg=e.target.closest?.('.world-map');
 if(!svg||e.button!==0||!e.isPrimary||$('modal').open)return;
 mapDrag={svg,id:e.pointerId,start:mapPosition(svg,e),clientX:e.clientX,clientY:e.clientY,pan:{...mapPan},moved:false};
});
document.addEventListener('pointermove',e=>{
 const d=mapDrag;if(!d||d.id!==e.pointerId)return;
 if(!d.svg.isConnected){mapDrag=null;return;}
 if(!d.moved&&Math.hypot(e.clientX-d.clientX,e.clientY-d.clientY)<5)return;
 if(!d.moved){d.moved=true;d.svg.setPointerCapture(e.pointerId);d.svg.classList.add('panning');}
 e.preventDefault();const p=mapPosition(d.svg,e);
 mapPan={x:d.pan.x+p.x-d.start.x,y:d.pan.y+p.y-d.start.y};
 d.svg.querySelector('.map-content').setAttribute('transform','translate('+mapPan.x+' '+mapPan.y+')');
},{passive:false});
function finishMapDrag(e){
 const d=mapDrag;if(!d||d.id!==e.pointerId)return;
 suppressMapClick=d.moved;d.svg.classList.remove('panning');mapDrag=null;
 if(d.svg.hasPointerCapture(e.pointerId))d.svg.releasePointerCapture(e.pointerId);
 if(d.moved){scheduleMapAreas();requestAnimationFrame(paintMap);}
}
document.addEventListener('pointerup',finishMapDrag);
document.addEventListener('pointercancel',finishMapDrag);
document.addEventListener('lostpointercapture',finishMapDrag);
document.addEventListener('click',e=>{
 if(suppressMapClick&&e.detail!==0){suppressMapClick=false;e.preventDefault();e.stopImmediatePropagation();}
},true);
document.addEventListener('wheel',e=>{
 // Leave ordinary wheel events to the page. Intercept only intentional map zoom.
 if(mapDrag||!e.ctrlKey||!e.target.closest?.('.world-map')||$('modal').open)return;
 const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?MAP_GEOMETRY.height:1);
 if(!delta)return;
 e.preventDefault();zoomMap(Math.exp(-Math.max(-200,Math.min(200,delta))*.002));
},{passive:false});
function selectedPlayerVisit(){
 if(routeDraft)return null;
 if(playerVisit&&playerVisit.route===JSON.stringify(state.route)&&state.route[playerVisit.index]===view)return playerVisit.index;
 if(view===state.actual)return state.routeIndex;
 const indices=state.route.flatMap((id,i)=>id===view?[i]:[]);
 return indices.length===1?indices[0]:null;
}
function browsePlayerVisit(delta){const current=selectedPlayerVisit()??state.routeIndex,index=Math.max(0,Math.min(state.route.length-1,current+delta));worldNearbyRequest=null;view=state.route[index]||state.actual;playerVisit={index,route:JSON.stringify(state.route)};render();}
function playerLinkControls(){
 if(!state.initialized||store?.recovery)return '';
 const i=selectedPlayerVisit(),label=i===null?'Select a route visit':('Visit '+(i+1)+' · '+(world(state.route[i])?.name??'Unknown')+' · '+(i<state.routeIndex?'departure':i===state.routeIndex?'current':'not yet visited'));
 return '<div class="player-link-controls">'+btn('Copy Player Link','player-link','',false,'primary')+btn('Backup all ships','export')+btn('Export this ship','export-ship')+btn('Load','import','',true)+'<span class="help">'+esc(label)+' · Read-only snapshot; create a new link after changes.</span></div>';
}
async function copyPlayerLink(){
 const saved=store.read();
 if(campaignReloadRequired||JSON.stringify(saved)!==JSON.stringify(state))throw Error('Reload the current saved campaign before copying a player link.');
 const index=selectedPlayerVisit();
 const data=playerSnapshotForVisit(saved,core,index,{saleQuotes});
 const url=playerSnapshotUrl(data,location.href);
 try{await navigator.clipboard.writeText(url);message('Player link copied for visit '+(index+1)+'. Costs are rounded up to Cr100; anyone with the link can read it.');}
 catch{modal('Copy Player Link','<p>Clipboard access was unavailable. Copy the complete read-only link below. Costs are rounded up to Cr100. Anyone with the link can read it.</p><textarea id="player-link-output" rows="6" readonly aria-label="Player snapshot link" style="width:100%">'+esc(url)+'</textarea>',null);const output=$('player-link-output');output?.focus();output?.select();}
 return url;
}
async function copyPlayerBriefing(){
 const saved=store.read();
 if(!saved.initialized||!saved.worlds[saved.actual])throw Error('Set up the campaign and actual world before copying a briefing.');
 if(campaignReloadRequired||JSON.stringify(saved)!==JSON.stringify(state))throw Error('Reload the saved campaign before copying a briefing.');
 const text=playerBriefing(saved,core,{saleQuotes,contractDrafts,mailCheck,passengerSession:passengers.briefingSession()});
 try{await navigator.clipboard.writeText(text);message('Player briefing prompt and data copied. Paste into your chosen LLM to request a one-page PDF.');}
 catch{modal('Copy player briefing','<p class="help">Clipboard access was unavailable. Select and copy the complete prompt and player-safe data below.</p><textarea id="player-briefing-output" rows="18" readonly aria-label="Player briefing prompt and data" style="width:100%">'+esc(text)+'</textarea>',null);const output=$('player-briefing-output');output?.focus();output?.select();}
}
function tradeReports(){
 modal('Trade reports / PDF','<p>Static snapshots of the actual current world. Player exports exclude private calculations. GM exports contain private audits; do not share them as player handouts.</p><p>Print views use your browser’s Print / Save as PDF dialog. No PDF is saved automatically.</p><div class="toolbar">'+btn('Player market CSV','trade-export','player-csv')+btn('GM market CSV','trade-export','gm-csv')+btn('Print player market','trade-export','market-print')+btn('Player details / PDF','trade-export','player-print')+btn('GM details / PDF','trade-export','gm-print')+'</div>',null);
}
function tradeExport(kind){
 const saved=store.read();if(campaignReloadRequired||JSON.stringify(saved)!==JSON.stringify(state))throw Error('Reload the saved campaign before exporting trade details.');
 const marketOnly=kind.endsWith('-csv')||kind==='market-print',snapshot=(marketOnly?campaignPlayerMarketSnapshot:campaignPlayerSnapshot)(saved,core,{saleQuotes}),gm=[];
 if(kind.startsWith('gm-')){
  for(const snap of saved.snapshots.filter(x=>x.kind==='supplier'&&x.worldId===saved.actual&&(saved.cooldowns[x.party]??0)<=saved.hours))for(const o of snap.offers.filter(x=>!x.expired&&!x.manualRequired&&A.cmp(x.remaining,0)>0))gm.push({side:'buy',id:o.id,name:good(o.commodity)?.name||'Other',tons:o.remaining,creditsPerTon:o.unitPrice,retailPerTon:o.audit?.basePrice??null,broker:snap.options,audit:o.audit});
  for(const l of saved.lots){const q=saleQuotes.get(l.id);if(q&&q.revision===saved.revision&&q.worldId===saved.actual&&!q.audit?.manualRequired)gm.push({side:'sell',id:l.id,name:good(l.commodity)?.name||'Other',tons:l.quantity,creditsPerTon:q.unitPrice,retailPerTon:q.audit?.basePrice??null,broker:saved.snapshots.find(x=>x.id===q.buyerId)?.options,audit:q.audit});}
 }
 if(kind.endsWith('-csv')){const text=marketCsv(snapshot,{gmRows:kind==='gm-csv'?gm:null}),url=URL.createObjectURL(new Blob([text],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='traveller-'+kind+'-'+new Date().toISOString().slice(0,10)+'.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);message('CSV download requested. '+(kind==='gm-csv'?'GM ONLY: includes private calculation details.':'Player-safe prices only.'));return;}
 const html=kind==='gm-print'?gmTradePrint(snapshot,gm):playerTradePrint(snapshot,{marketOnly:kind==='market-print'});openTradePrint(html);
}
function exportReport(){
 const now=new Date(),text=campaignReport(store.read(),core,{exportedAt:now});
 const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');
 a.href=url;a.download='traveller-report-'+now.toISOString().slice(0,10)+'.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);
 message('TXT report download requested. Use Save campaign (JSON) for a restorable backup.');
}
// Leaving an unpaid service uses Back's existing token invalidation, but only
// after an explicit discard choice. Receipt navigation is saved separately from
// the ledger, so restoring a screen can never repeat or reverse its payment.
function setMapExpanded(expanded){
 if(services.committing())throw Error('Wait for this payment to finish saving.');
 if(expanded===mapExpanded)return;
 if(expanded){
  const route=services.route();
  mapRestorePanel=cargoHoldOpen?{kind:'cargo'}:route&&(route.receiptId||route.kind==='expenses')?{kind:'expense',route}:null;
  services.close({render:false});cargoHoldOpen=false;
  if(mapRestorePanel?.route?.receiptId)rememberExpenseRoute(mapRestorePanel.route);
  mapExpanded=true;render();
 }else{
  const previous=mapRestorePanel;mapRestorePanel=null;mapExpanded=false;
  if(previous?.kind==='cargo')cargoHoldOpen=true;
  if(previous?.kind==='expense')services.open(previous.route.kind,{receiptId:previous.route.receiptId});
  else render();
 }
 requestAnimationFrame(()=>document.querySelector('[data-action="map-expand"]')?.focus({preventScroll:true}));
 queueMapGeometry();scheduleMapAreas();
}
function toggleMapExpanded(){
 if(services.committing())throw Error('Wait for this payment to finish saving.');
 if(mapExpanded){setMapExpanded(false);return;}
 const route=services.route(),unpaid=services.active()&&!route?.receiptId&&route?.kind!=='expenses';
 if(unpaid){
  modal('Expand map?','<p>Expanding closes this service and discards its unsaved changes, just like Back. No payment will be made.</p><p>Cancel keeps your draft open and unchanged.</p>',()=>setMapExpanded(true),'Discard draft and expand',false,{retainRounding:true,annotateRounding:false});
 }else setMapExpanded(true);
}
// Top-level service navigation is separate from opening a fresh local draft.
// Closing a selected button uses the same controllers as Back, so no saved
// transaction is replayed or undone and all detached draft tokens become inert.
function toggleShipPanel(action){
 if(services.committing())throw Error('Wait for this payment to finish saving.');
 const kind={refuel:'fuel','refill-support':'support','cargo-hold':'cargo','ship-expenses':'expenses'}[action];
 const selected=tab==='Overview'?(services.selected()||(cargoHoldOpen?'cargo':null)):null;
 if(kind===selected){services.close({render:false});cargoHoldOpen=false;inputRounding=[];render();}
 else if(kind==='cargo')openCargoHold();
 else if(kind==='fuel')refuelShortcut();
 else if(kind==='support')refillSupport();
 else services.open('expenses');
 document.querySelector('#ship-actions [data-action="'+action+'"]')?.focus({preventScroll:true});
}
function closeCargoHold(){cargoHoldOpen=false;render();document.querySelector('#ship-actions [data-action="cargo-hold"]')?.focus();}
function openCargoHold(){if(services.committing())throw Error('Wait for this payment to finish saving.');services.close({render:false});inputRounding=[];cargoHoldOpen=true;showOverviewPanels();render();document.querySelector('#cargo-hold-panel h2')?.focus({preventScroll:true});if(document.defaultView?.matchMedia?.('(max-width:1099px)').matches)$('cargo-hold-panel')?.scrollIntoView({block:'start',behavior:'instant'});}
const actions={'accounting-all':()=>chooseAccountingPeriod('all'),'accounting-visit':()=>chooseAccountingPeriod('visit'),'accounting-clear':()=>chooseAccountingPeriod('all'),'accounting-apply':applyAccountingPeriod,'accounting-preview':previewAccounting,'trade-reports':tradeReports,'trade-export':tradeExport,'cargo-remove-mode':()=>{cargoRemovalMode=true;render();},'cargo-help':()=>modal('Cargo help','<p>Add cargo records goods already aboard without charging the bank. Sell opens the normal buyer review; only Commit Sale changes cargo and credits.</p><p>Purchase prices use the original recorded goods quote, excluding fees and insurance. Missing history stays Not recorded. Audit retains lot IDs, cost basis and acquisition details.</p><p>Remove / adjust hold opens an audited preview for cargo loss and whole-ton normalization. It may affect several hold categories; review all changes before confirming. To delete just one lot, use its Edit button.</p>',null),'other-details':id=>{const item=(state.otherCargo??[]).find(x=>x.id===id);if(!item)throw Error('Other cargo no longer aboard.');modal('Cargo details · '+item.description,auditFacts([['Description',item.description],['Tons aboard',item.quantity+' t'],['Whole-lot sale value',item.saleValue===undefined?'Not recorded':money(item.saleValue)],['Recorded at',world(item.world)?.name],['Recorded on',displayDate(state.dateLabel,item.hours)],['Note',item.reason]])+btn('Sell whole lot','other-sell',id,true),null);},'other-sell':sellOther,'other-adjust':id=>existingLot('other',id),'cargo-cancel':()=>{cargoRemoval.cancel();cargoRemovalMode=false;render();},'cargo-confirm':()=>cargoRemoval.confirm(),'passenger-search':()=>passengers.search(),'passenger-setup':()=>passengers.setup(),'passenger-board':id=>passengers.board(id),'passenger-deliver':id=>passengers.deliver(id),'passenger-offer-audit':id=>passengers.auditOffer(id),'cargo-hold':openCargoHold,'cargo-hold-close':closeCargoHold,'cargo-hold-tab':id=>{cargoHoldOpen=false;actions.tab(id);},'dev-tools':devTools,'dev-validate':()=>{const v=debugValidation();message(v.message,!v.ok);devTools();},'dev-copy':copyDebugReport,'dev-copy-errors':copyErrorReport,'dev-link':createDebugLink,'dev-export':exportDebugBundle,'dev-clear-errors':()=>{debugLog.clear();message('Debug error log cleared.');devTools();},refuel:refuelShortcut,'fuel-next':()=>setFuelQuantity(false),'fuel-fill':()=>setFuelQuantity(true),'station-life-support':toggleStationSupport,'day-back':()=>changeCampaignDay(-1),'day-forward':()=>changeCampaignDay(1),'history-filter':id=>{historyFilter=id;render();},'market-availability':marketAvailabilityAudit,'refill-support':refillSupport,'route-auto':()=>startMapRoute('auto'),'route-build':()=>startMapRoute('build'),'route-cancel':()=>{routeDraft=null;render();},'route-remove':removeMapStop,'route-last':()=>removeMapStop(routeDraft?.stops.length-1),'route-save':saveMapRoute,'route-retry':retryMapRoute,'route-clear':clearPlannedRoute,'map-world':mapWorld,'map-empty':mapEmpty,report:exportReport,'player-link':copyPlayerLink,'player-briefing':copyPlayerBriefing,'rounding-preview':roundingPreview,'map-expand':toggleMapExpanded,'map-zoom-in':()=>zoomMap(MAP_ZOOM_STEP),'map-zoom-out':()=>zoomMap(1/MAP_ZOOM_STEP),'map-zoom-reset':()=>zoomMap(1,true),'set-location':setLocation,'make-current-world':makeCurrentWorld,tab:id=>{if(cargoRemoval.pending||plannedRouteBusy()||clearRouteBusy()||accountsBusy()||settingsOperation?.pending||worldWriteOperation?.pending||timeWriteOperation?.pending||saleWriteOperation?.pending||purchaseWriteOperation?.pending||insuranceWriteOperation?.pending||passengerWriteOperation?.pending||contractLifecycleWriteOperation?.pending||contractOfferWriteOperation?.pending||contactSearchWriteOperation?.pending)return false;worldNearbyRequest=null;if(services.committing())throw Error('Wait for this payment to finish saving.');mapExpanded=false;mapRestorePanel=null;cargoHoldOpen=false;services.close({render:false});if(id!=='Cargo'){cargoRemoval.cancel();cargoRemovalMode=false;}tab=id;render();document.querySelector('#tabs [data-arg="'+id+'"]')?.focus();scheduleMapAreas();},notes,setup,find:findWorld,'campaign-territory':editCampaignTerritory,nearby:()=>{worldNearbyRequest=null;scheduleMapAreas();return refreshNearby();},world:id=>{playerVisit=null;worldNearbyRequest=null;known[id]=world(id);view=id;mapPan={x:0,y:0};render();scheduleMapAreas();},'browse-prev':()=>browsePlayerVisit(-1),'browse-next':()=>browsePlayerVisit(+1),'planet-info':showPlanetInfo,override:overrideWorld,route:plotRoute,jump,'trade-side':id=>{if(purchaseWriteOperation?.pending||contactSearchWriteOperation?.pending||saleWriteOperation?.pending)return false;if(activeModal&&!closeModal())return false;tradeSide=id;render();},'supplier-close':()=>{supplierOpen=false;render();},'supplier-cancel':()=>{supplierOpen=false;$('supplier-form')?.remove();supplierDraft=null;render();},'market-expand':()=>{marketExpanded=!marketExpanded;render();},search:()=>{if(actual()?.emptySpace)throw Error('No local market or supplies in empty space. Continue to a world first.');supplierOpen=!supplierOpen;render();},'buyer-search':()=>searchDialog('buyer'),buy:buyForm,'inline-buy':buyInline,'offer-edit':editOffer,'offer-audit':commodityAudit,'expire-all':id=>act('Expired all snapshot offers',s=>s.snapshots.find(x=>x.id===id).offers.forEach(o=>o.expired=true)),reject,'sale-tax-roll':()=>{if(saleWriteOperation?.pending||saleWriteOperation?.accepted||saleWriteOperation?.session!==activeModal)return false;return updateSaleReview(true);},'sale-edit':()=>saleWriteOperation?.pending||passengerWriteOperation?.pending||contractLifecycleWriteOperation?.pending||contractOfferWriteOperation?.pending||contactSearchWriteOperation?.pending?false:editSale?.(),'sale-all':()=>{if(cargoRemoval.pending||plannedRouteBusy()||clearRouteBusy()||accountsBusy()||saleWriteOperation?.pending||passengerWriteOperation?.pending||contractLifecycleWriteOperation?.pending||contractOfferWriteOperation?.pending||contactSearchWriteOperation?.pending)return false;selected=new Set(state.lots.map(l=>l.id));render();},'sale-clear':()=>{if(cargoRemoval.pending||plannedRouteBusy()||clearRouteBusy()||accountsBusy()||saleWriteOperation?.pending||passengerWriteOperation?.pending||contractLifecycleWriteOperation?.pending||contractOfferWriteOperation?.pending||contactSearchWriteOperation?.pending)return false;selected.clear();render();},'sale-offers':()=>beginSale(true),'inline-sell':sellInline,'inline-sale-info':inlineSaleInfo,'inline-sale-tax':id=>updateInlineSale($('sale-row-'+id),true),sale:()=>navigateSale(),'add-lot':existingLot,'lot-correct':correctCargo,'lot-delete':deleteCargo,'other-delete':id=>deleteCargo(id,'other'),'lot-sell':id=>{if(cargoRemoval.pending||plannedRouteBusy()||clearRouteBusy()||accountsBusy()||saleWriteOperation?.pending||passengerWriteOperation?.pending||contractLifecycleWriteOperation?.pending||contractOfferWriteOperation?.pending||contactSearchWriteOperation?.pending)return false;navigateSale(id);},'lot-audit':lotAudit,'lot-insure':insureHeldCargo,'policy-audit':policyAudit,claim:claimForm,amend:amendPolicy,'contracts-search':()=>contractSearch(false),'mail-check':()=>contractSearch(true),'mail-audit':mailAudit,'mail-cancel':cancelMail,'contract-manual':manualContract,'contract-accept':accept,'draft-edit':editDraft,'draft-audit':id=>audit('Contract offer',contractDrafts.find(c=>c.offerId===id)),'contract-audit':id=>audit('Contract',state.contracts.find(c=>c.id===id)),deliver,'ship-expenses':()=>tab==='Accounts'?shipExpenses():services.open('expenses'),'expenses-all':selectAllExpenses,'berthing-rate':rollBerthingRate,deposit:depositForm,expense:()=>expenseForm(),'bank-correct':()=>expenseForm(true),'ledger-audit':ledgerAudit,'world-field-revert':previewWorldFieldRevert,'event-audit':id=>audit('History entry',state.events.find(e=>e.id===id)),'jump-undo':undoJump,undo:undoLatestChange,'settings-edit':settings,time:timeForm,'ship-add':addFleetShip,'ship-delete':deleteFleetShip,'export-ship':()=>{store.backupShip();message('Backup download requested for the selected ship only. Check that the file was saved.');},export:()=>{store.backup();message('Backup download requested for the entire ship group. Check that the file was saved.');},import:()=>$('import-file').click(),reset:()=>backupReplace('Reset campaign',S.initial())};
document.addEventListener('input',safely(e=>{
 if(e.target.id==='accounting-detail'){accountingDetail=e.target.checked;return;}
 if(!['accounting-from','accounting-to'].includes(e.target.id))return;
 accountingDraft={from:$('accounting-from').value,to:$('accounting-to').value};
 const pending=accountingDraft.from!==accountingAppliedDates.from||accountingDraft.to!==accountingAppliedDates.to;
 $('accounting-pending').hidden=!pending;document.querySelector('[data-action="accounting-preview"]').disabled=pending;
}));
document.addEventListener('keydown',safely(e=>{if(e.key==='Enter'&&['accounting-from','accounting-to'].includes(e.target.id)){e.preventDefault();applyAccountingPeriod();}}));
document.addEventListener('click',captureModalClick,true);
document.addEventListener('input',safely(e=>{
 const input=e.target;const inline=input.closest('[data-inline-sale]');if(inline&&input.matches('[name=quantity],[name=fee]')){updateInlineSale(inline);return;}if(!input.dataset?.saleQuantity)return;
 if(tab!=='Trade'||tradeSide!=='sell'||!store?.editable||campaignReloadRequired||saleWriteOperation?.pending)return;
 const lot=state.lots.find(l=>l.id===input.dataset.saleQuantity);if(!lot)return;
 saleQuantity(lot);saleQuantities.set(lot.id,input.value);
 const row=[...document.querySelectorAll('[data-sale-gross]')].find(el=>el.dataset.saleGross===lot.id);if(!row)return;
 try{const q=currentQuote(lot.id);row.innerHTML=q?money(up(A.mul(saleEntryQuantity(lot),q.unitPrice),creditStep(state))):'Not negotiated';}catch{row.textContent='Invalid quantity';}
}));
$('modal').addEventListener('close',()=>{if(!activeModal&&!saleWriteOperation?.pending&&tab==='Trade'&&tradeSide==='sell')document.querySelectorAll('[data-inline-sale]').forEach(row=>updateInlineSale(row));});
document.addEventListener('keydown',resetModalPointerGesture,true);
// Undo and day controls claim/check ownership before async service dispatch.
// A click made while saving must not queue a second change after completion.
document.addEventListener('click',safely(async e=>{if(cargoRemoval.pending||plannedRouteBusy()||clearRouteBusy()||accountsBusy()||expenseServices.committing()||settingsOperation?.pending||worldWriteOperation?.pending||timeWriteOperation?.pending||saleWriteOperation?.pending||purchaseWriteOperation?.pending||insuranceWriteOperation?.pending||passengerWriteOperation?.pending||contractLifecycleWriteOperation?.pending||contractOfferWriteOperation?.pending||contactSearchWriteOperation?.pending)return;const b=e.target.closest('[data-action]'),plannedRouteEpoch=plannedRouteWriteEpoch,clearRouteEpoch=clearRouteWriteEpoch,accountsEpoch=accountsWriteEpoch,saleEpoch=saleWriteEpoch,purchaseEpoch=purchaseWriteEpoch,insuranceEpoch=insuranceWriteEpoch,contactSearchEpoch=contactSearchWriteEpoch,contractOfferEpoch=contractOfferWriteEpoch,passengerEpoch=passengerWriteEpoch,contractLifecycleEpoch=contractLifecycleWriteEpoch,expenseEpoch=expenseServices.writeGeneration();if(b&&!b.disabled){worldNearbyRequest=null;e.preventDefault();if(b.dataset.action==='berthing-rate')return rollBerthingRate(b);if(b.dataset.action==='route-clear'){if(b.isConnected===false)return;const menu=b.closest('#route-menu');if(menu)menu.open=false;return clearPlannedRoute();}if(['undo','jump-undo','day-back','day-forward','time','station-life-support'].includes(b.dataset.action))return actions[b.dataset.action]?.(b.dataset.arg);if(b.closest('#ship-actions')&&['refuel','refill-support','cargo-hold','ship-expenses'].includes(b.dataset.action)){toggleShipPanel(b.dataset.action);return;}if(await services.action(b.dataset.action,b.dataset.arg,b.dataset.serviceToken))return;if(cargoRemoval.pending||plannedRouteBusy()||plannedRouteEpoch!==plannedRouteWriteEpoch||clearRouteBusy()||clearRouteEpoch!==clearRouteWriteEpoch||accountsBusy()||accountsEpoch!==accountsWriteEpoch||timeWriteOperation?.pending||saleWriteOperation?.pending||saleEpoch!==saleWriteEpoch||purchaseWriteOperation?.pending||insuranceWriteOperation?.pending||purchaseEpoch!==purchaseWriteEpoch||insuranceEpoch!==insuranceWriteEpoch||passengerWriteOperation?.pending||contractLifecycleWriteOperation?.pending||contractOfferWriteOperation?.pending||contactSearchWriteOperation?.pending||passengerEpoch!==passengerWriteEpoch||contractLifecycleEpoch!==contractLifecycleWriteEpoch||contractOfferEpoch!==contractOfferWriteEpoch||contactSearchEpoch!==contactSearchWriteEpoch||expenseServices.committing()||expenseEpoch!==expenseServices.writeGeneration())return;const menu=b.closest('#route-menu');if(menu)menu.open=false;if(b.dataset.playerRouteIndex!==undefined){playerVisit={index:Number(b.dataset.playerRouteIndex),route:JSON.stringify(state.route)};const choice=playerVisit;await actions[b.dataset.action]?.(b.dataset.arg);playerVisit=choice;render();}else await actions[b.dataset.action]?.(b.dataset.arg);}}));
document.addEventListener('toggle',e=>{if(!e.target.isConnected)return;if(e.target.dataset?.settingsGroup)settingsOpenGroups.set(e.target.dataset.settingsGroup,e.target.open);if(e.target.id==='mail-card')mailPanelOpen=e.target.open;else if(e.target.id==='mail-accepted-details')mailAcceptedDetailsOpen=e.target.open;},true);
document.addEventListener('toggle',safely(e=>{if(e.target.classList?.contains('covered-payments'))return renderCoveredPayments(e.target);}),true);
document.addEventListener('keydown',safely(e=>{if(cargoRemoval.pending||plannedRouteBusy()||clearRouteBusy()||accountsBusy()||expenseServices.committing()||settingsOperation?.pending||worldWriteOperation?.pending||timeWriteOperation?.pending||saleWriteOperation?.pending||purchaseWriteOperation?.pending||insuranceWriteOperation?.pending||passengerWriteOperation?.pending||contractLifecycleWriteOperation?.pending||contractOfferWriteOperation?.pending||contactSearchWriteOperation?.pending)return;if(e.key==='Escape'&&!$('modal').open){const menu=$('route-menu');if(menu?.open){e.preventDefault();menu.open=false;menu.querySelector('summary').focus();}else if(mapExpanded){e.preventDefault();setMapExpanded(false);}else if(services.visible()){e.preventDefault();services.close();}else if(cargoHoldOpen){e.preventDefault();closeCargoHold();}else if(tab==='Trade'&&tradeSide==='buy'&&supplierOpen){e.preventDefault();supplierOpen=false;render();}}if((e.key==='Enter'||e.key===' ')&&e.target.matches('svg [data-action]')){e.preventDefault();return actions[e.target.dataset.action]?.(e.target.dataset.arg);}}));
document.addEventListener('change',safely(e=>{const t=e.target;if(cargoRemoval.pending||plannedRouteBusy()||clearRouteBusy()||accountsBusy()||expenseServices.committing()||settingsOperation?.pending||worldWriteOperation?.pending||timeWriteOperation?.pending||saleWriteOperation?.pending||purchaseWriteOperation?.pending||insuranceWriteOperation?.pending||passengerWriteOperation?.pending||contractLifecycleWriteOperation?.pending||contractOfferWriteOperation?.pending||contactSearchWriteOperation?.pending)return;if(t.dataset.cargoRemaining){const key=t.dataset.cargoRemaining,focused=document.activeElement===t;try{cargoRemoval.set(key,t.value);}catch(error){message(error.message,true);}render();if(focused)[...document.querySelectorAll('[data-cargo-remaining]')].find(input=>input.dataset.cargoRemaining===key)?.focus({preventScroll:true});return;}if(t.closest('#service-form,#expense-form'))services.sync();if(t.name==='insuranceLegs'){const route=state.route.slice(state.routeIndex, state.routeIndex+Number(t.value)+1);const distance=route.slice(1).reduce((n,x,i)=>n+M.distance(world(route[i]),world(x)),0);$('modal-form').elements.insuranceDistance.value=distance;$('modal-form').elements.distanceReason.value='';}if(t.name==='insure'&&$('purchase-insurance-options'))$('purchase-insurance-options').hidden=!t.checked;if(t.closest('#modal-form')&&accountsWriteOperation?.session===activeModal){return updateAccountsDraft(t,true);}if(t.closest('#modal-form')){if(t.dataset.round)normaliseFields($('modal-form'));updateCargoEntryPreview();updateAccommodationEstimate();updateFuelSettingsEstimate();updateRecurringSettings();updateInsuranceEstimate();updatePurchaseTotals();updateSaleReview();updateExpenseEstimate();updateMailEstimate();}if(t.id==='map-territories'){showTerritories=t.checked;savePoliticalTerritory(showTerritories);render();$('map-territories')?.focus();clearTimeout(mapLoadTimer);requestMapAreas();}if(t.id==='map-hexes'){showHexes=t.checked;render();}if(t.id==='map-uwp'){showUwp=t.checked;render();$('map-uwp')?.focus();}if(t.dataset.expire){const {snap}=findOffer(t.dataset.expire);act(t.checked?'Offer expired':'Offer reactivated',s=>s.snapshots.find(x=>x.id===snap.id).offers.find(o=>o.id===t.dataset.expire).expired=t.checked);}if(t.dataset.lot){t.checked?selected.add(t.dataset.lot):selected.delete(t.dataset.lot);render();}if(t.id==='market-filter'){marketFilter=t.value;render();}if(t.id==='snapshot-select'){snapshotId=t.value;render();}if(t.id==='cargo-sort'){cargoSort=t.value;render();}}));
document.addEventListener('input',e=>{if(cargoRemoval.pending||plannedRouteBusy()||clearRouteBusy()||accountsBusy()||expenseServices.committing()||settingsOperation?.pending||worldWriteOperation?.pending||timeWriteOperation?.pending||saleWriteOperation?.pending||purchaseWriteOperation?.pending||insuranceWriteOperation?.pending||passengerWriteOperation?.pending||contractLifecycleWriteOperation?.pending||contractOfferWriteOperation?.pending||contactSearchWriteOperation?.pending)return;if(e.target.id==='map-zoom-range'){const target=Number(e.target.value)/100;if(Number.isFinite(target))zoomMap(1,false,target);return;}if(e.target.closest('#service-form,#expense-form'))services.sync();if(e.target.closest('#modal-form')&&accountsWriteOperation?.session===activeModal){return updateAccountsDraft(e.target,false);}if(e.target.closest('#modal-form')){updateCargoEntryPreview();updateAccommodationEstimate();updateFuelSettingsEstimate();updateRecurringSettings();updateInsuranceEstimate();updatePurchaseTotals();updateSaleReview();updateExpenseEstimate();updateMailEstimate();}if(!['market-search','cargo-search'].includes(e.target.id))return;const id=e.target.id,pos=e.target.selectionStart;if(id==='market-search')marketSearch=e.target.value;else cargoSearch=e.target.value;render();$(id)?.focus();$(id)?.setSelectionRange(pos,pos);});
// Modal forms are application controls, never native document navigations.
// Keep this fallback even when partial dialog construction failed before its
// owned onsubmit handler was installed, including after terminal settlement.
document.addEventListener('submit',safely(async e=>{if(e.target.id==='modal-form'){e.preventDefault();return;}if(cargoRemoval.pending||plannedRouteBusy()||clearRouteBusy()||accountsBusy()||expenseServices.committing()||settingsOperation?.pending||worldWriteOperation?.pending||timeWriteOperation?.pending||saleWriteOperation?.pending||purchaseWriteOperation?.pending||insuranceWriteOperation?.pending||passengerWriteOperation?.pending||contractLifecycleWriteOperation?.pending||contractOfferWriteOperation?.pending||contactSearchWriteOperation?.pending){e.preventDefault();return;}if(e.target.id==='service-form'){e.preventDefault();await services.action('service-review','',e.target.dataset.serviceToken);}else if(e.target.id==='expense-form'){e.preventDefault();await services.action('expense-pay',e.target.dataset.expenseSession+':');}}));
$('modal-close').onclick=closeModal;$('modal-cancel').onclick=closeModal;
$('modal').addEventListener('cancel',e=>{e.preventDefault();closeModal();});
$('modal').addEventListener('close',()=>{if(!$('modal').open){const routePlanOwner=routePlanOperation?.session&&routePlanOperation.session===activeModal?routePlanOperation:null;if(routePlanOwner)invalidateRoutePlanOperation(false,routePlanOwner);const plannedOwner=plannedRouteWriteOperation?.session&&plannedRouteWriteOperation.session===activeModal?plannedRouteWriteOperation:null;if(plannedOwner){const generation=modalGeneration;invalidatePlannedRouteWriteOperation(false,plannedOwner);if(activeModal!==plannedOwner.session||modalGeneration!==generation)return;}const clearOwner=clearRouteWriteOperation?.session&&clearRouteWriteOperation.session===activeModal?clearRouteWriteOperation:null;if(clearOwner){const generation=modalGeneration;invalidateClearRouteWriteOperation(false,clearOwner);if(activeModal!==clearOwner.session||modalGeneration!==generation)return;}const accountsOwner=accountsWriteOperation?.session===activeModal?accountsWriteOperation:null;if(accountsOwner){const generation=modalGeneration;invalidateAccountsWriteOperation();if(activeModal!==accountsOwner.session||modalGeneration!==generation)return;}const passengerOwner=passengerWriteOperation?.session&&passengerWriteOperation.session===activeModal?passengerWriteOperation:null,lifecycleOwner=contractLifecycleWriteOperation?.session&&contractLifecycleWriteOperation.session===activeModal?contractLifecycleWriteOperation:null,contractOwner=contractOfferWriteOperation?.session&&contractOfferWriteOperation.session===activeModal?contractOfferWriteOperation:null,contactOwner=contactSearchWriteOperation?.session===activeModal?contactSearchWriteOperation:null,insuranceOwner=insuranceWriteOperation?.session===activeModal?insuranceWriteOperation:null,generation=modalGeneration;if(passengerOwner){invalidatePassengerWriteOperation();if(activeModal!==passengerOwner.session||modalGeneration!==generation)return;}if(lifecycleOwner){invalidateContractLifecycleWriteOperation();if(activeModal!==lifecycleOwner.session||modalGeneration!==generation)return;}if(contractOwner){invalidateContractOfferWriteOperation();if(activeModal!==contractOwner.session||modalGeneration!==generation)return;}if(contactOwner){invalidateContactSearchWriteOperation();if(activeModal!==contactOwner.session||modalGeneration!==generation)return;}if(insuranceOwner){invalidateInsuranceWriteOperation();if(activeModal!==insuranceOwner.session||modalGeneration!==generation)return;}if(purchaseWriteOperation?.session===activeModal)invalidatePurchaseWriteOperation();if(saleWriteOperation?.session===activeModal)invalidateSaleWriteOperation();if(settingsOperation?.session&&settingsOperation.session===activeModal)invalidateSettingsOperation();if(worldWriteOperation?.session===activeModal)invalidateWorldWriteOperation();if(timeWriteOperation?.session&&timeWriteOperation.session===activeModal)invalidateTimeWriteOperation();if(activeModal){activeModal=null;modalGeneration++;}$('modal-body').innerHTML='';if((routePlanOwner||plannedOwner||clearOwner||insuranceOwner||contactOwner||contractOwner||lifecycleOwner||passengerOwner||accountsOwner)&&(activeModal||modalGeneration!==generation+1))return;restoreSettingsForm();}});
$('notes').onclick=safely(notes);$('takeover').onclick=safely(()=>{if(campaignReloadRequired)throw Error('Reload this page before editing the campaign again.');preserveModalPointerGesture();return store.acquire(true);});
$('import-file').onchange=safely(importCampaignFile);
 $('fleet-controls')?.addEventListener('change',safely(e=>{
  if(e.target.id!=='ship-select')return;
  const id=e.target.value;e.target.value=store.activeShipId;changeFleetShip(id);
 }));
if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{if(tab==='Overview'&&viewed()&&updateMapGeometry()){scheduleMapPaint();scheduleMapAreas();}}).observe($('main'));
window.addEventListener('error',e=>recordDebugError(e.error||e.message,'window-error'));
window.addEventListener('unhandledrejection',e=>recordDebugError(e.reason,'unhandled-rejection'));
async function boot(){mountRulePopover(document);[core,mp,decisions]=await Promise.all(['rules/core-2022.json?v=lss-whole-days-20261108-1','rules/merchant-prince-1e.json','rules/decisions.json'].map(async url=>{const r=await fetch(url);if(!r.ok)throw Error('Could not load '+url);return r.json();}));store=new Store(receiveCampaign,(editable,text)=>{if(!editable){worldNearbyRequest=null;invalidateRoutePlanOperation();invalidatePlannedRouteWriteOperation();invalidateClearRouteWriteOperation();invalidateAccountsWriteOperation();invalidatePassengerWriteOperation();invalidateContractLifecycleWriteOperation();invalidateContractOfferWriteOperation();invalidateContactSearchWriteOperation();invalidateInsuranceWriteOperation();invalidatePurchaseWriteOperation();invalidateSaleWriteOperation();invalidateWorldWriteOperation();invalidateTimeWriteOperation();invalidateSettingsOperation(true);invalidateJumpPreparation();invalidateUndoOperation();invalidateReplacementEditing();stockServices.invalidate();expenseServices.invalidate();}$('save-status').textContent=campaignReloadRequired?campaignReloadMessage:text;$('save-status').className=editable&&!campaignReloadRequired?'muted':'readonly';$('takeover').hidden=editable||campaignReloadRequired;$('takeover').disabled=campaignReloadRequired;if(!editable&&activeModal?.mutates){activeModal.cancelled=true;$('modal-error').textContent=campaignReloadRequired?campaignReloadMessage:'Editing moved to another tab. Reopen this dialog after taking over editing.';}syncModalSubmit();render();});try{state=store.read();}catch(error){recordDebugError(error,'startup-read',{screen:'Startup',newOccurrence:true});store.recovery=true;store.recoveryMessage=error.message;state=S.initial();}store.onDiagnostic=(error,context)=>recordDebugError(error,context,{screen:'Startup',newOccurrence:true});known={...state.worlds};view=state.actual;render();await store.acquire();if(state.initialized)restoreExpenseReceipt();if(state.initialized)refreshNearby(false).catch(e=>message('Could not load nearby worlds: '+e.message+'. Use Refresh nearby to retry.',true));}
document.addEventListener('input',safely(e=>{const row=e.target.closest?.('[data-purchase-row]');if(row)updateInlinePurchase(row);}));

boot().catch(e=>{recordDebugError(e,'startup',{screen:'Startup',newOccurrence:true});message(e.message,true);$('main').innerHTML=empty('The calculator could not start. Your saved campaign has not been replaced. Reload after checking the error above.')+'<div class="wide-actions">'+btn('Copy Error Report','dev-copy-errors')+'</div>';});

document.addEventListener('change',e=>{if(e.target.id==='hide-low-sale-prices'){hideLowSalePrices=e.target.checked;render();$('hide-low-sale-prices')?.focus({preventScroll:true});}if(e.target.id==='hide-high-prices'){hideHighPrices=e.target.checked;render();$('hide-high-prices')?.focus({preventScroll:true});}if(e.target.closest('#supplier-form')&&e.target.name==='method'){const f=$('supplier-form'),choice=f.elements.namedItem('characteristicChoice');const wasOnline=choice.disabled;choice.disabled=e.target.value==='online';if(choice.disabled)choice.value='edu';else if(wasOnline)choice.value=R.characteristicDMs(state.trader).edu>=R.characteristicDMs(state.trader).soc?'edu':'soc';}});
document.addEventListener('submit',safely(e=>{if(e.target.id!=='supplier-form'||e.defaultPrevented)return;e.preventDefault();if(e.target!==$('supplier-form')||!e.target.isConnected||$('modal').open||tab!=='Trade'||tradeSide!=='buy')return;if(!store?.editable||campaignReloadRequired||contactSearchWriteOperation?.pending)return;if(!contactSearchWriteContextCurrent(e.target.supplierContext)){$('supplier-error').textContent='Campaign changed. Close and reopen the supplier search before reviewing.';e.target.querySelector('button[type="submit"]').disabled=true;return;}captureSupplierDraft();try{searchDialog('supplier',new FormData(e.target));}catch(error){$('supplier-error').textContent=error.message;}}));

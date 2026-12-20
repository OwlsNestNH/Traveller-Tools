// Numerical source transcription for the bounded ordinary-ship construction path.
// The source workbook stays private; its calculations are identified by tab/cell.
import {getQuirkControl} from './quirks.mjs';
export const VERSION = '0.1.0';
export const source = location => `Workbook v1.30.05 (2026-11-28), ${location}`;
export const SOURCE = Object.freeze({title: 'MGT2 High Guard Worksheet', version: '1.30.05', modifiedDate: '2026-11-28'});
export const COVERAGE = Object.freeze({
  implemented: [
    'Ordinary human ships of 100–2,000 displacement tons at TL8–15 with artificial gravity.',
    'Seven hull configurations, reinforcement, three armour materials, standard manoeuvre and jump drives.',
    'Fusion reactors, standard fuel, scoops and processors; bridges, computers, jump software and sensors.',
    'Fixed mounts and single, double, triple and quad turrets with listed High Guard weapons.',
    'Commercial crew recommendations, manually assigned crew and accommodation, common areas and fittings.',
    'Physical life-support stores and endurance using Cluster Truck p14, including cargo overflow.',
    'All Core p188 spacecraft quirk choices, with source-defined numeric effects and explicit refit review.',
    'Construction price, standardised/bespoke adjustment, maintenance, mortgage and operating budget.'
  ],
  notImplemented: [
    'Small craft below 100 tons, ships above 2,000 tons, alien designs, modules, stations and military hulls.',
    'Primitive/non-gravity construction, high-technology advantages, reaction drives and exotic FTL.',
    'Weapon bays, barbettes, spinal mounts, screens, ammunition magazines and combat resolution.',
    'Subcraft and docking, external loads, advanced options, automation and additional computer software.',
    'Passenger revenue, cargo revenue, profitability, construction time and campaign accounting.'
  ]
});
const row = (id, label, values) => Object.freeze({id, label, ...values});
export const CONFIGURATIONS = [
  row('standard','Standard',{costFactor:1,armourFactor:1,spaceFraction:0,hullModifier:0,baseArmour:0}),
  row('streamlined','Streamlined',{costFactor:1.2,armourFactor:1.2,spaceFraction:0,hullModifier:0,baseArmour:0}),
  row('sphere','Sphere',{costFactor:1.1,armourFactor:0.9,spaceFraction:0,hullModifier:0,baseArmour:0}),
  row('close','Close structure',{costFactor:0.8,armourFactor:1.5,spaceFraction:0,hullModifier:0,baseArmour:0}),
  row('dispersed','Dispersed structure',{costFactor:0.5,armourFactor:2,spaceFraction:0,hullModifier:-0.1,baseArmour:0}),
  row('planetoid','Planetoid',{costFactor:0.08,armourFactor:1,spaceFraction:0.2,hullModifier:0.25,baseArmour:2}),
  row('buffered-planetoid','Buffered planetoid',{costFactor:0.08,armourFactor:1,spaceFraction:0.35,hullModifier:0.5,baseArmour:4})
];
export const REINFORCEMENTS = [row('none','None',{costModifier:0,hullModifier:0}),row('reinforced','Reinforced',{costModifier:0.5,hullModifier:0.1}),row('light','Light',{costModifier:-0.25,hullModifier:-0.1})];
export const ARMOURS = [
  row('none','None',{tl:0,fraction:0,costPerTon:0,maximum:0}),
  row('titanium-steel','Titanium steel',{tl:7,fraction:0.025,costPerTon:50000,maximum:9}),
  row('crystaliron','Crystaliron',{tl:10,fraction:0.0125,costPerTon:200000,maximum:13}),
  row('bonded-superdense','Bonded superdense',{tl:14,fraction:0.008,costPerTon:500000,maximum:100})
];
export const MANOEUVRE_TLS = [0,9,10,10,11,11,12,13,14,15];
export const JUMP_TLS = [0,9,11,12,13,14,15];
export const PLANTS = [
  row('none','None',{tl:0,powerPerTon:0,costPerTon:0}),
  row('fusion-8','Fusion (TL8)',{tl:8,powerPerTon:10,costPerTon:500000}),
  row('fusion-12','Fusion (TL12)',{tl:12,powerPerTon:15,costPerTon:1000000}),
  row('fusion-15','Fusion (TL15)',{tl:15,powerPerTon:20,costPerTon:2000000})
];
export const BRIDGES = [row('none','None',{}),row('bridge','Standard bridge',{}),row('small','Small bridge',{})];
export const COMPUTERS = [row('none','None',{tl:0,bandwidth:0,costCr:0}),...[
  [5,7,30000],[10,9,160000],[15,11,2000000],[20,12,5000000],[25,13,10000000],[30,14,20000000],[35,15,30000000]
].map(([bandwidth,tl,costCr])=>row(`computer-${bandwidth}`,`Computer/${bandwidth}`,{bandwidth,tl,costCr}))];
export const SENSORS = [
  row('none','None',{tl:0,tons:0,power:0,costCr:0,dm:-8}),
  row('basic','Basic',{tl:8,tons:0,power:0,costCr:0,dm:-4}),
  row('civilian','Civilian grade',{tl:9,tons:1,power:1,costCr:3000000,dm:-2}),
  row('military','Military grade',{tl:10,tons:2,power:2,costCr:4100000,dm:0}),
  row('improved','Improved',{tl:12,tons:3,power:4,costCr:4300000,dm:1}),
  row('advanced','Advanced',{tl:15,tons:5,power:6,costCr:5300000,dm:2})
];
export const MOUNTS = [
  row('fixed','Fixed mount',{tl:0,tons:0,power:0,costCr:100000,slots:3,gunners:0}),
  row('single','Single turret',{tl:7,tons:1,power:1,costCr:200000,slots:1,gunners:1}),
  row('double','Double turret',{tl:8,tons:1,power:1,costCr:500000,slots:2,gunners:1}),
  row('triple','Triple turret',{tl:9,tons:1,power:1,costCr:1000000,slots:3,gunners:1}),
  row('quad','Quad turret',{tl:12,tons:1,power:2,costCr:2000000,slots:4,gunners:1})
];
export const WEAPONS = [row('none','Empty',{tl:0,power:0,costCr:0}),...[
  ['beam-laser','Beam laser',10,4,500000,false],['fusion-gun','Fusion gun',14,12,2000000,false],
  ['laser-drill','Laser drill',8,4,150000,false],['missile-rack','Missile rack',7,0,750000,true],
  ['particle-beam','Particle beam',12,8,4000000,false],['plasma-gun','Plasma gun',11,6,2500000,false],
  ['plasma-pulse-cannon','Plasma-pulse cannon',13,10,3000000,false],['pulse-laser','Pulse laser',9,4,1000000,false],
  ['railgun','Railgun',10,2,1000000,true],['sandcaster','Sandcaster',9,0,250000,true]
].map(([id,label,tl,power,costCr,ammunition])=>row(id,label,{tl,power,costCr,ammunition}))];
export const ROLES = [
  ['captain','Captain',10000],['pilot','Pilot',6000],['astrogator','Astrogator',5000],['engineer','Engineer',4000],
  ['maintenance','Maintenance',1000],['general','General crew',1000],['gunner','Gunner',2000],['sensop','Sensor operator',4000],
  ['subcraft','Subcraft crew',6000],['steward','Steward',2000],['administrator','Administrator',1500],['medic','Medic',4000],
  ['officer','Officer',5000],['marine','Marine',1000],['frozen-watch','Frozen watch',1000]
].map(([id,label,salaryCr])=>row(id,label,{salaryCr}));
export const ACCOMMODATION = [
  row('luxury','Luxury stateroom',{field:'luxuryStaterooms',tons:10,costCr:1500000,lifeSupportCr:5000,capacity:1}),
  row('high','High stateroom',{field:'highStaterooms',tons:6,costCr:800000,lifeSupportCr:3000,capacity:1}),
  row('standard','Standard stateroom',{field:'standardStaterooms',tons:4,costCr:500000,lifeSupportCr:1000,capacity:1}),
  row('double','Standard, double occupancy',{field:'standardStaterooms',tons:4,costCr:500000,lifeSupportCr:500,capacity:2}),
  row('barracks','Barracks',{field:'barracks',tons:1,costCr:50000,lifeSupportCr:500,capacity:1}),
  row('low','Low berth',{field:'lowBerths',tons:0.5,costCr:50000,lifeSupportCr:100,capacity:1,power:0.1})
];
export const FITTINGS = [
  ['advanced-theatre','Advanced theatre',1,200000,8],['brewery','Brewery',1,100000,0],
  ['endless-pool','Endless swimming pool',2,50000,0],['entertainment','Entertainment system',0,10000,0],
  ['gaming','Gaming space',1.5,9000,0],['gourmet-kitchen','Gourmet kitchen',1,200000,1],
  ['hot-tub','Hot tub',0.25,3000,1],['pool','Swimming pool',1,20000,4],['theatre','Theatre',1,100000,8],
  ['wet-bar','Wet bar',0,2000,0],['zero-g-room','Zero-G room',0,50000,0]
].map(([id,label,tonsPerUnit,costPerUnit,minimum])=>row(id,label,{tonsPerUnit,costPerUnit,minimum}));

const choices = (rows,design) => rows.map(r=>({value:r.id,label:r.label,...(r.tl?{tl:r.tl}:{}),...(r.tl>(design?.techLevel??15)?{disabled:true,reason:`Requires TL${r.tl}.`}:{})}));
const number = (field,label,min,max,unit,location,extra={}) => ({field,label,type:'number',min,max,step:1,unit,source:source(location),...extra});
const select = (field,label,options,location,extra={}) => ({field,label,type:'select',options,source:source(location),...extra});
const checkbox = (field,label,location,extra={})=>({field,label,type:'checkbox',source:source(location),...extra});
export const EXAMPLES = [
  {id:'merchant-200',name:'200-ton reference merchant',description:'Synthetic worked design: M1/J1, Fusion TL8, three crew and four standard staterooms.'},
  {id:'blank-100',name:'100-ton empty source hull',description:'The workbook baseline: Cr5m hull, 100 tons available. Deliberately incomplete; add the operating systems.'},
  {id:'courier-200',name:'200-ton jump-2 courier',description:'Synthetic streamlined M2/J2 starting point with Fusion TL12 and a fuel processor.'}
];
export function getCatalogue(design){
  const c=rows=>choices(rows,design), basic='Main!4:14; Hull!3:58';
  return structuredClone({version:VERSION,source:SOURCE,coverage:COVERAGE,examples:EXAMPLES,stages:[
    {id:'hull',name:'Hull',description:'Choose the size, structure and protection of an ordinary ship.',controls:[
      {field:'name',label:'Ship name',type:'text',maxLength:120,source:source('Main!B443')},
      number('techLevel','Maximum technology',8,15,'TL','Main!D4',{help:'This first release covers TL8–15. Selected systems retain their own minimum TL.'}),
      number('hullTons','Hull displacement',100,2000,'tons','Main!G4',{help:'One displacement ton is a volume allocation. This release covers 100–2,000 tons.'}),
      select('configuration','Configuration',c(CONFIGURATIONS),basic),select('reinforcement','Reinforcement',c(REINFORCEMENTS),basic),
      select('armour','Armour material',c(ARMOURS),basic),number('armourPoints','Total armour',0,15,'points',basic,{help:'Includes the 2 or 4 natural points of a planetoid hull. Set this total when changing the hull type.'})
    ]},
    {id:'drives',name:'Drives',description:'Standard manoeuvre and jump drives; zero means no drive.',controls:[
      number('manoeuvre','Manoeuvre rating',0,9,'G','Drives!29:39',{help:'The special Thrust 0 installation is outside this first release.'}),
      number('jump','Jump rating',0,6,'parsecs','Drives!162:168')
    ]},
    {id:'power',name:'Power',description:'Size a fusion reactor for the greater of normal operation and the jump requirement.',controls:[
      select('powerPlant','Fusion reactor',c(PLANTS),'Power!3:8'),checkbox('autoPower','Size reactor automatically','Main!L426'),
      number('powerOutput','Manual reactor output',0,100000,'power','Main!H30',{help:'Used when automatic sizing is off; whole power points.'})
    ]},
    {id:'fuel',name:'Fuel',description:'Allocate tank volume, operating duration and fuel processing.',controls:[
      number('jumpFuel','Stored jump fuel',0,20,'parsecs','Fuel!B28:B50',{help:'Fuel for this total jump distance; it may exceed one jump.'}),
      number('fuelWeeks','Reactor fuel endurance',4,80,'weeks','Fuel!C12; Fuel!E30:E50',{step:4,help:'Standard fuel is rounded up for each four-week block.'}),
      number('additionalFuel','Extra fuel tank volume',0,2000,'tons','Main!F44',{step:0.1}),
      checkbox('fuelScoops','Install fuel scoops','Fuel!A55:E55',{help:'Included in streamlined hull pricing; Cr1m on other configurations.'}),
      number('processingTonsPerDay','Fuel processed per day',0,2000,'tons/day','Fuel!A60:E60; Main!46',{help:'Zero means no processor. Each ton/day needs 0.05 tons, 0.05 power (rounded up) and Cr2,500.'})
    ]},
    {id:'control',name:'Control & sensors',description:'Bridge, computer, automatically included jump software and sensor suite.',controls:[
      select('bridge','Bridge',c(BRIDGES),'Control!3:7; Control!29:34'),select('computer','Primary computer',c(COMPUTERS),'Computer!3:10'),
      checkbox('computerFib','Computer /fib','Main!M67',{help:'Radiation-hardened computer; adds 50% of its base price.'}),
      checkbox('computerBis','Computer /bis','Main!M67; Core Rulebook Update 2022 p181',{help:'Adds 50% of base price and +5 processing for Jump Control only.'}),
      select('sensors','Sensor suite',c(SENSORS),'Sensors!3:8')
    ]},
    {id:'weapons',name:'Weapons',description:'Each group represents identical mounts with the same loadout. Hardpoints and power are counted.',controls:[{
      field:'turrets',label:'Weapon groups',type:'records',maxItems:100,source:source('Main!143:172; Weapons!200:224'),
      defaultItem:{mount:'single',weapon1:'beam-laser',weapon2:'none',weapon3:'none',weapon4:'none',quantity:1},columns:[
        select('mount','Mount',c(MOUNTS),'Weapons!200:205'),...['weapon1','weapon2','weapon3','weapon4'].map((field,i)=>select(field,`Slot ${i+1}`,c(WEAPONS),'Weapons!213:224')),
        number('quantity','Mounts',1,20,'','Main!I143:I168')
      ]
    }]},
    {id:'crew',name:'Crew',description:'Assign crew, their accommodation and salary level. Recommendations are displayed for commercial operation.',controls:[
      number('crewSkill','Salary skill level',0,4,'','Main!G345; Main!L347:L363'),
      {field:'crew',label:'Crew assignments',type:'records',maxItems:100,source:source('Crew!3:24; Main!347:369'),defaultItem:{role:'medic',quantity:1,accommodation:'standard'},columns:[
        select('role','Role',c(ROLES),'Crew!3:24'),number('quantity','People',1,1000,'','Main!B347:B364'),
        select('accommodation','Accommodation',c(ACCOMMODATION),'Accommodation!U3:V12')
      ]}
    ]},
    {id:'accommodation',name:'Accommodation',description:'Installed rooms are independent of crew assignments, so spare capacity can be retained.',controls:[
      ...ACCOMMODATION.filter(a=>a.id!=='double').map(a=>number(a.field,a.id==='barracks'?'Barracks places':a.label+'s',0,1000,'','Accommodation!3:7')),
      checkbox('autoCommons','Size common area automatically','Commons!C3',{help:'Rounds 25% of long-duration accommodation volume up to whole tons.'}),
      number('commonAreaTons','Manual common area',0,2000,'tons','Main!H396',{step:0.1,help:'Used when automatic common-area sizing is off.'}),
      {field:'lssLoadMode',label:'Life-support stores',type:'select',options:[{value:'full',label:'Full internal stores'},{value:'manual',label:'Manual quantity carried'}],source:'Cluster Truck, p14',help:'Internal stores hold 4 LSS units per hull ton. Extra stores occupy 0.01 cargo tons per unit.'},
      {field:'lssUnits',label:'Manual LSS quantity',type:'number',min:0,max:10000000,step:0.1,unit:'LSS',source:'Cluster Truck, p14',help:'Total physical stores carried when manual quantity is selected. Stored value is separate from the construction price and monthly support budget.'},
      {field:'lssAwakePassengers',label:'Additional awake passengers',type:'number',min:0,max:100000,step:1,unit:'people',source:'Cluster Truck, p14',help:'Crew are already counted. Additional people consume 1 LSS each per day; this field does not install their accommodation or add fares.'},
      {field:'lssLowPassengers',label:'Additional low-berth passengers',type:'number',min:0,max:100000,step:1,unit:'people',source:'Cluster Truck, p14',help:'Crew in low berths are already counted. Additional frozen passengers consume 0.1 LSS each per day.'}
    ]},
    {id:'fittings',name:'Fittings & custom',description:'Add common-area fittings or explicit referee-supplied components.',controls:[
      {field:'fittings',label:'Common-area fittings',type:'records',maxItems:100,source:source('Commons!14:24'),defaultItem:{fitting:'wet-bar',size:1,quantity:1},columns:[
        select('fitting','Fitting',c(FITTINGS),'Commons!14:24'),number('size','Size',1,1000,'','Main!H397:H404',{help:'Leave 1 for fixed fittings. Theatre minimum 8; swimming pool minimum 4.'}),number('quantity','Quantity',1,1000,'','Main!I397:I404')
      ]},
      {field:'customComponents',label:'Custom components',type:'records',maxItems:100,source:'Referee-supplied values; mechanical rules are not verified.',defaultItem:{label:'Custom component',quantity:1,tons:1,costCr:0,power:0},columns:[
        {field:'label',label:'Component',type:'text',maxLength:120},number('quantity','Quantity',1,1000,'','Manual'),
        number('tons','Tons each',0,2000,'tons','Manual',{step:0.01}),number('costCr','Cost each',0,1000000000000,'Cr','Manual'),number('power','Power each',0,100000,'','Manual',{step:0.1})
      ]}
    ]},
    {id:'finance',name:'Costs & operation',description:'A ship-design budget. Campaign transactions and speculative revenue remain separate.',controls:[
      select('designType','Design type',[{value:'default',label:'Default'},{value:'standardised',label:'Standardised (−10%)'},{value:'bespoke',label:'Bespoke (+1%)'}],'Finalisation!4:6'),
      select('payment','Purchase method',[{value:'mortgage',label:'Mortgage'},{value:'upfront',label:'Upfront'}],'Finalisation!52:54'),
      number('ownershipPercent','Ownership already held',0,100,'%','Main!D435; Finalisation!E52'),number('shipShares','Ship shares',0,10000,'','Main!D436; Finalisation!E52',{help:'Each share reduces the remaining financed price by Cr1m, after the ownership percentage.'}),
      select('fuelling','Fuel purchase',[{value:'wilderness',label:'Wilderness'},{value:'unrefined',label:'Unrefined (Cr100/ton)'},{value:'refined',label:'Refined (Cr500/ton)'}],'Finalisation!45:47'),
      number('jumpsPerMonth','Jumps per month',0,20,'','Main!D431',{help:'The source budget charges jump fuel per rated jump. Reactor fuel purchases and port fees are not included.'})
    ]},
    {id:'quirks',name:'Ship quirks',description:'Record existing-ship quirks from the Core spacecraft table.',controls:[getQuirkControl()]},
    {id:'notes',name:'Notes & coverage',description:'Record design intent and referee decisions. Checked status applies only to the implemented scope.',controls:[
      {field:'notes',label:'Design notes',type:'text',maxLength:5000,source:'Designer notes'}
    ]}
  ]});
}

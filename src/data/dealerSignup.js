// Shared quote and onboarding validation. Never grants access or charges a card.
import {ACADEMY,PERFORMANCE_TIERS,quotePreview} from "./dealershipPlans.js";
export const DEALER_TYPES=["Franchise","Independent","Dealer group location"];
export const DEALER_MAKES=["Acura","Audi","BMW","Buick","Cadillac","Chevrolet","Chrysler","Dodge","Ford","Genesis","GMC","Honda","Hyundai","Infiniti","Jeep","Kia","Land Rover","Lexus","Lincoln","Mazda","Mercedes-Benz","MINI","Mitsubishi","Nissan","Porsche","Ram","Rivian","Subaru","Tesla","Toyota","Volkswagen","Volvo"];
export const ROLE_FIELDS=[["newManager","New Car Manager"],["usedManager","Used Car Manager"],["salesManagers","Sales Managers"],["closers","Closers"],["salesStaff","Sales Staff"],["bdcManager","BDC Manager"],["bdcStaff","BDC Staff"]];
export const STEPS=["Dealership","Training setup","Choose plan","Team structure","Review & activate"];
const err=message=>{throw new Error(message)};
const txt=(v,n,label,need=true)=>{if(typeof v!=="string"||v.trim().length>(n)||(need&&!v.trim()))err("Enter a valid "+label+".");return v.trim()};
const int=(v,min,max,label)=>{if(!Number.isInteger(v)||v<min||v>max)err(label+" must be between "+min+" and "+max+".");return v};
const exact=(v,keys)=>{if(!v||typeof v!=="object"||Array.isArray(v)||Object.keys(v).some(k=>!keys.includes(k)))err("Invalid registration fields.")};
export const getRecommendedTier=n=>PERFORMANCE_TIERS.find(p=>p.capacity>=n)||PERFORMANCE_TIERS.at(-1);
export const selectedPlan=f=>({tierId:f.product==="academy"?null:f.tierId,enrollments:f.product==="performance"?0:f.enrollments});
export const registrationQuote=f=>{const p=selectedPlan(f);return quotePreview({...p,enrollments:Number.isInteger(p.enrollments)?Math.max(0,Math.min(500,p.enrollments)):0});};
export function newDealerForm(demo=false){
 return {name:demo?"Summit Auto Group — Demo":"",website:demo?"https://summit.example":"",street:demo?"100 Demo Drive":"",city:demo?"Las Vegas":"",state:demo?"NV":"",postal:demo?"89101":"",country:"United States",adminName:demo?"Alex Morgan":"",adminTitle:"GM",email:demo?"gm@example.test":"",kind:"Franchise",segments:["new","used"],makes:demo?["Ford","Lincoln"]:[],headcount:20,product:"both",tierId:"dealership",enrollments:10,roles:{newManager:1,usedManager:1,salesManagers:2,closers:2,salesStaff:16,bdcManager:0,bdcStaff:2},acceptAuthority:false};
}
export const sellingRoles=f=>f.roles.closers+f.roles.salesStaff+f.roles.bdcStaff;
export function validateDealerStep(f,step){
 if(step===0){
  txt(f.name,100,"dealership name");txt(f.street,150,"street address");txt(f.city,80,"city");txt(f.state,80,"state or region");txt(f.postal,20,"postal code");txt(f.country,80,"country");txt(f.adminName,100,"administrator name");if(!["GM","GSM"].includes(f.adminTitle))err("Select GM or GSM.");
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(txt(f.email,254,"verified email")))err("Enter a valid email address.");
  const web=txt(f.website,250,"website");try{const url=new URL(web);if(!["https:","http:"].includes(url.protocol)||url.username||url.password||!url.hostname.includes(".")||url.hash||url.search)err("Enter a valid dealership website.");}catch{err("Enter the full dealership website, including https://.");}
 }
 if(step===1){
  if(!DEALER_TYPES.includes(f.kind))err("Select a dealership type.");
  if(!Array.isArray(f.segments)||!f.segments.length||f.segments.length>2||new Set(f.segments).size!==f.segments.length||f.segments.some(s=>!["new","used"].includes(s)))err("Select new vehicles, pre-owned vehicles, or both.");
  if(!Array.isArray(f.makes)||f.makes.length>30||new Set(f.makes).size!==f.makes.length||f.makes.some(m=>typeof m!=="string"||!m.trim()||m.length>50))err("Select valid manufacturers.");
  if(f.segments.includes("new")&&!f.makes.length)err("Choose at least one manufacturer for new vehicles.");
  int(f.headcount,1,500,"Salesperson count");
 }
 if(step===2){
  if(!["academy","performance","both"].includes(f.product))err("Choose a training plan.");
  if(f.product!=="academy"&&!PERFORMANCE_TIERS.some(t=>t.id===f.tierId))err("Choose a Performance tier.");
  if(f.product!=="performance")int(f.enrollments,1,500,"Academy enrollments");
 }
 if(step===3){
  exact(f.roles,ROLE_FIELDS.map(([id])=>id));
  for(const [id,label] of ROLE_FIELDS)int(f.roles[id],0,["newManager","usedManager","bdcManager"].includes(id)?1:500,label);
  if(!f.segments.includes("new")&&f.roles.newManager!==0)err("New Car Manager requires new vehicles.");
  if(!f.segments.includes("used")&&f.roles.usedManager!==0)err("Used Car Manager requires pre-owned vehicles.");
  if(sellingRoles(f)>500)err("Keep the planned selling team at 500 staff or fewer.");
 }
 if(step===4)if(f.acceptAuthority!==true)err("Confirm that you are authorized to register this dealership.");
 return true;
}
export function validateDealerRegistration(f){
 exact(f,["name","website","street","city","state","postal","country","adminName","adminTitle","email","kind","segments","makes","headcount","product","tierId","enrollments","roles","acceptAuthority"]);
 for(let step=0;step<5;step++)validateDealerStep(f,step);
 const normalized={...f};for(const k of ["name","website","street","city","state","postal","country","adminName","email"])normalized[k]=f[k].trim();
 normalized.email=normalized.email.toLowerCase();
 normalized.website=new URL(normalized.website).origin;
 normalized.makes=f.segments.includes("new")?f.makes.map(x=>x.trim()):[];
 normalized.segments=[...f.segments].sort();normalized.roles={...f.roles};
 if(f.product==="academy")normalized.tierId=null;
 if(f.product==="performance")normalized.enrollments=0;
 return normalized;
}
export function registrationSummary(f){
 const quote=registrationQuote(f),tier=PERFORMANCE_TIERS.find(p=>p.id===quote.tierId);
 return {quote,tier:tier||null,academyDays:ACADEMY.accessDays,sellingRoles:sellingRoles(f)};
}

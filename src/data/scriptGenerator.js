// Offline demo composer: explicit templates, never described as a live model.
export const SCRIPT_GOALS=[["auto","Determine from description"],["prospect","Prospecting / upgrade"],["appointment","Appointment setting"],["followup","Follow-up / lost lead"],["trade","Trade-in"],["objection","Handle an objection"],["close","Closing"],["discovery","Discovery / walk-in"],["referral","Referral request"],["social","Social media caption"],["walkaround","Vehicle walkaround video"],["brand","Personal branding post"],["calendar","Weekly content calendar"],["reactivation","Customer reactivation"]];
export const SCRIPT_CHANNELS=[["phone","Phone call"],["text","Text message"],["email","Email"],["voicemail","Voicemail"],["inperson","In person"],["facebook","Facebook"],["instagram","Instagram"],["tiktok","TikTok"],["video","Video"],["calendar","Weekly plan"]];
export const SCRIPT_TONES=[["conversational","Conversational"],["confident","Confident"],["professional","Professional"],["assertive","Direct & respectful"]];
export function inferGoal(s){
 const t=s.toLowerCase();
 if(/content calendar|weekly (content|marketing|social)|posting plan/.test(t))return "calendar";
 if(/walk[ -]?around|vehicle video/.test(t))return "walkaround";
 if(/personal brand|introduce myself/.test(t))return "brand";
 if(/social media|caption|instagram|tiktok|facebook|social post/.test(t))return "social";
 if(/referrals?|introduction/.test(t))return "referral";
 if(/reactivat|dormant/.test(t))return "reactivation";
 if(/trade[ -]?in|trade value|appraisal|negative equity/.test(t))return "trade";
 if(/objection|too (high|expensive)|cheaper|think about|spouse|sleep on|payment.*high/.test(t))return "objection";
 if(/lost lead|follow[ -]?up|no response|ghost|reconnect|didn.t buy|stale lead/.test(t))return "followup";
 if(/appointment|schedule|book|visit|come in/.test(t))return "appointment";
 if(/close|closing|commit|paperwork|ready to buy/.test(t))return "close";
 if(/upgrade|bought|purchased|prospect|previous customer|old customer|cold call|equity|lease.*expir/.test(t))return "prospect";
 if(/discovery|walk.in|meet|greet|just looking|needs/.test(t))return "discovery";
 return "prospect";
}
export const goalCategory={prospect:"Follow-up & referrals",appointment:"Appointment setting",followup:"Follow-up & referrals",trade:"Negotiation",objection:"Objections",close:"Closing",discovery:"Discovery",auto:"Phone & internet leads",referral:"Follow-up & referrals",social:"Phone & internet leads",walkaround:"Presentation",brand:"Phone & internet leads",calendar:"Dealership process",reactivation:"Follow-up & referrals"};
const makes="Honda|Toyota|Ford|Chevrolet|Chevy|Nissan|Hyundai|Kia|Jeep|Ram|GMC|BMW|Mercedes-Benz|Mercedes|Audi|Volkswagen|Mazda|Subaru|Lexus|Tesla|Acura|Dodge|Buick|Cadillac|Lincoln|Volvo|Porsche|Mitsubishi|Infiniti";
const models="Accord|Civic|CR-V|Pilot|Camry|Corolla|RAV4|Highlander|Tacoma|Tundra|F-150|F150|Escape|Explorer|Mustang|Silverado|Equinox|Traverse|Malibu|Altima|Rogue|Sentra|Elantra|Tucson|Santa Fe|Telluride|Sportage|Sorento|Wrangler|Grand Cherokee|Compass|Sierra|Yukon|Terrain|Model 3|Model Y|CX-5|CX-50|Outback|Forester|Crosstrek|RX|NX|ES|X3|X5|3 Series|5 Series|A4|Q5|Q7|Jetta|Tiguan|Passat|1500|2500";
function vehicle(s){const match=s.match(new RegExp("\\b(?:"+makes+")(?: +(?:"+models+"))?\\b","i"));return match?match[0]:"[Vehicle]";}
export function composeDemoScript({description,goal="auto",channel="phone",tone="conversational",short=false,variant=0,refinement=""}){
 const g=goal==="auto"?inferGoal(description):goal, v=vehicle(description),vKnown=v!=="[Vehicle]";
 const time=description.match(/\b(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s+(?:years?|months?|weeks?)\s+ago\b/i)?.[0];
 const newOwner=/bought|purchased|previous customer|owned|customer.*driving/.test(description.toLowerCase());
 const brief=short||/short|brief|concise/i.test(refinement);
 const title=SCRIPT_GOALS.find(([k])=>k===g)?.[1]||"Sales conversation";
 if(["social","walkaround","brand","calendar","referral","reactivation"].includes(g)||["facebook","instagram","tiktok","video","calendar"].includes(channel)){
  const kind=channel==="calendar"||g==="calendar"?"calendar":g==="walkaround"||channel==="video"?"walkaround":g==="brand"?"brand":g==="referral"?"referral":g==="reactivation"?"reactivation":"social";
  const subject=vKnown?v:"[Verified vehicle make and model]";
  const content={
   social:`Shopping for a ${subject}? Here are three things to consider: [verified feature], [practical benefit], and [ownership consideration]. Want to compare options? Message [Your Name] at [Dealership] to ask a question or arrange a visit.`,
   walkaround:`[Opening — show the vehicle] Looking for a vehicle that fits your daily routine? Let's explore this ${subject}.
[Show feature] Here's [verified feature] — it can help with [buyer need].
[Demonstrate] Let me show you [verified operation].
[Close] Want a closer look or a test drive? Ask me at [Dealership] and I'll confirm availability.`,
   brand:`Hi, I'm [Your Name] at [Dealership]. My goal is to help you understand the options without pressure. I'll share useful buying tips, vehicle walkarounds and answers to common questions. What's one thing you wish you understood better about buying a car? Send me a question.`,
   calendar:`Monday — Helpful buying tip: explain one question to ask before visiting.
Tuesday — Walkaround: show two verified features of ${subject}.
Wednesday — Personal brand: introduce your approach to helping buyers.
Thursday — FAQ: answer a common question with approved facts.
Friday — Invite a visit: offer to verify availability and arrange an appointment.
Saturday — Ownership tip or permission-based testimonial.
Sunday — Review inquiry totals and plan next week's topics.`,
   referral:"Hi [Customer Name], I hope everything is going well with your vehicle. If someone you know is shopping and would like help, I'd be happy to assist. Would you feel comfortable making an introduction, only if they're interested? Thank you for trusting me.",
   reactivation:"Hi [Customer Name], this is [Your Name] at [Dealership]. We spoke a while ago about your vehicle needs. Have your priorities changed? If you would like to revisit your options, I'm happy to help; if now isn't the right time, no worries."
  };
  let script=content[kind];if(brief&&kind!=="calendar")script=script.split(/(?<=\.)\s/).slice(0,2).join(" ");
  if(channel==="email"&&["referral","reactivation"].includes(kind))script="Subject: Checking in\n\n"+script+"\n\n[Your Name]";
  return {title:SCRIPT_GOALS.find(([k])=>k===kind)?.[1]||title,script,coachTip:"Use only verified details and dealership-approved materials. Respect contact preferences and consent; track outcomes, not customer identity.",goal:kind};
 }
 const greetings={conversational:"Hey [Customer Name], it's [Your Name] over at [Dealership].",confident:"Hi [Customer Name], [Your Name] from [Dealership] here.",professional:"Hello [Customer Name], this is [Your Name] with [Dealership].",assertive:"Hi [Customer Name], this is [Your Name] at [Dealership]."};
 let open=greetings[tone]||greetings.conversational;
 if(channel==="inperson")open="Hi, I'm [Your Name]. Welcome to [Dealership].";
 const intro={
 prospect:newOwner?`I wanted to check in on the ${vKnown?v:"vehicle you purchased"}${time?" "+time:""}.`:`I wanted to see if you're still considering ${vKnown?"a "+v:"your next vehicle"}.`,
 appointment:`I wanted to help you plan a visit${vKnown?" to explore the "+v:""}.`,
 followup:`I'm reaching out about our previous conversation${vKnown?" about the "+v:""}.`,
 trade:`I'd like to help you understand your options for ${vKnown?"your "+v:"your current vehicle"}.`,
 objection:"I understand this is an important decision, and I want to make sure we address your concern.",
 close:"You mentioned the vehicle fits your needs, and I'd like to check whether anything is still unresolved.",
 discovery:"I'd like to help you find the right vehicle without rushing the decision."
 }[g];
 let ask={
 prospect:["Has anything changed in what you need from your vehicle?","What's working well with your current vehicle, and what would you change?"],
 appointment:["What would you like us to have ready for your visit?","What time works best for you, and what are you hoping to compare?"],
 followup:["Has anything changed since we last spoke?","Is there anything I can clarify that would help you decide?"],
 trade:["What's your biggest priority with a potential trade — value, payment, or the next vehicle?","Would you like to review the vehicle's condition and your current payoff if applicable?"],
 objection:[/payment|price|expensive|cheaper/i.test(description)?"What part of the numbers feels off — the payment, total price, or terms?":"What's the specific concern that you'd like us to address?","What information would help you feel comfortable with the next step?"],
 close:["Is there anything about the vehicle or the complete offer that still needs clarification?","What would need to be resolved before you're comfortable going forward?"],
 discovery:["What's most important in your next vehicle?","What are you driving now, and what's prompting you to look?"]
 }[g][variant%2];
 const next={
 prospect:"If it makes sense, would you be open to comparing your current vehicle with a few options?",
 appointment:"Would a convenient time this week work? I'll confirm the vehicle and appointment before you come.",
 followup:"Would you prefer a quick conversation, or should I send the information you need?",
 trade:"If you'd like, we can arrange an appraisal and review the complete figures together.",
 objection:"Once I understand that, we can review the actual details and see what options make sense.",
 close:"If everything fits and you're comfortable, are you ready to take the next step?",
 discovery:"Based on what you share, I can narrow down the options together with you."
 }[g];
 let text=[open,intro,ask,brief?"":next].filter(Boolean).join(" ");
 if(channel==="text")text=[open,intro,brief?ask:next].join(" ");
 if(channel==="voicemail")text=[open,intro,"When you have a moment, please reach me at [Callback Number]. I'd be happy to help. Thank you."].join(" ");
 if(channel==="email")text="Subject: "+({prospect:"Checking in on your vehicle",appointment:"Planning your dealership visit",followup:"Following up on our conversation",trade:"Your vehicle trade-in options",objection:"Let's review your questions",close:"Reviewing your next steps",discovery:"Finding the right vehicle"}[g])+"\n\n"+text+"\n\nBest,\n[Your Name]\n[Dealership]\n[Contact]";
 return {title,script:text,coachTip:channel==="voicemail"?"Keep it brief; invite a callback without making unverified claims.":"Ask the question, listen, and confirm the next step. Verify any pricing, availability or terms before using them.",goal:g};
}

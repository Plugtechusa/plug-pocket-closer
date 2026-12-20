// Practice-only bank. Four professionally plausible responses per scenario;
// feedback is attached to each choice, so order never determines the answer.
const q=(id,difficulty,context,objection,options,correct,reasons)=>({id,difficulty,context,objection,options,correct,reasons,explanation:reasons[correct]});
export const OBJECTIONS=[
 q("obj_1","beginner","After a test drive, the customer likes the vehicle but has not explained their hesitation.","I need to think about it.",[
 "Of course. What part of the decision still feels uncertain?",
 "Certainly. Would tomorrow morning be a good time to reconnect?",
 "I understand. Let's revisit the features you liked most today.",
 "Absolutely. Would another test drive help you feel more comfortable?"
 ],0,["Best next step: acknowledge the hesitation and uncover its actual cause before choosing a solution.","A follow-up is useful, but you haven't learned what needs resolving.","Recapping value can help after discovering the concern; it may not address the real issue.","A second drive might help, but only if driving confidence is the reason for hesitation."]),
 q("obj_2","beginner","The customer has just seen a payment estimate. No monthly budget has been established.","The payment is too high.",[
 "Let's see whether changing the down payment would help the estimate.",
 "We can review a less expensive vehicle with similar features.",
 "I hear you. What monthly range would you be comfortable with?",
 "Let's go through the vehicle's value before we adjust numbers."
 ],2,["Changing the down payment before knowing their target may solve the wrong problem.","A different vehicle is an option after understanding the budget and priorities.","Clarify their comfortable range, then explore transparent alternatives without guessing.","Value matters, but first establish what the customer means by too high."]),
 q("obj_3","beginner","The customer and spouse share purchasing decisions. The spouse is not present.","I need to talk to my spouse.",[
 "I can prepare a summary of the offer for both of you.",
 "What will your spouse want to know before you decide together?",
 "Let's arrange a time for both of you to see the vehicle.",
 "I understand. Would you like another copy of the vehicle details?"
 ],1,["Helpful after you know what their spouse needs to review.","Respect the joint decision and discover what information will help both parties.","A joint appointment can be a strong next step after understanding the questions.","Vehicle details may help, but the spouse's concern could be budget, features, or timing."]),
 q("obj_4","beginner","The customer shows you an online listing but has not shared its trim, mileage, or fees.","I found it cheaper online.",[
 "Let's look at the total ownership costs of this vehicle.",
 "I can review whether we have any flexibility on this price.",
 "We should compare the condition and history of these vehicles together.",
 "May we compare the exact vehicles and complete offers side by side?"
 ],3,["Ownership costs may be relevant after confirming the same product and deal terms.","Negotiation may be premature if the advertised price is not comparable.","Condition and history are useful factors, but the complete price and configuration also matter.","Establish a fair comparison of trim, mileage, condition, fees and terms before presenting value."]),
 q("obj_5","beginner","The customer has test-driven a suitable vehicle and wants to see other options before making a decision.","I'd like to shop around.",[
 "What else are you hoping to find in your search?",
 "I can send a summary so you can compare our offer.",
 "Let's narrow down which other models would meet your needs.",
 "Would you like to schedule a check-in after your visits?"
 ],0,["Learn what is missing; then offer relevant information or a clear next step.","A comparison summary is helpful after identifying the customer's comparison criteria.","Other models may help, but first learn why the current option isn't enough.","A follow-up alone misses the opportunity to uncover the need now."]),
 q("obj_6","beginner","A walk-in customer has made clear they are early in their research.","I'm just looking today.",[
 "I can show you a few popular models at your pace.",
 "Would you like to take a brochure and browse independently?",
 "That's fine. What are you hoping to learn while you're here?",
 "We can compare a couple of vehicles without discussing numbers."
 ],2,["A walkaround could help, but choose the vehicles after learning the customer's objective.","Respecting space is helpful if requested; offering a discovery question is more useful now.","Remove pressure and discover what the customer wants from the visit.","This could be appropriate after confirming the customer wants a comparison."]),
 q("obj_7","intermediate","The prospect likes the car. They have already said their main concern is staying within a fixed monthly budget.","Let me sleep on it.",[
 "Would reviewing the key features one more time help you decide?",
 "Is the payment still the concern, or is something else unresolved?",
 "I can send the quote so you can review it privately.",
 "Let's arrange a time tomorrow when you can revisit the offer."
 ],1,["The unresolved issue is likely financial, not another feature demonstration.","Reconnect to the known concern and check for anything else without pressuring the buyer.","Sending a quote is helpful after clarifying the concern or if requested.","Schedule follow-up once you know what information would make the next conversation useful."]),
 q("obj_8","intermediate","A customer volunteers that they recently filed for bankruptcy. They ask whether financing is possible.","Can you still get me approved?",[
 "Let's narrow the vehicle choices to a lower price range first.",
 "We can review your monthly budget before discussing finance options.",
 "I can outline the financing process and the documents usually requested.",
 "Let's ask our finance specialist what options may be available, without promises."
 ],3,["Selecting a cheaper car doesn't establish financing eligibility.","Budget is relevant but cannot determine lender eligibility or approval.","Explaining the process can help, but the customer asked about a specific condition.","Treat this as a financing condition, not an objection. Involve an authorized specialist with consent and avoid guarantees."]),
 q("obj_9","intermediate","The buyer says the trade appraisal is low. You haven't reviewed the competing valuation with them.","My trade is worth more than that.",[
 "What valuation are you comparing ours with, including its assumptions?",
 "Let's see whether the total difference still fits your budget.",
 "I can ask our appraiser to review the vehicle again.",
 "Let's go through the trade condition and recent maintenance history."
 ],0,["Clarify the source and terms of the expectation before reviewing evidence and negotiating.","The net difference matters, but ignoring the trade concern can weaken trust.","A second appraisal can be useful after understanding the discrepancy.","Condition and maintenance are relevant; first identify the customer's valuation reference."]),
 q("obj_10","intermediate","A lead responded to your follow-up but has not visited or chosen a model.","Just send me your best price.",[
 "I'll send a written quote for the vehicle you viewed online.",
 "Let's compare the price range for two appropriately equipped vehicles.",
 "Which vehicle and terms should I include in an accurate quote?",
 "Would a quick call help us narrow down the available options?"
 ],2,["A quote can be helpful if the exact vehicle and terms are known.","A range may help research but does not answer the request for an accurate price.","Confirm the model, configuration and quote details, then send transparent information.","A call may help but need not be a barrier to getting a quote."]),
 q("obj_11","intermediate","The customer compares a competitor's monthly payment without giving the term or down payment.","They offered me a lower payment.",[
 "Let's review our alternatives to improve the monthly payment.",
 "Can we compare the complete offer, including term and money down?",
 "Which part of their vehicle and offer stood out most?",
 "If the total terms matched, would you consider moving forward here?"
 ],1,["Improving the payment before comparing actual terms can conceal a longer obligation.","Verify comparable total terms before negotiating; a lower payment may have different costs.","Good discovery, but the stated comparison needs clarification of actual finance terms.","It is premature to ask for commitment before reviewing the offers."]),
 q("obj_12","intermediate","The customer likes the SUV but has concerns about fuel cost after an otherwise successful test drive.","I'm worried about the gas mileage.",[
 "We can compare other SUVs with similar room and different powertrains.",
 "Let's check the manufacturer's published figures for this exact model.",
 "We can talk about total ownership costs and how you drive.",
 "What kind of driving do you do, and what's your fuel-cost concern?"
 ],3,["Alternative vehicles may help once you understand their driving needs.","Verified specifications are useful after understanding what the buyer is trying to optimize.","This is relevant; begin with their specific mileage concern before expanding the comparison.","Diagnose driving patterns and the specific concern, then verify facts and alternatives."]),
 q("obj_13","advanced","The customer previously agreed the SUV fits their needs. They now ask for another discount after receiving an itemized offer.","Take another $1,000 off and we're done.",[
 "If the numbers are the only remaining concern, is that your purchase condition?",
 "Let's revisit the vehicle's key advantages before changing the offer.",
 "I can ask my manager what flexibility is available on this offer.",
 "Would a different configuration deliver similar value within your target?"
 ],0,["Clarify whether their proposed condition genuinely resolves the remaining issue before requesting authorization.","Recapping value may help, but the customer made a concrete counteroffer.","Management review may follow; establish what concession would achieve first.","A different configuration is useful if their current deal cannot fit their needs."]),
 q("obj_14","advanced","A customer says a website's advertised monthly price is lower; the listing contains unfamiliar terms and qualifications.","Why can't you give me this advertised payment?",[
 "I can show you our current estimate with all disclosed terms.",
 "Let's compare the advertised qualifications, term, upfront cost and actual vehicle.",
 "We can explore a longer term if that aligns with your goals.",
 "I'll ask our finance team which current options may apply."
 ],1,["An itemized estimate is useful but doesn't explain whether the website offer matches their situation.","Verify the advertisement and compare its full terms without assuming eligibility.","A term change before checking the actual offer can increase total cost.","Finance review may help after establishing the conditions of the comparison."]),
 q("obj_15","advanced","A prospect wants a new vehicle but is uncertain whether to lease or buy. They have not explained driving habits.","Leasing sounds cheaper, so I should probably lease.",[
 "Let's look at the total lease and purchase costs side by side.",
 "We can compare the flexibility of both ownership arrangements.",
 "How long do you keep cars, and how many miles do you drive?",
 "I can explain the common lease-end options and potential charges."
 ],2,["Comparing numbers is important once the customer's actual use is understood.","Flexibility is relevant, but needs differ based on ownership horizon and mileage.","Discover use case before comparing terms, mileage limits and total cost; no option is universally best.","Lease-end information is valuable but shouldn't substitute for discovery."]),
 q("obj_16","advanced","The client noticed a used vehicle history item and has not yet seen the underlying records.","I don't trust this car's history.",[
 "We can review the inspection record and the work we've documented.",
 "I can help you compare an equivalent vehicle with a different history.",
 "Would an independent inspection make you more comfortable moving forward?",
 "Which history item concerns you most? Let's review its documentation together."
 ],3,["Inspection records may help after identifying the history concern.","Another vehicle is reasonable if the existing concern can't be resolved.","An independent inspection can build trust after understanding and disclosing the actual concern.","Identify the specific issue and review verified documentation transparently. Never dismiss it."]),
 q("obj_17","advanced","A returning buyer says they're upside down on their current loan and want a lower payment.","Can you just roll everything into the new loan?",[
 "Let's verify the payoff, trade value, total financed amount and budget first.",
 "We can see whether a less expensive vehicle meets your priorities.",
 "A finance specialist can review options once you choose a vehicle.",
 "Let's compare keeping your current car with moving into another one."
 ],0,["Start with verified numbers and disclose negative equity and total cost; avoid promising approval.","Vehicle selection is one possible lever after establishing the actual obligation.","Finance review is appropriate, but you need verified payoff and trade figures.","Keeping the current car may be an option after comparing the complete situation."]),
 q("obj_18","advanced","The customer has agreed to a next-day visit but asks you to guarantee the vehicle will remain available.","Promise me it won't sell before I arrive.",[
 "I'll check whether our dealership offers a documented reservation option.",
 "I can't guarantee availability; let's confirm it before you travel.",
 "Let's look at a second vehicle in case this one is unavailable.",
 "I can ask the manager what arrangement our policy allows."
 ],1,["A documented reservation could help if available, but don't imply it before checking policy.","Set a truthful expectation and offer a concrete check before the visit.","A backup can help, but first address the request honestly.","Management can clarify policy, but don't leave the customer with an unverified guarantee."])
];
export const DIFFICULTIES=["beginner","intermediate","advanced"];
export function shuffle(items,rng=Math.random){
 const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;
}
export function makeDrill(difficulty,rng=Math.random){
 return shuffle(OBJECTIONS.filter(q=>q.difficulty===difficulty),rng).map(item=>({...item,choices:shuffle(item.options.map((text,index)=>({text,index,feedback:item.reasons[index]})),rng)}));
}

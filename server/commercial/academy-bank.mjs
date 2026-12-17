// Private pilot assessment bank. Do not import into the React frontend.
// Each item tests application rather than memorization. Manager-reviewed
// certification standard and additional parallel forms must precede launch.
const q=(question,correct,...distractors)=>({question,options:[correct,...distractors]});
export const BANK={
1:[
q("A customer walks in and seems guarded. What is the best first move?","Offer a genuine greeting and ask how you can help.","Immediately ask for a signature.","Tell them the deal expires today without checking.","Launch into vehicle specifications."),
q("A salesperson is having a difficult month. Which action is within their control?","Review activity, practice weak skills, and follow up consistently.","Guarantee every lead will purchase.","Hide unsold customers from a manager.","Pressure the next customer to buy."),
q("How should a salesperson handle a real promotion?","Verify the actual terms and explain them accurately.","Promise it applies to every buyer.","Invent a deadline to create urgency.","Exclude required eligibility details."),
q("Which opening creates a useful next step?","Ask an open-ended question about what brought the buyer in.","Demand the payment amount they can afford.","Assume the buyer needs the most expensive trim.","Tell the buyer they must decide today.")],
2:[
q("A prior customer agreed to receive follow-ups. What is most useful?","Send a relevant message with a specific reason and a respectful next step.","Send repeated unsolicited messages.","Buy a list and message everyone regardless of consent.","Assume a referral has been made."),
q("Which prospecting metric measures useful activity?","Qualified conversations and appointments from consented outreach.","Total messages regardless of response or permission.","Number of scripts memorized.","Personal social media followers alone."),
q("A service customer mentions wanting a different vehicle. What next?","Ask whether they want to discuss options and coordinate with the appropriate team.","Immediately claim their trade value is guaranteed.","Access unrelated private records.","Pressure them to leave their service appointment."),
q("How should a referral request be framed?","After providing value, ask if they know someone who might appreciate your help.","Require a referral before answering questions.","Share the buyer's private information to find prospects.","Promise a reward that has not been approved.")],
3:[
q("What best builds rapport with a reserved buyer?","Match their pace respectfully, listen, and ask relevant questions.","Mirror every movement mechanically.","Insist on small talk before helping.","Assign them a personality based on appearance."),
q("A buyer says they are just looking. What response is useful?","Acknowledge that and ask what kind of vehicle they are exploring.","Tell them browsing is a waste of time.","Ignore their stated preference and start paperwork.","Assume they have no money."),
q("Which behavior shows attentive listening?","Summarize what the customer said and ask if you understood correctly.","Repeat the sales pitch louder.","Interrupt each concern with a product feature.","Prepare a rebuttal while they speak."),
q("If a buyer wants space, what should you do?","Respect their preference and offer a clear way to get assistance.","Follow them closely around the lot.","Create urgency by blocking their exit.","Demand their phone number.")],
4:[
q("Which question uncovers a real vehicle need?","What does a typical week of driving look like for you?","You want the highest trim, right?","Can you sign before we discuss features?","Don't you think our brand is better?"),
q("A buyer needs room for family and equipment. What is the next step?","Confirm passenger and cargo needs before recommending vehicles.","Select the most expensive model.","Assume all SUVs have identical space.","Promise fit without verification."),
q("What is an implication question?","What problems does your current vehicle create on longer trips?","What color is the vehicle?","Can I have your signature?","Is the dealership open tomorrow?"),
q("What demonstrates effective discovery?","Confirm priorities, constraints and the decision process in the buyer's words.","Record only the preferred payment.","Ignore the stated budget.","Recommend a vehicle before listening.")],
5:[
q("How should a feature be presented?","Connect a verified feature to a need the buyer has expressed.","List every feature without context.","Claim a safety rating without a source.","Describe optional equipment as standard."),
q("A buyer asks about a specific towing capacity. What do you do?","Verify year, trim, engine, configuration and official specifications.","Estimate based on another model.","Guarantee the maximum capacity regardless of equipment.","Change the subject."),
q("What is an effective test-drive debrief?","Ask what worked, what did not, and how the vehicle met their priorities.","Assume a test drive proves purchase intent.","Ask for a signature before getting feedback.","Dismiss concerns about comfort."),
q("If a vehicle lacks a feature the buyer needs?","Explain the difference and offer genuinely suitable alternatives.","Imply the feature can be added free of charge without approval.","Say all competing vehicles lack it.","Skip that part of the walkthrough.")],
6:[
q("A customer says the price is too high. What should you clarify?","What comparison or concern makes the price feel high?","Whether they can increase their budget today without disclosure.","Tell them they are wrong.","Immediately discount without understanding why."),
q("A buyer wants to think it over. What is a respectful response?","Ask whether an unresolved question would help, then agree on a next step.","Claim the car will certainly sell today.","Keep them at the desk until they sign.","Assume they are lying."),
q("What should happen when the objection is legitimate and unresolved?","Acknowledge it and find a truthful solution or suitable alternative.","Dismiss it as an excuse.","Repeat the script until they agree.","Promise terms not approved."),
q("When a buyer needs another decision-maker involved?","Offer to share accurate information and arrange a convenient follow-up.","Insult the absent person.","Encourage them to conceal the purchase.","Invent an authorization.")],
7:[
q("When is a direct close appropriate?","After confirming needs, resolving questions and reviewing clear terms.","Before the buyer sees the vehicle.","As soon as their credit is mentioned.","Before understanding total price."),
q("A buyer is not ready to sign. Which outcome can still be progress?","A mutually agreed follow-up or next appointment.","An unsigned contract described as sold.","A fabricated yes in the CRM.","A demand that the buyer remain."),
q("What is a truthful closing question?","Does this vehicle meet your needs, and are you comfortable moving forward on these terms?","You will lose your deposit if you leave, right?","Everyone with your income qualifies, correct?","There is no other choice."),
q("How should you handle a clear refusal?","Respect the decision and ask if a future contact would be welcome.","Keep asking until they surrender.","Misrepresent their response to management.","Threaten to withhold disclosed pricing.")],
8:[
q("What protects gross while maintaining customer trust?","Explain verified value and negotiate within authorized limits.","Conceal mandatory charges.","Increase monthly payments by hiding term changes.","Invent competitor prices."),
q("A requested discount exceeds your authority. What next?","Clarify the request and consult the authorized manager.","Promise it and seek approval later.","Change the agreed price on paperwork.","Threaten the buyer."),
q("What should be compared when discussing offers?","Total price, payment terms, duration and relevant trade assumptions.","Monthly payment alone.","Only the down payment.","Only the target commission."),
q("A buyer disagrees with the trade quote. What helps?","Explain the basis of the valuation and offer a review if available.","Guarantee more money before inspection.","Dismiss their research.","Hide the trade figure.")],
9:[
q("Which follow-up is most effective?","Refer to the conversation and provide the promised information or next step.","Send a generic message every few minutes.","Ignore a request to stop contact.","Share their information with unrelated sellers."),
q("What should be recorded after a lead conversation?","Relevant agreed next step and permitted contact details in the approved system.","Sensitive private details unrelated to the sale.","A sale that did not occur.","Speculative protected characteristics."),
q("A buyer declines future marketing. What should you do?","Record and honor their preference under store policy.","Use a different phone number to reach them.","Ask a colleague to bypass their preference.","Continue until they buy."),
q("After a delivery, what supports long-term relationships?","Follow up to address questions and seek feedback without pressure.","Assume the relationship is over.","Promise unlimited free service.","Demand a positive review.")],
10:[
q("Which use of social proof is ethical?","Share accurately documented, relevant feedback without overstating it.","Fabricate five-star reviews.","Claim every buyer chose the same vehicle.","Make up a buyer's endorsement."),
q("How can reciprocity support trust?","Provide genuinely helpful information without making it a condition of purchase.","Give a gift only if the buyer agrees to sign.","Make the buyer feel indebted.","Withhold information until a commitment."),
q("What distinguishes ethical influence from manipulation?","Influence helps informed decisions while respecting choice and truthful facts.","Influence means ignoring consent.","Manipulation always produces better retention.","Anything is ethical if a sale closes."),
q("What is a legitimate scarcity statement?","Verified inventory availability with appropriate qualification.","A fictional competing buyer.","A false deadline.","A guaranteed shortage without evidence.")],
11:[
q("A detail-focused customer asks for specifications. What should you do?","Offer accurate comparisons and allow time to review them.","Discourage questions.","Label the customer based on age.","Assert all technical questions are unimportant."),
q("A buyer values speed. What is a helpful adaptation?","Provide a concise summary and clearly confirm required details.","Skip material disclosures.","Rush them through consent.","Hide any terms that take time."),
q("Why are archetypes only a coaching tool?","People differ; observed preferences should guide communication, not stereotypes.","They prove a customer's financial situation.","They determine eligibility for credit.","They replace discovery."),
q("A previously enthusiastic buyer becomes quiet. What next?","Check whether they need clarity, time, or a different option.","Assume they decided to purchase.","Point out their changed mood aggressively.","Rate their personality as a permanent fact.")],
12:[
q("If a customer seems distracted, what is appropriate?","Ask whether the timing or information is working for them.","Infer a hidden motive with certainty.","Use body language as a diagnosis.","Ignore their stated concerns."),
q("What is the best way to confirm a nonverbal cue?","Ask a neutral question and listen to their response.","Treat the cue as proof of deception.","Tell them what they are feeling.","Change the price without explaining why."),
q("Which cue warrants slowing the conversation?","Repeated requests for clarification.","A customer's age or ethnicity.","The brand of their clothing.","A single glance at their phone by itself."),
q("How should observations be used by a salesperson?","As tentative signals to improve communication and discovery.","As reasons to deny options.","As absolute personality classifications.","To conceal information.")],
13:[
q("A vehicle must support a meaningful family routine. What do you ask?","Which routine matters most and what makes the current vehicle difficult?","How much more can we charge because family matters?","Can you sign before we discuss the concern?","Why don't you accept our recommendation?"),
q("How can emotional needs be addressed ethically?","Connect practical, verified benefits to values the customer stated.","Amplify unrelated fears to force a decision.","Invent safety guarantees.","Dismiss the customer's stated feelings."),
q("What demonstrates deeper discovery?","Listen for tradeoffs, confirm priorities, and test assumptions respectfully.","Ask only yes/no questions about payment.","Use leading questions exclusively.","Select a vehicle based on appearance."),
q("A buyer gives conflicting priorities. What helps?","Explore which tradeoff they would prefer and why.","Decide for them.","Ignore one priority.","Promise that any vehicle meets every priority.")],
14:[
q("What is effective use of storytelling in a demonstration?","Illustrate how a verified feature could support the buyer's stated use case.","Invent an owner testimonial.","Exaggerate the feature's capabilities.","Tell a story unrelated to their needs."),
q("A customer wants evidence rather than stories. What next?","Provide verifiable specifications and a relevant practical demonstration.","Repeat the story more emotionally.","Claim the specification does not matter.","Use unverified online rumors."),
q("What is a strong presentation transition?","You mentioned long commutes; let's compare the relevant comfort and efficiency features.","This car is perfect for everyone.","Let's ignore your budget.","I can guarantee the manufacturer will add it later."),
q("Why check understanding during a presentation?","To confirm relevance and identify questions before discussing a decision.","To pressure immediate agreement.","To shorten all disclosures.","To avoid answering specifics.")],
15:[
q("An objection includes an emotional concern and a factual question. What is the best sequence?","Acknowledge the concern, clarify it, and verify the relevant fact.","Dismiss the concern and restate the price.","Make a promise to remove discomfort.","Treat the objection as an insult."),
q("A customer has a bad past dealership experience. What can rebuild trust?","Be transparent, review terms clearly, and allow questions.","Tell them all dealerships are the same.","Promise no paperwork is needed.","Criticize the customer for worrying."),
q("If multiple objections remain, what helps?","Identify which concern matters most and address it before moving to the next.","Give unrelated discounts.","Claim every objection is unreasonable.","Ask for a signature to end the conversation."),
q("A buyer says they found a lower advertised price elsewhere. What is useful?","Compare verifiable vehicle details and full terms, then discuss differences.","Invent a competing dealer fee.","Assert the competitor's vehicle has a defect.","Refuse to review the comparison.")],
16:[
q("Which comparison is useful in a multi-offer presentation?","Clearly show distinct options with total price, relevant terms and tradeoffs.","Present the same offer deceptively as three different ones.","Hide the more affordable option.","Only describe the most profitable option."),
q("How should a conditional offer be described?","State the actual condition, eligibility, and whether approval is required.","Describe every conditional incentive as guaranteed.","Avoid mentioning expiry.","Only disclose conditions after signing."),
q("If a buyer prioritizes a different term length, what should you do?","Explain the resulting payment and total-cost implications accurately.","Stretch the term without telling them.","Guarantee a rate before approval.","Ignore the stated preference."),
q("What is a responsible deal architecture practice?","Respect customer priorities, authorized limits and transparent documentation.","Hide fees in an alternative payment.","Mislabel optional products as required.","Change a confirmed down payment without consent.")],
17:[
q("What creates sustainable repeat business?","Consistent follow-through after delivery and useful, permission-based contact.","Contact every customer indefinitely.","Offer unapproved rewards.","Only interact when ready to close."),
q("How can a dealership strengthen referral quality?","Ask satisfied customers for introductions with permission and track results.","Invent referral names.","Expose customer information to other staff unnecessarily.","Pay undisclosed commissions."),
q("A previous buyer reports an issue after delivery. What should you do?","Listen, route them to the responsible team and follow through on agreed steps.","Avoid them until the issue goes away.","Promise an outcome outside your authority.","Ask them to remove their review before helping."),
q("Which measure supports a referral program?","Verified referred appointments and customer feedback.","Inflated lead counts.","Social media likes alone.","Raw address book size.")],
18:[
q("What is a credible personal sales brand?","Consistent expertise, reliability and factual customer education.","Unverified income claims.","False inventory posts.","Promising financing approvals."),
q("How should an experienced salesperson coach a new teammate?","Observe, give specific behavioral feedback and assign a relevant drill.","Compare their personal characteristics.","Publicly shame mistakes.","Give generic criticism with no next step."),
q("What supports advancement into sales management?","Accountability, ethical judgment, communication and repeatable coaching outcomes.","Only individual sales volume.","Avoiding all difficult conversations.","Hiding team performance problems."),
q("A manager wants to improve team consistency. Which approach is best?","Define measurable skills, practice regularly, and review evidence over time.","Require identical scripts in every situation.","Evaluate staff solely by one AI score.","Remove all human feedback.")]
};

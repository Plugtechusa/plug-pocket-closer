// Objection Crusher drill data — drawn directly from the Beginner (Module 6)
// and Advanced (Module 15) objection-handling curriculum already in this app.
export const OBJECTIONS = [
  {
    id: "obj_1",
    objection: "I need to think about it.",
    options: [
      "Okay, no problem. Call me when you're ready.",
      "I completely understand — what specifically do you need to think about? Is it the vehicle, the payment, or something else?",
      "There's nothing to think about, this is the best deal you'll find.",
      "Think about what exactly? You already said you loved it.",
    ],
    correct: 1,
    explanation: "Acknowledge, then clarify what's really behind the stall before trying to reframe it.",
  },
  {
    id: "obj_2",
    objection: "The payment is too high.",
    options: [
      "I can't do anything about that, the price is the price.",
      "Let me just take $50 a month off for you.",
      "I hear you — what payment are you trying to stay at? Let's see what we can do with the down payment, term, or trade.",
      "That's actually a really good payment for this vehicle.",
    ],
    correct: 2,
    explanation: "Acknowledge, clarify their target number, then work the four levers: down payment, term, trade-in, or vehicle.",
  },
  {
    id: "obj_3",
    objection: "I need to talk to my spouse.",
    options: [
      "That makes sense — when you talk to them, what do you think they'll be most concerned about? Want to just call them now?",
      "Why do you need permission to buy a car?",
      "Okay, come back after you've talked to them.",
      "Most people just say that to leave.",
    ],
    correct: 0,
    explanation: "Respect it, then offer to solve it together right now — and test whether it's the real objection.",
  },
  {
    id: "obj_4",
    objection: "I can get it cheaper online.",
    options: [
      "That's impossible, our prices are the lowest around.",
      "Go ahead and buy it online then.",
      "I hear you — are you comparing apples to apples? Same year, miles, trim, condition? Here you get a test-driven, inspected vehicle and a dealership that backs it.",
      "Online prices are usually fake anyway.",
    ],
    correct: 2,
    explanation: "Acknowledge, clarify whether the comparison is fair, then reframe around the value of buying here.",
  },
  {
    id: "obj_5",
    objection: "I want to shop around first.",
    options: [
      "I totally respect that — what are you looking for that you haven't found here? You told me you needed [their needs], and this checks every box.",
      "Every other dealer will just waste your time.",
      "Fine, but this exact vehicle won't be here when you get back.",
      "Why would you need to shop around if you already like this one?",
    ],
    correct: 0,
    explanation: "Acknowledge, clarify what's missing, then reframe around what they already told you they needed.",
  },
  {
    id: "obj_6",
    objection: "I'm just looking, not buying today.",
    options: [
      "Okay, here's my card, call me if you change your mind.",
      "No problem — are you just getting a sense of what's out there, or looking to buy soon? Based on what you told me, waiting doesn't really solve your problem, right?",
      "Everyone says that and then buys anyway.",
      "There's no point looking if you're not buying today.",
    ],
    correct: 1,
    explanation: "Remove the pressure, then gently connect back to the pain they already shared with you.",
  },
  {
    id: "obj_7",
    objection: "Let me sleep on it.",
    options: [
      "Sure, take all the time you need.",
      "Fine — but I won't hold this price tomorrow.",
      "I get it, it's a big decision. Is there something specific you're unsure about, or do you just want to think it over? What changes overnight?",
      "Sleeping on it never actually helps anyone decide.",
    ],
    correct: 2,
    explanation: "Acknowledge the size of the decision, clarify what's actually uncertain, then point out that nothing changes by waiting.",
  },
  {
    id: "obj_8",
    objection: "I just filed for bankruptcy last week. (Condition, not objection)",
    options: [
      "Let's spend the next 30 minutes working through financing options anyway.",
      "That's fine, everyone has credit issues, let's keep going with the numbers.",
      "I appreciate you telling me — let's make sure we can even structure something that works before we go further, so we don't waste your time.",
      "Ignore it and proceed with the standard pitch.",
    ],
    correct: 2,
    explanation: "This is a condition, not an objection — a real barrier that can't be talked past. Identify it early and pivot honestly instead of spending 20 minutes handling it like a normal objection.",
  },
];

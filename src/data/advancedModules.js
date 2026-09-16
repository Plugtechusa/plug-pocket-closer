export const ADVANCED_MODULES = [
  {
    id: 10,
    title: "Advanced Sales Psychology & Influence",
    subtitle: "Module 1 · Advanced",
    icon: "🧠",
    hasQuiz: true,
    hasRoleplay: true,
    pointsAvailable: 275,
    lesson: `# Advanced Sales Psychology & The Science of Influence

## Welcome to the Advanced Track

You've mastered the system. Prospecting, rapport, discovery, presentation, objections, negotiation, follow-up — that's the foundation.

Now we go deeper.

The Beginner track taught you WHAT to do and HOW to do it. The Advanced track teaches you WHY it works — and how to use the psychology behind selling to close anyone, in any situation.

**The difference between a good rep and a great one isn't technique. It's understanding what drives human behavior.**

---

## The 6 Principles of Influence

Dr. Robert Cialdini identified 6 universal principles that drive every human decision. Every sale you've ever made used at least one. Master all 6 and you'll close more deals with less resistance.

---

**PRINCIPLE 1: RECIPROCITY**

People feel obligated to give back when they receive something first.

In sales: Give value before asking for anything.
- "Let me check what your trade is worth before we even look at vehicles. No obligation."
- Spend 45 minutes genuinely helping someone — they feel deeply obligated to work with YOU.

Advanced application: Give MORE than expected. The bigger the gift, the stronger the obligation.

---

**PRINCIPLE 2: COMMITMENT & CONSISTENCY**

Once people commit to something small, they stay consistent with that commitment.

In sales: Small yeses lead to the big yes.
- Trial closes: "This feels like what you're looking for, right?"
- Micro-commitments: "Reliability is your #1 priority — correct?"
- Every "yes" builds a wall of consistency they'd have to break to walk away.

---

**PRINCIPLE 3: SOCIAL PROOF**

People look to others in uncertain situations.

In sales: "A teacher from Henderson bought this exact color and trim last Tuesday." Specificity makes it believable.

---

**PRINCIPLE 4: AUTHORITY**

People defer to experts. Knowledge and confidence make your recommendations carry more weight.

In sales: "Based on everything you told me, this is the one." Say it like you mean it.

---

**PRINCIPLE 5: LIKING**

People buy from people they like. The more they like you, the less price matters.

In sales: Genuine rapport, shared values, making them feel understood. This is why Beginner Module 3 is foundational.

---

**PRINCIPLE 6: SCARCITY**

People want what they can't easily have.

In sales: Real scarcity only — never manufactured.
- "This trim in this color is hard to find right now."
- "We've had two other people look at this one this week."
- "End of month is coming and allocations change."

---

## Stacking Influence Principles

Elite closers don't use one principle — they stack them.

**Example close using 4 principles:**

"You mentioned reliability was your #1 priority and this checks every box — you said that yourself ✓CONSISTENCY. This is our most popular family SUV and I sell 15-20 a month ✓SOCIAL PROOF. Based on 10 years in this business, this is the right vehicle for your family ✓AUTHORITY. And I'll be honest — this color in this trim is getting hard to find right now ✓SCARCITY. Let's go get the paperwork started."

That's a closing sequence, not a closing line.

---

## Loss Aversion: The Most Powerful Force in Sales

People are 2x more motivated to avoid losing something than to gain something equivalent.

**Gaining frame (weak):** "If you buy today you get $500 off."
**Loss frame (strong):** "If you wait, you'll lose this vehicle and this rate."

Always frame decisions as what they stand to LOSE by waiting — not what they gain by buying.

---

## The Emotion-Logic Framework

People buy with emotion and justify with logic.

**Step 1:** Create emotional desire (the test drive, the story, the vision)
**Step 2:** Provide logical justification (MPG, resale value, warranty)
**Step 3:** Close emotionally ("This is the one, right? Let's do this.")

Never lead with logic. Logic closes second.`,

    quiz: [
      { id: "qa1_1", question: "Which influence principle states that people feel obligated to give back when they receive something first?", options: ["Scarcity", "Authority", "Reciprocity", "Social Proof"], correct: 2, explanation: "Reciprocity is the foundation of value-first selling. Give generously before asking — the obligation to return is subconscious and powerful." },
      { id: "qa1_2", question: "What is the Commitment & Consistency principle used for in sales?", options: ["Getting them to sign paperwork faster", "Building small yeses throughout the process that make the final no harder to say", "Committing to a price early", "Consistency in your pricing"], correct: 1, explanation: "Every micro-commitment — 'Reliability is your #1 priority, right?' — builds a wall of consistency they'd have to break to walk away." },
      { id: "qa1_3", question: "Why is specificity important when using Social Proof?", options: ["It sounds more impressive", "Specific stories are believable — vague claims are dismissed", "It confuses the customer", "It's required by law"], correct: 1, explanation: "'A teacher from Henderson bought this exact trim last Tuesday' is far more powerful than 'people love this car.' Specificity = believability." },
      { id: "qa1_4", question: "What does Loss Aversion mean in sales psychology?", options: ["Customers are afraid of losing money", "People are 2x more motivated to avoid losing something than to gain something equivalent", "Reps lose deals by being too aggressive", "Customers avoid sales reps"], correct: 1, explanation: "Frame decisions around what they LOSE by waiting, not what they gain by buying. Loss language is twice as motivating." },
      { id: "qa1_5", question: "What is the correct order of the Emotion-Logic Framework?", options: ["Logic first, then emotion", "Create emotional desire, provide logical justification, close emotionally", "Close first, then justify", "Logic, emotion, logic"], correct: 1, explanation: "People buy emotionally and justify logically. Lead with desire, follow with facts, close on feeling. Never lead with specs." },
      { id: "qa1_6", question: "What does 'stacking influence principles' mean?", options: ["Using one principle repeatedly", "Combining multiple principles in a single closing sequence", "Stacking papers during closing", "Applying principles in separate conversations"], correct: 1, explanation: "Elite closers layer Consistency + Social Proof + Authority + Scarcity into one natural closing sequence rather than relying on any single principle." },
      { id: "qa1_7", question: "When should you use Scarcity as an influence principle?", options: ["Always — it always works", "Only when it's real — manufactured scarcity destroys trust", "Only at the end of the month", "Never — it's too pushy"], correct: 1, explanation: "Real scarcity ('This trim is genuinely hard to find') is powerful. Fake scarcity ('We only have one left' when you have ten) destroys trust permanently." },
      { id: "qa1_8", question: "How does the Authority principle help close deals?", options: ["It lets you demand a higher price", "Your expertise and confidence make customers defer to your recommendations", "It intimidates customers into buying", "Authority only matters for managers"], correct: 1, explanation: "When you say 'Based on 10 years in this business, this is the right vehicle for your family' with confidence, customers believe it and act on it." },
    ],
    roleplayScenario: {
      title: "Stacking Influence to Close",
      setup: "The customer just finished a test drive and loved the vehicle but is hesitating. They've verbally agreed on their needs throughout the process. Now is the time to stack influence principles to close.",
      prospectPersonality: "Genuinely interested but slightly nervous about committing. Has agreed with you multiple times during the process. Responds well to social proof and confident authority. Will close if you make it feel like the obvious right decision.",
      successCriteria: ["Reference their earlier commitments (Consistency)", "Use specific social proof", "Apply authority confidently", "Add real scarcity if applicable", "Close assumptively after the stack"],
    }
  },

  {
    id: 11,
    title: "Customer Archetypes: Selling to Every Personality",
    subtitle: "Module 2 · Advanced",
    icon: "🎭",
    hasQuiz: true,
    hasRoleplay: true,
    pointsAvailable: 275,
    lesson: `# Customer Archetypes: Selling to Every Personality

## The Secret Elite Closers Know

Most reps sell the same way to every customer. That's why they lose half the deals they should close.

Every customer is wired differently. What closes an Analyzer kills a deal with an Impulsive. What works on a Driver irritates a Pleaser. **The rep who can identify an archetype in 60 seconds and adapt their approach wins every time.**

---

## The 8 Customer Archetypes

**ARCHETYPE 1: THE ANALYZER**
- Walks in with printed research, knows invoice price, asks about specific trim specs
- Motivated by: Data, logic, proof, accuracy
- Biggest fear: Making the wrong decision
- How to sell: Facts, comparisons, specific numbers — never pressure
- What kills the deal: Emotional appeals, vague claims, rushing them
- Close: "Based on all the data, this is the most logical choice."

---

**ARCHETYPE 2: THE DRIVER**
- Walks in fast, speaks first, knows what they want, hates wasting time
- Motivated by: Efficiency, control, getting the best deal
- Biggest fear: Being taken advantage of
- How to sell: Be direct, respect their time, get to the point fast
- What kills the deal: Small talk, slow pace, feeling manipulated
- Close: "Here's what I can do. Yes or no?"

---

**ARCHETYPE 3: THE SOCIALIZER**
- Friendly, talkative, asks about you, mentions friends and family
- Motivated by: Relationships, fun, being liked, experiences
- Biggest fear: Making a decision alone, social disapproval
- How to sell: Build genuine rapport, make it fun, involve their network
- What kills the deal: Being too business-like, rushing rapport
- Close: "Your friends are going to love this."

---

**ARCHETYPE 4: THE SKEPTIC**
- Arms crossed, short answers, been burned before, questions everything
- Motivated by: Proof, transparency, feeling respected
- Biggest fear: Being lied to or pressured
- How to sell: Earn trust slowly, never oversell, show receipts
- What kills the deal: Any hint of pressure or exaggeration
- Close: "I'm not going to pressure you. Here's the full picture — you decide."

---

**ARCHETYPE 5: THE PLEASER**
- Overly agreeable, says yes to everything, hard to get a real answer
- Motivated by: Avoiding conflict, making everyone happy
- Biggest fear: Disappointing anyone, confrontation
- How to sell: Make it easy to say yes, reduce decision pressure, reassure
- What kills the deal: Forcing a firm decision, confrontational closes
- Close: "This just feels right for your family, doesn't it?"

---

**ARCHETYPE 6: THE IMPULSIVE**
- Excited energy, loves features, responds to enthusiasm, decides fast
- Motivated by: Excitement, novelty, being first, status
- Biggest fear: Missing out
- How to sell: Match their energy, emphasize cool features, create FOMO
- What kills the deal: Slowing them down, too much logic
- Close: "Let's do this right now while it's here."

---

**ARCHETYPE 7: THE NEGOTIATOR**
- Makes an offer immediately, treats buying as a game, enjoys the dance
- Motivated by: Winning, getting the best deal, being respected
- Biggest fear: Paying too much
- How to sell: Give them a win — never full price but never cave either
- What kills the deal: Giving everything immediately (they lose interest) or refusing to negotiate
- Close: "I'll make this work. But I need you ready to move today."

---

**ARCHETYPE 8: THE GHOST**
- Gives minimal information, hard to read, doesn't engage much
- Motivated by: Unknown — you have to find out
- Biggest fear: Being sold to
- How to sell: Ask open questions, be patient, find the one thing they care about
- What kills the deal: Assuming, pitching blindly, filling silence badly
- Close: Once you find their one thing — go all in on it.

---

## Identifying Archetypes in 60 Seconds

Watch for these signals the moment they walk in:

**Speed of entry:** Fast = Driver or Impulsive. Slow and deliberate = Analyzer or Skeptic.
**First words:** Questions about price = Negotiator. Questions about features = Impulsive. Silence = Ghost or Skeptic.
**Body language:** Open and smiling = Socializer or Pleaser. Closed and guarded = Skeptic or Ghost.
**What they carry:** Printed research = Analyzer. Nothing = Impulsive or Socializer.

---

## Blended Archetypes

Most customers are a blend of 2-3 archetypes. The goal is to identify the PRIMARY one and adapt. The secondary archetype often shows up at the close.

Example: Analyzer-Skeptic. Logic plus trust. Show data AND earn their confidence.`,

    quiz: [
      { id: "qa2_1", question: "A customer walks in with printed research and immediately asks about invoice price. Which archetype are they?", options: ["Driver", "Analyzer", "Negotiator", "Ghost"], correct: 1, explanation: "Printed research + specific data questions = Analyzer. They need facts, logic, and proof — not enthusiasm or emotional appeals." },
      { id: "qa2_2", question: "What is the biggest fear of the Skeptic archetype?", options: ["Paying too much", "Making the wrong decision", "Being lied to or pressured", "Missing out on a deal"], correct: 2, explanation: "Skeptics have been burned before. Any hint of pressure or exaggeration confirms their fear. Earn trust slowly with transparency." },
      { id: "qa2_3", question: "How should you close a Driver archetype?", options: ["Build extensive rapport first", "Be direct: 'Here's what I can do. Yes or no?'", "Use emotional storytelling", "Show them lots of options"], correct: 1, explanation: "Drivers respect directness and efficiency. They hate wasting time. Get to the point fast and give them control of the decision." },
      { id: "qa2_4", question: "A customer is very agreeable, says yes to everything, but won't commit. Which archetype?", options: ["Impulsive", "Socializer", "Pleaser", "Negotiator"], correct: 2, explanation: "Pleasers avoid conflict by agreeing with everything — but they're not actually deciding. Make it easy to say yes and reduce decision pressure." },
      { id: "qa2_5", question: "What kills a deal with a Negotiator archetype?", options: ["Giving them a small win", "Caving immediately on price OR refusing to negotiate at all", "Taking time to negotiate", "Involving a manager"], correct: 1, explanation: "Negotiators want the dance. Cave immediately and they lose interest (too easy). Refuse entirely and they leave. Give a measured win and demand commitment." },
      { id: "qa2_6", question: "How do you identify a customer's archetype in the first 60 seconds?", options: ["Ask them directly which type they are", "Watch entry speed, first words, body language, and what they carry", "Wait for them to reveal it during negotiation", "Check their credit application"], correct: 1, explanation: "Entry speed, opening words, body language, and props (printed research, phone out, arms crossed) give you the archetype before a single sales word is spoken." },
      { id: "qa2_7", question: "Which archetype is most motivated by excitement, novelty, and FOMO?", options: ["Analyzer", "Skeptic", "Ghost", "Impulsive"], correct: 3, explanation: "The Impulsive responds to enthusiasm, cool features, and urgency. Match their energy and create FOMO — slowing them down with logic kills the deal." },
      { id: "qa2_8", question: "What should you do when you encounter a Ghost archetype?", options: ["Pitch aggressively to get a reaction", "Fill all silences with features", "Ask open questions patiently and find the one thing they care about", "Assume they're not serious and move on"], correct: 2, explanation: "Ghosts don't want to be sold to. Patient open questions eventually reveal their one motivator. Find it — then go all in on that one thing." },
    ],
    roleplayScenario: {
      title: "The Analyzer",
      setup: "A customer walks in carrying printed research, knows the invoice price on the F-150 they want, and immediately challenges your first statement with a data point from a consumer website.",
      prospectPersonality: "Data-driven and methodical. Challenges any claim without a source. Will buy if you prove your case with logic and specifics. Responds badly to enthusiasm, pressure, or emotional appeals. Needs to feel they made the smart decision.",
      successCriteria: ["Match their analytical energy — no hype", "Respond to data challenges with specific facts", "Never pressure or rush them", "Build trust through knowledge and transparency", "Close with logic: 'Based on all the data, this is the most logical choice'"],
    }
  },

  {
    id: 12,
    title: "Reading People: The P.U.L.S.E. Framework",
    subtitle: "Module 3 · Advanced",
    icon: "👁️",
    hasQuiz: true,
    hasRoleplay: true,
    pointsAvailable: 275,
    lesson: `# Reading People: The P.U.L.S.E. Framework

## Why Reading People Is the Highest-Level Sales Skill

Archetypes tell you WHO they are. P.U.L.S.E. tells you HOW to handle them RIGHT NOW.

Two customers can be the same archetype and require completely different approaches based on their urgency, emotional state, and social style in that moment.

**P.U.L.S.E. is your real-time diagnostic tool.**

---

## The P.U.L.S.E. Framework

**P — PERSONALITY TYPE**

The Big Four:
- **Dominant:** Direct, fast, decisive, competitive
- **Influential:** Enthusiastic, social, expressive, optimistic
- **Steady:** Patient, loyal, consistent, risk-averse
- **Conscientious:** Analytical, precise, systematic, quality-focused

Quick read: How do they enter? How fast do they talk? How do they respond to your first question?

---

**U — URGENCY LEVEL**

Rate their urgency 1-3:
- **Level 1 (CRITICAL):** Must buy now. Car broke down, lease ending this week, cash in hand.
- **Level 2 (ACTIVE):** Shopping actively, comparing dealers, ready in 30-90 days.
- **Level 3 (PASSIVE):** Just looking, no timeline, exploring options.

Why it matters: Level 1 needs speed. Level 3 needs patience. Treating them the same loses deals.

---

**L — LANGUAGE PATTERNS**

Listen for the words they use:
- **Visual language:** "I see what you mean," "Show me," "Looks good" → Use visual demonstrations
- **Auditory language:** "Sounds right," "Tell me more," "That rings true" → Use stories and voice tone
- **Kinesthetic language:** "Feels right," "I need to get a feel for it," "Sit with it" → Use touch and experience

Match their language pattern and they feel deeply understood. Mismatch it and they feel vaguely disconnected without knowing why.

---

**S — SOCIAL STYLE**

Four social styles:
- **Commander:** Tells rather than asks. Wants control. Give them choices.
- **Collaborator:** Inclusive, uses "we." Wants partnership. Work together.
- **Expresser:** Animated, stories, humor. Wants entertainment. Match the energy.
- **Analyzer:** Quiet, precise, measured. Wants accuracy. Slow down and prove it.

---

**E — EMOTIONAL DRIVER**

The deep emotional motivator behind this purchase:
- Security & Stability (reliability, safety, protection)
- Status & Recognition (prestige, image, being seen)
- Adventure & Freedom (performance, capability, lifestyle)
- Family & Connection (space, safety for loved ones, memories)
- Achievement & Success (upgrade, reward, milestone)

Find the emotional driver and sell to it exclusively.

---

## Putting P.U.L.S.E. Together

**Example read:**
Customer walks in quickly (Dominant personality), mentions their car broke down Monday (Level 1 urgency), says "I need something that feels solid" (Kinesthetic language), tells you what they want without asking questions (Commander social style), mentions their kids need to get to school (Family emotional driver).

**Your approach:**
- Move fast — they don't have time to waste
- Skip the small talk — get to solutions
- Let them touch and experience the vehicle
- Give them control of the decision
- Connect every feature to their family's safety

**P.U.L.S.E. read = completely personalized sales approach in under 2 minutes.**`,

    quiz: [
      { id: "qa3_1", question: "What does the 'U' in P.U.L.S.E. stand for?", options: ["Understanding", "Urgency Level", "Unique Needs", "Unspoken Objections"], correct: 1, explanation: "Urgency Level rates how immediately they need to buy: Level 1 (critical), Level 2 (active), Level 3 (passive). Each requires a completely different pace." },
      { id: "qa3_2", question: "A customer says 'I need something that feels solid and I can really sit with.' What language pattern are they using?", options: ["Visual", "Auditory", "Kinesthetic", "Analytical"], correct: 2, explanation: "Kinesthetic language uses feeling and touch words. Match it: 'Let me put you in it so you can feel the difference.' Mismatching creates disconnection." },
      { id: "qa3_3", question: "What is a Level 1 urgency customer?", options: ["Someone browsing with no timeline", "Someone comparing dealers and ready in 90 days", "Someone who must buy now — car broke down, lease ending, cash in hand", "Someone referred by a friend"], correct: 2, explanation: "Level 1 is critical urgency. They NEED a car. Move fast, solve the problem, don't slow them down with a full walk-around." },
      { id: "qa3_4", question: "What does the 'E' in P.U.L.S.E. stand for?", options: ["Emotions", "Energy Level", "Emotional Driver", "Engagement"], correct: 2, explanation: "Emotional Driver is the deep motivator: Security, Status, Adventure, Family, or Achievement. Find it and sell to nothing else." },
      { id: "qa3_5", question: "A customer is animated, tells stories, and responds to your humor. What social style are they?", options: ["Commander", "Analyzer", "Expresser", "Collaborator"], correct: 2, explanation: "Expressers want energy and entertainment. Match their enthusiasm, use stories, make it memorable. A dry logical pitch will lose them." },
      { id: "qa3_6", question: "Why do language patterns matter in sales?", options: ["They reveal the customer's education level", "Matching their language pattern makes them feel deeply understood without knowing why", "They help you set pricing", "Language patterns only matter in written communication"], correct: 1, explanation: "When you mirror someone's visual, auditory, or kinesthetic language, they feel an unconscious connection. Mismatching creates vague disconnection they can't explain." },
      { id: "qa3_7", question: "A customer with Dominant personality and Level 1 urgency walks in. What's your approach?", options: ["Build extensive rapport before moving forward", "Move fast, skip small talk, get to solutions, give them control", "Present multiple options slowly", "Do the full 7-step walk-around"], correct: 1, explanation: "Dominant + Level 1 = respect their time and urgency above everything. They're in problem-solving mode. Match that energy immediately." },
      { id: "qa3_8", question: "What emotional driver is most associated with 'I want my family to be safe'?", options: ["Status & Recognition", "Adventure & Freedom", "Security & Stability / Family & Connection", "Achievement & Success"], correct: 2, explanation: "Family safety language points to Security/Stability AND Family/Connection drivers. Every feature you present should connect to protecting or serving their family." },
    ],
    roleplayScenario: {
      title: "The Dominant Level 1 Customer",
      setup: "A customer walks in with purpose and firm posture, speaks first before you can greet them, and says 'My car broke down Monday and I need something TODAY. I don't have time to mess around.' Practice completing a full P.U.L.S.E. read and adapting your entire approach in real time.",
      prospectPersonality: "Dominant personality. Level 1 critical urgency. Commander social style. Uses direct language. Emotional driver is Security and Stability — needs reliability NOW. Will close fast if handled correctly and with respect for their time. Will leave immediately if you slow them down or try to build rapport before solving their problem.",
      successCriteria: ["Identify and match their Dominant energy immediately", "Acknowledge the urgency and move to solutions fast", "Skip lengthy small talk — get to the vehicle", "Connect features to reliability and security", "Close decisively without dragging it out"],
    }
  },

  {
    id: 13,
    title: "Advanced Discovery & Emotional Selling",
    subtitle: "Module 4 · Advanced",
    icon: "❤️",
    hasQuiz: true,
    hasRoleplay: true,
    pointsAvailable: 275,
    lesson: `# Advanced Discovery & Emotional Selling

## Beyond S.P.I.N.: The Next Level of Discovery

You know S.P.I.N. That's the framework. Now we go deeper.

Advanced discovery isn't just about uncovering needs. It's about peeling back layers until you reach the emotional truth — the real reason they're buying — and making that truth the center of your entire sale.

---

## The 5 Layers of Discovery

Every customer has 5 layers. Most reps stop at Layer 1 or 2. Elite closers reach Layer 4 and 5 — that's where the close lives.

**Layer 1: SURFACE ANSWER**
"I just need something newer."

**Layer 2: PRACTICAL NEED**
"My car has too many miles and I'm worried about reliability."

**Layer 3: SITUATION CONTEXT**
"I drive 40 minutes each way to work and my car broke down twice last month."

**Layer 4: EMOTIONAL TRUTH**
"I'm embarrassed pulling into the parking lot at work in that car. My colleagues drive newer vehicles."

**Layer 5: IDENTITY & ASPIRATION**
"I've worked hard and I'm ready to show the world — including myself — that I've made it."

---

## How to Peel the Layers

**From Layer 1 to 2:** "What's making you think about upgrading now?"
**From Layer 2 to 3:** "How's that been affecting your day-to-day?"
**From Layer 3 to 4:** "How does that make you feel when it happens?"
**From Layer 4 to 5:** "What would it mean for you to drive something you're really proud of?"

Each question goes one layer deeper. Don't rush. Let them get there themselves.

---

## Emotional Trigger Phrases

Once you've uncovered the emotional truth, mirror it back using their exact words:

"So what I'm hearing is — you're ready. You've put in the work, and you deserve a vehicle that reflects that. Let me show you exactly what that looks like."

This is not manipulation. This is helping someone articulate a desire they already had and giving them permission to act on it.

---

## The Identity Close

Once you've reached Layer 5, close to their identity:

"This isn't just a car. This is you saying 'I've arrived.' And based on everything you've told me, you have."

Identity closes are the most powerful closes in advanced selling. When someone sees the purchase as an expression of who they ARE — not just what they NEED — price objections dissolve.

---

## Advanced Urgency Through Discovery

Don't create urgency from the outside (fake deadlines). Create it from the inside (their own pain).

"You mentioned your car broke down twice last month and you nearly missed a client presentation. What happens next month if it happens again?"

Now the urgency comes from THEM. It's their story. You're just helping them see the cost of waiting.`,

    quiz: [
      { id: "qa4_1", question: "What is Layer 4 in the 5 Layers of Discovery?", options: ["The practical need", "The surface answer", "The emotional truth", "The identity aspiration"], correct: 2, explanation: "Layer 4 is the emotional truth — the real feeling driving the purchase. 'I'm embarrassed by my current car.' This is where most sales actually live." },
      { id: "qa4_2", question: "How do you move from Layer 3 to Layer 4 in discovery?", options: ["'What's your budget?'", "'How does that make you feel when it happens?'", "'What features are you looking for?'", "'Are you trading anything in?'"], correct: 1, explanation: "Layer 3 to 4 requires an emotional question. 'How does that make you feel?' unlocks the truth beneath the situation." },
      { id: "qa4_3", question: "What is an Identity Close?", options: ["Closing based on their name", "Closing to who they are and who they're becoming — not just what they need", "A close used only for luxury vehicles", "Getting their ID before closing"], correct: 1, explanation: "'This isn't just a car. This is you saying I've arrived.' When the purchase becomes an identity statement, price objections dissolve." },
      { id: "qa4_4", question: "What is Layer 5 in the 5 Layers of Discovery?", options: ["Their budget ceiling", "Identity and aspiration — who they see themselves becoming", "Their current vehicle situation", "Their timeline"], correct: 1, explanation: "Layer 5 is the deepest level: identity and aspiration. 'I'm ready to show the world I've made it.' Reach this and the close is almost automatic." },
      { id: "qa4_5", question: "Why should urgency come from the customer's own story rather than external pressure?", options: ["External pressure is illegal", "Internal urgency is real — it can't be argued with or dismissed", "Customers don't respond to external urgency", "External urgency takes too long"], correct: 1, explanation: "When urgency comes from their own story ('What happens next month if it breaks down again?'), it's undeniable. They created it. You can't argue with your own reality." },
      { id: "qa4_6", question: "What should you do after uncovering the emotional truth?", options: ["Immediately pitch a vehicle", "Mirror their exact words back to them and give them permission to act", "Ask more discovery questions", "Present pricing"], correct: 1, explanation: "Mirror their language exactly: 'So what I'm hearing is — you're ready. You deserve a vehicle that reflects that.' This validates and activates the emotion." },
      { id: "qa4_7", question: "Most reps stop at which layer of discovery?", options: ["Layer 4 or 5", "Layer 3 or 4", "Layer 1 or 2", "They reach all 5 layers"], correct: 2, explanation: "Most reps get the practical need and move to pitching. Elite closers keep digging to the emotional truth and identity — that's where the close actually lives." },
      { id: "qa4_8", question: "True or False: The Identity Close is a manipulation technique.", options: ["True", "False — it helps customers articulate desires they already have and gives them permission to act"], correct: 1, explanation: "You're not creating desires — you're helping them surface and articulate something they already feel. That's the highest form of service in selling." },
    ],
    roleplayScenario: {
      title: "Peeling to Layer 4 and 5",
      setup: "A customer comes in saying 'I just need something newer.' Practice asking layered discovery questions to peel from that surface answer down to their emotional truth and identity aspiration.",
      prospectPersonality: "Gives surface answers initially. Layer 4 truth: they feel embarrassed by their current vehicle compared to colleagues. Layer 5 truth: they've worked hard and are ready to show they've made it. Will open up emotionally if questioned with patience and genuine interest. Won't volunteer depth — it has to be drawn out.",
      successCriteria: ["Start with Layer 1-2 questions to understand practical situation", "Ask 'how does that make you feel?' to reach Layer 4", "Ask 'what would it mean for you?' to reach Layer 5", "Mirror their emotional language back to them", "Use an Identity Close when you reach Layer 5"],
    }
  },

  {
    id: 14,
    title: "Advanced Presentations & Storytelling",
    subtitle: "Module 5 · Advanced",
    icon: "📖",
    hasQuiz: true,
    hasRoleplay: true,
    pointsAvailable: 275,
    lesson: `# Advanced Presentations & Storytelling

## Why Storytelling Is the Most Underused Sales Tool

Facts tell. Stories sell.

You can recite 50 features and put a customer to sleep. Or you can tell one story about someone just like them who made this decision — and watch them lean in.

**Stories bypass the analytical brain and speak directly to the emotional brain. The emotional brain makes decisions.**

---

## The Customer Success Story Framework

A Customer Success Story follows this structure:

**1. SETUP (The Before):** "I had a customer last month — teacher, two kids, similar commute to yours..."

**2. THE PROBLEM (Their Pain):** "Her car kept breaking down and she was stressed every time she got in it. Sound familiar?"

**3. THE SOLUTION (This Vehicle):** "She ended up in this exact SUV — same trim, similar payment to what we're looking at."

**4. THE TRANSFORMATION (The After):** "She sent me a text three weeks later: 'Best decision I ever made. I feel like a different person driving to work.'"

**5. THE BRIDGE (Connect to Them):** "Based on everything you told me, I think your story ends the same way."

---

## The Visualization Close

Paint a picture of their life WITH the vehicle:

"Picture Monday morning. You're pulling out of your driveway in this. You hit the remote start, it's already warm. You're 40 minutes from work — but you're not stressed. You're in control. How does that feel?"

Let them sit in the image for 3-5 seconds before speaking again.

---

## The Contrast Story

Show the difference between staying stuck and moving forward:

"Six months from now there are two versions of this story. In one, you're still driving the same car — still stressed, still worried about breaking down, still embarrassed in the parking lot. In the other, you made the call today. Which story do you want to be telling?"

---

## Advanced Walk-Around: Storytelling Integrated

Integrate stories into every step of the walk-around:

**Under the hood:** "A customer with a 50-mile commute told me this engine changed his relationship with driving. Zero anxiety."

**Safety features:** "A mom who bought this called me after her first week and said the blind spot monitoring saved her twice already."

**Infotainment:** "A guy who commutes with his daughter said this became their favorite time of day — she controls the music, they talk, it's their thing."

Every feature gets a human story attached to it.

---

## The Rule of Three

Three stories beat one long one. Three examples of social proof beat ten vague claims.

Never tell more than three consecutive stories. Pattern interrupt with a question after the third.`,

    quiz: [
      { id: "qa5_1", question: "What are the 5 parts of a Customer Success Story?", options: ["Open, Present, Close, Follow Up, Refer", "Setup, Problem, Solution, Transformation, Bridge", "Hook, Relate, Prove, Ask, Close", "Intro, Feature, Benefit, Price, Close"], correct: 1, explanation: "Setup (before) → Problem (their pain) → Solution (vehicle) → Transformation (after) → Bridge (connect to this customer). Every part is essential." },
      { id: "qa5_2", question: "Why do stories work better than facts in sales?", options: ["Stories are easier to remember", "Stories bypass the analytical brain and speak to the emotional brain which makes decisions", "Stories take up more time", "Facts are too technical"], correct: 1, explanation: "Facts engage the logical brain which evaluates and delays. Stories engage the emotional brain which decides. The close lives in emotion." },
      { id: "qa5_3", question: "What is the Visualization Close?", options: ["Showing the customer photos of the vehicle", "Painting a specific picture of their life WITH the vehicle and letting them sit in it", "A close used only for luxury vehicles", "Visualizing the payment plan together"], correct: 1, explanation: "Paint their specific Monday morning, their commute, their feeling of control. Let them sit in the image 3-5 seconds. They sell themselves." },
      { id: "qa5_4", question: "What is the Contrast Story technique?", options: ["Comparing your vehicle to a competitor", "Showing two future versions — stuck vs. moving forward — and asking which story they want", "Contrasting price vs. value", "A story about two different customers"], correct: 1, explanation: "'Six months from now — same stressed car or your new life? Which story do you want?' Forces them to choose their future. Most choose forward." },
      { id: "qa5_5", question: "How should storytelling be integrated into the walk-around?", options: ["Only at the end as a close", "Keep stories separate from features", "Attach a human story to every feature — replace spec dumps with real people's outcomes", "Use one story maximum"], correct: 2, explanation: "Every feature gets a human story. 'A mom who bought this said the blind spot monitoring saved her twice already.' Features + stories = emotional engagement." },
      { id: "qa5_6", question: "What is the Rule of Three in storytelling?", options: ["Tell three stories per module", "Three stories beat one long one — never tell more than three consecutively, then ask a question", "Repeat your key point three times", "Close three times before giving up"], correct: 1, explanation: "Three stories create pattern and believability. More than three in a row becomes overwhelming. Pattern interrupt after three with a discovery question." },
      { id: "qa5_7", question: "What is 'The Bridge' in a Customer Success Story?", options: ["A transition between features", "Connecting the story to THIS customer: 'Based on what you told me, your story ends the same way'", "Bridging to the finance conversation", "A transition between the walk-around and test drive"], correct: 1, explanation: "The Bridge makes the story personal: 'Sound familiar? Based on everything you told me, I think your story ends the same way.' Now it's their story." },
      { id: "qa5_8", question: "After painting a Visualization Close, what should you do?", options: ["Immediately present numbers", "Ask a rapid series of questions", "Let them sit in the image for 3-5 seconds before speaking", "Transition to objection handling"], correct: 2, explanation: "Silence after a visualization lets them live in the image. They're experiencing the vehicle in their mind. Don't interrupt that — it's where the decision forms." },
    ],
    roleplayScenario: {
      title: "The Customer Success Story Close",
      setup: "A customer just finished the test drive and is interested but hesitating. They're nervous about committing. Use a Customer Success Story and the Visualization Close to help them see their life with this vehicle.",
      prospectPersonality: "Interested but nervous about making the decision. Responds strongly to knowing others like them made this choice successfully. Will be moved by a specific, relatable story. Needs permission to say yes — the right story gives them that permission.",
      successCriteria: ["Tell a specific, relatable Customer Success Story (5 parts)", "Bridge the story directly to this customer's situation", "Use the Visualization Close after the story", "Let silence work after the visualization", "Close naturally after they respond to the vision"],
    }
  },

  {
    id: 15,
    title: "Advanced Objection Handling & Psychology",
    subtitle: "Module 6 · Advanced",
    icon: "🛡️",
    hasQuiz: true,
    hasRoleplay: true,
    pointsAvailable: 275,
    lesson: `# Advanced Objection Handling & Negotiation Psychology

## Beyond the 3-Step Framework

You know Acknowledge-Clarify-Reframe. That handles most objections at the Beginner level.

At the Advanced level, you're not just reacting to objections — you're preventing them before they form.

---

## The Preemptive Strike

The most powerful objection handle is the one that happens before the objection is raised.

**How it works:** Based on the customer's archetype and situation, you know which objection is coming. You address it during the presentation before they say a word.

**For the Skeptic:** "I know some people have had bad experiences at dealerships — I want to be upfront about everything so you feel completely comfortable."

**For the Price Objector:** "Before we look at numbers, I want to make sure this is the right vehicle first. Because if it's not right, the price doesn't matter."

**For the 'Think About It':** "Most people tell me they want to think about it — and I totally get that. What usually helps is knowing exactly what question you're trying to answer. For most people it's the payment. Should we look at that together?"

---

## The Feel-Felt-Found Method

A classic that still works at the Advanced level because it creates empathy before reframing:

"I understand how you feel. Other customers have felt the same way. What they found was [resolution]."

**Advanced version:** Make it specific.
"I hear you — a lot of people feel uncertain about the timing. A customer last month felt the exact same way. What she found was that waiting another 6 months cost her $2,400 in repairs and the rate went up. She wished she'd moved sooner."

---

## The Ben Franklin Close

For deeply analytical customers who can't decide:

"Let's do this together. Take a piece of paper. On one side, write down every reason TO move forward today. On the other, every reason NOT to. Let's see what the math says."

The pros almost always outnumber the cons when written out. And they wrote it — not you.

---

## Objection vs. Condition

Understanding the difference saves time and energy.

**Objection:** Something that can be overcome with the right response.
"The payment is too high" = Objection (work the 4 levers)

**Condition:** A genuine barrier that cannot be overcome right now.
"I just filed for bankruptcy last week" = Condition (not an objection)

Spending 20 minutes handling a condition wastes everyone's time. Identify conditions early and pivot: "Let's make sure we can even make this work before we go further."

---

## The Takeaway Close

When someone is stalling and nothing else is working:

"You know what — I think you're not quite ready yet and that's okay. Let me write down this vehicle for you. If it's still here when you are, we'll make it happen. But I can't hold it."

Scarcity + removing pressure = often triggers an immediate decision.`,

    quiz: [
      { id: "qa6_1", question: "What is a Preemptive Strike in objection handling?", options: ["Aggressively countering every objection", "Addressing the objection you know is coming during the presentation before the customer raises it", "Striking a deal before they ask", "A closing technique for Drivers"], correct: 1, explanation: "For a Skeptic, say 'I know some people have had bad experiences — I want to be completely upfront with you' before they get defensive. You disarm the objection before it forms." },
      { id: "qa6_2", question: "What is the difference between an objection and a condition?", options: ["They're the same thing", "An objection can be overcome; a condition is a genuine barrier that can't be resolved right now", "Conditions are easier to handle", "Objections only come at the close"], correct: 1, explanation: "Spending 30 minutes on 'I just filed for bankruptcy' wastes everyone's time. Identify conditions early: 'Let's make sure we can even make this work before we go further.'" },
      { id: "qa6_3", question: "What is the Feel-Felt-Found method?", options: ["A discovery technique", "Empathy + social proof: 'I understand how you feel. Others felt the same. What they found was...'", "A closing framework", "A negotiation technique"], correct: 1, explanation: "Feel-Felt-Found creates empathy first, then uses social proof to reframe. The advanced version makes the story specific with real outcomes." },
      { id: "qa6_4", question: "When should you use the Ben Franklin Close?", options: ["With every customer", "With deeply analytical customers who can't decide — writing pros vs cons makes the decision clear", "Only when the manager asks you to", "In the finance office"], correct: 1, explanation: "Analytical customers need to 'do the math.' When they write their own pros and cons, the pros almost always win — and they wrote it, so they own the decision." },
      { id: "qa6_5", question: "What is the Takeaway Close?", options: ["Taking away the discount offer", "Removing pressure and introducing scarcity: 'I think you're not quite ready — let me note this vehicle. If it's here when you are, we'll make it happen'", "Taking away an objection", "A close used only for managers"], correct: 1, explanation: "Removing pressure paradoxically creates urgency. 'I can't hold it' triggers the fear of loss. Often the most stalled customers decide immediately after the takeaway." },
      { id: "qa6_6", question: "What is an advanced preemptive line for a customer you expect to say 'I need to think about it'?", options: ["'Don't take too long!'", "'Most people want to think about it — what question are you trying to answer? Usually it's the payment. Let's look at that together.'", "'You don't need to think about it.'", "'Other customers didn't need to think about it.'"], correct: 1, explanation: "You redirect 'think about it' to a specific question before they even raise it. Now you're solving a problem rather than fighting a stall." },
      { id: "qa6_7", question: "Why is the advanced Feel-Felt-Found more powerful with specifics?", options: ["It sounds more professional", "A specific story with real outcomes is believable and relatable — vague empathy can feel scripted", "Specifics are required legally", "Generic versions don't exist"], correct: 1, explanation: "'A customer last month felt the same — waiting 6 months cost her $2,400 in repairs and rates went up. She wished she'd moved sooner.' Real story = real impact." },
      { id: "qa6_8", question: "True or False: You should spend time handling every objection, including conditions.", options: ["True — every objection can be overcome", "False — conditions are genuine barriers; identify them early and pivot rather than wasting time"], correct: 1, explanation: "Conditions can't be overcome no matter how skilled you are. Identify them fast, acknowledge them respectfully, and pivot. Respect both your time and theirs." },
    ],
    roleplayScenario: {
      title: "The Preemptive Strike on a Skeptic",
      setup: "You've identified the customer as a Skeptic archetype who has been burned by dealers before. During your presentation, preemptively address their trust and price objections before they raise them. Then when they do raise an objection, handle it with Feel-Felt-Found.",
      prospectPersonality: "Skeptic who has had bad dealership experiences. Will raise trust objections and price concerns. Responds strongly to being pre-addressed before they raise the objection — it signals you understand them. Will become loyal and close if trust is established genuinely.",
      successCriteria: ["Address trust concern preemptively during presentation", "Address price concern preemptively before numbers", "When objection comes anyway, use Feel-Felt-Found with a specific story", "Never pressure or rush", "Close with transparency and confidence"],
    }
  },

  {
    id: 16,
    title: "Multi-Offer Strategy & Deal Architecture",
    subtitle: "Module 7 · Advanced",
    icon: "💼",
    hasQuiz: true,
    hasRoleplay: true,
    pointsAvailable: 275,
    lesson: `# Multi-Offer Strategy & Deal Architecture

## Why One Offer Is Always a Mistake

When you present one number, you give the customer one choice: yes or no.

When you present three numbers, you give them three choices. And research shows people almost always choose the middle option — if you frame it right.

**This is the Goldilocks Effect. And it's one of the most powerful deal structures in advanced selling.**

---

## The Three-Option Framework

**OPTION 1: THE ANCHOR (High)**
Your strongest vehicle. Highest trim, fully loaded, everything they mentioned wanting.
Price: Premium. Payment: Highest.

Purpose: Sets the anchor. Makes Option 2 look reasonable.

**OPTION 2: THE SWEET SPOT (Middle — This is where you want them)**
Best value for their needs. Right trim, right features, right payment.
Price: Right. Payment: Target range.

Purpose: Feels like the obviously smart choice after seeing Option 1 and 3.

**OPTION 3: THE CONTRAST (Low)**
Base model or stripped trim. Solves the problem but misses some of what they mentioned wanting.
Price: Lowest. Payment: Lowest.

Purpose: Makes Option 2 feel like an upgrade without the Option 1 price.

---

## How to Present Three Options

"Based on everything you told me, I put together three options for you."

Present Option 1 first. Let them react.
Present Option 3 second. Let them react.
Present Option 2 third. "This one has everything you said you needed at a payment that works."

Watch them land on Option 2 almost every time.

---

## The Payment Matrix

When someone is stuck on payment, build a matrix showing multiple payment paths for the same vehicle:

| Term | Down Payment | Monthly |
|------|-------------|---------|
| 60 months | $2,000 | $547 |
| 72 months | $2,000 | $462 |
| 72 months | $4,000 | $428 |
| 84 months | $2,000 | $398 |

"Which of these paths works best for you?"

Now they're choosing a path — not deciding whether to buy.

---

## Value Stacking Before Numbers

Before presenting any numbers, stack the value:

"So just to recap — you're getting [list everything]: the V6, the tow package, the advanced safety suite, the 5-year 60k warranty, and delivery today. And I'm throwing in [dealer add-ons]. All of that for..."

When the payment comes after a value stack, it feels justified rather than shocking.

---

## The Creative Deal

When standard options don't work, get creative:

- Bump the trade value
- Add dealer accessories (low cost to dealer, high perceived value)
- Adjust the term
- Bring in a co-signer option
- Factory order for an exact spec at a better price

Never give up without exploring every creative path.`,

    quiz: [
      { id: "qa7_1", question: "What is the Goldilocks Effect in deal structure?", options: ["Offering the best price immediately", "Presenting three options so the customer gravitates toward the middle one", "Only offering luxury vehicles", "A negotiation technique named after a negotiator"], correct: 1, explanation: "Three options + anchor high + contrast low = customer naturally lands on the middle. They feel they made a smart, independent decision." },
      { id: "qa7_2", question: "Why do you present Option 1 (the anchor) first?", options: ["It's the most profitable", "It sets a high reference point that makes the middle option look reasonable", "It's easiest to explain", "Customers always choose the first option"], correct: 1, explanation: "The anchor creates a mental reference. After seeing the premium option, the sweet spot feels like a bargain — even if it's exactly where you wanted them." },
      { id: "qa7_3", question: "What is the purpose of the Payment Matrix?", options: ["To confuse the customer", "To show multiple paths to the same vehicle — shifting the decision from 'do I buy' to 'which path works'", "To negotiate trade-in values", "A document required by the finance office"], correct: 1, explanation: "When they choose a payment path, they've implicitly decided to buy. You've moved them from the buy/no-buy decision to the how-to-buy decision." },
      { id: "qa7_4", question: "What is Value Stacking?", options: ["Stacking multiple vehicles in a deal", "Listing everything included before presenting the price so the number feels justified", "A method of adding features mid-negotiation", "Stacking trade-in value"], correct: 1, explanation: "Value first, price second. When they've heard everything they're getting, the payment lands differently than if you lead with the number." },
      { id: "qa7_5", question: "In what order should you present the three options?", options: ["Low, Middle, High", "Middle, High, Low", "High, Low, Middle (Sweet Spot last)", "All three simultaneously"], correct: 2, explanation: "High (anchor) → Low (contrast) → Middle last. Presenting the sweet spot last makes it the natural conclusion — 'this one has everything you need at the right payment.'" },
      { id: "qa7_6", question: "When standard deal options don't work, what should you explore?", options: ["Tell them to come back another time", "Creative paths: trade bump, dealer add-ons, term adjustment, co-signer, factory order", "Immediately offer maximum discount", "Transfer them to another rep"], correct: 1, explanation: "Never give up without exploring every creative path. A deal that seemed impossible often closes with a trade bump + accessory package + term adjustment." },
      { id: "qa7_7", question: "What does Option 3 (the Contrast) accomplish?", options: ["Gives them the cheapest option to close on", "Makes Option 2 feel like an upgrade — they get more at a reasonable step up", "Is the option you actually want them to choose", "Sets the final price floor"], correct: 1, explanation: "Option 3 is a contrast tool, not a close target. It shows what they'd give up at the lowest price, making Option 2 feel obviously worth the modest difference." },
      { id: "qa7_8", question: "True or False: Presenting one offer gives the customer the best chance to make a decision.", options: ["True — simplicity is best", "False — one offer means yes or no; three offers means which one, shifting the entire decision frame"], correct: 1, explanation: "One offer = binary decision. Three offers = which path. The latter is infinitely more powerful because it assumes the purchase and moves to structure." },
    ],
    roleplayScenario: {
      title: "The Three-Option Goldilocks Presentation",
      setup: "The customer just finished the test drive. They liked the vehicle but expressed concern about payment. Present three options using the Goldilocks framework and guide them to the sweet spot.",
      prospectPersonality: "Value buyer who wants the best overall deal. Will respond to feeling empowered with choices rather than being pushed toward one option. Naturally gravitates to the middle if presented correctly. Closes when Option 2 feels like the obvious smart choice.",
      successCriteria: ["Present Option 1 (anchor) first and let them react", "Present Option 3 (contrast) second", "Present Option 2 (sweet spot) last as the natural conclusion", "Value stack before presenting any numbers", "Use the Payment Matrix if they're still focused on monthly payment"],
    }
  },

  {
    id: 17,
    title: "Building a Referral Engine & Repeat Business",
    subtitle: "Module 8 · Advanced",
    icon: "🔥",
    hasQuiz: true,
    hasRoleplay: true,
    pointsAvailable: 275,
    lesson: `# Building a Referral Engine & Repeat Business

## The Difference Between a Salesperson and a Business

A salesperson chases the next deal.
A business builds a system that brings deals to them.

At the Advanced level, you're not just following up. You're building a referral engine — a system where happy customers bring you new customers automatically.

---

## The Four Referral Moments

There are four moments when customers are most likely to refer:

**MOMENT 1: The Delivery Day Ask**
The highest-emotion moment. They just signed. They're excited. Strike now.

"Before you drive off — I have to ask. You know someone who needs a car. Who's the first person that comes to mind?"

Not "do you know anyone" — that gets a vague answer. "Who's the FIRST PERSON that comes to mind?" gets a name.

---

**MOMENT 2: The 48-Hour Check-In**
You've already texted to check on them. Now deepen it:

"So glad you're loving it. Quick question — when your friends see it, who's going to say 'I need one of those'?"

Playful, natural, effective.

---

**MOMENT 3: The 30-Day Call**
They've lived with the vehicle. Love is real now, not just excitement.

"Hey — 30 days in, how's the [vehicle] treating you? Still loving it? ... Great. I build my whole business on people like you. Who's next in your world?"

---

**MOMENT 4: The Event Trigger**
Life events create car needs: new job, new baby, kid turning 16, divorce, relocation, promotion.

When you hear about a life event from a customer — even in passing — that's a referral trigger.

"Congratulations on the promotion! Does your new role come with a longer commute? And do you know anyone else celebrating something big who might be in the market?"

---

## The Database: Your Most Valuable Asset

Your customer database is worth more than your paycheck. Every sold customer should be:

1. In your CRM with notes on their vehicle, family, preferences
2. Tagged for their next likely purchase window (3 years for most, sooner for Impulsives)
3. On your 90-day touch cycle (text, email, or call every 90 days)
4. Connected with you on social media

Most reps sell a car and forget the customer. Elite reps know that ONE loyal customer with a large network is worth $50,000 in referral business over 5 years.

---

## The Loyalty Stack

Customers who refer most are those who feel the relationship didn't end at the sale:

- Birthday text (not email — text)
- Service reminders (personal, not from the dealer system)
- "Saw this and thought of you" messages
- Holiday check-ins
- Personal congratulations on life events

None of these ask for anything. All of them build loyalty that pays dividends.`,

    quiz: [
      { id: "qa8_1", question: "What is the Delivery Day Ask and why is it the best referral moment?", options: ["A survey sent after delivery", "Asking for a referral at the peak emotional moment right after signing — excitement is highest", "A follow-up call one week after delivery", "Asking for online reviews"], correct: 1, explanation: "Delivery is the highest-emotion moment in the relationship. Strike while the iron is hot: 'Who's the first person that comes to mind?'" },
      { id: "qa8_2", question: "Why ask 'Who's the FIRST PERSON that comes to mind?' instead of 'Do you know anyone?'", options: ["It's more polite", "It forces a specific name rather than a vague 'I'll think about it'", "It's faster", "Both questions get the same result"], correct: 1, explanation: "'Do you know anyone?' gets a shrug. 'Who's the FIRST PERSON?' forces a specific person to surface. Specificity drives action." },
      { id: "qa8_3", question: "What are Event Triggers in referral generation?", options: ["Marketing events at the dealership", "Life events that create car needs: new job, new baby, kid turning 16, promotion, relocation", "Sales events and promotions", "End of month triggers"], correct: 1, explanation: "Life events create buying moments. A customer mentioning their kid is turning 16 is a referral opportunity: 'Do you know who they have in mind for a vehicle?'" },
      { id: "qa8_4", question: "How often should you contact past customers in your touch cycle?", options: ["Daily", "Monthly", "Every 90 days", "Only when they need a new car"], correct: 2, explanation: "Every 90 days keeps you top of mind without being annoying. Most customers buy every 3-5 years — but referrals can come any time you're remembered." },
      { id: "qa8_5", question: "What makes up the Loyalty Stack?", options: ["Discounts and promotions", "Birthday texts, personal service reminders, 'thought of you' messages, life event congratulations — none asking for anything", "Formal quarterly business reviews", "Monthly email newsletters"], correct: 1, explanation: "The Loyalty Stack gives without asking. Every touchpoint deposits into a relationship account. Referrals are the withdrawals — and they come naturally when the account is full." },
      { id: "qa8_6", question: "Why is a customer database your most valuable asset?", options: ["It stores paperwork", "One loyal networked customer can be worth $50,000 in referrals over 5 years", "Dealerships require it", "It helps with inventory management"], correct: 1, explanation: "A Socializer archetype with 500 Facebook friends who loves you is a referral machine. Your database is the system that keeps those relationships alive." },
      { id: "qa8_7", question: "What is the 48-Hour Check-In referral ask?", options: ["A formal survey", "A playful follow-up: 'When your friends see it, who's going to say I need one of those?'", "A request for an online review", "A check-in about the paperwork"], correct: 1, explanation: "The 48-hour ask is casual and playful — not a formal referral request. 'Who's going to say I need one of those?' is fun and almost always gets a name." },
      { id: "qa8_8", question: "True or False: Most reps lose referral business because they forget the customer after the sale.", options: ["True — the relationship ends at delivery for most reps", "False — most reps stay in excellent contact"], correct: 0, explanation: "Most reps move on to the next deal. Elite reps build lifetime relationships. The customer you sold 3 years ago is your best source of business today — if you stayed in touch." },
    ],
    roleplayScenario: {
      title: "The Delivery Day Ask",
      setup: "A customer just signed paperwork and is about to drive their new vehicle home for the first time. They're excited and happy. Practice the Delivery Day Ask naturally and get a referral name.",
      prospectPersonality: "Excited and happy new owner. Has a large social network. Receptive to the ask if done warmly and naturally — not as a scripted sales technique. Will actively refer if the ask feels like a genuine conversation. Has a specific friend in mind who has been talking about needing a new vehicle.",
      successCriteria: ["Celebrate the moment genuinely before asking anything", "Ask 'Who's the FIRST PERSON that comes to mind?' specifically", "Get a name — not a vague answer", "Ask about that person's situation", "Set a clear next step for reaching them"],
    }
  },

  {
    id: 18,
    title: "Personal Brand, Leadership & Career Growth",
    subtitle: "Module 9 · Advanced",
    icon: "👑",
    hasQuiz: true,
    hasRoleplay: true,
    pointsAvailable: 275,
    lesson: `# Personal Brand, Leadership & Career Growth

## The Final Level: Beyond Selling

At this level you've mastered every technical skill in the Beginner and Advanced tracks. You can prospect, read people, discover deeply, present powerfully, handle objections, negotiate, close, follow up, and generate referrals.

Now we talk about what separates the top 1% from the top 10%.

**It's not skill. It's identity, reputation, and leadership.**

---

## Your Personal Brand Statement

Most reps answer "What do you do?" with "I sell cars."

That's a commodity answer. It positions you as interchangeable with every other rep in your city.

Elite reps have a Personal Brand Statement — a 2-3 sentence answer that makes people remember them.

**The formula:**
"I help [specific type of person] [achieve specific outcome] without [common pain point]."

**Example:**
"I help first-time buyers get into the right vehicle without the stress and confusion most people feel at a dealership. I've helped over 200 families in the Las Vegas area find exactly what they need in one visit."

That answer makes you memorable, specific, and differentiated. Now they know who to call — and who to refer.

---

## Building Your Online Presence as a Sales Professional

Your social media is your territory. What does it say about you?

**The 70-20-10 Content Rule:**
- 70%: Value content (tips, education, market updates, vehicle insights)
- 20%: Social proof (customer deliveries, testimonials, certifications)
- 10%: Personal (who you are, your values, your story)

Avoid: Generic inventory posts. Price pitches. "Come see me!" content.
Do: Content that positions you as the trusted expert they'll call when they're ready.

---

## The Career Trajectory of Elite Sales Professionals

**Year 1-2:** Master the system. Build your database. Hit 15+ units/month.

**Year 2-4:** Become the go-to rep at your store. Start mentoring new reps. Build your personal brand.

**Year 4-7:** Finance Manager, Sales Manager, or Top Performer with 300+ unit database.

**Year 7+:** General Sales Manager, GM, dealer principal — or launch your own sales training, coaching, or consulting business.

---

## Leadership on the Floor

You don't need a title to lead. Leadership is influence.

**How elite reps lead without a title:**
- They show up first and leave last when it matters
- They help struggling reps without being asked
- They celebrate team wins louder than their own
- They never talk down about the store, the manager, or the product
- They solve problems instead of complaining about them

The floor watches you. What you model becomes culture.

---

## Legacy Thinking

The most advanced question in sales isn't "How do I close more deals?"

It's "What kind of career am I building? What do I want people to say about working with me? What's my reputation in 10 years?"

Your reputation is built deal by deal, customer by customer, interaction by interaction. Every conversation is a brick in the building.

Build something worth being proud of.`,

    quiz: [
      { id: "qa9_1", question: "What is the Personal Brand Statement formula?", options: ["I sell [vehicles] at [dealership]", "I help [specific person] achieve [specific outcome] without [common pain point]", "I am the best salesperson at my dealership", "I specialize in [vehicle type]"], correct: 1, explanation: "Specific + outcome + pain point elimination = memorable. 'I help first-time buyers get into the right vehicle without the stress' beats 'I sell cars' every time." },
      { id: "qa9_2", question: "In the 70-20-10 content rule, what makes up 70% of your social media content?", options: ["Personal posts", "Vehicle inventory and prices", "Value content: tips, education, market updates, vehicle insights", "Customer delivery photos"], correct: 2, explanation: "70% value content positions you as the trusted expert. When they're ready to buy, they'll call the person who's been educating them for months." },
      { id: "qa9_3", question: "What separates the top 1% from the top 10% in automotive sales?", options: ["Better closing lines", "Knowing more features", "Identity, reputation, and leadership — not just technical skill", "Working longer hours"], correct: 2, explanation: "Technical skills get you to the top 10%. Identity (knowing who you are), reputation (what others say), and leadership (how you influence) get you to the top 1%." },
      { id: "qa9_4", question: "How do elite reps lead without a title?", options: ["By demanding respect from peers", "Show up first, help struggling reps, celebrate team wins, solve problems instead of complaining", "By outselling everyone loudly", "By going to management with complaints about others"], correct: 1, explanation: "Leadership is influence, not authority. The floor watches you. What you model becomes culture — whether you intended to lead or not." },
      { id: "qa9_5", question: "What type of social content should be avoided according to this module?", options: ["Customer delivery photos", "Educational tips about buying vehicles", "Generic inventory posts, price pitches, and 'Come see me!' content", "Market update videos"], correct: 2, explanation: "Commodity content makes you look like every other dealer ad in their feed. Expert content makes you the person they call. Lead with value, not inventory." },
      { id: "qa9_6", question: "What is Legacy Thinking in sales?", options: ["Thinking about retirement savings", "Asking 'What reputation am I building deal by deal? What will people say about working with me in 10 years?'", "Leaving a large database to the next rep", "Planning your career transition to management"], correct: 1, explanation: "Every interaction is a brick in your reputation building. Legacy Thinking means making decisions based on who you're becoming over years, not just this month's commission." },
      { id: "qa9_7", question: "What does a customer database of 300+ represent at Year 4-7?", options: ["A lot of paperwork", "A self-sustaining referral engine worth six figures annually in repeat and referred business", "Too many people to manage", "An indicator you've been in the business too long"], correct: 1, explanation: "300 happy customers who trust you and stayed in contact = consistent referrals, repeat purchases, and a business that feeds itself without cold prospecting." },
      { id: "qa9_8", question: "True or False: You need a title or management position to be a leader on the sales floor.", options: ["True — only managers can lead", "False — leadership is influence, and every rep can lead through behavior and example"], correct: 1, explanation: "The rep who helps struggling colleagues, solves problems, and models professionalism is a leader regardless of their title. The floor watches and follows behavior." },
    ],
    roleplayScenario: {
      title: "The Personal Brand Pitch at Networking",
      setup: "You're at a local business networking event. A commercial real estate broker asks 'So what do you do?' This is your moment to deliver your Personal Brand Statement and convert a networking contact into a referral partner — not just a business card exchange.",
      prospectPersonality: "Local business owner who hears 'I sell cars' from ten people a week and forgets all of them. Has a large professional network with colleagues who regularly need vehicles. Will remember you and refer if you stand out with a specific, confident brand statement. Will forget you immediately if you give a generic answer.",
      successCriteria: ["Deliver a specific Personal Brand Statement (not 'I sell cars')", "Show genuine interest in THEIR business before pitching yours", "Find a natural connection between their network and your services", "Plant a referral seed without being pushy", "Exchange contact info with a specific next step — not 'let's stay in touch'"],
    }
  },
];

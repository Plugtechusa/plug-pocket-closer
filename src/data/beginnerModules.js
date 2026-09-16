// ─── CURRICULUM DATA ────────────────────────────────────────────────────────────
export const BEGINNER_MODULES = [
  {
    id: 0, title: "Welcome to the Car Business", subtitle: "Pre-Course Orientation",
    icon: "🏁", hasQuiz: false, hasRoleplay: false, pointsAvailable: 0,
    lesson: `# Welcome to the Car Business
## What They Don't Tell You on Day One

Before we talk about scripts or closing techniques — we need to talk about the world you just walked into.

The car business is unlike any other industry. It has its own culture, language, rhythm, and rules — most of them unwritten.

---

## The Last True Meritocracy

In most jobs your income is fixed. Not here.

**Your income is entirely determined by your effort, skill, and consistency.**

- **Year 1:** $50,000 – $100,000
- **Year 2–3:** $100,000 – $150,000
- **Year 3+:** $150,000 – $250,000+

---

## How a Dealership Works

**SALES** — Your home. The floor, the lot, the showroom.

**F&I (Finance & Insurance)** — After you close, the customer goes here for financing and protection packages. Treat them as partners.

**SERVICE** — A prospecting goldmine. Your customers return for years.

**BDC** — Handles internet leads and appointments. Build that relationship.

---

## How You Get Paid

**Front-End Gross:** Profit on the vehicle. You earn 20–30%.

**Mini Deals:** Flat minimum ($100–$200) when gross is low.

**Volume Bonuses:** Hit 10 deals, get a $500+ bonus.

Your paycheck is a direct reflection of your activity, skill, and consistency.

---

## The Culture

- It moves fast — decisions happen in hours, not days
- Rejection is daily — don't take it personally, take it as data
- The top performers create opportunities — they don't wait
- The best reps serve. The worst reps sell.

---

## Key Terms

**Up / Floor Up** — A walk-in customer

**Green Pea** — A new salesperson (you — own it)

**First Pencil** — First set of numbers presented

**Gross** — Profit on a deal

**Mini** — Flat minimum commission

**T.O.** — Manager steps in to help close

**Be-Back** — Customer who says they'll return (follow up or they won't)

**SAK Attack** — Guerrilla prospecting (you'll learn in Module 2)

---

*No quiz. No roleplay. Just knowledge.*
*You're ready for Module 1.*`,
  },
  {
    id: 1, title: "Sales Mindset & First Impressions", subtitle: "Module 1 · Beginner",
    icon: "🧠", hasQuiz: true, hasRoleplay: true, pointsAvailable: 275,
    lesson: `# Sales Mindset & First Impressions

## The Truth About Selling Cars

People buy from people they trust. **Trust is built or destroyed in the first 10 seconds.**

When a customer walks in, their guard is up. They expect pressure. Your job is to break that pattern and feel different from every rep they've met before.

---

## The F.I.R.E. Framework

**F — FIRST IMPRESSION (0–3 seconds)**

Your energy and body language say more than your words.

**Primary Opening Script (use this every time):**
*"Hey! Welcome in. I'm [Name]. Are you here for the big sale?"*

This forces engagement:
- "Yes" → You're in. They're engaged.
- "What sale?" → You created curiosity. You control the conversation.
- "No, just looking" → "Perfect! Just looking at cars, trucks, SUVs, or something specific?"

---

**I — INTEREST (Show genuine curiosity)**

Skip "What are you looking for?" and ask questions that show you care:
- "What's your current situation with your vehicle?"
- "What made you start looking?"

---

**R — RAPPORT (Build connection fast)**

Find common ground in the first 60 seconds. Match their energy. If they're in a hurry, respect their time. If they're relaxed, let the conversation breathe.

---

**E — ENGAGEMENT (Move to discovery)**

Once rapport is built, transition smoothly:
*"What's most important to you in your next vehicle? Reliability? Space? Something fun to drive?"*

Now you're in control without feeling pushy.

---

## Urgency Without Pressure

**There is always a sale.** Manufacturer incentives, end-of-month goals, new inventory, rate changes — something real is always happening.

- ❌ Pressure: "This deal ends today. Decide now."
- ✅ Opportunity: "You picked a great time — rates just dropped and we're moving inventory fast."

Urgency removes hesitation. Pressure creates resistance.

---

## The Mindset Shift

Your job isn't to convince people to buy. It's to **help people make a decision they already want to make.**

Nobody walks onto a lot unless they're already thinking about buying. Remove obstacles. Make it easy.

---

## Common Mistakes

❌ Hovering — Give them 15–30 seconds before approaching
❌ Talking too much — Ask questions and listen
❌ Selling too early — Build trust first
❌ Being robotic — "Good afternoon sir" sounds like a bot. Be real.`,
    quiz: [
      { id: "q1_1", question: "What is the primary opening script to use when a customer walks in?", options: ["What brought you in today?", "Are you here for the big sale?", "Let me know if you need anything.", "What's your budget today?"], correct: 1, explanation: "\"Are you here for the big sale?\" forces engagement. They HAVE to respond — giving you control of the conversation immediately." },
      { id: "q1_2", question: "What does the 'F' in F.I.R.E. stand for?", options: ["Follow-Up", "First Impression", "Finding Customers", "Financial Qualification"], correct: 1, explanation: "F stands for First Impression — built in the first 0–3 seconds through energy, body language, and tone." },
      { id: "q1_3", question: "A customer says 'I'm just looking.' What's the best response?", options: ["Okay, let me know if you need anything.", "We have great deals right now!", "Perfect! Just looking at cars, trucks, SUVs, or something specific?", "How about I show you our best vehicles?"], correct: 2, explanation: "This narrows their focus without repeating the question and moves the conversation forward naturally." },
      { id: "q1_4", question: "What is the correct sales mindset?", options: ["Convince people to buy", "Help people make a decision they already want to make", "Close every deal at any cost", "Always offer the biggest discount"], correct: 1, explanation: "Nobody walks onto a lot unless they're already thinking about buying. Your job is to help them commit — not convince them from scratch." },
      { id: "q1_5", question: "How long should you wait before approaching a walk-in customer?", options: ["Immediately", "30–60 seconds", "15–30 seconds", "5+ minutes"], correct: 2, explanation: "15–30 seconds gives them time to orient without feeling abandoned or overwhelmed." },
      { id: "q1_6", question: "What's the difference between urgency and pressure?", options: ["There is no difference", "Urgency frames NOW as opportune; pressure forces an immediate decision", "Pressure is better for closing", "Urgency means being aggressive"], correct: 1, explanation: "Urgency removes hesitation by showing why now is a good time. Pressure creates resistance." },
      { id: "q1_7", question: "A customer is checking their phone and giving short answers. What should you do?", options: ["Keep building rapport until they relax", "Match their pace and get to business quickly", "Ask them to put their phone away", "Walk away"], correct: 1, explanation: "Read the room. If they're in a hurry, respect their time. Adapt to their energy." },
      { id: "q1_8", question: "What does 'There is always a sale' mean?", options: ["Lie about promotions", "Something real is always happening that makes NOW a good time", "Sales are seasonal", "Pressure customers daily"], correct: 1, explanation: "Manufacturer incentives, inventory movement, rate changes — something real is always happening. Frame it as opportunity." },
      { id: "q1_9", question: "What is the purpose of the F.I.R.E. framework?", options: ["Close deals faster", "Control first impressions and build trust before anything else", "Memorize scripts", "Qualify customers immediately"], correct: 1, explanation: "F.I.R.E. ensures every first impression is intentional, builds trust, and sets up the rest of the conversation." },
      { id: "q1_10", question: "True or False: Pitch vehicles in the first 2 minutes of meeting a customer.", options: ["True — get to the point fast", "False — build rapport and discover needs first"], correct: 1, explanation: "Pitching too early kills deals. Build trust, discover needs, THEN present solutions." },
    ],
    roleplayScenario: {
      title: "The Cautious Walk-In",
      setup: "A customer walks onto the lot looking around but seems guarded. They've been to another dealership today where they felt pressured.",
      prospectPersonality: "Slightly skeptical. Been burned by pushy salespeople. Will warm up significantly if approached correctly. Has a real need but doesn't want pressure.",
      successCriteria: ["Use the urgency hook opener", "Read their guardedness and adapt", "Build rapport without being pushy", "Get them talking about their situation"],
    }
  },
  {
    id: 2, title: "Prospecting & Lead Generation", subtitle: "Module 2 · Beginner",
    icon: "🔍", hasQuiz: true, hasRoleplay: true, pointsAvailable: 275,
    lesson: `# Prospecting & Lead Generation

## Waiting for Ups is Losing

Most new reps show up, wait for customers, and hope. That's gambling. Top performers **create** their business every day.

---

## The 5 Prospecting Channels

### 1. ONLINE (Social Media & Digital)
- Post 1–2 pieces of content daily (inventory, deliveries, tips)
- Engage with 10–15 local followers daily
- Respond to every DM within 1 hour

### 2. PHONE (Internet Leads & Old Customers)
**The 5-Minute Rule:** Call internet leads within 5 minutes. First dealership to call has a 10x higher close rate.

*"Hey [Name], this is [Your Name] from [Dealership]. I saw you were looking at the [vehicle] online. Are you calling about the big sale we're running?"*

### 3. IN-PERSON (Service Drive & Lot)
The service drive is a goldmine. People with aging vehicles are ready prospects.

*"Hey, I'm [Name] from sales. How's your [vehicle] been treating you? Any thoughts on upgrading soon?"*

### 4. OUTSIDE (Networking & Community)
Events, gym, grocery store, kids' sports — everywhere you go is an opportunity. Build relationships first, let business come naturally.

### 5. THE SAK ATTACK (Guerrilla Prospecting)
Leave a handwritten note on a vehicle you want to buy. Use torn paper, a napkin — anything spontaneous.

**The Note:** *"I want to buy your car. Call me: [Number] — [First Name]"*

**When they call:** Position as a broker for clients looking for that exact vehicle. Get them in for an appraisal. When they arrive: *"If we buy this from you, do you have a replacement lined up?"*

Two outcomes: trade-in deal OR inventory acquisition. Either way you win.

---

## Your Daily 30-Minute Routine

**Morning (10 min):** Call overnight internet leads + post content
**Midday (10 min):** Engage followers + walk service drive
**Afternoon (10 min):** Follow up yesterday's leads + post story
**Weekly:** 1 community event + 2–3 business visits + 5–10 SAK notes

---

## The Pipeline Mindset

Always have 10+ leads in stages 2–4:
1. Cold → 2. Warm → 3. Hot → 4. Appointment Set → 5. Deal in Progress

Never rely on walk-ins alone.`,
    quiz: [
      { id: "q2_1", question: "What is the 5-Minute Rule for internet leads?", options: ["Call within 5 business days", "Call within 5 minutes of receiving the lead", "Spend 5 minutes researching first", "Send 5 follow-up emails"], correct: 1, explanation: "Speed wins. The first dealership to call has a 10x higher close rate than the second." },
      { id: "q2_2", question: "What is a SAK Attack?", options: ["A social media strategy", "A handwritten note left on a vehicle to buy their car", "A closing technique", "A follow-up system"], correct: 1, explanation: "Guerrilla prospecting — a spontaneous handwritten note that creates inventory opportunities and potential trade-in deals." },
      { id: "q2_3", question: "When someone calls back about your SAK note, how should you position yourself?", options: ["As a desperate salesperson", "As a broker for clients looking for that specific vehicle", "As the general manager", "As a car collector"], correct: 1, explanation: "Positioning as a broker sounds professional and makes their vehicle feel specifically wanted." },
      { id: "q2_4", question: "What is the primary goal of social media prospecting?", options: ["Get as many followers as possible", "Stay top-of-mind so people think of you when ready to buy", "Sell cars directly through DMs", "Post constantly to go viral"], correct: 1, explanation: "Social media isn't about selling — it's about staying visible so you're the first call when someone's ready." },
      { id: "q2_5", question: "How many leads should you aim to have in stages 2–4 of your pipeline?", options: ["1–2", "5–7", "10+", "As many as possible"], correct: 2, explanation: "10+ active leads ensures you're never desperate for the next deal or relying solely on walk-ins." },
      { id: "q2_6", question: "What is the real opportunity when a SAK prospect comes in for an appraisal?", options: ["Just buy their car for inventory", "Discover if they need a replacement and turn it into a trade-in deal", "Lowball them for profit", "Send them away quickly"], correct: 1, explanation: "The real play: ask if they need a replacement. If yes, you have a trade-in deal. If no, your dealership gets inventory." },
      { id: "q2_7", question: "What should you do during slow times at the dealership?", options: ["Wait for walk-ins", "Scroll social media", "Walk the lot, service drive, and prospect actively", "Go home early"], correct: 2, explanation: "Downtime is prospecting time. Top performers never wait — they create opportunities." },
    ],
    roleplayScenario: {
      title: "The SAK Attack Callback",
      setup: "You left a handwritten SAK note on a 2020 Honda Accord in a grocery store parking lot 2 days ago. The note said 'I want to buy your car. Call me.' Your phone is ringing right now — it's the owner calling you back. YOU are the sales rep. The AI is the car owner calling in.",
      prospectPersonality: "Curious but slightly skeptical. Found the note on their windshield and wasn't sure what to make of it. Not actively trying to sell their car but open to hearing an offer. Has a loan on the car. Will need a replacement if they sell. Will come in if the process feels legitimate and professional.",
      successCriteria: ["Answer professionally and position yourself as a broker for clients", "Ask discovery questions (mileage, condition, title/loan status)", "Create urgency around needing this specific vehicle for a client", "Get them to come in for an appraisal", "Ask if they need a replacement vehicle to create a potential trade-in deal"],
    }
  },
  {
    id: 3,
    title: "Opening Conversations & Building Rapport",
    subtitle: "Module 3 · Beginner",
    icon: "🤝",
    hasQuiz: true,
    hasRoleplay: true,
    pointsAvailable: 275,
    lesson: `# Opening Conversations & Building Rapport

## Why the First 60 Seconds Determine Everything

You've prospected. You've generated a lead. Now they're in front of you.

Most reps blow it in the first 60 seconds. They talk too much, ask the wrong questions, or fail to build the connection that makes people want to buy from them.

**People don't buy cars from salespeople they don't trust. And trust is built through rapport.**

---

## The Difference Between Small Talk and Rapport

**Small Talk** — Surface-level, goes nowhere:
- "Nice weather today, huh?"
- "How about those [sports team]?"

**Rapport** — Intentional connection that builds trust:
- Finding common ground
- Showing genuine interest in their situation
- Making them feel heard and understood

Small talk kills time. Rapport builds relationships.

---

## The R.A.D.A.R. Framework

**R — RECOGNIZE THEIR SITUATION**

Every customer is coming from somewhere. Acknowledge it.

- Walk-in: "Hey! Are you here for the big sale?"
- Phone: "Are you calling about the big sale we're running?"
- Service customer: "How's your [vehicle] been treating you?"

---

**A — ASK OPEN-ENDED QUESTIONS**

Open-ended questions get people talking. Closed questions kill momentum.

- ❌ "Are you trading anything in?" → "No."
- ✅ "What's your current situation with your vehicle?"
- ✅ "What made you start looking?"

---

**D — DISCOVER THEIR "WHY"**

Every purchase has a deeper emotional reason.

- Surface: "I need a bigger car."
- Real Why: "We just had a baby and I can't fit the stroller."

**How to discover the why:**
"What's making you think about upgrading right now?"
"What's most important to you in your next vehicle?"

---

**A — ADAPT TO THEIR ENERGY**

**Signs they're in a hurry:** Checking phone, short answers, "I only have a few minutes"
→ Move fast. Skip small talk. "Got it, let's make this quick."

**Signs they want to build rapport first:** Asking about your day, sharing personal details, relaxed body language
→ Slow down. Let the conversation breathe.

---

**R — REDIRECT TO DISCOVERY**

Once rapport is built (30-90 seconds), transition smoothly:
- "What's most important to you in your next vehicle?"
- "What are you driving now, and what's making you think about upgrading?"

---

## The Power of Mirroring

Mirroring is matching someone's communication style to build subconscious rapport.

**What to mirror:**
- **Pace:** If they talk fast, speed up. If slow, slow down.
- **Volume:** Match their energy level.
- **Vocabulary:** They say "vehicle," you say "vehicle." They say "ride," you say "ride."

---

## From Mirroring to Leading: Taking Control

Here's what most reps never learn: **Mirroring is just the setup. True rapport means THEY start mirroring YOU.**

**The 3 Stages:**

**Stage 1: You Mirror Them (0-60 seconds)**
You're building initial comfort. You're in follower mode — intentionally.

**Stage 2: You Test for Control (60-90 seconds)**
Subtly shift your energy and see if they follow:
- Slow down your speech — do they slow down?
- Lean in slightly — do they lean in?

**If they follow your lead, you have rapport AND control.**

**Stage 3: You Lead the Conversation (90+ seconds)**
Now YOU set the pace. YOU guide them toward discovery and close.

**Signs You're in Control:**
- They're nodding when you speak
- They're using phrases you introduced
- They're following your transitions

**Signs You're NOT in Control:**
- They keep checking their phone
- Short answers
- Not following your energy shifts

**If you lose control:** Reset. Go back to mirroring. Rebuild. Test again.

---

## Common Rapport-Killing Mistakes

❌ Asking about money too early — "What's your budget?" in minute 2 feels invasive
❌ Over-sharing about yourself — keep focus on THEM
❌ Ignoring body language — if they're backing away, reset
❌ Being too formal or robotic
❌ Pitching vehicles before understanding their needs`,

    quiz: [
      { id: "q3_1", question: "What's the difference between small talk and rapport?", options: ["Small talk is friendly, rapport is professional", "Small talk is surface-level; rapport builds trust and connection", "They're the same thing", "Rapport is only for returning customers"], correct: 1, explanation: "Small talk passes time. Rapport creates genuine trust through common ground and making people feel understood." },
      { id: "q3_2", question: "In the R.A.D.A.R. framework, what does the first 'R' stand for?", options: ["Relate to their problems", "Recognize their situation", "Respond quickly", "Redirect to sales"], correct: 1, explanation: "Recognize their situation first — acknowledge where they're coming from before doing anything else." },
      { id: "q3_3", question: "Which of these is an open-ended question?", options: ["Are you trading anything in?", "Do you know what you want?", "What brings you in today?", "Is this your first time here?"], correct: 2, explanation: "Open-ended questions can't be answered with yes or no — they get people talking and reveal real information." },
      { id: "q3_4", question: "What is the customer's 'why'?", options: ["The make and model they want", "Their budget and payment preferences", "The emotional reason behind their purchase", "Their credit score"], correct: 2, explanation: "The 'why' is the emotional truth driving the decision. Find it and sell to it — not to the surface request." },
      { id: "q3_5", question: "A customer is checking their phone and giving short answers. What should you do?", options: ["Keep building rapport until they relax", "Match their pace and get to business quickly", "Ask them to put their phone away", "Walk away"], correct: 1, explanation: "Read the room. Adapt to their energy. If they're in a hurry, respect that and move efficiently." },
      { id: "q3_6", question: "What does it mean when a customer starts mirroring YOU?", options: ["They're mocking you", "You have true rapport AND control of the conversation", "They're trying to sell you something", "You need to mirror them more"], correct: 1, explanation: "When they follow your energy shifts, that's the signal you've moved from follower to leader. You're in control." },
      { id: "q3_7", question: "How do you test if you have control of the conversation?", options: ["Ask them directly if they trust you", "Subtly shift your energy and see if they follow your lead", "Speak louder and see if they get quieter", "Change the subject abruptly"], correct: 1, explanation: "Test for control by making a subtle energy shift — slow your pace, lean slightly — and watch if they follow." },
      { id: "q3_8", question: "What should you do if you realize you've lost control of the conversation?", options: ["Get more aggressive", "Give up and move on", "Reset — go back to mirroring, rebuild comfort, test again", "Ask for a manager"], correct: 2, explanation: "Losing control isn't failure — it's information. Reset to Stage 1, rebuild rapport, then test for control again." },
      { id: "q3_9", question: "How long should rapport-building typically take before transitioning to discovery?", options: ["5-10 minutes minimum", "30-90 seconds", "However long it takes", "Skip it and get to business"], correct: 1, explanation: "Rapport doesn't need to take long. 30-90 seconds of genuine connection is enough before moving forward." },
      { id: "q3_10", question: "What's the best way to transition from rapport to discovery?", options: ["Abruptly change the subject", "Ask 'So what's your budget?'", "Use a natural transition question like 'What's most important to you in your next vehicle?'", "Wait for them to bring up cars"], correct: 2, explanation: "A smooth transition feels like a natural next step in the conversation — not a gear shift into sales mode." },
    ],
    roleplayScenario: {
      title: "The Skeptical Shopper",
      setup: "A customer walks in and immediately says 'I'm just looking, I've been to 3 other dealerships today and I'm not buying anything.'",
      prospectPersonality: "Exhausted from dealer-hopping. Skeptical of every salesperson. Has been pressured all day. Will engage if you feel genuinely different from everyone else they've met.",
      successCriteria: ["Acknowledge their frustration without being defensive", "Position yourself as different from other dealers", "Build trust through empathy", "Transition naturally to discovery"],
    }
  },

  {
    id: 4,
    title: "Discovery Questions & Needs Analysis",
    subtitle: "Module 4 · Beginner",
    icon: "🎯",
    hasQuiz: true,
    hasRoleplay: true,
    pointsAvailable: 275,
    lesson: `# Discovery Questions & Needs Analysis

## Why Discovery Is the Most Important Part of the Sale

Most reps skip discovery. They build rapport for 30 seconds, then immediately pitch vehicles. That's backwards.

**You can't sell someone the right car if you don't know what they need.**

Discovery is where you uncover:
- What they actually need (not what they think they want)
- Why they're buying (the emotional driver)
- What matters most to them
- Their situation (budget, timeline, trade-in)

---

## Features vs. Benefits vs. Needs

**Features** = What the car HAS → "It has a V6 engine."
**Benefits** = What the features DO → "The V6 gives you better acceleration."
**Needs** = What the CUSTOMER cares about → "I need something that can tow my boat."

Most reps pitch features. Good reps pitch benefits. Great reps **uncover needs first**, then show how features solve them.

---

## The S.P.I.N. Discovery Framework

**S — SITUATION QUESTIONS (Current Reality)**
- "What are you driving now?"
- "How long have you had it?"
- "What made you start looking for something new?"

**P — PROBLEM QUESTIONS (Pain Points)**
- "What's frustrating you about your current vehicle?"
- "Is there anything it's NOT doing that you wish it would?"
- "Has anything happened recently that made you realize you need something different?"

**I — IMPLICATION QUESTIONS (Make the Problem Bigger)**
- "How often does that issue come up?"
- "What does that cost you in time or money?"
- "If you don't upgrade soon, what happens?"

**N — NEED-PAYOFF QUESTIONS (Customer Sells Themselves)**
- "If you had a vehicle that never broke down, what would that mean for you?"
- "How would it feel to not worry about reliability anymore?"
- "If we found something that checked all your boxes, would that make this decision easier?"

---

## The 5 Core Discovery Questions

**1. "What are you driving now, and how long have you had it?"**
Tells you their starting point and brand loyalty.

**2. "What made you start looking for something new?"**
Uncovers the pain or trigger event.

**3. "What's most important to you in your next vehicle?"**
Identifies their top priority.

**4. "Are you looking to buy soon, or just getting a sense of what's out there?"**
Qualifies their timeline and urgency.

**5. "Is there anything specific that would make you say 'this is the one'?"**
Gives you their exact decision criteria.

---

## How to Handle "I Don't Know" Answers

**Customer:** "I don't know what I'm looking for."

**Weak:** "Okay, let me show you what we have."

**Strong:** "No problem. When you picture yourself in your next vehicle, what are you doing? Commuting to work? Road trips? Hauling stuff?"

Help them visualize their life with the vehicle. That reveals needs they can't articulate.

---

## Red Flags vs. Green Flags

**Red Flags (not serious):**
- Vague answers to everything ("I don't know," "whatever's cheap")
- Unrealistic expectations ("brand new truck for $10,000")
- Shopping price only ("what's your best price?")

**Green Flags (serious buyers):**
- Asking detailed questions about features
- Mentioning a specific timeline
- Interest in financing or trade-in value

---

## Using Discovery to Create Urgency

After uncovering their pain:

*"So it sounds like you're spending $500/month on repairs, your car broke down twice last month, and you're stressed every time you get in it. If that's been going on for 6 months, you've already lost $3,000 and a ton of peace of mind. The good news is we can solve that today."*

You're not creating fake urgency. You're helping them see the real cost of staying stuck.`,

    quiz: [
      { id: "q4_1", question: "What's the difference between a feature and a need?", options: ["Features are what the car has; needs are what the customer actually cares about", "They're the same thing", "Features matter more than needs", "Needs are only about price"], correct: 0, explanation: "Features are specs. Needs are what drives the purchase emotionally and practically. Sell to needs." },
      { id: "q4_2", question: "In S.P.I.N., what does the 'I' stand for?", options: ["Interest questions", "Implication questions", "Introductory questions", "Investment questions"], correct: 1, explanation: "Implication questions make the problem feel bigger and more urgent — 'What does that cost you?' turns a small problem into a real reason to act." },
      { id: "q4_3", question: "What is the goal of Need-Payoff questions?", options: ["Close the deal immediately", "Get the customer to sell themselves on the value of solving their problem", "Qualify their credit", "Present vehicle features"], correct: 1, explanation: "When customers articulate the value themselves, they own the decision. 'If you had a reliable vehicle, what would that mean for you?'" },
      { id: "q4_4", question: "A customer says 'I don't know what I'm looking for.' What should you do?", options: ["Show them everything on the lot", "Ask them to come back when they figure it out", "Help them visualize by asking about how they'll use the vehicle", "Pitch your best-selling vehicle"], correct: 2, explanation: "Help them discover needs by asking 'When you picture yourself in your next vehicle, what are you doing?' Visualization unlocks clarity." },
      { id: "q4_5", question: "Which of the 5 core discovery questions reveals their exact decision criteria?", options: ["'What are you driving now?'", "'What made you start looking?'", "'Are you looking to buy soon?'", "'Is there anything specific that would make you say this is the one?'"], correct: 3, explanation: "This question gives you the exact target to hit. When you know what makes them say yes, closing becomes simple." },
      { id: "q4_6", question: "What is a red flag that indicates a customer isn't serious?", options: ["They ask detailed questions about features", "They mention a specific timeline", "They only want to know your best price and won't engage beyond that", "They're interested in trade-in value"], correct: 2, explanation: "Price-only shoppers aren't buying on value — they're buying on discount. Reframe to value or move on." },
      { id: "q4_7", question: "True or False: You should pitch vehicles before completing discovery.", options: ["True", "False"], correct: 1, explanation: "Pitching before discovery means presenting solutions before knowing the problem. Always discover first." },
      { id: "q4_8", question: "How do Implication questions create urgency?", options: ["By lying about inventory", "By helping customers quantify the real cost of their current problem", "By pressuring them to decide now", "By making up deadlines"], correct: 1, explanation: "'Your car breaks down once a month — that's $500/month or $6,000 a year in stress and repairs.' Real math creates real urgency." },
    ],
    roleplayScenario: {
      title: "The Pain-Driven Buyer",
      setup: "A customer mentions their car broke down again last week and they're 'tired of dealing with it.' Practice digging deeper with S.P.I.N. to uncover the full cost of their situation.",
      prospectPersonality: "Frustrated and emotionally motivated. Has clear pain but hasn't quantified it. Ready to buy if you amplify the urgency. Wants reliability above all else.",
      successCriteria: ["Use Situation questions to understand their current vehicle", "Use Problem questions to uncover what's not working", "Use Implication questions to quantify the pain", "Use Need-Payoff to get them to sell themselves on the solution"],
    }
  },

  {
    id: 5,
    title: "Product Presentation & Vehicle Walkthroughs",
    subtitle: "Module 5 · Beginner",
    icon: "🚗",
    hasQuiz: true,
    hasRoleplay: true,
    pointsAvailable: 275,
    lesson: `# Product Presentation & Vehicle Walkthroughs

## Why Most Presentations Fail

Most reps walk the customer to the car and start rattling off every feature like a spec sheet. The customer's eyes glaze over in 2 minutes.

**The reality:** They don't care about features. They care about what those features DO for THEIR specific situation.

A great presentation isn't about the car. It's about showing how this car solves the problems you uncovered in discovery.

---

## The F-B-P Framework

**F — FEATURE (What it has)**
**B — BENEFIT (What it does)**
**P — PERSONALIZE (Why it matters to THEM)**

**Bad:** "This has LED headlights, a backup camera, and heated seats."

**Good:** "This has LED headlights ✓FEATURE, which give you 30% better visibility at night ✓BENEFIT. You mentioned driving your kids to early morning practice — you'll feel the difference ✓PERSONALIZED."

---

## The 7-Step Championship Walk-Around (7-10 Minutes)

A walk-around builds value, creates desire, and positions features as solutions. Champions spend 7-10 minutes because: **the more value you build, the easier the close.**

---

**STEP 1: POSITION THE VEHICLE**

Pull the car up and position them at the **driver's front headlight** — the best angle to see the entire vehicle. Let them take it in for 5-10 seconds before speaking.

---

**STEP 2: UNDER THE HOOD (5 features)**

Pop the hood. Cover:
1. **Safety** — "This has a reinforced engine bay and crumple zone design ✓FEATURE — absorbs impact to protect you ✓BENEFIT."
2. **Performance** — "You've got a [V6/turbocharged 4-cyl] ✓FEATURE — that gives you [X] horsepower for smooth acceleration ✓BENEFIT."
3. **Fuel Economy** — "[MPG] in the city, [MPG] highway ✓FEATURE — fewer fill-ups, lower fuel costs ✓BENEFIT."
4. **Reliability/Maintenance** — "Everything is easy to access ✓FEATURE — lower maintenance costs and quicker service ✓BENEFIT."
5. **Warranty** — "[X-year/X-mile] warranty ✓FEATURE — peace of mind, you're covered ✓BENEFIT."

Close the hood. Move to passenger side.

---

**STEP 3: PASSENGER SIDE EXTERIOR (3+ features)**

Touch the features as you talk about them.
- Side-impact safety beams
- Design/aerodynamics
- Wheel size and handling

---

**STEP 4: REAR OF VEHICLE**

Open the trunk/hatch/tailgate:
- Rear safety (backup camera, sensors)
- Cargo space and dimensions
- Utility features (fold-down seats, tie-downs)
- Comfort and convenience (low lift-over height)

---

**STEP 5: REAR PASSENGER DOOR**

Open the rear driver-side door:
- Legroom and headroom
- Family features (LATCH anchors, USB ports, vents)
- Seat functionality (fold flat, split)

---

**STEP 6: DRIVER'S SIDE — GET THEM INSIDE**

Open the driver's door. **Invite them to sit inside.**

"Go ahead and hop in. Get comfortable. Adjust the seat, feel the steering wheel."

Let them settle for 10-15 seconds. Then:
- Seating comfort and lumbar
- Controls and ergonomics
- Visibility

---

**STEP 7: PASSENGER SIDE — SHARE THE EXPERIENCE**

Walk around and **get in the passenger seat while they're in the driver's seat.** Both of you are now IN the car.

- Infotainment and Apple CarPlay/Android Auto
- Sound system
- Digital features and heads-up display
- Climate control

**Transition to test drive:**
"Alright — you've seen it, you're sitting in it. Let's take it out and see how it drives. Pay attention to [3 things based on their needs]. Sound good?"

---

## The Test Drive: Where Logic Becomes Emotion

People buy with emotion and justify with logic. The test drive creates the emotion.

**Rules:**
- **They drive. You ride passenger.**
- **Stay quiet the first 2-3 minutes.** Let them feel it.
- Point out features as they drive: "Feel that suspension on the turns?"
- Encourage them to test things: "Try the blind spot monitoring — change lanes."

**After the test drive:**
"So what'd you think? Did it feel like what you were looking for?"

This is your trial close. Their answer tells you everything.

---

## Urgency During Presentation

Weave urgency in naturally:
- "This one just came in two days ago and it's already getting attention."
- "Inventory like this doesn't sit long."
- "You picked a great time — rates are solid right now."

---

## Using Assumptive Language

**Instead of:** "If you decide to buy this..."
**Say:** "When you take this home..."

**Instead of:** "Do you want to move forward?"
**Say:** "Let's get you in this. What works better for you?"

Assumptive language positions the sale as happening — not maybe.`,

    quiz: [
      { id: "q5_1", question: "What does F-B-P stand for?", options: ["Features, Budget, Price", "Feature, Benefit, Personalize", "Find, Build, Present", "First, Best, Perfect"], correct: 1, explanation: "Feature (what it has) → Benefit (what it does) → Personalize (why it matters to THIS customer based on discovery)." },
      { id: "q5_2", question: "Where should you position the customer at the START of the walk-around?", options: ["At the driver's door", "At the trunk", "At the driver's front headlight to see the vehicle at an angle", "Inside the vehicle immediately"], correct: 2, explanation: "The driver's front headlight gives the best angle to see the vehicle's full profile — a strong first visual impression." },
      { id: "q5_3", question: "How long should a championship walk-around take?", options: ["2-3 minutes maximum", "7-10 minutes to properly build value", "15+ minutes", "As short as possible"], correct: 1, explanation: "7-10 minutes of strategic value-building is an investment. The more value built before numbers, the easier the close." },
      { id: "q5_4", question: "How many features should you cover under the hood?", options: ["1-2 quickly", "5 features covering safety, performance, fuel economy, reliability, warranty", "Just show them the engine", "Skip the hood entirely"], correct: 1, explanation: "Under the hood is your credibility builder. 5 specific features across key categories establishes expertise and builds value." },
      { id: "q5_5", question: "What should you do during the first 2-3 minutes of the test drive?", options: ["Talk constantly about features", "Stay quiet and let them experience the vehicle", "Discuss pricing", "Make phone calls"], correct: 1, explanation: "Silence during the test drive lets them feel the car, form emotional attachment, and self-sell. Don't interrupt the moment." },
      { id: "q5_6", question: "In Step 7 of the walk-around, what happens?", options: ["You end the presentation", "You walk around and get in the passenger seat while they're in the driver's seat — both of you in the car", "You take them to the finance office", "You present the price"], correct: 1, explanation: "Both in the car together creates an intimate, ownership-focused experience. You guide the tech tour from the passenger seat." },
      { id: "q5_7", question: "Which is an example of assumptive language?", options: ["'If you decide to buy this...'", "'When you take this home, you'll love...'", "'Do you want to move forward?'", "'Let me know if you're interested.'"], correct: 1, explanation: "Assumptive language ('when' not 'if') positions the sale as already decided — it removes doubt and builds momentum." },
      { id: "q5_8", question: "What is the purpose of the trial close after the test drive?", options: ["To pressure them into buying", "To find out if you're on track or need to handle concerns before closing", "To discuss financing", "To end the conversation"], correct: 1, explanation: "'What'd you think? Did it feel like what you were looking for?' tells you their readiness level and any remaining concerns." },
    ],
    roleplayScenario: {
      title: "The Safety-Focused Parent",
      setup: "During discovery, you learned they have a newborn. Safety is their #1 priority. You're now presenting a midsize SUV using the full 7-step walk-around process.",
      prospectPersonality: "Emotionally driven by protecting their child. Will pay more for safety features. Needs reassurance they're making the right choice. Wants to feel confident.",
      successCriteria: ["Use F-B-P on every feature", "Reference the newborn and family throughout", "Cover all 7 steps of the walk-around", "Use assumptive language", "Use the test drive trial close"],
    }
  },

  {
    id: 6,
    title: "Handling Common Objections",
    subtitle: "Module 6 · Beginner",
    icon: "💪",
    hasQuiz: true,
    hasRoleplay: true,
    pointsAvailable: 275,
    lesson: `# Handling Common Objections

## The Truth About Objections

Most reps fear objections. They hear "I need to think about it" and panic.

Here's the reality: **Objections are not rejection. They're requests for more information.**

When a customer objects, they're saying "I'm not convinced yet" or "You haven't addressed my concern." Your job is to figure out what's really bothering them — and solve it.

**The best closers don't avoid objections. They welcome them.**

---

## The 3-Step Framework

Every objection can be handled with three steps:

**Step 1: ACKNOWLEDGE**
Never argue. Never dismiss. Show you heard them.
- "I completely understand."
- "That makes sense."
- "Fair question."

**Step 2: CLARIFY**
Most objections aren't the real issue. Dig deeper.
- "Help me understand — when you say [objection], what specifically concerns you?"
- "Is it [objection], or is there something else?"
- "If we solved [objection], would you be ready to move forward?"

**Step 3: REFRAME**
Once you know the real concern — solve it or shift perspective.
- If solvable: fix it
- If a stall: create urgency, show cost of waiting

---

## The 5 Most Common Objections

**OBJECTION 1: "I NEED TO THINK ABOUT IT"**

**Acknowledge:** "I completely understand. This is a big decision."

**Clarify:** "Let me ask — what specifically do you need to think about? Is it the vehicle itself, the payment, or something else?"

**Reframe:**
- Vehicle concern → "What would make this a perfect fit?"
- Payment concern → "What payment works for your budget? Let me see what we can do."
- General stall → "What happens if you wait a month? Your car keeps breaking down and costing you money. If this solves your problem, why not handle it today?"

---

**OBJECTION 2: "THE PAYMENT IS TOO HIGH"**

**Acknowledge:** "I hear you. Let's figure out what works."

**Clarify:** "What payment are you trying to stay at?"

**Reframe:** Work the 4 levers:
1. Down payment — "If you put a little more down, we can lower the monthly."
2. Term — "If we stretch to 72 months, we can bring the payment down."
3. Trade-in — "What if we give you more for your trade?"
4. Vehicle — "Let me show you something that fits your budget."

---

**OBJECTION 3: "I NEED TO TALK TO MY SPOUSE"**

**Acknowledge:** "That makes total sense. Big decisions should be made together."

**Clarify:** "When you talk to them, what do you think they'll be most concerned about?"

**Reframe:** "Why don't we give them a call right now? I can walk them through everything."

To test if it's real: "If they were here right now and loved it, would YOU be ready to move forward?"

---

**OBJECTION 4: "I WANT TO SHOP AROUND FIRST"**

**Acknowledge:** "I totally respect that. You should feel confident."

**Clarify:** "What are you looking for that you haven't found here?"

**Reframe:** "You told me you need [their needs]. This checks all those boxes. If you go somewhere else and find the same thing, you're looking at similar market pricing — and this one might not be here. What would it take to feel confident choosing this one?"

---

**OBJECTION 5: "I'M JUST LOOKING / NOT BUYING TODAY"**

**Acknowledge:** "No problem. I'm not here to pressure you."

**Clarify:** "Are you just getting a sense of what's out there, or are you looking to buy soon?"

**Reframe:** "Let me ask — what's keeping you from buying today? Based on what you told me [reference their pain], waiting doesn't really help you, right? If we can solve your problem today, why put it off?"

---

## Objections as Buying Signals

Here's what most reps don't realize: **Objections mean they're interested.**

If they weren't considering buying, they wouldn't object. They'd just leave.

"The payment is too high" = "I want this, help me make it work."
"I need to think about it" = "I'm close, I just need one more thing resolved."

**Never give up when you hear an objection. Lean in and solve it.**

---

## Using Urgency to Overcome Objections

When they say "I need to think about it":
*"What changes if you wait a week? Your car is still going to break down. You're still going to be stressed. And this vehicle might not be here. If it solves your problem, why not take care of it today?"*

Point out the real cost of delay — not fake pressure.`,

    quiz: [
      { id: "q6_1", question: "What does an objection really mean?", options: ["The customer is saying no — give up", "The customer needs more information or isn't convinced yet", "The customer isn't serious", "The price is too high"], correct: 1, explanation: "Objections are buying signals — they mean the customer is engaged enough to have a concern. Solve it and you're closer to the close." },
      { id: "q6_2", question: "What are the 3 steps of the objection-handling framework?", options: ["Argue, Convince, Close", "Acknowledge, Clarify, Reframe", "Ignore, Redirect, Pitch", "Listen, Agree, Discount"], correct: 1, explanation: "Acknowledge (show you heard them) → Clarify (find the real concern) → Reframe (solve it or shift perspective)." },
      { id: "q6_3", question: "A customer says 'The payment is too high.' What are the 4 levers you can adjust?", options: ["Price, color, features, warranty", "Down payment, term, trade-in value, vehicle choice", "Interest rate only", "Nothing — the payment is fixed"], correct: 1, explanation: "Four levers: more down payment, longer term, more trade-in value, or a different vehicle. Always work the levers before giving up." },
      { id: "q6_4", question: "A customer says 'I need to talk to my spouse.' To test if it's real, you ask:", options: ["'Can you call them right now?'", "'If they were here and loved it, would YOU be ready to move forward?'", "'Do you always need permission to make decisions?'", "'How long will that take?'"], correct: 1, explanation: "This question reveals if the spouse objection is genuine or a stall. If they hesitate answering, there's another real concern." },
      { id: "q6_5", question: "Why should you never give up after the first objection?", options: ["You'll seem desperate", "Objections mean they're interested — they just need something resolved", "It wastes time", "The manager will handle it"], correct: 1, explanation: "If they weren't interested, they'd leave. An objection means they WANT this to work. Lean in and solve it." },
      { id: "q6_6", question: "What is the purpose of the Clarify step?", options: ["To confuse the customer", "To isolate the real concern behind the stated objection", "To argue with them", "To qualify their credit"], correct: 1, explanation: "The stated objection is often not the real one. 'Is it [objection] or is there something else?' reveals what's actually holding them back." },
      { id: "q6_7", question: "How should urgency be used when handling 'I need to think about it'?", options: ["Create fake deadlines", "Help them see the real cost of waiting and not solving their problem today", "Threaten them", "Never use urgency"], correct: 1, explanation: "Point out what doesn't change if they wait — the problem still exists, the car might be gone. Real consequences, not fake pressure." },
      { id: "q6_8", question: "True or False: You should let a customer leave without addressing their objection.", options: ["True — respect their space", "False — always try to resolve it before they go"], correct: 1, explanation: "Every time a customer leaves with an unresolved objection, you lose them. Address it now while you have the opportunity." },
    ],
    roleplayScenario: {
      title: "The Triple Objection",
      setup: "After the test drive, the customer loved the vehicle but raises three objections back to back: 'The payment is too high,' then 'I need to talk to my husband,' then 'I want to sleep on it.'",
      prospectPersonality: "Genuinely interested but nervous about committing. Has some real concerns and some stalls. Will buy if you handle all three with patience and skill.",
      successCriteria: ["Handle each objection with Acknowledge-Clarify-Reframe", "Work the payment levers", "Involve the husband (call or address the real concern)", "Use urgency to overcome the final stall"],
    }
  },

  {
    id: 7,
    title: "Closing Techniques & Asking for the Sale",
    subtitle: "Module 7 · Beginner",
    icon: "🔑",
    hasQuiz: true,
    hasRoleplay: true,
    pointsAvailable: 275,
    lesson: `# Closing Techniques & Asking for the Sale

## Why Most Reps Never Ask for the Sale

You've done everything right — rapport, discovery, presentation, objections handled. But the deal doesn't close.

**Why?** Because you never asked.

Most reps hope the customer will just say "I'll take it" without being asked. But buying a car is a big decision. Most people need to be ASKED.

**If you don't ask for the sale, someone else will.**

---

## The Mindset Shift

If you think closing is "pressuring someone to buy," you'll never be good at it.

Here's the reframe: **Closing is helping someone make a decision they already want to make.**

They walked onto your lot. They test drove the car. They told you about their problems. They're here because they NEED a solution. Your job is to help them commit today.

---

## Buying Signals: When to Close

Don't close randomly. Close when they show buying signals.

**Verbal signals:**
- "I really like this one."
- "What kind of payment are we looking at?"
- "When could I pick it up?"
- "Does this come in [other color]?"

**Physical signals:**
- Smiling and relaxed
- Asking detailed questions
- Picturing themselves in the car ("Where would the car seat go?")
- Lingering — not in a hurry to leave

**When you see 2-3 signals, it's time to close.**

---

## The 6 Closing Techniques

**CLOSE #1: THE ASSUMPTIVE CLOSE**
Act like the sale is done. Don't ask IF — assume and handle logistics.

"Alright, let's get the paperwork started. How are we spelling your last name?"

---

**CLOSE #2: THE ALTERNATIVE CLOSE**
Give two options — both result in a sale.

"Do you want to put $2,000 down or $3,000 to lower the payment?"
"Are we going with the 60-month or 72-month term?"

---

**CLOSE #3: THE URGENCY CLOSE**
Frame NOW as the best time to act.

"This vehicle just came in and we've had a lot of interest. If this is the one, we should move on it today."

---

**CLOSE #4: THE PUPPY DOG CLOSE**
Let them experience ownership before committing.

"Tell you what — let's do the paperwork and you can take it for the weekend. If it doesn't work out, bring it back. But I think once you're driving it, you'll love it."

---

**CLOSE #5: THE SUMMARY CLOSE**
Recap everything they wanted, show this vehicle checks every box, then ask.

"You said you needed reliability, safety for your family, good cargo space, and under $500/month. This checks all those boxes, right? Let's get you in it."

---

**CLOSE #6: THE TRANSITION CLOSE**
Bridge from the presentation to sitting down with numbers.

"Alright, let's go handle the easy part — the numbers. That's the easy part because it's just math. My job was to find you the right car, and we did that. Now the math will determine the deal. Let's go take a look."

---

## Trial Closes: Testing the Waters

A trial close gauges their interest without fully committing to the close.

- "So what do you think? Does this feel like what you were looking for?"
- "If we could make the numbers work, is this the one?"
- "On a scale of 1-10, where are you at with this vehicle?"

**If they say YES → Full close.**
**If they hesitate → Address remaining concerns, then close again.**

---

## The Biggest Mistake

Most reps end with:
- "Let me know if you're interested."
- "Think it over and call me."
- "No pressure — take your time."

That's not closing. That's hoping.

**Instead, ASK:**
- "Let's do this. Let me get the paperwork started."
- "This is the one, right? Let's get you in it."
- "Perfect. Let's go inside and finalize everything."

---

## Handling "Let Me Sleep On It"

**Acknowledge:** "I get it. It's a big decision."

**Clarify:** "Is there something specific you're unsure about, or do you just want to think it over?"

**Reframe:** "What changes overnight? You've driven it, you love it, it fits your needs. If you sleep on it and come back tomorrow, this might be gone. Let's take care of it today."`,

    quiz: [
      { id: "q7_1", question: "What's the biggest reason most deals don't close?", options: ["The customer wasn't serious", "The rep never actually asked for the sale", "The price was too high", "The vehicle wasn't right"], correct: 1, explanation: "Most reps do everything right then end with 'let me know if you're interested.' That's hoping, not closing. Ask for the sale." },
      { id: "q7_2", question: "Which of these is a verbal buying signal?", options: ["'I need to think about it.'", "'What kind of payment are we looking at?'", "'I'm just looking.'", "'I want to shop around.'"], correct: 1, explanation: "Asking about payment means they're mentally running the numbers — they're close to a decision. Close now." },
      { id: "q7_3", question: "What is the Transition Close?", options: ["Moving to a different vehicle", "Bridging from the presentation to discussing numbers by framing it as 'the easy part — just math'", "Transitioning to a new customer", "Closing at the end of the month"], correct: 1, explanation: "'Let's go handle the easy part — the numbers. My job was to find you the right car, and we did that.' Removes fear from the finance conversation." },
      { id: "q7_4", question: "What is the Alternative Close?", options: ["Showing them a different vehicle", "Giving two options where both result in a sale", "Offering an alternative discount", "Getting an alternative opinion from the manager"], correct: 1, explanation: "'Do you want to put $2K or $3K down?' — they're not deciding WHETHER to buy, they're deciding HOW. Both paths close." },
      { id: "q7_5", question: "What is a trial close?", options: ["A test drive", "A question that gauges their readiness without fully committing to the close", "A practice roleplay", "A discount offer"], correct: 1, explanation: "Trial closes reveal where the customer is: 'If we make the numbers work, is this the one?' If yes, go to the full close." },
      { id: "q7_6", question: "When should you attempt the full close?", options: ["Immediately when they walk in", "When they show 2-3 buying signals", "Never — let them decide on their own", "Only after offering a discount"], correct: 1, explanation: "Buying signals tell you they're ready. When you see 2-3 signals, stop presenting and start closing." },
      { id: "q7_7", question: "A customer says 'Let me sleep on it.' What should you do?", options: ["Say 'Of course, take your time' and schedule follow-up", "Acknowledge, clarify what's uncertain, and create urgency around the real cost of waiting", "Offer a big discount", "Get your manager immediately"], correct: 1, explanation: "Don't accept the stall. 'What changes overnight?' makes them realize the decision doesn't get easier by waiting." },
      { id: "q7_8", question: "Which phrase is an Assumptive Close?", options: ["'Do you want to buy this?'", "'Let's get the paperwork started. How do we spell your last name?'", "'Think it over and let me know.'", "'Are you interested?'"], correct: 1, explanation: "Assumptive closes skip 'do you want to' and jump to logistics — treating the sale as already decided." },
    ],
    roleplayScenario: {
      title: "The Ready Buyer (Just Ask)",
      setup: "After the test drive, the customer is smiling, asking about payment options, and saying 'I really love this one.' They're showing clear buying signals but haven't said 'I'll take it.'",
      prospectPersonality: "Ready to buy. Just needs to be asked confidently. Will respond well to an assumptive close. Will cool off if you keep presenting instead of closing.",
      successCriteria: ["Recognize the buying signals", "Stop presenting and start closing", "Use an Assumptive or Summary close", "Ask for the sale confidently", "Move to paperwork"],
    }
  },

  {
    id: 8,
    title: "Negotiation & Holding Gross",
    subtitle: "Module 8 · Beginner",
    icon: "💼",
    hasQuiz: true,
    hasRoleplay: true,
    pointsAvailable: 275,
    lesson: `# Negotiation & Holding Gross

## The Truth About Negotiation

Most reps think negotiation is about "meeting in the middle." That's how you lose money on every deal.

Here's the reality: **Negotiation is about value, not price. Your job is to hold gross while making the customer feel like they won.**

Every dollar you give away without getting something in return is a dollar you didn't earn.

---

## When to Present Numbers

**Never present numbers until:**
1. They've test-driven the vehicle
2. They've confirmed it solves their needs
3. They've shown buying signals
4. You've built value

**If they ask about price early:**
"Great question — let me make sure this is the right vehicle first. Let's take it for a drive, then we'll go over everything."

---

## The First Pencil: Your Opening Offer

Your first pencil should be STRONG. Don't lead with your best offer — leave room to negotiate.

**How to present it:**
"Alright, here's where we're at. With [trade-in] for your trade and [down payment], your payment comes out to [amount] per month for 60 months."

**Then STOP TALKING.** The first person to speak loses.

---

## The Two-Word Bump System

After presenting numbers and they respond with what they want — use these two phrases automatically. Every time.

**Bump 1 — Payment:**
Customer: "I need to be at $450 a month."
You: **"Up to?"**
Customer: "Up to $500."

**Bump 2 — Down Payment:**
You: "How much are you putting down?"
Customer: "$3,000."
You: **"Not to exceed?"**
Customer: "Not to exceed $4,500."

**Now you have a range:** $450-$500 payment, $3,000-$4,500 down.

That's a completely different deal to take to the manager — and the customer set the range themselves.

---

## The Trading System: Never Give, Always Trade

Every concession should GET SOMETHING IN RETURN.

**Weak:** Customer asks for $1,000 off → You give it.

**Strong:** "If I can get you closer to that number, are you ready to move forward today?"

**More examples:**
- "If I can get you to $450, can you put $2,000 down instead of $1,000?"
- "If I can get you $500 more on your trade, does that close the gap? Because I need you ready to move forward today."

**The pattern:** "If I do X, will you do Y?"

---

## Handling "I Can Get It Cheaper Online"

**Acknowledge:** "I hear you. Online prices look great."

**Clarify:** "Are you comparing apples to apples? Same year, miles, trim, condition?"

**Reframe:** "Here's what you're getting here that you don't get online: a vehicle you've test-driven and inspected, a dealership that backs it, and someone who's going to take care of you if anything comes up. Is saving $500 worth that risk?"

---

## The Manager Turn

When you need to involve your manager:

**Before you go:** "Let me talk to my manager and see what we can do. If I can get you closer to your number, are you ready to move forward today?"

**Why this works:** Creates the perception of effort — even if the answer was already yes, they feel like you fought for them.

---

## Common Negotiation Mistakes

❌ Giving discounts without trading
❌ Leading with your best offer
❌ Talking after presenting numbers
❌ Being afraid to ask for commitment
❌ Getting emotional — stay calm, it's a game`,

    quiz: [
      { id: "q8_1", question: "When should you present numbers to a customer?", options: ["Immediately when they walk in", "After they've test-driven, confirmed fit, and shown buying signals", "Before the test drive", "Only if they ask"], correct: 1, explanation: "Present numbers only after value is built. Early price discussions mean you're selling on price, not value." },
      { id: "q8_2", question: "After presenting the first pencil, what should you do?", options: ["Keep talking to fill silence", "Immediately offer a discount", "Stop talking and let them respond first", "Leave the room"], correct: 2, explanation: "The first person to speak after presenting numbers loses. Silence creates pressure — let them break it." },
      { id: "q8_3", question: "A customer says 'I need to be at $450 a month.' What do you say immediately?", options: ["'Okay, I'll take that to my manager.'", "'Up to?'", "'That's not possible.'", "'How about $475?'"], correct: 1, explanation: "'Up to?' gets them to voluntarily expand their range. They set $450-$500 themselves — you never asked for more." },
      { id: "q8_4", question: "A customer says they'll put down $3,000. What do you say immediately?", options: ["'That's not enough.'", "'Not to exceed?'", "'Can you do more?'", "'Perfect, let's go.'"], correct: 1, explanation: "'Not to exceed?' gets them to set a higher ceiling on their down payment — more flexibility for structuring the deal." },
      { id: "q8_5", question: "What does 'Never give, always trade' mean?", options: ["Never offer discounts", "Every concession you make should get a commitment or something in return", "Trade-ins are required", "You should always trade vehicles"], correct: 1, explanation: "'If I do X, will you do Y?' — every concession gets a conditional commitment. Free discounts train customers to keep asking." },
      { id: "q8_6", question: "A customer says 'I can get it cheaper online.' What's the best approach?", options: ["Match the online price immediately", "Acknowledge, clarify if it's truly comparable, then reframe around value and service", "Tell them to go buy it online", "Argue that online prices are fake"], correct: 1, explanation: "Often online prices aren't apples-to-apples. And even when they are, service, accountability, and peace of mind have real value." },
      { id: "q8_7", question: "What is the purpose of the Two-Word Bump System?", options: ["To confuse the customer", "To get the customer to voluntarily set a payment and down payment range you can work with", "To lower the price", "To waste time"], correct: 1, explanation: "'Up to?' and 'Not to exceed?' expand the customer's stated range — they set the ceiling themselves without pressure." },
      { id: "q8_8", question: "Why should your first pencil be strong (not your best offer)?", options: ["To rip off the customer", "To leave room for natural negotiation while protecting gross", "To confuse the customer", "There's no reason — always give your best first"], correct: 1, explanation: "A strong first pencil anchors the negotiation higher. Every concession from there feels like a win for them while protecting your gross." },
    ],
    roleplayScenario: {
      title: "The Two-Word Bumps in Action",
      setup: "You've presented numbers. Payment is $580/month. Customer says 'I need to be at $500 a month and I have $2,500 to put down.' Practice the Two-Word Bump System immediately.",
      prospectPersonality: "Has flexibility on both payment and down payment but won't volunteer it unless asked. Ready to buy if numbers come together. Responds naturally to the two-word prompts.",
      successCriteria: ["Say 'Up to?' immediately after they give payment", "Say 'Not to exceed?' immediately after they give down payment", "Get expanded ranges on both", "Take the full range to the manager", "Close when numbers come together"],
    }
  },

  {
    id: 9,
    title: "Follow-Up Systems & Getting Referrals",
    subtitle: "Module 9 · Beginner",
    icon: "🔄",
    hasQuiz: true,
    hasRoleplay: true,
    pointsAvailable: 275,
    lesson: `# Follow-Up Systems & Getting Referrals

## Why Most Sales Are Lost After the First Contact

Here's the stat: **80% of sales happen between the 5th and 12th contact.** But most reps give up after 1-2 attempts.

You've worked hard to generate the lead, build rapport, present, and handle objections. If they don't buy today — most reps let them slip away. That's leaving money on the table.

---

## The Follow-Up Mindset: Persistence Without Annoyance

**Persistent (Good):**
- Providing value in every touchpoint
- Spacing follow-ups appropriately
- Giving them a reason to respond

**Annoying (Bad):**
- "Just checking in" with no value
- Multiple calls/texts in one day
- Being pushy or desperate

**The rule:** Every follow-up must provide value or create urgency. Never reach out just to "check in."

---

## The 3-7-30 Follow-Up System

**DAY 3: First Follow-Up (The Reminder)**
Create urgency and remind them you're here.

Text: *"Hey [Name], it's [Your Name] from [Dealership]. The [vehicle] you looked at is still here but we've had a few people ask about it. If you're still interested, let's lock it in. When can you come back in?"*

---

**DAY 7: Second Follow-Up (The Value Add)**
Provide something useful — not just "checking in."

Text: *"Hey [Name], I was thinking about what you said about needing [their need]. I found another option that might fit even better. Want me to send info or set up a time to check it out?"*

---

**DAY 30: Third Follow-Up (The Long Game)**
One final attempt. Give them an easy out AND plant a referral seed.

Text: *"Hey [Name], just wanted to check — did you end up finding something, or are you still looking? If you already found something, congrats! Either way, if you know anyone else looking, I'd appreciate the referral."*

---

## The 48-Hour Rule: Post-Sale Follow-Up

The sale doesn't end when they drive off the lot. The first 48 hours determine if they become a repeat customer.

**Within 24 Hours:**
*"Hey [Name]! Congrats again on the new [vehicle]. How's it driving? Let me know if you have any questions — I'm here."*

**At 48 Hours:**
*"[Name], just wanted to check in. Everything good with the [vehicle]? Any questions about features or anything?"*

---

## Asking for Referrals Without Feeling Awkward

Most reps never ask for referrals because they feel like they're imposing.

Here's the reframe: **If you did a great job and they're happy, you're not imposing. You're offering to help their friends the same way.**

**The 3-Part Referral Ask:**
1. **Confirm they're happy:** "You're loving the [vehicle], right?"
2. **Explain why referrals matter:** "Most of my business comes from happy customers like you."
3. **Make it easy:** "Who do you know that might be looking? I'll take great care of them."

**Week 1 after delivery — the perfect time:**
*"[Name], I'm so glad you're loving it. Most of my business comes from referrals from happy customers like you. Do you know anyone in the market? I'll take care of them the same way I took care of you."*

---

## Staying Top-of-Mind Long Term

Don't just follow up on active leads. Stay in touch with past customers.

**Every 3-6 Months:**
*"Hey [Name], hope you and the family are doing well! How's the [vehicle] treating you? If you ever need anything or know someone looking, I'm here."*

Most customers buy a new car every 3-5 years. If you stay in touch, you'll be their first call when they're ready.

---

## Building Your Follow-Up System

You can't manually remember to follow up with 50+ leads. You need a system:

- **CRM:** Most dealerships have one. Use it. Set Day 3, Day 7, and Day 30 reminders.
- **Phone Calendar:** Set alerts for every lead if no CRM.
- **Spreadsheet:** Track: Name, Date of Contact, Last Follow-Up, Next Follow-Up, Notes.

**Whatever system you use — USE IT. Consistency beats perfection.**

---

## Common Follow-Up Mistakes

❌ "Just checking in" — no value, they'll ignore it
❌ Waiting too long — 2 weeks is too late for Day 3
❌ Being too aggressive — 5 texts in 2 days
❌ Giving up after 1-2 attempts
❌ Never asking for referrals`,

    quiz: [
      { id: "q9_1", question: "What percentage of sales happen between the 5th and 12th contact?", options: ["20%", "50%", "80%", "100%"], correct: 2, explanation: "80% of sales require 5+ touchpoints. Most reps give up at 1-2. Persistence — with value — wins." },
      { id: "q9_2", question: "What is the 3-7-30 follow-up system?", options: ["Follow up 3 times in 30 days randomly", "Follow up on Day 3, Day 7, and Day 30 with specific purposes", "Wait 30 days before following up", "Follow up 3 times per week for 7 weeks"], correct: 1, explanation: "Day 3: urgency reminder. Day 7: value add. Day 30: easy out + referral seed. Each touchpoint has a purpose." },
      { id: "q9_3", question: "What should NEVER be the reason for a follow-up?", options: ["To provide something useful", "To create urgency", "To 'just check in' with no value", "To offer a new option"], correct: 2, explanation: "'Just checking in' provides no value and signals desperation. Every touchpoint needs a reason — value OR urgency." },
      { id: "q9_4", question: "When is the best time to ask for referrals after a customer buys?", options: ["Immediately when they sign paperwork", "After they've had the car about a week and are happy", "After 6 months", "Never — it's too awkward"], correct: 1, explanation: "After a week they've had time to fall in love with the vehicle. Excitement is still high. Ask while enthusiasm is peak." },
      { id: "q9_5", question: "What is the 3-Part Referral Ask?", options: ["Ask, beg, plead", "Confirm they're happy, explain why referrals matter, make it easy", "Offer money, pressure them, follow up repeatedly", "Just say 'know anyone?'"], correct: 1, explanation: "Confirm satisfaction → explain your business runs on referrals → make the action simple ('who do you know?'). Natural and effective." },
      { id: "q9_6", question: "Why do most reps never get referrals?", options: ["Their customers aren't happy", "They never ask", "Referrals don't work in auto sales", "It's against dealership policy"], correct: 1, explanation: "Happy customers refer — but they won't think to do it unless you ASK. The ask is everything." },
      { id: "q9_7", question: "What should you do within 24 hours after a customer takes delivery?", options: ["Nothing — the sale is done", "Send a thank you and check how the vehicle is driving", "Ask for referrals immediately", "Try to sell them an extended warranty"], correct: 1, explanation: "The 24-hour check-in shows you care beyond the commission. It catches buyer's remorse early and starts the relationship." },
      { id: "q9_8", question: "How often should you check in with past customers long-term?", options: ["Every week", "Every 3-6 months", "Never — they'll call if they need something", "Once a year only"], correct: 1, explanation: "Every 3-6 months keeps you top-of-mind without being annoying. Most people buy every 3-5 years — be their first call." },
    ],
    roleplayScenario: {
      title: "The Day 7 Follow-Up + Referral Ask",
      setup: "A customer bought from you a week ago. They mentioned their neighbor was also looking for a vehicle. You're calling to check in and ask for the referral.",
      prospectPersonality: "Happy with the vehicle. Mentioned the neighbor casually — didn't think much of it. Will give you the referral if the ask feels natural and not pushy.",
      successCriteria: ["Check in genuinely before asking for anything", "Confirm they're happy with the vehicle", "Use the 3-Part Referral Ask", "Get the neighbor's name and situation", "Set a clear next step for reaching the neighbor"],
    }
  },
];

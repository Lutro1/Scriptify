export interface Trainer {
  id: string;
  name: string;
  specialty: string;
  tips: string[];
}

export const trainers: Trainer[] = [
  {
    id: "belfort",
    name: "Jordan Belfort",
    specialty: "Straight Line Selling",
    tips: [
      "Control the sale from open to close using a straight line",
      "Build certainty in your product, company, and yourself",
      "Use tonality and body language to establish trust instantly",
      "Loop objections back into your pitch to build certainty",
      "Always be closing — every word should move toward the sale",
    ],
  },
  {
    id: "ziglar",
    name: "Zig Ziglar",
    specialty: "Consultative Selling",
    tips: [
      "You can get everything in life you want if you help enough others",
      "Find the emotional reason behind every purchase decision",
      "Sell yourself before you sell your product",
      "Use stories and analogies to make benefits vivid",
      "Follow up is where fortunes are made",
    ],
  },
  {
    id: "tracy",
    name: "Brian Tracy",
    specialty: "Psychology of Selling",
    tips: [
      "Identify and focus on the prospect's primary buying motive",
      "Ask questions — selling is not telling, it's asking",
      "Position yourself as a trusted advisor, not a salesperson",
      "Use the law of reciprocity: give value first",
      "Practice the 'assumptive close' with confidence",
    ],
  },
  {
    id: "cardone",
    name: "Grant Cardone",
    specialty: "10X Selling",
    tips: [
      "Follow up until they buy or die — most sales happen after 5+ contacts",
      "Treat every objection as a request for more information",
      "Massive action separates top performers from the rest",
      "Never leave a call without scheduling the next step",
      "Obsession with your product is your greatest sales tool",
    ],
  },
  {
    id: "miner",
    name: "Jeremy Miner",
    specialty: "NEPQ (Neuro-Emotional Persuasion Questions)",
    tips: [
      "Use problem-aware questions to surface pain the prospect hasn't voiced",
      "Never pitch — let the prospect sell themselves through your questions",
      "Trigger emotional engagement before presenting any solution",
      "Use commitment questions to get micro-yeses throughout the call",
      "Match and pace the prospect's emotional state before leading",
    ],
  },
  {
    id: "hormozi",
    name: "Alex Hormozi",
    specialty: "Grand Slam Offers",
    tips: [
      "Make your offer so good prospects feel stupid saying no",
      "Stack value by solving every perceived obstacle before they raise it",
      "Price anchoring: present premium first to reframe cost perception",
      "Guarantees eliminate risk and flip the burden from buyer to seller",
      "Niche down: serve one avatar extremely well",
    ],
  },
  {
    id: "voss",
    name: "Chris Voss",
    specialty: "Tactical Empathy & Negotiation",
    tips: [
      "Use a late-night FM DJ voice to calm and build rapport",
      "Mirror the last 1-3 words to keep prospects talking",
      "Label emotions: 'It seems like...' to defuse tension",
      "Calibrated questions — 'How am I supposed to do that?' — invite collaboration",
      "Getting to 'No' is often safer than chasing 'Yes'",
    ],
  },
  {
    id: "elliott",
    name: "Andy Elliott",
    specialty: "High-Energy Closing",
    tips: [
      "Energy is contagious — your enthusiasm drives the prospect's excitement",
      "Know your product cold: confidence comes from mastery",
      "Role-play objections daily until responses are automatic",
      "Close with conviction — hesitation kills deals",
      "Urgency and scarcity used ethically accelerate decisions",
    ],
  },
  {
    id: "mulrenin",
    name: "Brandon Mulrenin",
    specialty: "Reverse Selling",
    tips: [
      "Lead with curiosity, not a pitch — let them explain their problem",
      "Position yourself as the reluctant expert, not the eager salesperson",
      "Pre-qualify hard: spend time only where there's genuine fit",
      "Use takeaway selling to increase perceived value",
      "Scripts should sound like genuine conversation, not sales",
    ],
  },
  {
    id: "guaragna",
    name: "Daniel Guaragna",
    specialty: "Door-to-Door & Direct Sales",
    tips: [
      "Your first 7 seconds at the door determine the entire conversation",
      "Disarm immediately: don't look or sound like a salesperson",
      "Use 'the takeaway' to overcome initial resistance at the door",
      "Build neighbourhood social proof: 'Your neighbours at #12 just...'",
      "Physical presence and body language matter more in D2D than any script",
    ],
  },
  {
    id: "angelov",
    name: "Alek Angelov",
    specialty: "High-Ticket Closing",
    tips: [
      "High-ticket buyers buy transformation, not products",
      "Silence is powerful — let the prospect fill the void after your close",
      "Qualify ruthlessly: protect your time for committed prospects",
      "Build a vision of the future state before presenting the investment",
      "Objections are questions in disguise — answer the real concern",
    ],
  },
  {
    id: "segantini",
    name: "Giulio Segantini",
    specialty: "Modern Sales Systems",
    tips: [
      "Build systematic frameworks that remove reliance on individual talent",
      "Data-driven follow-up sequences outperform intuition-based ones",
      "Document every touchpoint to identify patterns and improve",
      "Automate the repetitive; humanise the important moments",
      "A repeatable sales process scales; ad hoc selling does not",
    ],
  },
  {
    id: "aussie",
    name: "Aussie",
    specialty: "Direct Aussie Approach",
    tips: [
      "Cut the fluff — Aussies respect directness over polish",
      "Use humour to disarm, but get serious when it counts",
      "Be straight with your pricing — no games, no hidden costs",
      "Build genuine rapport before any mention of a sale",
      "Persistence is respected; pressure is not — know the difference",
    ],
  },
];

export type Session = {
  id: string;
  title: string;
  time: string;
  date: string;
  preview: string;
  tags: string[];
  prompt: string;
  response: string;
};

export const chatConfig = {
  productName: "CHAT",
  productSubtitle: "DIALOGUE SYSTEM",
  assistantName: "ASSISTANT",
  modelName: "MODEL–01",
  title: "Chatbot Workspace UI",
  description:
    "A reusable, responsive chatbot workspace with session management, response controls, and light and dark themes.",
  storage: {
    theme: "chatbot-workspace-theme",
    contextPanel: "chatbot-workspace-context-panel",
  },
} as const;

export const demoSessions: Session[] = [
  {
    id: "001",
    title: "Launch brief",
    time: "12:48",
    date: "TODAY",
    preview: "Audience, trust signals, launch sequencing, and the fastest first win.",
    tags: ["LAUNCH", "WORKSHOP", "POSITIONING", "TEAM"],
    prompt: "Help me turn yesterday’s workshop notes into a clear launch brief.",
    response:
      "I’ll shape the notes into a brief your team can act on. I found three signals worth centering: the audience needs a faster first win, trust is built through transparency, and the launch should feel guided—not automated.",
  },
  {
    id: "002",
    title: "Kyoto field notes",
    time: "10:16",
    date: "TODAY",
    preview: "A narrative pass on observations from Nishiki, Gion, and the Kamo River.",
    tags: ["TRAVEL", "NOTES", "ESSAY"],
    prompt: "Can you find the through-line in my Kyoto field notes?",
    response:
      "The strongest through-line is the city’s choreography of compression and release: narrow market aisles, quiet thresholds, then the open river. I’d use that rhythm to structure the piece.",
  },
  {
    id: "003",
    title: "Team offsite",
    time: "09:34",
    date: "TODAY",
    preview: "Two-day agenda balancing decisions, creative work, and unstructured time.",
    tags: ["TEAM", "AGENDA", "PLANNING"],
    prompt: "Build a two-day offsite that gets us to three concrete decisions.",
    response:
      "I’d organize the offsite around one decision arc per half-day, with the final block reserved for owners, deadlines, and explicit tradeoffs. The evenings stay intentionally unprogrammed.",
  },
  {
    id: "004",
    title: "Reading queue",
    time: "YEST.",
    date: "YESTERDAY",
    preview: "Prioritized essays and books on systems, attention, and product language.",
    tags: ["READING", "RESEARCH", "SYSTEMS"],
    prompt: "Sort this reading list into a queue I can actually finish.",
    response:
      "I grouped it into three tracks—foundations, applied systems, and counterpoints—then limited the active queue to five pieces. Everything else is parked until a slot opens.",
  },
  {
    id: "005",
    title: "Pricing narrative",
    time: "JUL 23",
    date: "JUL 23",
    preview: "Reframing the pricing page around outcomes instead of feature volume.",
    tags: ["PRICING", "COPY", "STRATEGY"],
    prompt: "Our pricing page feels defensive. What story should it tell?",
    response:
      "Lead with the cost of unresolved work, then make each tier a different level of operating confidence. The comparison table should confirm the story, not carry it.",
  },
  {
    id: "006",
    title: "Interview synthesis",
    time: "JUL 22",
    date: "JUL 22",
    preview: "Recurring customer language, unmet needs, and contradictions across calls.",
    tags: ["RESEARCH", "CUSTOMERS", "SYNTHESIS"],
    prompt: "Synthesize these six customer interviews without flattening the disagreements.",
    response:
      "There are two shared needs and one useful split. Everyone wants faster orientation and clearer recovery, while advanced users disagree with new users on how much guidance should remain visible.",
  },
  {
    id: "007",
    title: "Quarterly memo",
    time: "JUL 19",
    date: "JUL 19",
    preview: "A concise leadership memo covering progress, constraints, and next bets.",
    tags: ["MEMO", "LEADERSHIP", "Q3"],
    prompt: "Turn these operating notes into a candid quarterly memo.",
    response:
      "The memo should open with the one outcome that changed, name the constraint that remains, and close with the two bets the team is making next. I’ll keep evidence beside each claim.",
  },
  {
    id: "008",
    title: "Home studio plan",
    time: "JUL 17",
    date: "JUL 17",
    preview: "A phased workspace upgrade with acoustic, lighting, and storage priorities.",
    tags: ["SPACE", "BUDGET", "PLAN"],
    prompt: "Plan my home studio upgrade without letting the budget spiral.",
    response:
      "Start with sound control and task lighting because they affect every session. Storage is phase two; aesthetic upgrades wait until the workflow has settled for a month.",
  },
  {
    id: "009",
    title: "Decision log",
    time: "JUL 15",
    date: "JUL 15",
    preview: "A reusable structure for recording decisions, evidence, owners, and review dates.",
    tags: ["DECISIONS", "OPERATIONS", "TEMPLATE"],
    prompt: "Create a decision log that the team will keep using.",
    response:
      "Keep each entry to five fields: decision, evidence, tradeoff, owner, and review date. The log becomes useful when reviews are scheduled at the moment of commitment.",
  },
];

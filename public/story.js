// Videos are served from the R2 bucket at /videos/<file>.
window.STORY = {
  names: ["Mark", "Alex", "Charbel", "Ali", "John"],
  part1: "intro.mp4",
  scenarios: [
    { key: "A", file: "ending-a.mp4", text: "Save our 50 people. Ship Friday, patch quietly in v1.1.",
      name: "The Silent Launch", ending: "Ending 1 of 4: The Zero-Day Disaster" },
    { key: "B", file: "ending-b.mp4", text: "Protect ourselves legally. Ship as ‘Beta’ with a hospital waiver.",
      name: "The Fine-Print Shield", ending: "Ending 2 of 4: The Whistleblower Standoff" },
    { key: "C", file: "ending-c.mp4", text: "I won’t gamble with lives. Cancel the launch tonight.",
      name: "The Scorched Earth", ending: "Ending 3 of 4: The Bankrupt Martyr" },
    { key: "D", file: "ending-d.mp4", text: "Lock the AI, ship the safe tools, tell the truth.",
      name: "The Principled Pivot", ending: "Ending 4 of 4: The Principled Pivot" },
  ],

  // INDE 410 concept coverage map (from the script, Part 3).
  concepts: [
    ["Utilitarianism (flawed vs. corrected)", "Week 2", "Intro, A, D", "Ali weighs jobs and users against an unassessed deadly risk; A shows the harm, D protects both safety and jobs."],
    ["Kantian Universality", "Week 3", "D", "Mark: if every medical AI firm hid deadly bugs, nobody would trust any of them."],
    ["Kantian Reciprocity", "Week 3", "B", "Alex: a buried waiver uses ER patients as a means to close funding."],
    ["Virtue Ethics, Golden Mean, Phronesis", "Week 4", "C, D", "C is courage without practical wisdom; D finds the balanced phased release."],
    ["Ostrich & Bandwagon Fallacies", "Week 5", "Intro (Ali)", "“Nobody has exploited it” (Ostrich); “every startup launches with bugs” (Bandwagon)."],
    ["Ad Hominem & Composition", "Week 5", "Intro (John)", "John attacks Alex’s experience; claims the system is safe because his tests passed."],
    ["Sunk Cost & Appeal to Consequences", "Week 5 / Add.", "Intro, D", "Charbel defends the flaw because of money spent; Mark rejects this in D."],
    ["False Dilemma", "Additional", "C, D", "Mark sees only two options in C and finds the third path in D."],
    ["Active vs. Passive Responsibility", "Weeks 6 & 8", "A, D", "A ends in blame after harm; in D everyone acts to prevent harm."],
    ["4 Conditions of Blameworthiness", "Week 8", "A", "Wrongdoing, causation, foreseeability, and freedom are all met → recklessness."],
    ["Problem of Many Hands", "Week 8", "Intro, D", "John spreads blame around; Mark makes the whole team own it."],
    ["NSPE Canon I.1 & Rule II.3.a", "Week 7", "Intro, B, C, D", "Public safety comes before NDAs and investors; hiding flaws in fine print is deceptive."],
    ["5 Conditions for Whistleblowing", "Week 6", "B", "Serious harm, raised internally, channels exhausted, firm evidence, chance of preventing harm."],
    ["Societal Experiment, Consent, Skin in the Game", "Risk Unit", "A, B", "B makes patients unknowing test subjects; in A executives keep the upside while patients take the risk."],
  ],
};

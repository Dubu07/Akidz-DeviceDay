export const TEAMS = {
  yellow: {
    id: "yellow",
    name: "Yellow",
    age: "7 years",
    color: "#E8AD37",
    symbol: "star",
  },
  blue: {
    id: "blue",
    name: "Blue",
    age: "8–9 years",
    color: "#3989B7",
    symbol: "circle",
  },
  red: {
    id: "red",
    name: "Red",
    age: "10 years",
    color: "#D65E4A",
    symbol: "heart",
  },
  green: {
    id: "green",
    name: "Green",
    age: "11–12 years",
    color: "#40826C",
    symbol: "leaf",
  },
};
export const CHAPTERS = [
  {
    id: 1,
    label: "React",
    title: "How much do we notice?",
    minutes: 7,
    word: "Notice",
  },
  {
    id: 2,
    label: "Experience",
    title: "The gifts we almost miss",
    minutes: 12,
    word: "Appreciate",
  },
  {
    id: 3,
    label: "Discover",
    title: "The one who came back",
    minutes: 11,
    word: "Discover",
  },
  {
    id: 4,
    label: "Apply",
    title: "Turn thanks into action",
    minutes: 10,
    word: "Practise",
  },
  {
    id: 5,
    label: "Unite",
    title: "Four voices. Grateful hearts.",
    minutes: 8,
    word: "Unite",
  },
];
const image = "/assets/gratitude-garden.svg";
export const thankfulnessSession = {
  id: "thankfulness-storybook-v1",
  theme: "Thankfulness",
  edition: "Storybook edition",
  subtitle: "Notice the good. Give thanks. Pass kindness on.",
  duration: "45–60 minutes",
  bigIdea:
    "Thankfulness notices God’s gifts, appreciates others, and turns gratitude into action.",
  mainVerse: "1 Thessalonians 5:18",
  maxScore: 50,
  chapters: CHAPTERS,
  activities: [
    {
      id: "welcome",
      chapter: 1,
      type: "info",
      title: "Good things are growing.",
      body: "A kind word. A shared meal. Someone who helps. Today, we’ll notice gifts we sometimes walk straight past.",
      question: "What is one small thing you are thankful for today?",
      image,
      cue: "Turn to someone in your team. Share one idea.",
      minutes: 2,
      hostNotes:
        "Welcome all four teams. Invite quick spoken answers. We discuss together; the teacher sends one team response. Thoughtfulness matters more than speed. Warm-up choices have no points. Keep examples general rather than comparing possessions.",
    },
    {
      id: "gift",
      chapter: 1,
      type: "vote",
      title: "More than a present.",
      body: "A friend makes you a birthday card. It is not the present you hoped for, but they spent time making it just for you.",
      question: "What would you do?",
      image,
      choices: [
        "Thank them for their care",
        "Complain about the present",
        "I’m not sure yet",
      ],
      correctChoice: "Thank them for their care",
      cue: "Hear one reason from each child before choosing.",
      minutes: 2,
      revealText:
        "A gift’s value is more than its price. We can notice the time, thought and care someone gives.",
      hostNotes:
        "Ask what the friend gave besides a card. Treat uncertainty as an invitation to discuss. We can appreciate someone’s care while honestly feeling disappointed. This warm-up is unscored.",
    },
    {
      id: "rainy-day",
      chapter: 1,
      type: "vote",
      title: "Can a rainy day have gifts?",
      body: "Rain cancels your outdoor game. You feel disappointed, and a friend invites you to play indoors.",
      question: "Can you be disappointed and thankful?",
      image,
      choices: [
        "Yes, both feelings can be real",
        "No, I must pretend to be happy",
        "I’m not sure yet",
      ],
      correctChoice: "Yes, both feelings can be real",
      cue: "Name the disappointment. Then notice one good thing.",
      minutes: 3,
      revealText:
        "Thankfulness does not hide hard feelings. We can be sad about the rain and grateful for a caring friend.",
      hostNotes:
        "Make space for honest feelings. Thankfulness never means calling harm good, keeping quiet about a problem, or pretending everything is fine. This warm-up is unscored.",
    },
    {
      id: "lunch",
      chapter: 2,
      type: "vote-reason",
      title: "The lunch we almost missed.",
      body: "Kai opens a packed lunch and sighs, “This again?” Noah notices that someone got up early to prepare it.",
      question: "How could Kai respond with thankfulness?",
      image: "/assets/everyday-thanks.svg",
      choices: [
        "Notice the effort and say thank you",
        "Complain that someone else has more",
        "Ignore the person who prepared it",
      ],
      reasonPrompt:
        "What care went into the lunch? How could Kai show appreciation?",
      manualPoints: 10,
      minutes: 5,
      cue: "Think beyond the lunchbox. Who helped make it possible?",
      revealText:
        "Kai can notice the effort, say a specific thank you, and help wash the lunchbox later. Gratitude grows when we look beyond comparisons.",
      hostNotes:
        "5 points: an appreciative choice with a simple reason. 10: names someone’s effort and a practical response. Accept spoken reasoning transcribed by the teacher. Keep this fictional; do not compare children’s food or possessions. Dietary needs and unsafe food should still be raised with an adult.",
    },
    {
      id: "overlooked",
      chapter: 2,
      type: "text",
      title: "Who helped behind the scenes?",
      body: "After the class celebration, Kai and Noah notice a helper clearing the tables while everyone rushes off to play.",
      question: "How could they turn thanks into action?",
      image: "/assets/everyday-thanks.svg",
      fields: [
        { id: "action", label: "What could they do?" },
        { id: "words", label: "What could they say?" },
      ],
      manualPoints: 10,
      cue: "Try saying your answer out loud before sending it.",
      minutes: 7,
      revealText:
        "“Thank you for making this a lovely day. May we help tidy?” Specific words and a useful action show that someone’s work matters.",
      hostNotes:
        "Let two children act the conversation. 5 points: a relevant thank you or helpful action. 10: specific appreciation plus a realistic action. Children can ask which tasks are safe for them. The illustration recalls the same school setting; narrate this later episode.",
    },
    {
      id: "thankful-man",
      chapter: 3,
      type: "info",
      title: "One came back to say thanks.",
      body: "Ten men with a skin disease asked Jesus for help. As they went to show the priests, they were healed. One returned, praising God and thanking Jesus.",
      question: "What did the man do when he noticed he was healed?",
      image: "/assets/one-returned.svg",
      reference: "Read or retell Luke 17:11–19",
      cue: "Listen for three things: he noticed, returned, and gave thanks.",
      minutes: 5,
      hostNotes:
        "Read or retell Luke 17:11–19. All ten were healed; the man who returned was a Samaritan. He praised God loudly and thanked Jesus at his feet. Do not invent reasons the others did not return. Healing came before his thanks; gratitude is a response to grace, not payment or a promise that illness will disappear. The art is an interpretation.",
    },
    {
      id: "detective",
      chapter: 3,
      type: "team-text",
      title: "Look a little closer.",
      body: "Each team has a different part of the thankful man’s story to investigate.",
      question: "What can we discover about thankfulness?",
      image: "/assets/one-returned.svg",
      minutes: 6,
      teamPrompts: {
        yellow: "What did the man do after Jesus healed him?",
        blue: "How did the man show his thanks with both words and actions?",
        red: "Why is stopping to say thank you different from just feeling happy?",
        green:
          "All ten were healed before one returned. What does this show about gratitude as a response to God’s kindness?",
      },
      fields: [{ id: "answer", label: "Our discovery" }],
      manualPoints: 10,
      cue: "Find one example from the story. Explain it in your own words.",
      revealText:
        "The man noticed God’s kindness, returned to Jesus, and gave thanks. We can make time to express the gratitude we feel.",
      hostNotes:
        "5 points: a relevant observation. 10: connects an event in Luke 17 to expressing gratitude. Judge understanding relative to age; do not reward longer answers. Invite teams to use the story rather than guess the other nine men’s motives.",
    },
    {
      id: "practise",
      chapter: 4,
      type: "team-text",
      title: "Let your thanks grow legs.",
      body: "A small thank you can become a helpful action at home, at school, or with friends.",
      question: "What would you say—and what would you do?",
      image,
      teamPrompts: {
        yellow:
          "Someone helps you pack your school bag. What could you say, and how could you help next time?",
        blue: "The school cleaner tidies your classroom every day. How could your team show specific appreciation?",
        red: "Your friend gets a new game you wanted. How can you be honest about envy and still notice good things in your own life?",
        green:
          "Your team worked hard but did not win. How can you acknowledge disappointment, thank those who helped, and encourage the team?",
      },
      fields: [
        { id: "action", label: "Our action" },
        { id: "words", label: "The words we would use" },
      ],
      manualPoints: 10,
      minutes: 10,
      cue: "Act it out for 30 seconds. Then send your team’s action and words.",
      revealText:
        "Notice something specific. Say who or what you appreciate. Choose a useful action. You can be honest about difficult feelings and still give thanks.",
      hostNotes:
        "Discuss, then try short roleplays. 5 points: relevant appreciation. 10: specific words plus a practical action; older teams should also acknowledge mixed feelings. Do not reward pretending to be happy or comparing possessions. Keep projected answers fictional or general.",
    },
    {
      id: "code",
      chapter: 5,
      type: "team-text",
      title: "Four voices. Grateful hearts.",
      body: "Each team writes one line of our Gratitude Code. Together, we turn today’s discoveries into everyday habits.",
      question: "How will we practise thankfulness together?",
      image,
      minutes: 5,
      unityPoints: 10,
      teamPrompts: {
        yellow: "We notice God’s gifts when…",
        blue: "We say a specific thank you by…",
        red: "We turn thanks into action by…",
        green: "Even on difficult days, we can…",
      },
      fields: [
        {
          id: "answer",
          label: "Our line of the Gratitude Code",
          maxLength: 100,
        },
      ],
      cue: "Complete your sentence in a few clear words.",
      revealText:
        "We notice God’s gifts. We thank people specifically. We pass kindness on. We bring God our thanks and our honest feelings.",
      hostNotes:
        "Read every line privately before revealing. All four contributions are needed for the shared 10-point award. A teacher can join a missing team on another browser profile or device. Rehearsal can fill sample contributions. Read the completed code together.",
    },
    {
      id: "closing",
      chapter: 5,
      type: "info",
      title: "Take a thankful heart with you.",
      body: "This week, notice one gift each day, thank someone specifically, and choose one helpful action. Tell God what you are thankful for.",
      question: "Who could you thank, and how?",
      image,
      minutes: 3,
      reference:
        "Give thanks in all circumstances. — 1 Thessalonians 5:18 (paraphrase)",
      cue: "Share one action with your team. Close in prayer.",
      hostNotes:
        "Read 1 Thessalonians 5:18 from your chosen Bible translation. Giving thanks in a hard situation does not mean being thankful for harm. Invite quiet reflection and prayer without recording personal details. Finish to save real-session scores; rehearsals never change the leaderboard.",
    },
  ],
};
export const getActivity = (id) =>
  thankfulnessSession.activities.find((a) => a.id === id);
export function publicContent() {
  const { activities, ...meta } = thankfulnessSession;
  return {
    ...meta,
    activities: activities.map(({ id, chapter, title, type, minutes }) => ({
      id,
      chapter,
      title,
      type,
      minutes,
    })),
  };
}

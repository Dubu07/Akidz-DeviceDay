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
    title: "What does loyalty look like?",
    minutes: 7,
    word: "Notice",
  },
  {
    id: 2,
    label: "Experience",
    title: "A friendship put to the test",
    minutes: 12,
    word: "Choose",
  },
  {
    id: 3,
    label: "Discover",
    title: "A promise worth keeping",
    minutes: 11,
    word: "Discover",
  },
  {
    id: 4,
    label: "Apply",
    title: "Put your courage into words",
    minutes: 10,
    word: "Practise",
  },
  {
    id: 5,
    label: "Unite",
    title: "Our words. One promise.",
    minutes: 8,
    word: "Unite",
  },
];
const image = "/assets/friendship.png";
export const loyaltySession = {
  id: "be-loyal-storybook-v2",
  theme: "Be Loyal",
  edition: "Storybook edition",
  subtitle: "Small choices. Brave hearts. Lasting friendships.",
  duration: "45–60 minutes",
  bigIdea:
    "A loyal friend stays, speaks truth with love, and helps us do what is right.",
  mainVerse: "Proverbs 17:17",
  maxScore: 50,
  chapters: CHAPTERS,
  activities: [
    {
      id: "welcome",
      chapter: 1,
      type: "info",
      title: "Every friendship has a story.",
      body: "Today, we’ll discover what it means to be a friend who stays.",
      question: "What makes someone a friend you can trust?",
      image,
      cue: "Turn to someone in your team. Share one idea.",
      minutes: 2,
      hostNotes:
        "Welcome all four teams. Invite a few quick spoken answers. Explain: we discuss together; the teacher sends one team response. Thoughtfulness matters more than speed. Warm-up choices have no points.",
    },
    {
      id: "promise",
      chapter: 1,
      type: "vote",
      title: "A promise… or a game?",
      body: "You promised to help a friend practise. Now someone invites you to play your favourite game.",
      question: "What would you do?",
      image,
      choices: ["Keep my promise", "Go play instead", "I’m not sure yet"],
      correctChoice: "Keep my promise",
      cue: "Hear one reason from each child before choosing.",
      minutes: 2,
      revealText:
        "Loyalty means showing up—even when something more exciting comes along.",
      hostNotes:
        "Ask what keeping the promise might cost. Treat “not sure” as an invitation to discuss, not a failure. This is an unscored warm-up.",
    },
    {
      id: "secret",
      chapter: 1,
      type: "vote",
      title: "Would a good friend lie?",
      body: "Your friend breaks something. They ask you to tell the teacher it wasn’t them.",
      question: "Would lying for them be loyal?",
      image,
      choices: [
        "Yes, protect my friend",
        "No, help them tell the truth",
        "I’m not sure yet",
      ],
      correctChoice: "No, help them tell the truth",
      cue: "Can you care about a friend and disagree with them?",
      minutes: 3,
      revealText:
        "A loyal friend helps us make things right. Caring does not mean covering up a wrong choice.",
      hostNotes:
        "Invite different views before the takeaway. Connect loyalty to caring and truth, not blind agreement.",
    },
    {
      id: "invitation",
      chapter: 2,
      type: "vote-reason",
      title: "The invitation",
      body: "Kai and Noah promised to be partners. A popular group invites Kai—but says Noah cannot come.",
      question: "What should Kai do?",
      image: "/assets/invitation.png",
      choices: [
        "Stay with Noah and speak up kindly",
        "Join the group without Noah",
        "Ask Noah to find someone else",
      ],
      reasonPrompt: "Why? What might this choice cost Kai?",
      manualPoints: 10,
      minutes: 5,
      cue: "Imagine being Kai. Now imagine being Noah.",
      revealText:
        "Staying loyal may cost us popularity. Kai can stand beside Noah and kindly challenge the exclusion.",
      hostNotes:
        "Read with two voices. Give teams time to notice Noah’s perspective. 5 points: a caring choice with a simple reason. 10: explains the cost or a practical way to include Noah. Accept age-appropriate spoken reasoning transcribed by the teacher.",
    },
    {
      id: "pressure",
      chapter: 2,
      type: "text",
      title: "“If you’re really my friend…”",
      body: "Later, Noah changes their answer after time is up. “Don’t tell,” he says. “Or we’re not friends anymore.”",
      question: "How can Kai be loyal now?",
      image: "/assets/invitation.png",
      fields: [
        { id: "action", label: "What should Kai do?" },
        { id: "words", label: "What could Kai say?" },
      ],
      manualPoints: 10,
      cue: "Try saying your answer out loud before sending it.",
      minutes: 7,
      revealText:
        "“I’m still your friend. Let’s tell the truth together.” Give Noah a chance to make it right; involve the teacher if he refuses.",
      hostNotes:
        "Let two children act the conversation. 5 points: truth or continued care. 10: combines truth, care and a realistic next step. Avoid humiliating Noah. The artwork recalls the same friendship; narrate this new episode.",
    },
    {
      id: "jonathan",
      chapter: 3,
      type: "info",
      title: "Jonathan kept his promise.",
      body: "When King Saul wanted to harm David, Jonathan warned his friend and spoke up for him—even when it was difficult.",
      question: "Where do you see courage in this story?",
      image: "/assets/jonathan.png",
      reference: "Read or retell 1 Samuel 18–20",
      cue: "Listen for staying faithful, speaking truth, and protecting others.",
      minutes: 5,
      hostNotes:
        "Retell the Bible story in your own words or read suitable selections from 1 Samuel 18–20. Jonathan’s loyalty was guided by God and what was right. Explain that refusing a wrong command can be an act of loyalty. The illustration is an artistic interpretation.",
    },
    {
      id: "detective",
      chapter: 3,
      type: "team-text",
      title: "Look a little closer.",
      body: "Each team has a different part of Jonathan’s story to investigate.",
      question: "What does his example teach us?",
      image: "/assets/jonathan.png",
      minutes: 6,
      teamPrompts: {
        yellow: "What did Jonathan do to help David?",
        blue: "How did Jonathan show David he could be trusted?",
        red: "What did loyalty cost Jonathan?",
        green: "Why was refusing Saul’s wrong command an act of true loyalty?",
      },
      fields: [{ id: "answer", label: "Our discovery" }],
      manualPoints: 10,
      cue: "Find one example from the story. Explain it in your own words.",
      revealText:
        "Jonathan stayed faithful, protected David, and spoke truth. Loyalty chooses what is right, even under pressure.",
      hostNotes:
        "5 points: a relevant observation. 10: connects an event in the story to loyalty. Judge understanding relative to the team’s age; do not reward longer answers.",
    },
    {
      id: "practise",
      chapter: 4,
      type: "team-text",
      title: "Your turn to be brave.",
      body: "A small act of courage can change someone’s day.",
      question: "What would you do—and what would you say?",
      image,
      teamPrompts: {
        yellow:
          "Your friend breaks something and asks you not to tell anyone. How can you help?",
        blue: "Children are gossiping about your absent friend. They invite you to join in. What do you do?",
        red: "Your best friend cheats in a competition. They say telling the truth will ruin your friendship.",
        green:
          "Your friend says someone is threatening them online. They make you promise not to tell an adult.",
      },
      fields: [
        { id: "action", label: "Our action" },
        { id: "words", label: "The words we would use" },
      ],
      manualPoints: 10,
      minutes: 10,
      cue: "Act it out for 30 seconds. Then send your team’s action and words.",
      revealText:
        "Stay caring. Speak truth kindly. Help make things right. If someone may be unsafe, tell a trusted adult.",
      hostNotes:
        "Give teams two minutes to discuss, then short roleplays. 5 points: a caring, relevant response. 10: practical action plus words that show care and truth; Green should include trusted-adult help. Do not ask children to type personal disclosures into projected answers.",
    },
    {
      id: "code",
      chapter: 5,
      type: "team-text",
      title: "Four teams. One promise.",
      body: "Each team writes one line of our Loyalty Code. Together, we make something none of us could make alone.",
      question: "What will we stand for?",
      image,
      minutes: 5,
      unityPoints: 10,
      teamPrompts: {
        yellow: "A loyal friend stays when…",
        blue: "A loyal friend speaks truth by…",
        red: "A loyal friend helps make things right by…",
        green: "We choose God’s way over pressure by…",
      },
      fields: [
        { id: "answer", label: "Our line of the Loyalty Code", maxLength: 100 },
      ],
      cue: "Complete your sentence in a few clear words.",
      revealText:
        "We stay. We speak truth with love. We help make things right. We choose God’s way.",
      hostNotes:
        "Read every line privately before revealing. All four contributions are needed for the shared 10-point award. A teacher can join a missing team on another browser profile or device. Rehearsal can fill sample contributions. Read the completed code together.",
    },
    {
      id: "closing",
      chapter: 5,
      type: "info",
      title: "Take loyalty with you.",
      body: "This week, choose one small act: keep a promise, include someone, speak truth kindly, or ask a trusted adult for help.",
      question: "What will your next brave choice be?",
      image,
      minutes: 3,
      reference: "“A friend loves at all times.” — Proverbs 17:17",
      cue: "Share one action with your team. Close in prayer.",
      hostNotes:
        "Invite personal reflection without recording individual names or commitments. Read Proverbs 17:17 and pray. Finish the room to save real-session scores; rehearsal never changes the leaderboard.",
    },
  ],
};
export const getActivity = (id) =>
  loyaltySession.activities.find((a) => a.id === id);
export function publicContent() {
  const { activities, ...meta } = loyaltySession;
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

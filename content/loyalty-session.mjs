export const TEAMS = {
  yellow: { id: "yellow", name: "Yellow", age: "7 years old", color: "#f6c945" },
  blue: { id: "blue", name: "Blue", age: "8–9 years old", color: "#3d7eff" },
  red: { id: "red", name: "Red", age: "10 years old", color: "#f05a67" },
  green: { id: "green", name: "Green", age: "11–12 years old", color: "#36b37e" }
};

export const loyaltySession = {
  id: "be-loyal-v1",
  theme: "Be Loyal",
  subtitle: "Stay faithful. Speak truth. Help others do what is right.",
  duration: "45–60 minutes",
  mainVerse: "Proverbs 17:17",
  bigIdea: "A loyal friend stays, tells the truth with love, and helps you do what is right.",
  activities: [
    {
      id: "react-1",
      round: 1,
      framework: "React",
      roundTitle: "Loyal or Not?",
      type: "vote",
      title: "Keep the promise?",
      body: "You promised to help your friend practise for a performance. Later, someone invites you to play a game at the same time.",
      question: "Is keeping your promise the loyal choice?",
      choices: ["Loyal", "Not loyal", "Not sure"],
      correctChoice: "Loyal",
      autoPoints: 2,
      revealText: "Keeping a promise, even when something more exciting appears, shows faithfulness."
    },
    {
      id: "react-2",
      round: 1,
      framework: "React",
      roundTitle: "Loyal or Not?",
      type: "vote",
      title: "Protect a friend with a lie?",
      body: "Your friend breaks something and asks you to lie to the teacher for them.",
      question: "Would lying for your friend be loyal?",
      choices: ["Loyal", "Not loyal", "Not sure"],
      correctChoice: "Not loyal",
      autoPoints: 2,
      revealText: "True loyalty does not hide wrongdoing. It helps a friend tell the truth and make things right."
    },
    {
      id: "react-3",
      round: 1,
      framework: "React",
      roundTitle: "Loyal or Not?",
      type: "vote",
      title: "Stand beside them?",
      body: "Other children are making fun of your friend. You stand beside your friend even though they might laugh at you too.",
      question: "Does this show loyalty?",
      choices: ["Loyal", "Not loyal", "Not sure"],
      correctChoice: "Loyal",
      autoPoints: 2,
      revealText: "Loyalty often costs something. Standing beside someone under pressure shows courage and faithfulness."
    },
    {
      id: "react-4",
      round: 1,
      framework: "React",
      roundTitle: "Loyal or Not?",
      type: "vote",
      title: "Keep a dangerous secret?",
      body: "Your friend says someone is hurting or threatening them, but makes you promise not to tell an adult.",
      question: "Would keeping this secret be loyal?",
      choices: ["Loyal", "Not loyal", "Not sure"],
      correctChoice: "Not loyal",
      autoPoints: 2,
      revealText: "A loyal friend gets help when someone may be unsafe. Tell a trusted adult and stay beside your friend."
    },
    {
      id: "react-5",
      round: 1,
      framework: "React",
      roundTitle: "Loyal or Not?",
      type: "vote",
      title: "Tell the truth privately?",
      body: "Your friend makes a bad choice. You speak to them privately and offer to help them make it right.",
      question: "Does this show loyalty?",
      choices: ["Loyal", "Not loyal", "Not sure"],
      correctChoice: "Loyal",
      autoPoints: 2,
      revealText: "A loyal friend does not merely agree. A loyal friend tells the truth with love and offers help."
    },
    {
      id: "experience-1",
      round: 2,
      framework: "Experience",
      roundTitle: "The Loyalty Test",
      type: "vote-reason",
      title: "Part 1 — The Promise",
      body: "Kai and Noah promised to work together during a school challenge. A popular group invites Kai to join them, but says: ‘You can come—but Noah cannot.’",
      question: "What should Kai do?",
      choices: [
        "A. Leave Noah and join the popular group",
        "B. Join the group but avoid telling Noah",
        "C. Stay with Noah and explain that excluding him is wrong",
        "D. Ask Noah to find another partner"
      ],
      reasonPrompt: "Why did your team choose this?",
      revealText: "Loyalty may cost Kai popularity, acceptance or an easier chance to win."
    },
    {
      id: "experience-2",
      round: 2,
      framework: "Experience",
      roundTitle: "The Loyalty Test",
      type: "vote-reason",
      title: "Part 2 — The Twist",
      body: "Later, Noah secretly changes their answer sheet after time is over. Noah tells Kai: ‘Don’t tell anyone. If you are really loyal, you will protect me.’",
      question: "What should Kai do first?",
      choices: [
        "A. Keep quiet because Noah is his friend",
        "B. Announce what Noah did in front of everyone",
        "C. Speak to Noah privately and encourage him to admit it",
        "D. Pretend he did not notice"
      ],
      reasonPrompt: "Can Kai remain Noah’s friend without agreeing with him?",
      revealText: "Speaking privately gives Noah a chance to tell the truth without humiliating him."
    },
    {
      id: "experience-3",
      round: 2,
      framework: "Experience",
      roundTitle: "The Loyalty Test",
      type: "text",
      title: "Part 3 — Under Pressure",
      body: "Noah refuses to admit what he did and says: ‘If you tell anyone, we are no longer friends.’",
      question: "What should Kai do now, and how can he still act like a loyal friend?",
      fields: [
        { id: "action", label: "What should Kai do?" },
        { id: "words", label: "What could Kai say to Noah?" }
      ],
      manualPoints: 10,
      revealText: "Kai can stay calm, tell the truth, give Noah a chance to admit it, offer to go with him, and involve the responsible teacher if Noah still refuses."
    },
    {
      id: "discover-story",
      round: 3,
      framework: "Discover",
      roundTitle: "Jonathan’s Choice",
      type: "info",
      title: "David and Jonathan",
      body: "Jonathan and David made a promise of friendship. When King Saul became jealous and wanted to harm David, Jonathan faced a difficult choice. Jonathan warned David, spoke truthfully to Saul and kept his promise—even when it placed him under pressure.",
      bullets: [
        "Jonathan stayed faithful to David.",
        "He protected someone being treated unjustly.",
        "He did not obey a request that was wrong.",
        "His loyalty was guided by God and what was right."
      ],
      reference: "Read or retell from 1 Samuel 18–20"
    },
    {
      id: "discover-detective",
      round: 3,
      framework: "Discover",
      roundTitle: "Jonathan’s Choice",
      type: "team-text",
      title: "Bible Detective",
      body: "Each team has a different question. Investigate Jonathan’s choices and submit one clear answer.",
      teamPrompts: {
        yellow: "What did Jonathan do to help David?",
        blue: "How did Jonathan show that he could be trusted?",
        red: "What did loyalty cost Jonathan?",
        green: "Jonathan refused Saul’s wrong command. Why was this still an act of true loyalty?"
      },
      fields: [{ id: "answer", label: "Your team’s answer" }],
      manualPoints: 10,
      revealText: "Jonathan stayed faithful, protected David, spoke truth and chose what was right even when it was difficult."
    },
    {
      id: "discover-reconsider",
      round: 3,
      framework: "Discover",
      roundTitle: "Jonathan’s Choice",
      type: "vote-reason",
      title: "Reconsider",
      body: "Proverbs 17:17 says: ‘A friend loves at all times.’",
      question: "Would a loyal friend hide Noah’s cheating—or help Noah make it right?",
      choices: ["Hide it", "Help him make it right", "Not sure"],
      reasonPrompt: "What did Jonathan’s example help your team understand?",
      revealText: "A loyal friend stays, tells the truth with love, and helps you do what is right."
    },
    {
      id: "apply-pressure",
      round: 4,
      framework: "Apply",
      roundTitle: "Loyalty Under Pressure",
      type: "team-text",
      title: "What Would You Do?",
      body: "Your team will receive a situation designed for your age group. Decide what you would do and what you would say.",
      teamPrompts: {
        yellow: "Your friend accidentally breaks something in the classroom and runs away. Your friend asks you not to tell anyone.",
        blue: "Some children begin gossiping about your friend while your friend is absent. They tell you to join in.",
        red: "Your best friend cheats during a competition and asks you to cover for them. They say you will ruin the friendship if you tell the truth.",
        green: "Your friend tells you that someone has been threatening them online. They make you promise not to tell an adult."
      },
      fields: [
        { id: "action", label: "What would you do?" },
        { id: "words", label: "What would you say?" }
      ],
      manualPoints: 10,
      revealText: "A strong response keeps caring, tells the truth, avoids unnecessary embarrassment, helps make things right and gets a trusted adult when someone may be unsafe."
    },
    {
      id: "unite-code",
      round: 5,
      framework: "Unite",
      roundTitle: "The Akidz Loyalty Code",
      type: "team-text",
      title: "Build It Together",
      body: "Every team contributes one line. When all four lines are ready, Akidz completes the Unity Challenge.",
      teamPrompts: {
        yellow: "Complete this: A loyal friend stays with someone when…",
        blue: "Complete this: A loyal friend speaks up when…",
        red: "Complete this: A loyal friend helps someone make things right by…",
        green: "Complete this: Loyalty to God is more important than peer pressure because…"
      },
      fields: [{ id: "answer", label: "Your team’s Loyalty Code line" }],
      unityPoints: 10,
      revealText: "We stand by people, speak truth with love, help friends make things right, protect people from harm and choose God’s way under pressure."
    },
    {
      id: "closing",
      round: 5,
      framework: "Unite",
      roundTitle: "This Week’s Challenge",
      type: "info",
      title: "Choose Loyalty This Week",
      body: "Choose one action: keep a promise, stand with someone left out, refuse gossip, tell the truth kindly, help correct a mistake, or tell a trusted adult when someone is unsafe.",
      bullets: [
        "Stay faithful when it is difficult.",
        "Speak truth with love.",
        "Help others do what is right.",
        "Ask God for courage."
      ],
      reference: "Close with Proverbs 17:17 and prayer."
    }
  ]
};

export function getActivity(activityId) {
  return loyaltySession.activities.find((activity) => activity.id === activityId);
}

import type { SampleCourse } from "@/lib/sampleData/courses";

export const firstAi: SampleCourse = {
  course: {
    id: "sample-first-ai",
    title: "Get started with AI",
    subtitle: "Understand it, use it well, and know when not to trust it",
    description: `<p>AI can explain, draft, translate and draw. It can also be confidently wrong. This course shows you how it works, so you can tell the difference.</p>
<p><strong>By the end you'll be able to:</strong></p>
<ul><li>Explain in plain words what AI is and how it learns</li><li>Train a tiny AI yourself, in your browser</li><li>Ask questions that get useful answers</li><li>Check an answer before you rely on it</li><li>Use AI honestly at school and at work</li></ul>
<p>You don't need to pay for anything or know how to code.</p>`,
    category: "Creative & Advanced Tech",
    subCategory: "Data & AI",
    level: "Beginner",
  },
  lessons: [
    {
      title: "What AI is, and what it isn't",
      html: `<p><strong>Artificial intelligence (AI)</strong> is software that does things we usually think need a person, such as understanding a sentence or recognising a face.</p>
<h2>You already use it</h2>
<ul><li>Your phone guesses the next word you'll type</li><li>Your email moves junk into the spam folder</li><li>A map works out how long the traffic will delay you</li><li>A video app chooses what to show you next</li></ul>
<h2>Ordinary programs and AI</h2>
<p>In an ordinary program, a person writes every rule: <em>if the total is 500 or more, delivery is free</em>.</p>
<p>With most AI today, nobody writes the rules. The computer is shown many examples and finds the patterns in them. That's called <strong>machine learning</strong>.</p>
<h2>What it isn't</h2>
<p>AI doesn't want anything, and it doesn't know you. A chatbot can sound friendly because it learned from text written by people, and people are often friendly.</p>
<h2>Try it</h2>
<ol><li>Write down three apps on your phone that suggest or guess something.</li><li>For each one, say what examples it might have learned from.</li></ol>`,
    },
    {
      title: "Train a tiny AI yourself",
      html: `<p>The best way to understand machine learning is to do it. The code below learns to tell a happy message from an unhappy one.</p>
<h2>How it learns</h2>
<ol><li>You give it <strong>examples</strong>: messages, each marked happy or unhappy.</li><li>It counts which words appear in which kind.</li><li>For a new message, it adds up the counts and guesses.</li></ol>
<p>The big AI systems do something far more complicated with far more examples. But the idea is the same: patterns from examples.</p>
<h2>Try it</h2>
<ol><li>Press <strong>Run</strong>. It gets the first message right.</li><li>Look at the second one. The AI isn't sure, because it has never seen those words.</li><li>Teach it. Under <code>examples</code>, add this line, then run it again:</li></ol>
<pre>["the soup was cold", "unhappy"],</pre>
<ol><li>Now mark a few happy messages as unhappy on purpose. What happens to its guesses?</li></ol>
<p>That last step matters. An AI taught with bad examples gives bad answers, and it has no way of knowing.</p>`,
      practice: `<h1>Happy or unhappy?</h1>
<div id="answers"></div>

<script>
  // What the AI learns from. Add your own!
  const examples = [
    ["i love this food", "happy"],
    ["great service and tasty chapati", "happy"],
    ["thank you it was lovely", "happy"],
    ["i hate waiting", "unhappy"],
    ["bad service and rude staff", "unhappy"],
    ["never coming back", "unhappy"],
  ];

  // What you ask it about
  const messages = ["tasty food thank you", "cold soup"];

  // Learning: count the words
  const score = {};
  for (const [text, feeling] of examples) {
    for (const word of text.split(" ")) {
      score[word] = (score[word] || 0) + (feeling === "happy" ? 1 : -1);
    }
  }

  // Guessing: add up the scores of the words
  for (const message of messages) {
    let total = 0;
    for (const word of message.split(" ")) total += score[word] || 0;

    let guess = "I'm not sure";
    if (total > 0) guess = "happy";
    if (total < 0) guess = "unhappy";

    const line = document.createElement("p");
    line.textContent = message + ": " + guess;
    document.getElementById("answers").append(line);
  }
</script>
`,
    },
    {
      title: "Ask better questions",
      html: `<p>What you type to an AI chatbot is called a <strong>prompt</strong>. A vague prompt gets a vague answer.</p>
<h2>Say four things</h2>
<ul><li><strong>The task:</strong> what you want</li><li><strong>The background:</strong> who it's for and why</li><li><strong>The limits:</strong> how long, what language, what to leave out</li><li><strong>The form:</strong> a list, a table, an email</li></ul>
<h2>Compare</h2>
<p><strong>Weak:</strong> "Write about my business."</p>
<p><strong>Better:</strong> "Write a WhatsApp message to customers of my tailoring shop in Kisumu. School uniforms are ready to collect from Monday. Keep it under 40 words, friendly, in simple English."</p>
<h2>Keep going</h2>
<p>The first answer is a draft. Say what to change:</p>
<ul><li>"Make it shorter."</li><li>"Explain that as if I'm 12."</li><li>"Give me three other ideas."</li><li>"What information are you missing?"</li></ul>
<h2>Try it</h2>
<ol><li>Think of something you need to write this week.</li><li>Write a prompt with all four parts.</li><li>If you can use a chatbot, try it, then ask for one change. If you can't, swap prompts with a friend and see whether they understand exactly what you want.</li></ol>
<p>Chatbots have their own age rules. If you're under 18, check them, and ask a parent or teacher first.</p>`,
    },
    {
      title: "Check the answer",
      html: `<p>A chatbot builds its answer from patterns, a piece at a time. It aims for something that sounds right. Usually it is right. Sometimes it invents a name, a date or a law, and says it just as calmly.</p>
<p>People call this <strong>hallucination</strong>.</p>
<h2>Be most careful with</h2>
<ul><li>Health, money and the law</li><li>Names, dates, numbers and quotations</li><li>Recent news, which it may not have seen</li><li>Local facts, such as a clinic's opening hours or a county's fees</li></ul>
<h2>How to check</h2>
<ol><li>Ask where the information comes from, then <strong>open the source yourself</strong>. A chatbot can invent sources too.</li><li>Look for the same fact somewhere it didn't come from.</li><li>Work out important sums again.</li><li>Ask a person who knows, such as a teacher, a nurse or an officer at Huduma Centre.</li></ol>
<h2>It can be unfair as well</h2>
<p>An AI learns from what people have written and photographed. If some people are missing from the examples, or shown unfairly, its answers will be unfair in the same way. Remember lesson 2.</p>
<h2>Try it</h2>
<p>Ask a chatbot about something you know very well, such as your school, your home area or your favourite team. Find one thing it got wrong or left out.</p>`,
    },
    {
      title: "Use it safely and honestly",
      html: `<h2>Keep private things private</h2>
<p>Treat a chatbot like a stranger who writes everything down. Don't give it:</p>
<ul><li>Passwords, PINs or codes</li><li>ID numbers, or photos of your ID</li><li>Other people's secrets, photos or medical details</li></ul>
<h2>At school</h2>
<p>AI can help you learn, or help you avoid learning. The difference is who does the thinking.</p>
<ul><li><strong>Helps you learn:</strong> "Explain this again", "Test me with five questions", "What's weak in my answer?"</li><li><strong>Doesn't:</strong> handing in an answer you didn't write and couldn't explain</li></ul>
<p>Follow your teacher's rules. If you used AI, say so.</p>
<h2>Fake pictures, voices and videos</h2>
<p>AI can copy a face or a voice. If a relative calls from a new number asking for money urgently, end the call and ring the number you already have.</p>
<p>Never make fake pictures of real people. It can hurt them badly, and it can be a crime.</p>
<h2>AI and work</h2>
<p>AI is good at first drafts and repeated tasks. People are still needed to understand customers, decide what's right and take responsibility. Someone who can do a job <strong>and</strong> use AI well is useful almost anywhere.</p>
<h2>Try it</h2>
<p>Write three rules for how you'll use AI. Keep them where you'll see them.</p>`,
    },
  ],
  quiz: {
    title: "AI check",
    description: "6 questions. You can try again as many times as you like.",
    passScore: 70,
    isPublished: true,
    questions: [
      { type: "MCQ", prompt: "How does most AI today learn?", options: ["A person writes every rule", "It finds patterns in many examples", "It thinks the way people do", "It copies one website"], correctAnswer: [1], explanation: "That's machine learning. You did it yourself in lesson 2." },
      { type: "MCQ", prompt: "You teach an AI with wrongly marked examples. What happens?", options: ["It notices and corrects them", "It stops working", "It learns the mistakes and repeats them", "Nothing changes"], correctAnswer: [2], explanation: "It has no way of knowing that the examples are wrong." },
      { type: "MCQ", prompt: "Which prompt will get the most useful answer?", options: ["Help me", "Write something about shops", "Write a poster", "Write a 30-word SMS telling parents that the school closes at noon on Friday"], correctAnswer: [3], explanation: "It gives the task, the reader, the length and the facts." },
      { type: "MCQ", prompt: "A chatbot gives you a source for a fact. What should you do?", options: ["Trust it, because it has a source", "Open the source and see whether it says so", "Ask the chatbot if it's sure", "Share it straight away"], correctAnswer: [1], explanation: "Chatbots sometimes invent sources that look real." },
      { type: "MULTI_SELECT", prompt: "What should you never give a chatbot? Choose every correct answer.", options: ["Your mobile money PIN", "A photo of your ID", "A question about fractions"], correctAnswer: [0, 1], explanation: "Treat it like a stranger who writes everything down." },
      { type: "MCQ", prompt: "Your cousin's voice, from a new number, asks for money urgently. What's the best thing to do?", options: ["Send a little", "Ask them a question about the weather", "End the call and ring the number you already have", "Send them your PIN"], correctAnswer: [2], explanation: "AI can copy a voice. Calling the number you know settles it." },
    ],
  },
  assignment: {
    title: "Project: put an AI answer to the test",
    description: `Find out how far you can trust an AI answer about something you know.

1. Choose a topic you know well: your area, a sport, a recipe, a craft.
2. Write a prompt with a task, background, limits and form. Get an answer from a chatbot. If you can't use one, ask your teacher or centre to print an answer for you.
3. Check at least three facts in the answer.

Then hand in:
- Your prompt
- The three facts, and whether each one is right, wrong or can't be checked
- How you checked each one
- What you'd change in your prompt next time

Use your own words. Don't include private information about yourself or anyone else.

How it's marked: 20 points for the prompt, 60 for the three checks (20 each) and 20 for what you learned.`,
  },
};

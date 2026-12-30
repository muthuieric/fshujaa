import type { SampleCourse } from "@/lib/sampleData/courses";

export const computerBasics: SampleCourse = {
  course: {
    id: "sample-computer-basics",
    title: "Use a computer with confidence",
    subtitle: "Files, typing, email and searching, from the very beginning",
    description: `<p>For anyone who has used a phone but not much of a computer. Read each lesson, then try it at a cyber café, school or centre.</p>
<p><strong>By the end you'll be able to:</strong></p>
<ul><li>Name the parts of a computer and shut it down safely</li><li>Save files where you can find them again</li><li>Write a clear email with an attachment</li><li>Search the internet and judge what you find</li></ul>`,
    category: "Foundational IT Skills",
    subCategory: "Computer Basics",
    level: "Beginner",
  },
  lessons: [
    {
      title: "Parts of a computer",
      html: `<p>A computer does the same job as your phone. It has more room to work, and the parts are easier to see.</p>
<h2>What each part does</h2>
<ul><li><strong>Screen:</strong> shows what's happening</li><li><strong>Keyboard:</strong> types letters and gives commands</li><li><strong>Mouse or touchpad:</strong> moves the pointer and clicks</li><li><strong>Storage:</strong> keeps your files, even when the power is off</li><li><strong>Memory (RAM):</strong> holds what you're working on now, and empties when the power goes</li></ul>
<h2>Save early</h2>
<p>Work you haven't saved is only in memory. If the lights go out, it's lost. Press <strong>Ctrl + S</strong> every few minutes.</p>
<h2>Try it</h2>
<ol><li>Find each part on a computer near you.</li><li>Open a program, type your name and press <strong>Ctrl + S</strong>.</li><li>Shut down from the menu, not by holding the power button.</li></ol>`,
    },
    {
      title: "Files and folders",
      html: `<p>A <strong>file</strong> is one thing you've saved, such as a letter or a photo. A <strong>folder</strong> holds files that belong together.</p>
<h2>Give files names that explain themselves</h2>
<p>Compare these two names:</p>
<ul><li><code>document1-final-new</code></li><li><code>CV Brian Otieno 2027</code></li></ul>
<p>You'll find the second one next year. You won't find the first one next week.</p>
<h2>Useful shortcuts</h2>
<ul><li><strong>Ctrl + C</strong> copies</li><li><strong>Ctrl + V</strong> pastes</li><li><strong>Ctrl + Z</strong> undoes your last change</li></ul>
<h2>Try it</h2>
<ol><li>Make a folder called <strong>School</strong>.</li><li>Make two folders inside it, one for each subject.</li><li>Save a file in one of them, then move it to the other.</li></ol>`,
    },
    {
      title: "Write a clear email",
      html: `<p>Employers and schools often meet you first through an email. A short, clear one does the job.</p>
<h2>The parts of an email</h2>
<ul><li><strong>To:</strong> the person's address. Check every letter</li><li><strong>Subject:</strong> what it's about, in a few words</li><li><strong>Message:</strong> a greeting, your reason for writing, what you're asking for, and your name</li></ul>
<h2>An example</h2>
<p><strong>Subject:</strong> Application for the shop assistant job</p>
<p>Dear Ms Wambui,<br />I'm applying for the shop assistant job you advertised on Monday. My CV is attached. I can start next week.<br />Kind regards,<br />Brian Otieno</p>
<h2>Try it</h2>
<ol><li>Write an email to yourself with a clear subject.</li><li>Attach a file, then send it.</li><li>Open it and check that the attachment is there.</li></ol>`,
    },
    {
      title: "Search well and check what you find",
      html: `<p>Anyone can put anything online. Finding a page is easy. Knowing whether to trust it takes a little practice.</p>
<h2>Better searches</h2>
<ul><li>Use the important words only: <code>HELB application deadline</code></li><li>Put exact words in quotation marks: <code>"certificate of good conduct"</code></li><li>Add a place or a year to narrow it down</li></ul>
<h2>Three checks</h2>
<ol><li><strong>Who wrote it?</strong> Kenyan government sites usually end in <code>.go.ke</code>.</li><li><strong>When?</strong> Fees and dates change every year.</li><li><strong>Who else says so?</strong> Look for a second source that isn't copying the first.</li></ol>
<h2>Try it</h2>
<p>Search for how to replace a lost ID. Find one page you'd trust and one you wouldn't, and say why.</p>`,
    },
  ],
  quiz: {
    title: "Computer basics check",
    description: "4 questions. You can try again as many times as you like.",
    passScore: 70,
    isPublished: true,
    questions: [
      { type: "MCQ", prompt: "The power goes out. What do you lose?", options: ["Work you hadn't saved", "Every file on the computer", "Nothing at all", "Only your photos"], correctAnswer: [0], explanation: "Memory empties when the power goes. Saved files stay in storage." },
      { type: "MCQ", prompt: "Which shortcut undoes your last change?", options: ["Ctrl + S", "Ctrl + C", "Ctrl + Z", "Ctrl + V"], correctAnswer: [2], explanation: "Ctrl + S saves, Ctrl + C copies and Ctrl + V pastes." },
      { type: "MCQ", prompt: "Which file name will be easiest to find next year?", options: ["new", "document1-final", "CV Brian Otieno 2027", "aaa"], correctAnswer: [2], explanation: "It says what the file is, whose it is and when it's from." },
      { type: "MULTI_SELECT", prompt: "What helps you decide whether to trust a page? Choose every correct answer.", options: ["Who wrote it", "When it was written", "How colourful it is"], correctAnswer: [0, 1], explanation: "A page can look good and still be wrong." },
    ],
  },
  assignment: {
    title: "Task: apply for a job by email",
    description: `Write an email applying for a job you'd like. It can be a real advert or one you make up.

Your email needs:
1. A subject that names the job
2. A greeting
3. One or two sentences on why you're a good fit
4. What you've attached
5. Your name

Paste the email here as your answer. Leave out your phone number, home address and ID number.`,
  },
};

export const onlineSafety: SampleCourse = {
  course: {
    id: "sample-online-safety",
    title: "Stay safe online",
    subtitle: "Protect your accounts, your money and your privacy",
    description: `<p>Most online theft doesn't need clever hacking. Someone simply asks, and a person who's in a hurry answers. This course shows you how to slow down and spot it.</p>
<p><strong>By the end you'll be able to:</strong></p>
<ul><li>Make passwords that are hard to guess and easy to manage</li><li>Spot fake messages and calls</li><li>Keep your mobile money safe</li><li>Decide what to share, and what to keep private</li></ul>
<p>The first two lessons are also in Kiswahili.</p>`,
    category: "IT & Software",
    subCategory: "Data Security & Control",
    level: "All levels",
  },
  lessons: [
    {
      title: "Passwords that work",
      html: `<p>If you use one password everywhere, one leak opens everything.</p>
<h2>Make it long</h2>
<p>Length beats strange symbols. Join four words that have nothing to do with each other or with you:</p>
<pre>mango-ladder-tuesday-radio</pre>
<p>Don't use that one. It's written here for everyone to see.</p>
<h2>Three habits</h2>
<ul><li>Use a different password for your email. Whoever has your email can reset the rest</li><li>Turn on two-step sign-in, which asks for a code as well</li><li>Let a password manager remember them for you</li></ul>
<h2>Try it</h2>
<p>Change your email password today, and turn on two-step sign-in in its settings.</p>`,
      titleSw: "Nywila zinazofanya kazi",
      htmlSw: `<p>Ukitumia nywila moja kila mahali, ikivuja mara moja inafungua kila kitu.</p>
<h2>Iwe ndefu</h2>
<p>Urefu ni muhimu kuliko alama za ajabu. Unganisha maneno manne yasiyohusiana, na yasiyokuhusu wewe:</p>
<pre>embe-ngazi-jumanne-redio</pre>
<p>Usitumie hiyo. Imeandikwa hapa kila mtu aione.</p>
<h2>Tabia tatu</h2>
<ul><li>Tumia nywila tofauti kwa barua pepe yako. Aliye na barua pepe yako anaweza kubadilisha nywila nyingine zote</li><li>Washa uthibitishaji wa hatua mbili, unaoomba msimbo pia</li><li>Tumia programu ya kuhifadhi nywila ikukumbukie</li></ul>
<h2>Jaribu</h2>
<p>Badilisha nywila ya barua pepe yako leo, na uwashe uthibitishaji wa hatua mbili kwenye mipangilio.</p>`,
    },
    {
      title: "Spot a fake message",
      html: `<p>Fake messages want you to act before you think. They promise something, or they frighten you.</p>
<h2>Warning signs</h2>
<ul><li><strong>Hurry:</strong> "Your account closes in 1 hour"</li><li><strong>A prize</strong> from a competition you never entered</li><li><strong>A fee first:</strong> pay a little now to receive a lot later</li><li><strong>A link that's nearly right:</strong> <code>safaricorn</code> instead of <code>safaricom</code></li><li><strong>A request for a PIN, password or code.</strong> Nobody honest needs these</li></ul>
<h2>What to do</h2>
<ol><li>Stop. Don't press the link.</li><li>Contact the company yourself, using the number on its official website.</li><li>Tell a friend or relative, because the next message may go to them.</li></ol>
<h2>Try it</h2>
<p>Look through your old SMS messages. Can you find one with two of these signs?</p>`,
      titleSw: "Tambua ujumbe wa uongo",
      htmlSw: `<p>Ujumbe wa uongo unataka utende kabla ya kufikiri. Unakuahidi kitu, au unakutisha.</p>
<h2>Dalili za hatari</h2>
<ul><li><strong>Haraka:</strong> "Akaunti yako itafungwa baada ya saa 1"</li><li><strong>Zawadi</strong> ya shindano ambalo hukushiriki</li><li><strong>Ada kwanza:</strong> lipa kidogo sasa upate nyingi baadaye</li><li><strong>Kiungo kinachokaribia kuwa sahihi:</strong> <code>safaricorn</code> badala ya <code>safaricom</code></li><li><strong>Kuombwa PIN, nywila au msimbo.</strong> Hakuna mtu mwaminifu anayehitaji hivi</li></ul>
<h2>La kufanya</h2>
<ol><li>Simama. Usibonyeze kiungo.</li><li>Wasiliana na kampuni mwenyewe, kwa nambari iliyo kwenye tovuti yake rasmi.</li><li>Mwambie rafiki au jamaa, kwa sababu ujumbe unaofuata unaweza kumfikia yeye.</li></ol>
<h2>Jaribu</h2>
<p>Angalia SMS zako za zamani. Je, unaweza kupata moja yenye dalili mbili kati ya hizi?</p>`,
    },
    {
      title: "Keep your mobile money safe",
      html: `<p>Your PIN is the key to your money. Treat it like one.</p>
<h2>Rules worth keeping</h2>
<ul><li>Never tell anyone your PIN, even someone who says they work for the company</li><li>Don't use your birth year or 1234</li><li>Cover the screen when you type it</li><li>Never read out a code that arrives by SMS</li></ul>
<h2>"I sent you money by mistake"</h2>
<p>This is a common trick. A message says money has arrived, then a caller begs you to send it back. Often the message was fake and no money came.</p>
<ol><li>Check your real balance, not the message.</li><li>If money did arrive, don't send it yourself. Ask the company to reverse it.</li></ol>
<h2>If your phone is stolen</h2>
<p>Call your network from another phone straight away and ask them to block the line. Then change your email password.</p>`,
    },
    {
      title: "What to share, and what to keep",
      html: `<p>Once something is online, you can't be sure of getting it back.</p>
<h2>Keep private</h2>
<ul><li>Your ID number, and photos of your ID</li><li>Your home address, and when you're away</li><li>Anything you wouldn't want a future employer to see</li></ul>
<h2>Other people count too</h2>
<p>Ask before you post a photo of someone. If they say no, that's the answer.</p>
<h2>If someone threatens you online</h2>
<ol><li>Don't pay and don't argue.</li><li>Take screenshots, then block them.</li><li>Tell an adult you trust, or the police.</li></ol>
<p>It isn't your fault, and you don't have to handle it alone.</p>
<h2>Try it</h2>
<p>Look at your own profile while signed out. What can a stranger learn about you?</p>`,
    },
  ],
  quiz: {
    title: "Online safety check",
    description: "4 questions. You can try again as many times as you like.",
    passScore: 70,
    isPublished: true,
    questions: [
      { type: "MCQ", prompt: "Which password is hardest to guess?", options: ["Kenya2027", "Four unrelated words joined together", "Your name and birth year", "P@ssw0rd"], correctAnswer: [1], explanation: "Length matters most, and unrelated words are easy for you to remember." },
      { type: "MCQ", prompt: "A caller from \"the bank\" asks for the code you've just received by SMS. What do you do?", options: ["Read it to them", "Read half of it", "End the call and ring the bank's official number", "Send it by WhatsApp"], correctAnswer: [2], explanation: "The code lets someone into your account. A real bank won't ask for it." },
      { type: "MULTI_SELECT", prompt: "Which of these are warning signs? Choose every correct answer.", options: ["You must act within an hour", "You've won a competition you didn't enter", "The message has your correct name"], correctAnswer: [0, 1], explanation: "Your name alone proves nothing either way. It's easy to find." },
      { type: "MCQ", prompt: "Which account needs its own password most of all?", options: ["A game", "Your email", "A news site", "A music app"], correctAnswer: [1], explanation: "Your email can be used to reset the passwords of all your other accounts." },
    ],
  },
};

export const firstJavaScript: SampleCourse = {
  course: {
    id: "sample-first-javascript",
    title: "First steps in JavaScript",
    subtitle: "Make your pages count, decide and answer back",
    description: `<p>HTML builds a page. JavaScript makes it do things. Take this course after "Build your first web page", or if you already know a little HTML.</p>
<p><strong>By the end you'll be able to:</strong></p>
<ul><li>Store and change values</li><li>Make decisions with <code>if</code></li><li>Write your own functions</li><li>Build a small calculator for a shop</li></ul>
<p>Every lesson has code you can run and change.</p>`,
    category: "Programming",
    subCategory: "Basic Programming",
    level: "Beginner",
  },
  lessons: [
    {
      title: "Store a value",
      html: `<p>A <strong>variable</strong> is a name for a value, so you can use it again later.</p>
<pre>const price = 20;
let count = 3;</pre>
<ul><li><code>const</code> is for a value that won't change</li><li><code>let</code> is for a value that will</li></ul>
<p>Text goes inside quotation marks. Numbers don't.</p>
<h2>Try it</h2>
<ol><li>Press <strong>Run</strong>. The page works out the total.</li><li>Change <code>count</code> to 5 and run it again.</li><li>Change the name of the food and its price.</li></ol>`,
      practice: `<h1>My order</h1>
<p id="answer"></p>

<script>
  const food = "chapati";
  const price = 20;
  let count = 3;

  document.getElementById("answer").textContent =
    count + " " + food + " cost Ksh " + price * count;
</script>
`,
    },
    {
      title: "Make a decision",
      html: `<p>Programs choose what to do with <code>if</code>.</p>
<pre>if (total &gt;= 500) {
  // do this
} else {
  // otherwise, do this
}</pre>
<p>These are the comparisons you'll use most:</p>
<ul><li><code>&gt;</code> more than, <code>&lt;</code> less than</li><li><code>&gt;=</code> at least, <code>&lt;=</code> at most</li><li><code>===</code> exactly the same</li></ul>
<h2>Try it</h2>
<ol><li>Run it. The customer has to pay for delivery.</li><li>Change <code>total</code> until delivery is free. What's the smallest number that works?</li><li>Make delivery free from Ksh 300 instead.</li></ol>`,
      practice: `<h1>Delivery</h1>
<p id="answer"></p>

<script>
  const total = 450;
  let message;

  if (total >= 500) {
    message = "Delivery is free.";
  } else {
    message = "Delivery costs Ksh 100.";
  }

  document.getElementById("answer").textContent = message;
</script>
`,
    },
    {
      title: "Write a function",
      html: `<p>A <strong>function</strong> is a set of steps with a name. Write it once, then use it as often as you like.</p>
<pre>function greet(name) {
  return "Habari, " + name;
}</pre>
<ul><li><code>name</code> is what you give the function</li><li><code>return</code> sends an answer back</li></ul>
<h2>Try it</h2>
<ol><li>Run it and read the two greetings.</li><li>Add a third person.</li><li>Change the function so it ends every greeting with an exclamation mark. You only have to change one line.</li></ol>`,
      practice: `<h1>Greetings</h1>
<p id="first"></p>
<p id="second"></p>

<script>
  function greet(name) {
    return "Habari, " + name;
  }

  document.getElementById("first").textContent = greet("Amina");
  document.getElementById("second").textContent = greet("Otieno");
</script>
`,
    },
    {
      title: "Build a change calculator",
      html: `<p>Now you'll put it all together: a calculator that tells a shopkeeper how much change to give.</p>
<h2>How it works</h2>
<ol><li>The page reads the two numbers when you press the button.</li><li><code>Number()</code> turns what was typed into a number.</li><li>An <code>if</code> checks whether the customer paid enough.</li></ol>
<h2>Try it</h2>
<ol><li>Run it, then enter a price of 130 and 200 paid.</li><li>Pay less than the price. What does it say?</li><li>Change the message for when the customer pays the exact amount. You'll need another <code>if</code>.</li></ol>`,
      practice: `<h1>Change calculator</h1>
<p><label>Price <input id="price" type="number"></label></p>
<p><label>Paid <input id="paid" type="number"></label></p>
<button onclick="work()">Work it out</button>
<p id="answer"></p>

<script>
  function work() {
    const price = Number(document.getElementById("price").value);
    const paid = Number(document.getElementById("paid").value);
    let message;

    if (paid >= price) {
      message = "Give back Ksh " + (paid - price);
    } else {
      message = "They still owe Ksh " + (price - paid);
    }

    document.getElementById("answer").textContent = message;
  }
</script>
`,
    },
  ],
  quiz: {
    title: "JavaScript check",
    description: "4 questions. You can try again as many times as you like.",
    passScore: 70,
    isPublished: true,
    questions: [
      { type: "MCQ", prompt: "Which word do you use for a value that will change?", options: ["const", "let", "if", "return"], correctAnswer: [1], explanation: "const is for values that stay the same." },
      { type: "MCQ", prompt: "total is 500. Is total >= 500 true?", options: ["Yes", "No", "Only on Mondays", "It causes an error"], correctAnswer: [0], explanation: ">= means at least, so 500 counts." },
      { type: "MCQ", prompt: "What does return do?", options: ["Starts the page again", "Sends an answer back from a function", "Deletes a variable", "Repeats the last line"], correctAnswer: [1], explanation: "The code that called the function gets the answer." },
      { type: "MCQ", prompt: "Someone types 130 in a box. How do you turn it into a number?", options: ["Text(value)", "Number(value)", "value + 1", "let value"], correctAnswer: [1], explanation: "What people type arrives as text until you change it." },
    ],
  },
  assignment: {
    title: "Project: a calculator people need",
    description: `Build a small calculator for something real, such as matatu fares, airtime, rent shared between friends or the profit on a day's sales.

Your page needs:
1. A heading that says what it works out
2. At least two boxes to type numbers in
3. A button
4. An answer that appears on the page
5. A helpful message when something is missing or wrong

Write it in the Practice box of the last lesson, then paste all your code here.`,
  },
};

export const posterDesign: SampleCourse = {
  course: {
    id: "sample-poster-design",
    title: "Design a poster people notice",
    subtitle: "Simple rules that work in any design app, even on a phone",
    description: `<p>Good design isn't about expensive software. A few rules make the difference, and they work in any free app on your phone.</p>
<p><strong>By the end you'll be able to:</strong></p>
<ul><li>Decide what a poster has to say</li><li>Arrange it so people read the right thing first</li><li>Choose colours and letters that are easy to read</li><li>Ask for useful feedback and improve your work</li></ul>`,
    category: "Creative & Advanced Tech",
    subCategory: "UI/UX",
    level: "Beginner",
  },
  lessons: [
    {
      title: "Start with one message",
      html: `<p>Someone walking past gives your poster about three seconds. It can say one thing well, or five things badly.</p>
<h2>Answer these first</h2>
<ol><li><strong>Who is it for?</strong> Parents, students, customers?</li><li><strong>What should they do?</strong> Come, call, buy?</li><li><strong>What do they need to know?</strong> Usually what, when and where.</li></ol>
<h2>Then cut</h2>
<p>Write everything down, then remove whatever doesn't help someone act. A poster for a football match needs the day, time and place. It doesn't need the history of the club.</p>
<h2>Try it</h2>
<p>Choose an event near you. Write its message in 12 words or fewer.</p>`,
    },
    {
      title: "Guide the eye",
      html: `<p>People look at the biggest thing first. Decide what that should be.</p>
<h2>Three sizes are enough</h2>
<ul><li><strong>Big:</strong> the message</li><li><strong>Medium:</strong> when and where</li><li><strong>Small:</strong> the contact details</li></ul>
<h2>Line things up</h2>
<p>Pick one edge, usually the left, and start everything there. It looks tidy straight away.</p>
<h2>Leave space empty</h2>
<p>Empty space isn't wasted. It's what makes the message stand out.</p>
<h2>Try it</h2>
<p>Draw your poster on paper with three boxes: big, medium and small. Show it to someone for three seconds, then ask what they remember.</p>`,
    },
    {
      title: "Colours and letters",
      html: `<h2>Two colours and one more</h2>
<p>Choose a main colour, a background colour, and one bright colour for the most important thing. If everything is bright, nothing stands out.</p>
<h2>Make it readable</h2>
<ul><li>Put dark letters on a light background, or light on dark</li><li>Yellow letters on white disappear. So does red on blue</li><li>Use one or two kinds of lettering, not five</li><li>Don't write long sentences in capitals. They're slower to read</li></ul>
<h2>The arm's length test</h2>
<p>Hold your phone at arm's length and squint. If you can't read the message, make it bigger or change the colours.</p>
<h2>Try it</h2>
<p>Run the code below, then change the two colours until the sign is easy to read.</p>`,
      practice: `<style>
  .sign {
    background: yellow;
    color: white;
    padding: 24px;
    text-align: center;
  }
</style>

<div class="sign">
  <h1>Football final</h1>
  <p>Saturday 3pm, school field</p>
</div>
`,
    },
    {
      title: "Get feedback and finish",
      html: `<p>You've looked at your poster for an hour. You can't see it freshly any more, but someone else can.</p>
<h2>Ask better questions</h2>
<p>"Do you like it?" gets you a polite yes. Ask these instead:</p>
<ul><li>What is this poster telling you to do?</li><li>What did you look at first?</li><li>Is anything missing?</li></ul>
<h2>Check before you print</h2>
<ol><li>Read every word aloud. Check the date and the phone number twice.</li><li>Only use photos you took or have permission to use.</li><li>Print one copy first, not a hundred.</li></ol>
<h2>Try it</h2>
<p>Show your poster to two people. Change one thing because of what they said.</p>`,
    },
  ],
  quiz: {
    title: "Poster design check",
    description: "4 questions. You can try again as many times as you like.",
    passScore: 70,
    isPublished: true,
    questions: [
      { type: "MCQ", prompt: "What should be biggest on a poster?", options: ["The logo", "The main message", "The phone number", "Your name"], correctAnswer: [1], explanation: "People read the biggest thing first." },
      { type: "MCQ", prompt: "Which is easiest to read?", options: ["Yellow on white", "Red on blue", "Dark blue on white", "Light grey on white"], correctAnswer: [2], explanation: "Strong contrast between light and dark is easiest on the eyes." },
      { type: "MCQ", prompt: "Which question gets the most useful feedback?", options: ["Do you like it?", "Is it good?", "What did you look at first?", "Did I do well?"], correctAnswer: [2], explanation: "The answer tells you whether the poster is working." },
      { type: "MULTI_SELECT", prompt: "What should you check before printing? Choose every correct answer.", options: ["The date and phone number", "That you may use the photos", "That every space is filled"], correctAnswer: [0, 1], explanation: "Empty space helps the message stand out." },
    ],
  },
  assignment: {
    title: "Project: a poster for a real event",
    description: `Design a poster for something happening near you. You can use any app, or draw it on paper and take a photo.

Your poster needs:
1. One clear message
2. When and where
3. Three sizes of text
4. No more than three colours

Upload your poster as a picture or PDF. In the answer box, say who it's for and one thing you changed after getting feedback.`,
  },
};

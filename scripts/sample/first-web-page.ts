import type { QuizInput } from "@/lib/quiz";

/** A complete beginner course. Edit it here before running `npm run sample`, or on the site afterwards. */
export const course = {
  id: "sample-first-web-page",
  title: "Build your first web page",
  subtitle: "Start from nothing and finish with a page of your own",
  description: `<p>You'll write real HTML and CSS from the first lesson, and see the result straight away. You don't need any experience, and a phone is enough to follow along.</p>
<p><strong>By the end you'll be able to:</strong></p>
<ul><li>Write headings, paragraphs, lists, links and images in HTML</li><li>Change colours, fonts and spacing with CSS</li><li>Make a page that fits a phone screen</li><li>Make a button do something with JavaScript</li></ul>
<p>There are 7 short lessons, a quiz and one project.</p>`,
  category: "Programming",
  subCategory: "Web Development",
  level: "Beginner",
};

export const lessons: { title: string; html: string; practice: string }[] = [
  {
    title: "What a web page is made of",
    html: `<p>Every web page is a text file. The text is written in <strong>HTML</strong>, which tells the browser what each part of the page is: a heading, a paragraph, a picture.</p>
<h2>Tags</h2>
<p>HTML uses <strong>tags</strong>. Most come in pairs, with the content in between:</p>
<pre>&lt;h1&gt;Karibu!&lt;/h1&gt;</pre>
<ul><li><code>&lt;h1&gt;</code> opens the heading</li><li><code>Karibu!</code> is what people see</li><li><code>&lt;/h1&gt;</code> closes it. Notice the slash</li></ul>
<p>The opening tag, the content and the closing tag together are called an <strong>element</strong>.</p>
<h2>Try it</h2>
<ol><li>Press <strong>Run</strong> in the Practice box below.</li><li>Change the name to yours and press <strong>Run</strong> again.</li><li>Add a second paragraph about where you live.</li></ol>
<p>You can't break anything. If you get lost, press <strong>Start again</strong>.</p>`,
    practice: `<h1>Hello, I'm Achieng</h1>
<p>This is my first web page.</p>
`,
  },
  {
    title: "Headings, paragraphs and lists",
    html: `<p>These three elements make up most of the text on the web.</p>
<h2>Headings</h2>
<p>There are six sizes, from <code>&lt;h1&gt;</code> to <code>&lt;h6&gt;</code>. Use one <code>&lt;h1&gt;</code> for the page's title, <code>&lt;h2&gt;</code> for each main part, and <code>&lt;h3&gt;</code> for parts inside those.</p>
<p>Choose a heading for its meaning, not its size. People who can't see the screen use headings to find their way around.</p>
<h2>Lists</h2>
<ul><li><code>&lt;ul&gt;</code> makes a list with bullets</li><li><code>&lt;ol&gt;</code> makes a list with numbers, for things in order</li><li><code>&lt;li&gt;</code> is one item. It goes inside either kind</li></ul>
<h2>Try it</h2>
<ol><li>Run the page. It's a menu for a small food kiosk.</li><li>Add two more items to the menu.</li><li>Under "How to order", change <code>&lt;ul&gt;</code> and <code>&lt;/ul&gt;</code> to <code>&lt;ol&gt;</code> and <code>&lt;/ol&gt;</code>. What changes?</li></ol>`,
    practice: `<h1>Mama Njeri's Kiosk</h1>
<p>Fresh food every day.</p>

<h2>Menu</h2>
<ul>
  <li>Chapati</li>
  <li>Beans</li>
</ul>

<h2>How to order</h2>
<ul>
  <li>Choose your food</li>
  <li>Pay at the counter</li>
  <li>Enjoy your meal</li>
</ul>
`,
  },
  {
    title: "Links and images",
    html: `<p>Links are what make it a <em>web</em>. They connect one page to another.</p>
<h2>Attributes</h2>
<p>Some tags need extra information. We write it inside the opening tag as an <strong>attribute</strong>:</p>
<pre>&lt;a href="https://www.wikipedia.org"&gt;Read more&lt;/a&gt;</pre>
<p>Here <code>href</code> is the attribute. It says where the link goes.</p>
<h2>Images</h2>
<pre>&lt;img src="/lion.jpeg" alt="A lion"&gt;</pre>
<ul><li><code>src</code> says where the picture is</li><li><code>alt</code> describes it, for people who can't see it or whose internet is too slow to load it</li></ul>
<p>An image has no content between tags, so it has no closing tag.</p>
<h2>Try it</h2>
<ol><li>Run the page.</li><li>Write a better <code>alt</code> description.</li><li>Change <code>/lion.jpeg</code> to <code>/no-picture.jpeg</code> and run it. Your description appears instead of the picture.</li><li>Add a link to a website you like.</li></ol>
<p>Some websites don't open inside the small preview. That's normal, and the link will work on a real page.</p>`,
    practice: `<h1>Animals of Kenya</h1>

<img src="/lion.jpeg" alt="A lion" width="250">

<p>
  Lions live in groups called prides.
  <a href="https://www.wikipedia.org">Read more</a>
</p>
`,
  },
  {
    title: "Colours and fonts with CSS",
    html: `<p>HTML says what things are. <strong>CSS</strong> says how they look.</p>
<h2>A CSS rule</h2>
<pre>h1 {
  color: green;
}</pre>
<ul><li><code>h1</code> is the <strong>selector</strong>: what to change</li><li><code>color</code> is the <strong>property</strong>: which part of its look</li><li><code>green</code> is the <strong>value</strong></li></ul>
<p>Put rules between <code>&lt;style&gt;</code> and <code>&lt;/style&gt;</code>. End each line with a semicolon.</p>
<h2>Classes</h2>
<p>To change some elements but not others, give them a class. In CSS, a class name starts with a dot:</p>
<pre>&lt;p class="price"&gt;Ksh 50&lt;/p&gt;

.price { color: red; }</pre>
<h2>Try it</h2>
<ol><li>Change the heading to your favourite colour.</li><li>Change <code>font-size</code> to <code>24px</code>.</li><li>Add a third product with its own price, using the same class.</li></ol>
<p>Always check that text is easy to read against its background. Yellow on white is very hard to read.</p>`,
    practice: `<h1>Shop</h1>

<p>Notebook</p>
<p class="price">Ksh 50</p>

<p>Pen</p>
<p class="price">Ksh 20</p>

<style>
  body {
    font-family: sans-serif;
    font-size: 18px;
  }

  h1 {
    color: green;
  }

  .price {
    color: darkred;
    font-weight: bold;
  }
</style>
`,
  },
  {
    title: "Space and boxes",
    html: `<p>To the browser, every element is a box. Good spacing between boxes is what makes a page look tidy.</p>
<h2>Three kinds of space</h2>
<ul><li><code>padding</code> is space <strong>inside</strong> the box, around the content</li><li><code>border</code> is the line around the box</li><li><code>margin</code> is space <strong>outside</strong> the box, between it and the next one</li></ul>
<h2>Grouping</h2>
<p><code>&lt;div&gt;</code> groups elements so you can style them together. It has no look of its own until you add CSS.</p>
<h2>Try it</h2>
<ol><li>Change <code>padding</code> to <code>40px</code>, then to <code>0</code>. Watch the text.</li><li>Change <code>margin</code> and watch the gap between the cards.</li><li>Set <code>border-radius</code> to <code>20px</code>.</li><li>Add a third card.</li></ol>`,
    practice: `<div class="card">
  <h2>Football</h2>
  <p>Every Saturday at the community field.</p>
</div>

<div class="card">
  <h2>Coding club</h2>
  <p>Every Tuesday after school.</p>
</div>

<style>
  body {
    font-family: sans-serif;
  }

  .card {
    background: lightyellow;
    border: 2px solid orange;
    border-radius: 8px;
    padding: 16px;
    margin: 12px;
  }
</style>
`,
  },
  {
    title: "Make it fit a phone",
    html: `<p>Many people will open your page on a phone, so it has to fit a small screen.</p>
<h2>Three habits</h2>
<ol><li>Use <code>max-width</code> instead of <code>width</code>. The box can then shrink on a small screen.</li><li>Give images <code>max-width: 100%</code>, so they never get wider than the page.</li><li>Let things that sit side by side move onto a new line, with <code>flex-wrap: wrap</code>.</li></ol>
<h2>One line for real pages</h2>
<p>When you save a page as a file, put this near the top. Without it, phones shrink the whole page:</p>
<pre>&lt;meta name="viewport" content="width=device-width"&gt;</pre>
<p>The Practice box adds it for you.</p>
<h2>Try it</h2>
<ol><li>Run the page. The big box is too wide, so you have to scroll sideways.</li><li>In <code>.page</code>, change <code>width</code> to <code>max-width</code> and run it again.</li><li>In <code>.row</code>, change <code>nowrap</code> to <code>wrap</code>.</li></ol>`,
    practice: `<div class="page">
  <h1>Kenya in pictures</h1>
  <div class="row">
    <img src="/kenya.jpeg" alt="Kenya">
    <img src="/lion.jpeg" alt="A lion">
    <img src="/maasai.jpeg" alt="Maasai people">
  </div>
</div>

<style>
  body {
    font-family: sans-serif;
  }

  .page {
    width: 900px;
    padding: 12px;
    background: aliceblue;
  }

  .row {
    display: flex;
    flex-wrap: nowrap;
    gap: 12px;
  }

  img {
    width: 200px;
    max-width: 100%;
  }
</style>
`,
  },
  {
    title: "Make a button work",
    html: `<p>HTML is the content and CSS is the look. <strong>JavaScript</strong> makes a page do things.</p>
<h2>How it works</h2>
<pre>button.addEventListener("click", () =&gt; {
  message.textContent = "Asante!";
});</pre>
<p>This says: when someone clicks the button, change the text of the message.</p>
<p>First, JavaScript has to find the elements. We give them an <code>id</code> in HTML and look them up with <code>document.getElementById</code>.</p>
<h2>Finding mistakes</h2>
<p><code>console.log</code> writes a message for you, not for visitors. In the Practice box, messages and errors appear under the preview. Everyone makes mistakes, and reading the error is how you fix them.</p>
<h2>Try it</h2>
<ol><li>Run the page and press the button a few times.</li><li>Make the count go up by 2 each time.</li><li>Change the message so it says your name.</li><li>Delete one of the brackets and run it. Read the error, then put the bracket back.</li></ol>
<p>Next, take the quiz. Then build your own page in the project.</p>`,
    practice: `<h1>Say hello</h1>
<button id="hello">Press me</button>
<p id="message">Nobody has pressed it yet.</p>

<script>
  const button = document.getElementById("hello");
  const message = document.getElementById("message");
  let count = 0;

  button.addEventListener("click", () => {
    count = count + 1;
    message.textContent = "Habari! Pressed " + count + " times.";
    console.log("The count is now", count);
  });
</script>
`,
  },
];

export const quiz: QuizInput = {
  title: "Check what you know",
  description: "8 questions. You can try again as many times as you like.",
  passScore: 70,
  isPublished: true,
  questions: [
    { type: "MCQ", prompt: "What does HTML do?", options: ["Says what each part of a page is", "Chooses the colours on a page", "Makes the internet faster", "Keeps your password safe"], correctAnswer: [0], explanation: "HTML describes the content. Colours come from CSS." },
    { type: "MCQ", prompt: "Which one closes a paragraph correctly?", options: ["<p/>", "<p>", "</p>", "<end p>"], correctAnswer: [2], explanation: "A closing tag has a slash before its name." },
    { type: "MCQ", prompt: "You're writing the steps of a recipe, in order. Which element should you use for the list?", options: ["<ul>", "<ol>", "<li>", "<h1>"], correctAnswer: [1], explanation: "<ol> is an ordered list, so it shows numbers." },
    { type: "MCQ", prompt: "Which attribute says where a link goes?", options: ["src", "alt", "class", "href"], correctAnswer: [3], explanation: "href goes on the <a> tag. src is for images." },
    { type: "MULTI_SELECT", prompt: "When does the alt text of an image help? Choose every correct answer.", options: ["When a blind person uses a screen reader", "When the picture doesn't load", "When you want the picture to be bigger"], correctAnswer: [0, 1], explanation: "alt describes the picture for people who can't see it, for any reason." },
    { type: "MCQ", prompt: "Which rule makes every h1 blue?", options: ["h1 = blue;", ".h1 { color: blue; }", "h1 { color: blue; }", "<h1 blue>"], correctAnswer: [2], explanation: "A dot is only for class names. h1 is an element, so it has no dot." },
    { type: "MCQ", prompt: "The text in your card touches its border. Which property adds space between them?", options: ["padding", "margin", "color", "font-size"], correctAnswer: [0], explanation: "padding is inside the border. margin is outside it." },
    { type: "MULTI_SELECT", prompt: "Which of these help a page fit a phone? Choose every correct answer.", options: ["Using max-width instead of a fixed width", "Setting every box to 900px wide", "Letting items wrap onto a new line"], correctAnswer: [0, 2], explanation: "A fixed 900px box is wider than any phone, so people have to scroll sideways." },
  ],
};

export const assignment = {
  title: "Project: a page of your own",
  description: `Build a page about something you care about: yourself, a family business, a team, or your community.

Your page needs:
1. One main heading and at least two smaller headings
2. A list
3. A link
4. An image with an alt description
5. CSS for colours, fonts and spacing
6. To fit a phone screen without scrolling sideways

Write it in the Practice box of any lesson. When you're happy with it, copy all your code and paste it here as your answer.

Don't include your phone number, home address or ID number.

How it's marked: 60 points for the list above (10 each), 20 for clear writing, and 20 for a tidy design.`,
  points: 100,
};

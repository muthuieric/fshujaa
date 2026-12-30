import { existsSync } from "node:fs";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";

import { getBadges, getPoints, getStreaks } from "@/lib/achievements";
import { toCalendarFile } from "@/lib/calendar";
import { createJoinCode, tidyJoinCode } from "@/lib/groups";
import { errorResponse, HttpError } from "@/lib/api";
import { errorMessage } from "@/lib/errorMessage";
import { paginate, pick, readSearch } from "@/lib/listing";
import { can, permissions, type Permission, type Role } from "@/lib/permissions";
import { secondsLeft } from "@/lib/attempts";
import { describeError } from "@/lib/reportError";
import { shuffled } from "@/lib/shuffle";
import { translate } from "@/lib/i18n";
import { isPaystackWebhook } from "@/lib/paystack";
import { toKenyanMobile } from "@/lib/phone";
import { gradeQuiz, quizSchema } from "@/lib/quiz";
import { sampleCourses, samplePath } from "@/lib/sampleData/courses";
import { cleanHtml } from "@/lib/richText";
import { getNextStep, getStepProgress } from "@/lib/steps";
import { liveClassSchema, submissionSchema } from "@/lib/validation";

const questions = [
  { id: "a", points: 1, correctAnswer: [0] },
  { id: "b", points: 1, correctAnswer: [0, 2] },
  { id: "c", points: 1, correctAnswer: [1] },
];

test("a question counts only when every correct option is chosen", () => {
  assert.deepEqual(gradeQuiz(questions, { a: [0], b: [2, 0], c: [1] }, 70), { score: 100, passed: true, correctCount: 3 });
  assert.equal(gradeQuiz(questions, { a: [0], b: [0], c: [1] }, 70).passed, false);
  assert.equal(gradeQuiz(questions, { a: [0], b: [0, 1, 2], c: [1] }, 70).correctCount, 2);
});

test("a near miss never shows as the pass mark", () => {
  assert.deepEqual(gradeQuiz(questions, { a: [0], b: [0, 2] }, 67), { score: 66, passed: false, correctCount: 2 });
  assert.equal(gradeQuiz([], {}, 70).passed, false);
});

test("quizzes need a valid correct answer", () => {
  const quiz = (correctAnswer: number[]) => ({
    title: "Quiz", passScore: 70, isPublished: true,
    questions: [{ prompt: "?", type: "MCQ", options: ["x", "y"], correctAnswer }],
  });
  assert.equal(quizSchema.safeParse(quiz([1])).success, true);
  for (const bad of [[], [2], [0, 1]]) assert.equal(quizSchema.safeParse(quiz(bad)).success, false);
});

test("Kenyan mobile numbers are tidied, others refused", () => {
  for (const input of ["0712 345 678", "+254712345678", "254-712-345-678", "712345678"]) assert.equal(toKenyanMobile(input), "+254712345678");
  assert.equal(toKenyanMobile("0112345678"), "+254112345678");
  for (const input of ["", "12345", "0212345678", "+15551234567"]) assert.equal(toKenyanMobile(input), null);
});

test("the next step is the first unfinished lesson, then an unpassed quiz", () => {
  const section = (id: string, isCompleted: boolean) => ({ id, title: id, progress: [{ isCompleted }] });
  const quiz = { id: "q", title: "Quiz", attempts: [] as { id: string }[] };
  assert.equal(getNextStep({ id: "c", assignments: [], sections: [section("1", true), section("2", false)], quizzes: [quiz] })?.href, "/courses/c/sections/2");
  assert.equal(getNextStep({ id: "c", assignments: [], sections: [section("1", true)], quizzes: [quiz] })?.href, "/courses/c/quizzes/q");
  assert.equal(getNextStep({ id: "c", assignments: [], sections: [section("1", true)], quizzes: [{ ...quiz, attempts: [{ id: "x" }] }] }), null);
});

test("only genuine, recent Paystack webhooks are accepted", () => {
  process.env.PAYSTACK_SECRET_KEY = "sk_test";
  process.env.PAYSTACK_WEBHOOK_SECRET = "whsec_test";
  const body = '{"event":"charge.success"}';
  const sign = (key: string, text: string) => createHmac("sha512", key).update(text).digest("hex");
  const header = (key: string, age = 0) => {
    const time = Math.floor(Date.now() / 1000) - age;
    return new Headers({ "paystack-signature": `t=${time},v1=whk_1:${sign(key, `${time}.${body}`)}` });
  };
  assert.equal(isPaystackWebhook(body, header("whsec_test")), true);
  assert.equal(isPaystackWebhook(body, header("wrong")), false);
  assert.equal(isPaystackWebhook(body, header("whsec_test", 600)), false);
  assert.equal(isPaystackWebhook(body, new Headers({ "x-paystack-signature": sign("sk_test", body) })), true);
  assert.equal(isPaystackWebhook(body, new Headers()), false);
});

test("lesson text can't carry scripts", () => {
  const html = cleanHtml('<p onclick="x()">Hi<script>alert(1)</script><a href="javascript:alert(1)">link</a><img src="x" onerror="x()"></p>');
  assert.match(html, /Hi/);
  assert.doesNotMatch(html, /script|onclick|onerror/);
});

test("spaces from the editor let lines wrap between words", () => {
  assert.equal(cleanHtml("<p>one&nbsp;two\u00a0three</p>"), "<p>one two three</p>");
});

test("submitted files must be uploads on this site", () => {
  const check = (fileUrl: string) => submissionSchema.safeParse({ assignmentId: "a", fileUrl }).success;
  assert.equal(check("/api/files/submissions/u/a.pdf"), true);
  assert.equal(check("https://evil.example/a.pdf"), false);
  assert.equal(check("javascript:alert(1)"), false);
});

test("translations fill in values and fall back to English", () => {
  assert.equal(translate("sw", "{count} lessons", { count: 3 }), "Masomo 3");
  assert.equal(translate("sw", "Not translated yet"), "Not translated yet");
});

test("streaks use Kenyan days and survive until the end of today", () => {
  const at = (text: string) => new Date(text);
  // 22:30 UTC is already the next day in Kenya
  const days = [at("2026-12-26T10:00:00Z"), at("2026-12-27T22:30:00Z"), at("2026-12-27T08:00:00Z"), at("2026-12-29T07:00:00Z")];
  assert.deepEqual(getStreaks(days, at("2026-12-30T12:00:00Z")), { current: 4, best: 4 });
  assert.deepEqual(getStreaks(days, at("2026-12-30T21:30:00Z")), { current: 0, best: 4 });
  assert.deepEqual(getStreaks([], at("2026-12-30T12:00:00Z")), { current: 0, best: 0 });
});

test("points and badges follow the work done", () => {
  const totals = { lessons: 10, quizzes: 1, hasFullMarks: false, certificates: 1, bestStreak: 6 };
  assert.equal(getPoints(totals), 220);
  assert.deepEqual(getBadges(totals).filter((badge) => badge.isEarned).map((badge) => badge.name), ["First lesson", "10 lessons", "First quiz passed", "First certificate"]);
});

test("calendar files are valid and safe", () => {
  const file = toCalendarFile({
    id: "x", title: "Maswali; week 2, part 1\nBEGIN:VEVENT " + "é".repeat(80), joinUrl: "https://meet.google.com/abc",
    startsAt: new Date("2027-01-05T14:00:00Z"), durationMinutes: 90, createdAt: new Date("2026-12-30T00:00:00Z"),
  });
  assert.match(file, /DTSTART:20270105T140000Z\r\nDTEND:20270105T153000Z\r\n/);
  assert.match(file, /SUMMARY:Maswali\\; week 2\\, part 1\\nBEGIN/);
  assert.equal(file.split("\r\n").filter((line) => line === "BEGIN:VEVENT").length, 1);
  assert.ok(file.split("\r\n").every((line) => Buffer.byteLength(line) <= 75));
});

test("join codes are easy to copy and forgiving to type", () => {
  assert.match(createJoinCode(), /^[A-HJ-NP-Z2-9]{8}$/);
  assert.equal(tidyJoinCode(" abcd-2345 "), "ABCD2345");
});

test("links people add must be https", () => {
  const live = (joinUrl: string) => liveClassSchema.safeParse({ courseId: "c", title: "Live", startsAt: "2999-01-01T10:00:00+03:00", durationMinutes: 60, joinUrl }).success;
  assert.equal(live("https://meet.google.com/abc"), true);
  for (const bad of ["javascript:alert(1)", "http://x.example", "meet.google.com/abc", ""]) assert.equal(live(bad), false);
});

test("every sample course is complete and its text survives cleaning", () => {
  for (const { course, lessons, quiz } of sampleCourses) {
    assert.equal(quizSchema.safeParse(quiz).success, true, course.id);
    assert.equal(cleanHtml(course.description).replace(/\s/g, ""), course.description.replace(/\s/g, ""), course.id);
    assert.ok(existsSync(`public/covers/${course.id}.jpg`), course.id);
    for (const { title, html, htmlSw, practice = "" } of lessons) {
      assert.ok(title && practice.length < 20_000);
      for (const text of [html, htmlSw || ""]) assert.equal(cleanHtml(text), text, title);
    }
  }
  assert.ok(samplePath.courseIds.every((id) => sampleCourses.some((item) => item.course.id === id)));
});

test("page numbers stay within the list", () => {
  assert.deepEqual(paginate(45, "2"), { page: 2, pages: 3, total: 45, skip: 20, take: 20 });
  for (const [asked, page] of [["99", 3], ["0", 1], ["-5", 1], ["abc", 1], ["1.9", 1], [undefined, 1]] as const) assert.equal(paginate(45, asked).page, page);
  assert.equal(paginate(0, "3").page, 1);
});

test("only offered sort and filter values are used", async () => {
  assert.equal(pick("title", ["newest", "title"]), "title");
  for (const bad of ["", undefined, "id; drop table", "__proto__"]) assert.equal(pick(bad, ["newest", "title"]), "newest");
  assert.deepEqual(await readSearch(Promise.resolve({ q: " html ", page: ["1", "2"], sort: undefined })), { q: "html", page: "", sort: "" });
});

test("admins can do everything, instructors teach, students learn", () => {
  const all = Object.keys(permissions) as Permission[];
  const allowed = (role: Role | null) => all.filter((permission) => can(role, permission));
  assert.deepEqual(allowed("ADMIN"), all);
  assert.deepEqual(allowed("INSTRUCTOR"), ["courses:teach"]);
  assert.deepEqual(allowed("STUDENT"), []);
  assert.deepEqual(allowed(null), []);
});

test("failures become clear responses without leaking details", async () => {
  const log = console.error;
  console.error = () => {};
  try {
    const check = async (err: unknown, status: number, text: string) => {
      const response = errorResponse("TEST", err);
      assert.equal(response.status, status);
      assert.equal(await response.text(), text);
      return response;
    };
    await check(new HttpError(403, "Forbidden"), 403, "Forbidden");
    await check(Object.assign(new Error("secret"), { code: "P2025" }), 404, "Not Found");
    await check(Object.assign(new Error("secret"), { code: "P2002" }), 409, "This already exists");
    await check(Object.assign(new Error("secret"), { code: "P1001" }), 503, "The site is busy. Try again in a moment.");
    let json: unknown;
    try { JSON.parse("{"); } catch (err) { json = err; }
    await check(json, 400, "Invalid request");
    const response = await check(new Error("password=hunter2"), 500, "Internal Server Error");
    assert.match(response.headers.get("X-Error-Reference") || "", /^[0-9a-f]{8}$/);
  } finally {
    console.error = log;
  }
});

test("people see a helpful message when a request fails", () => {
  const failure = (status?: number, data?: string) => ({ isAxiosError: true, response: status ? { status, data } : undefined });
  assert.equal(errorMessage(failure(400, "Add a title")), "Add a title");
  assert.equal(errorMessage(failure(401, "Unauthorized")), "Sign in again to continue.");
  assert.equal(errorMessage(failure(500, "Internal Server Error")), "Something went wrong!");
  assert.equal(errorMessage(failure(404, "<!DOCTYPE html>")), "Something went wrong!");
  assert.match(errorMessage(failure()), /Check your internet/);
});

test("the quiz clock runs from when it started", () => {
  const start = new Date("2026-12-30T10:00:00Z");
  assert.equal(secondsLeft(start, 10, new Date("2026-12-30T10:04:00Z")), 360);
  assert.equal(secondsLeft(start, 10, new Date("2026-12-30T11:00:00Z")), 0);
});

test("shuffling keeps every item and leaves the original alone", () => {
  const items = [0, 1, 2, 3, 4, 5, 6, 7];
  assert.deepEqual([...shuffled(items)].sort(), items);
  assert.ok(Array.from({ length: 20 }, () => shuffled(items).join()).some((order) => order !== items.join()));
});

test("error reports keep the reason and drop email addresses", () => {
  const err = Object.assign(new Error("Invalid call\n\n  data for amina@example.com\nCan't reach amina@example.com"), { code: "P1001" });
  assert.equal(describeError(err), "Error P1001: Can't reach [email]");
  assert.equal(describeError("text"), "Unknown error");
});

test("a course is only 100% when its quizzes are passed too", () => {
  const done = { progress: [{ isCompleted: true }] };
  const todo = { progress: [] };
  const passed = { attempts: [{ id: "a" }] };

  const waiting = getStepProgress({ sections: [done, done], quizzes: [{ attempts: [] }] });
  assert.equal(waiting.percent, 66);
  assert.equal(waiting.quizzesLeft, 1);
  assert.equal(getStepProgress({ sections: [done, done], quizzes: [passed] }).percent, 100);
  // Never rounded up to 100
  assert.equal(getStepProgress({ sections: [...Array(299).fill(done), todo] }).percent, 99);
  assert.deepEqual(getStepProgress({ sections: [todo, done] }).steps, [false, true]);
  assert.equal(getStepProgress({ sections: [] }).percent, 0);
});

test("handed-in work isn't the next step, and only passed work finishes a course", () => {
  const work = (status?: string) => ({ id: "w", title: "Project", submissions: status ? [{ status }] : [] });
  const course = (status?: string) => ({ id: "c", sections: [{ id: "s", title: "S", progress: [{ isCompleted: true }] }], quizzes: [], assignments: [work(status)] });

  assert.equal(getNextStep(course())?.href, "/courses/c/assignments/w");
  assert.equal(getNextStep(course("RETURNED"))?.href, "/courses/c/assignments/w");
  assert.equal(getNextStep(course("SUBMITTED")), null);
  const waiting = getStepProgress(course("SUBMITTED"));
  assert.deepEqual([waiting.percent, waiting.assignmentsLeft, waiting.assignmentsWaiting], [50, 0, 1]);
  assert.equal(getStepProgress(course("GRADED")).percent, 100);
});

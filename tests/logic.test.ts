import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";

import { translate } from "@/lib/i18n";
import { isPaystackWebhook } from "@/lib/paystack";
import { toKenyanMobile } from "@/lib/phone";
import { gradeQuiz, quizSchema } from "@/lib/quiz";
import { cleanHtml } from "@/lib/richText";
import { getNextStep } from "@/lib/steps";
import { submissionSchema } from "@/lib/validation";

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
  assert.equal(getNextStep({ id: "c", sections: [section("1", true), section("2", false)], quizzes: [quiz] })?.href, "/courses/c/sections/2");
  assert.equal(getNextStep({ id: "c", sections: [section("1", true)], quizzes: [quiz] })?.href, "/courses/c/quizzes/q");
  assert.equal(getNextStep({ id: "c", sections: [section("1", true)], quizzes: [{ ...quiz, attempts: [{ id: "x" }] }] }), null);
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

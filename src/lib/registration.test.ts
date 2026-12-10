import { test } from "node:test";
import assert from "node:assert/strict";
import { computeAvailability, validateAnswer, validateAnswers, type PublicField } from "./registration";

const field = (overrides: Partial<PublicField>): PublicField => ({
  id: "f1",
  systemKey: null,
  label: "Field",
  type: "SHORT_TEXT",
  required: false,
  placeholder: null,
  helpText: null,
  options: [],
  minLength: null,
  maxLength: null,
  minValue: null,
  maxValue: null,
  ...overrides,
});

test("required fields must be filled", () => {
  const f = field({ required: true, label: "Name" });
  assert.equal(validateAnswer(f, ""), "Name is required");
  assert.equal(validateAnswer(f, "   "), "Name is required");
  assert.equal(validateAnswer(f, "Asha"), null);
  assert.equal(validateAnswer(field({ required: false }), undefined), null);
});

test("email and phone formats", () => {
  assert.ok(validateAnswer(field({ type: "EMAIL" }), "not-an-email"));
  assert.equal(validateAnswer(field({ type: "EMAIL" }), "a@b.co"), null);
  assert.equal(validateAnswer(field({ type: "PHONE" }), "+91 98765-43210"), null);
  assert.ok(validateAnswer(field({ type: "PHONE" }), "12ab"));
});

test("choice fields only accept configured options", () => {
  const radio = field({ type: "RADIO", options: ["A", "B"] });
  assert.equal(validateAnswer(radio, "A"), null);
  assert.ok(validateAnswer(radio, "C"));
  const checkbox = field({ type: "CHECKBOX", options: ["X", "Y"], required: true });
  assert.equal(validateAnswer(checkbox, ["X", "Y"]), null);
  assert.ok(validateAnswer(checkbox, []));
  assert.ok(validateAnswer(checkbox, ["Z"]));
});

test("number range and text length rules", () => {
  const age = field({ type: "NUMBER", label: "Age", minValue: 15, maxValue: 60 });
  assert.ok(validateAnswer(age, "10"));
  assert.ok(validateAnswer(age, "abc"));
  assert.equal(validateAnswer(age, "21"), null);
  const bio = field({ type: "LONG_TEXT", minLength: 5, maxLength: 10 });
  assert.ok(validateAnswer(bio, "abc"));
  assert.ok(validateAnswer(bio, "a".repeat(11)));
  assert.equal(validateAnswer(bio, "hello"), null);
});

test("validateAnswers collects errors by field id", () => {
  const errors = validateAnswers([field({ id: "a", required: true }), field({ id: "b", type: "EMAIL" })], { b: "bad" });
  assert.deepEqual(Object.keys(errors).sort(), ["a", "b"]);
});

const base = {
  status: "PUBLISHED",
  takenDown: false,
  registrationOpen: true,
  registrationStartAt: null,
  registrationEndAt: null,
  endAt: new Date(Date.now() + 86400000),
  maxRegistrations: null,
  totalRegistrations: 0,
  categories: [{ id: "c1", quantity: 2, registered: 0 }],
};

test("availability: open event with seats", () => {
  const a = computeAvailability(base);
  assert.equal(a.open, true);
  assert.equal(a.seatsLeft, 2);
});

test("availability: closes when sold out", () => {
  const a = computeAvailability({ ...base, totalRegistrations: 2, categories: [{ id: "c1", quantity: 2, registered: 2 }] });
  assert.equal(a.open, false);
  assert.match(a.reason!, /Sold out/);
});

test("availability: overall limit caps category seats", () => {
  const a = computeAvailability({ ...base, maxRegistrations: 3, totalRegistrations: 2, categories: [{ id: "c1", quantity: 10, registered: 2 }] });
  assert.equal(a.seatsLeft, 1);
  assert.equal(a.perCategory.c1, 1);
});

test("availability: closes after end date, before start date, when closed manually or unpublished", () => {
  assert.equal(computeAvailability({ ...base, registrationEndAt: new Date(Date.now() - 1000) }).open, false);
  assert.equal(computeAvailability({ ...base, registrationStartAt: new Date(Date.now() + 60000) }).open, false);
  assert.equal(computeAvailability({ ...base, registrationOpen: false }).open, false);
  assert.equal(computeAvailability({ ...base, status: "DRAFT" }).open, false);
  assert.equal(computeAvailability({ ...base, status: "CANCELLED" }).open, false);
});

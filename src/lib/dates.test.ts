import { test } from "node:test";
import assert from "node:assert/strict";
import { combineDateTime, formatDate, formatDateTime, splitDateTime } from "./dates";

test("IST round trip and formatting", () => {
  const d = combineDateTime("2027-02-20", "21:05");
  assert.equal(d.toISOString(), "2027-02-20T15:35:00.000Z");
  assert.deepEqual(splitDateTime(d), { date: "2027-02-20", time: "21:05" });
  assert.equal(formatDateTime(d), "Sat, 20 Feb 2027, 9:05 PM");
  assert.equal(formatDate(d, { weekday: undefined, year: undefined }), "20 Feb");
  assert.equal(formatDate(combineDateTime("2027-01-01", "00:30")), "Fri, 1 Jan 2027");
});

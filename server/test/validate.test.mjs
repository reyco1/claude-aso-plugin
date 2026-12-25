import test from "node:test";
import assert from "node:assert/strict";
import { validateMetadata } from "../../skills/aso/scripts/validate.mjs";

const promo = (name) => validateMetadata({ name }).warnings.filter((w) => w.includes("promotional")).join();
const rival = (fields, ...competitorTerms) => validateMetadata({ ...fields, competitorTerms }).errors.filter((e) => e.startsWith("Competitor")).join();

test("ordinary words that contain a promo word are fine", () => {
  for (const name of ["Stopwatch", "Desktop Notes", "Daily News Reader", "Freelance Invoices", "Wholesale Orders", "Topography Maps", "1 Minute Workout", "Track #10"]) assert.equal(promo(name), "", name);
});

test("real promo words are still caught", () => {
  for (const [name, word] of [["Best Habit Tracker", "best"], ["Free VPN", "free"], ["Top Recipes", "top"], ["New Year Planner", "new"], ["#1 Workout App", "#1"], ["Timer - FREE!", "free"]]) assert.match(promo(name), new RegExp(word), name);
});

test("competitor names match whole words, in any field", () => {
  assert.equal(rival({ name: "Calming Sounds" }, "Calm"), "");
  assert.match(rival({ name: "Calm Sounds" }, "Calm"), /calm/);
  assert.match(rival({ keywords: "sleep,calm,rain" }, "Calm"), /calm/);
  assert.match(rival({ keywords: "happy,color,draw" }, "Happy Color"), /happy color/);
  assert.equal(rival({ name: "Happy", subtitle: "Color by number" }, "Happy Color"), "");
});

test("limits, repeats and spaces", () => {
  const r = validateMetadata({ name: "x".repeat(31), subtitle: "Garden planner", keywords: "garden, plant,plant" });
  assert.equal(r.ok, false);
  for (const part of ["name is 31", "spaces around commas", "Duplicate words in keyword field: plant", "already in name/subtitle: garden"]) assert.ok(r.errors.some((e) => e.includes(part)), part);
});

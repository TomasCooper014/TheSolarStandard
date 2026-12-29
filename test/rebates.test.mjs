import test from "node:test";
import assert from "node:assert/strict";
import "../src/assets/rebates.js";

const R = globalThis.Rebates;
const today = "2026-11-12";
const base = { postcode: "4152", product: "both", bill: "300-500", ownership: "owner-occupier", existing: "none", today };

test("battery window follows the install date", () => {
  assert.equal(R.windowFor("2026-12-31").factor, 6.8);
  assert.equal(R.windowFor("2027-01-01").factor, 5.7);
  assert.equal(R.windowFor("2027-03-31").factor, 5.7);
  assert.equal(R.windowFor("2027-04-01").factor, 5.0);
  assert.equal(R.windowFor("2027-07-01").factor, 4.4);
  assert.equal(R.windowFor("2029-12-31").factor, 1.0);
  assert.equal(R.windowFor("2030-01-01"), null);
});

test("battery size tiers follow the December 2026 announcement", () => {
  const [w26, jf, mar, apr] = R.batteryWindows;
  assert.equal(R.batteryStcs(20, w26), Math.floor((14 + 0.6 * 6) * 6.8));
  assert.equal(R.batteryStcs(20, jf), Math.floor((14 + 0.6 * 6) * 5.7));
  assert.equal(R.batteryStcs(20, mar), Math.floor((14 + 0.3 * 6) * 5.7));
  assert.equal(R.batteryStcs(40, mar), Math.floor((14 + 0.3 * 14 + 0.15 * 12) * 5.7));
  // From 1 April 2027 only the first 25 kWh counts; matches the minister's ~$2,660 / $3,000 / $3,270 examples
  assert.equal(R.batteryStcs(14, apr), 70);
  assert.equal(R.batteryStcs(20, apr), Math.floor((14 + 0.3 * 6) * 5));
  assert.equal(R.batteryStcs(25, apr), R.batteryStcs(100, apr));
  assert.equal(R.batteryStcs(101, apr), 0);
  assert.equal(R.batteryStcs(4, apr), 0);
});

test("an install this year uses 2026 rates", () => {
  const e = R.estimate({ ...base, timeframe: "asap" });
  assert.equal(e.installYear, 2026);
  assert.equal(e.lines.find((l) => l.key === "stc").amount, Math.floor(10 * 1.382 * 5) * R.stcPrice);
  assert.equal(e.lines.find((l) => l.key === "chb").amount, Math.floor(13.5 * 6.8) * R.stcPrice);
  assert.equal(e.earlier, null);
});

test("an install next year uses 2027 rates and shows what installing earlier is worth", () => {
  const e = R.estimate({ ...base, timeframe: "3-6m" });
  assert.equal(e.installYear, 2027);
  assert.equal(e.lines.find((l) => l.key === "stc").amount, Math.floor(10 * 1.382 * 4) * R.stcPrice);
  assert.equal(e.lines.find((l) => l.key === "chb").amount, Math.floor(13.5 * 5.7) * R.stcPrice);
  assert.equal(e.earlier.by, "2026-12-31");
  assert.ok(e.earlier.gain > 0);
});

test("Queensland landlords see the renters rebate, owner-occupiers don't", () => {
  const landlord = R.estimate({ ...base, product: "solar", ownership: "landlord", timeframe: "asap" });
  assert.equal(landlord.lines.find((l) => l.key === "qldrent").amount, 3500);
  const owner = R.estimate({ ...base, product: "solar", timeframe: "asap" });
  assert.equal(owner.lines.find((l) => l.key === "qldrent"), undefined);
  const nsw = R.estimate({ ...base, postcode: "2000", product: "solar", ownership: "landlord", timeframe: "asap" });
  assert.equal(nsw.lines.find((l) => l.key === "qldrent"), undefined);
  assert.equal(R.qldRentersRebate(3.5), 2500);
  assert.equal(R.qldRentersRebate(4.5), 3000);
});

test("Adelaide and SEQ postcodes route to XF Energy", async () => {
  const { routeFor } = await import("../netlify/lib/lead-core.mjs");
  assert.equal(routeFor("5000").id, "adelaide");
  assert.equal(routeFor("5112").retailer, "XF Energy");
  assert.equal(routeFor("4152").id, "seq");
  assert.equal(routeFor("5700").id, "sa");
  for (const [pc, id] of [["2000", "nsw"], ["2600", "act"], ["0800", "nt"], ["3000", "vic"], ["4870", "qld"], ["6000", "wa"], ["7000", "tas"]]) {
    assert.equal(routeFor(pc).id, id, pc);
    assert.equal(routeFor(pc).retailer, "XF Energy");
  }
});

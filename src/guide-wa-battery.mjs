// WA Residential Battery Scheme guide. Every scheme rule below was checked on 3 December 2026 against
// Energy Policy WA's scheme pages (main page, Eligibility Requirements, Information for Applicants, Q&A).
// Federal figures come from rebates.js, so they stay in step with the quiz and calculators.
import { marketPrices } from "../config/site.mjs";

const WA = { synergy: { rate: 130, cap: 1300 }, horizon: { rate: 380, cap: 3800 } };

// Answer-first questions. The same list feeds the page and its FAQPage data.
export const waBatteryFaq = ({ R, money }) => {
  const now = R.currentWindow(), next = R.nextWindow(now) || now;
  const f10 = R.batteryStcs(10, now) * R.stcPrice;
  return [
    ["How much is the WA battery rebate?",
     `Synergy customers get $${WA.synergy.rate} per kWh of usable battery capacity, up to $${WA.synergy.cap.toLocaleString("en-AU")}. Horizon Power customers in regional and remote WA get $${WA.horizon.rate} per kWh, up to $${WA.horizon.cap.toLocaleString("en-AU")}. The cap is reached at 10 kWh, and the battery must be at least 5 kWh.`],
    ["Can I get both the WA and the federal battery rebate?",
     `Yes. The WA scheme is in addition to the federal Cheaper Home Batteries Program, and your battery vendor applies for both. A 10 kWh battery installed by ${R.longDate(now.to)} gets about ${money(f10)} federal plus $1,300 WA for a Synergy customer, about ${money(f10 + WA.synergy.cap)} in total, at ${R.stcLabel} per certificate.`],
    ["When does the WA battery rebate end?",
     `There is no fixed end date. The scheme runs until its 100,000 planned rebates are used up, and the WA Government has said it expects that to be some time in 2027. The federal rebate is separate and drops from ${now.factor} to ${next.factor} certificates per kWh on ${R.longDate(R.addDays(now.to, 1))}.`],
    ["Do I have to join a virtual power plant?",
     `Yes. The WA rebate and the no-interest loan are only available if the battery joins an approved VPP product. Horizon Power customers join Horizon Power's VPP; Synergy customers can join Synergy's or an approved alternative. The VPP agreement runs for two years, after which you can opt out.`],
    ["Can I get the WA rebate on a battery I already have?",
     `No. The rebate can't be applied retrospectively, and batteries bought before the scheme started on 1 July 2025 aren't eligible. It's one rebate per property.`],
    ["Can renters get the WA battery rebate?",
     `Yes, with the landlord's prior written consent. Landlords can also apply for an investment property with the tenant's consent. You must have your own Synergy or Horizon Power account, so apartments supplied through a strata company or embedded network can't get the WA rebate.`]
  ];
};

export const waBatteryGuide = {
  slug: "wa-battery-rebate",
  short: "WA battery rebate",
  title: "WA battery rebate: how the state and federal rebates stack",
  seoTitle: "WA Battery Rebate 2026: Synergy & Horizon Power Guide",
  description: "What the WA Residential Battery Scheme pays Synergy and Horizon Power customers, how it stacks with the federal rebate, the VPP rule and when it ends.",
  published: "2026-12-03",
  sources: ["waBattery", "waBatteryRules", "waBatteryQa", "batteries", "priceSolax", "priceSolarCalc"],
  faq: waBatteryFaq,
  html: ({ R, money, L }) => {
    const now = R.currentWindow(), next = R.nextWindow(now) || now;
    const until = R.longDate(now.to), step = R.longDate(R.addDays(now.to, 1));
    const fed = (k, w) => R.batteryStcs(k, w) * R.stcPrice;
    const sizes = [5, 10, 13.5, 20];
    const rows = sizes.map((k) => `<tr><td>${k} kWh</td><td class="num mono">${money(fed(k, now))}</td><td class="num mono">${money(fed(k, now) + R.waBattery(k, "synergy"))}</td><td class="num mono">${money(fed(k, now) + R.waBattery(k, "horizon"))}</td><td class="num mono">${money(fed(k, next) + R.waBattery(k, "synergy"))}</td></tr>`).join("");
    const bp = marketPrices.batteryPerKwh;
    return `
<p class="lead-sm"><b>Short answer:</b> WA households can stack two battery rebates. The WA Residential Battery Scheme pays Synergy customers up to <b>$1,300</b> and Horizon Power customers up to <b>$3,800</b>, as long as the battery joins a virtual power plant (VPP). The federal Cheaper Home Batteries rebate comes off the price as well. On a 10 kWh battery installed by ${until}, that's about <b class="mono">${money(fed(10, now) + 1300)}</b> off for a Synergy customer.</p>
<h2>How much the WA rebate is</h2>
<p>The WA rebate is paid per kWh of <b>usable</b> battery capacity, capped at 10 kWh:</p>
<ul>
<li><b>Synergy customers</b> (Perth and the south-west grid): $130 per kWh, up to $1,300.</li>
<li><b>Horizon Power customers</b> (regional and remote WA): $380 per kWh, up to $3,800. The WA Government pays more here because power and installation cost more in remote areas.</li>
</ul>
<p>The battery must be at least 5 kWh usable. A 5 kWh battery gets $650 (Synergy) or $1,900 (Horizon Power). Anything 10 kWh or bigger gets the full cap, so a larger battery doesn't earn more from WA, but it does keep earning the federal rebate.</p>
<h2>Can I get both the WA and federal battery rebates?</h2>
<p>Yes. The WA scheme is designed to sit on top of the federal program, and your battery vendor applies for both on your behalf. Here's what the two add up to at common sizes:</p>
<div class="table-wrap"><table><thead><tr><th>Usable size</th><th>Federal only, installed by ${until}</th><th>Federal + WA (Synergy)</th><th>Federal + WA (Horizon Power)</th><th>Federal + WA (Synergy) from ${step}</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Federal figures use ${R.stcLabel} per certificate and the tiered rate: full rate on the first 14 kWh, 60% from 14 to 28 kWh (30% from 1 March 2027, and only the first 25 kWh counts from 1 April 2027). Certificate prices move, so your quote may differ slightly. The WA amounts are fixed.</p>
<p>The install date sets the federal rate, not the date you sign. A battery signed in December but installed in January gets ${next.factor} certificates per kWh instead of ${now.factor}. Try your own size in the <a href="${L("tools/battery-rebate-calculator/")}">battery rebate calculator</a>, which includes the WA scheme.</p>
<h2>What a 20 kWh battery costs in WA</h2>
<p>As a rough guide, batteries installed with solar sell for about ${money(bp.low)} to ${money(bp.high)} per usable kWh after the federal rebate, based on national market prices as at ${marketPrices.asAt}. That puts a 20 kWh battery around ${money(20 * bp.low)} to ${money(20 * bp.high)} before the WA rebate, and $1,300 less for a Synergy customer. Bigger batteries usually cost less per kWh, and adding a battery to existing solar usually costs more. See <a href="${L("guides/solar-battery-price/")}">solar battery prices in 2026</a> for the detail.</p>
<h2>When does the WA battery rebate end?</h2>
<p>There's no fixed end date. The WA Government increased the scheme from 20,000 to 100,000 rebates after the federal program started, and says it will run until all 100,000 have been given out, which it expects to be some time in 2027. The federal rebate is the one with set dates: it next drops on ${step}, then again for bigger batteries on 1 March 2027, then every quarter from 1 April 2027 until it closes on 1 January 2030. See <a href="${L("guides/battery-rebate-2027/")}">the 2027 battery rebate changes</a>.</p>
<h2>Who is eligible</h2>
<ul>
<li>You're 18 or over, an Australian permanent resident, and a Synergy or Horizon Power customer.</li>
<li>The home is in WA, used mainly as a residence, and is a standalone house or a unit-titled property with the strata's approval.</li>
<li>You own it (your home or a rental with the tenant's consent) or you rent it with the landlord's prior written consent.</li>
<li>The battery is new, at least 5 kWh usable, on the Clean Energy Council approved list, and its inverter is on Synergy's or Horizon Power's Supported Solutions List.</li>
<li>It's installed by an accredited vendor on Plenti's vendor directory, using a licensed electrician with Solar Accreditation Australia battery accreditation.</li>
<li>One rebate per property, and none for batteries bought before 1 July 2025.</li>
</ul>
<h2>The virtual power plant rule</h2>
<p>You only get the WA rebate if the battery joins a VPP. Horizon Power customers join Horizon Power's VPP. Synergy customers can join Synergy's or an approved alternative offered by the battery supplier. The agreement runs for two years, and you can opt out any time after that.</p>
<p>A VPP occasionally asks your battery to charge, hold or discharge at a particular time to support the grid, and pays you for it. Your home's own use comes first. The WA Government says Synergy's VPP uses a battery at most 30 times a year, for up to six hours each time. Ask your vendor what the VPP pays and how often it's called on, because that's part of the battery's value.</p>
<h2>Already have solar?</h2>
<p>You don't need solar installed before a set date, and you can add a battery to an existing system. Older systems may need the inverter or wiring upgraded so the battery can be managed remotely for the VPP. The WA rebate only applies to the battery, but the no-interest loan can cover a new inverter or panels installed with it. If a quote says you need an expensive replacement, the WA Government suggests getting a second opinion.</p>
<h2>The no-interest loan</h2>
<p>Households with a gross income under $210,000 can borrow $2,001 to $10,000 interest-free over 3 to 10 years through Plenti, the scheme administrator. There are no fees except a capped late fee, and a credit check applies. The loan and the rebate can't add up to more than the price of the system, and the loan also needs the battery to join a VPP.</p>
<h2>How to claim it</h2>
<p>You don't apply to the government yourself. Choose an accredited vendor, and they submit the application and take the WA rebate and the federal rebate off your price. If you've asked for the loan, Plenti contacts you. Once the application is conditionally approved, the battery has to be installed within six months or you'll need to reapply.</p>
<h2>What to check on a WA battery quote</h2>
<ul>
<li>The federal rebate and the WA rebate each shown as their own line.</li>
<li>The usable capacity in kWh, and the exact battery and inverter models.</li>
<li>Which VPP product you're signing up to, and what it pays.</li>
<li>Any inverter, switchboard or wiring work priced up front, not left as "may be required".</li>
<li>An install date in writing, since that sets the federal rate.</li>
</ul>
<p>Use <a href="${L("the-standard/")}">The Solar Standard checklist</a> on any quote, read <a href="${L("guides/how-to-choose-a-home-battery/")}">how to choose a home battery</a>, or <a href="${L("rebate-quiz/")}">see the rebate for your postcode</a>.</p>
<h2>Quick answers</h2>
${waBatteryFaq({ R, money }).map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join("\n")}
<p>All WA figures: <a href="${L("rebates/wa/")}">Western Australia solar and battery rebates</a>, the <a href="${L("guides/wa-solar-battery-rebates-faq/")}">Perth and WA rebates FAQ</a>, and Synergy's export rates in <a href="${L("guides/solar-feed-in-tariffs-by-state/")}">feed-in tariffs by state</a>.</p>`;
  }
};

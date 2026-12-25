import { stateInfo, marketPrices, feedInTariffs } from "../config/site.mjs";
import { waBatteryGuide } from "./guide-wa-battery.mjs";

// Feed-in tariff questions, answer first. Figures from the regulators for 2026-27.
const fitFaq = () => [
  ["What is a solar feed-in tariff?",
   `A feed-in tariff is the credit your electricity retailer pays for each kWh of solar power your system sends to the grid. It is a credit on your bill, not a cash payment, and it only applies to the power you don't use yourself.`],
  ["Which state has the highest feed-in tariff in 2026-27?",
   `The Northern Territory pays the most: Jacana Energy pays 18.66c per kWh for power exported between 3pm and 9pm and 9.33c at other times. Tasmania has the highest flat minimum, 9.276c per kWh, set by the Tasmanian Economic Regulator.`],
  ["Is there a minimum feed-in tariff in NSW?",
   `No. NSW retailers set their own feed-in tariffs. IPART publishes a benchmark range as a guide, and for 2026-27 that range is 3.4 to 6.5c per kWh, down from 4.8 to 7.3c in 2025-26.`],
  ["Is there a minimum feed-in tariff in Victoria?",
   `No. The Essential Services Commission stopped setting a minimum feed-in tariff from 1 July 2025, so Victorian retailers now set their own rates.`],
  ["What is the feed-in tariff in Queensland?",
   `In regional Queensland the feed-in tariff for 2026-27 is 6.006c per kWh, set by the Queensland Competition Authority and paid by Ergon Energy Retail. In south-east Queensland there is no set rate, and each retailer sets its own.`],
  ["What does Synergy pay for solar exports in WA?",
   `Under the Distributed Energy Buyback Scheme, Synergy pays 10c per kWh for power exported between 3pm and 9pm and 2c per kWh at other times, on the first 50 kWh exported each day.`],
  ["Why are feed-in tariffs falling?",
   `Feed-in tariffs follow the wholesale price of electricity in the middle of the day, and so much rooftop solar now exports at that time that the midday price has fallen. IPART lowered its 2026-27 NSW benchmark because it expects lower wholesale prices at the times solar is exported.`],
  ["Is a low feed-in tariff a reason to add a battery?",
   `Often, yes. Power you store and use in the evening saves you the full usage rate, usually several times what exporting it would earn. Where evening exports pay more, as in WA and the NT between 3pm and 9pm, a battery can also export at the higher rate.`]
];
// Guide articles. Each html() gets the rebate maths so figures stay in step with rebates.js.
// Answer-first questions for Queensland. Each answer opens with the fact, so search engines and
// AI assistants can quote it as it stands. The same list feeds the page and its FAQPage data.
const qldFaq = ({ R, money }) => {
  const now = R.currentWindow(), next = R.nextWindow(now) || now;
  const year = Math.min(Math.max(R.yearOf(R.ymd()), 2026), 2030);
  const until = R.longDate(now.to), step = R.longDate(R.addDays(now.to, 1));
  const solar66 = R.solarStcs(6.6, 3, year), solar10 = R.solarStcs(10, 3, year);
  const b10 = R.batteryStcs(10, now), b135 = R.batteryStcs(13.5, now), b135n = R.batteryStcs(13.5, next);
  const p = R.stcLabel;
  return [
    ["What solar and battery rebates can I get in Queensland?",
     `Queensland homeowners get two federal rebates: the STC solar rebate and the Cheaper Home Batteries rebate. Both come off the installer's price. There is no Queensland Government rebate for owner-occupiers at present. Landlords can get up to $3,500 towards solar on a rental through Supercharged Solar for Renters.`],
    ["How much is the solar rebate in Brisbane?",
     `A 6.6 kW system in Brisbane earns ${solar66} STCs, about ${money(solar66 * R.stcPrice)}, and a 10 kW system earns ${solar10} STCs, about ${money(solar10 * R.stcPrice)}, if installed in ${year}, with certificates at ${p}. South-east Queensland is STC zone 3.`],
    ["How much is the battery rebate in Queensland?",
     `A 10 kWh battery installed by ${until} earns ${b10} STCs, about ${money(b10 * R.stcPrice)}, and a 13.5 kWh battery earns ${b135} STCs, about ${money(b135 * R.stcPrice)}, at ${p} per certificate. The battery rebate is the same in every state.`],
    ["When does the battery rebate drop?",
     `The battery rebate steps down on ${step}, from ${now.factor} to ${next.factor} STCs per kWh. On a 13.5 kWh battery that is about ${money((b135 - b135n) * R.stcPrice)} less. Under changes announced on ${R.batteryAnnounced}, it drops again for bigger batteries on 1 March 2027, then steps down every quarter from 1 April 2027, and closes to installs from 1 January 2030.`],
    ["Does the signing date or the install date set the rebate?",
     `The install date sets the rebate, not the date you sign. A battery signed in December but installed in January gets the lower January rate, so ask the installer for an install date in writing.`],
    ["Is the Queensland Battery Booster rebate still available?",
     `No. Queensland's Battery Booster program has closed and its rebates are no longer available. Queensland batteries get the federal Cheaper Home Batteries rebate instead.`],
    ["Can landlords get a solar rebate in Queensland?",
     `Yes. Supercharged Solar for Renters pays eligible landlords $2,500 to $3,500 towards rooftop solar depending on system size: $2,500 for 3 to 4 kW, $3,000 for 4 to 5 kW and $3,500 for 5 kW or more. The property must be rented with tenant consent and have no existing solar. The landlord applies to the Queensland Government and needs conditional approval before installing.`],
    ["Do I have to apply for the federal rebates?",
     `No. You assign the certificates to your installer and they take the value off your price as a point-of-sale discount. The quote should show the STC discount as its own line.`],
    ["How big a battery gets the full rebate?",
     `For batteries installed by 28 February 2027, ${R.tierText(R.batteryWindows[0])}. From 1 March 2027 the 14 to 28 kWh share drops to 30%, and from 1 April 2027 only the first 25 kWh earns a rebate. Batteries under 5 kWh aren't eligible.`],
    ["Is The Solar Standard a government website?",
     `No. The Solar Standard is a private marketing service operated by TMC Innovations Pty Ltd. It publishes rebate guides and calculators and passes quote requests to one installation partner.`]
  ];
};

// Same answer-first format for Adelaide and South Australia.
const saFaq = ({ R, money }) => {
  const now = R.currentWindow(), next = R.nextWindow(now) || now;
  const year = Math.min(Math.max(R.yearOf(R.ymd()), 2026), 2030);
  const until = R.longDate(now.to), step = R.longDate(R.addDays(now.to, 1));
  const solar66 = R.solarStcs(6.6, 3, year), solar10 = R.solarStcs(10, 3, year);
  const b10 = R.batteryStcs(10, now), b135 = R.batteryStcs(13.5, now), b135n = R.batteryStcs(13.5, next);
  const p = R.stcLabel;
  return [
    ["What solar and battery rebates can I get in Adelaide?",
     `Adelaide homes get two federal rebates: the STC solar rebate and the Cheaper Home Batteries rebate, both taken off the installer's price. South Australia's Home Battery Scheme has closed. Some households can also get a REPS incentive for joining an approved virtual power plant.`],
    ["How much is the solar rebate in Adelaide?",
     `A 6.6 kW system in Adelaide earns ${solar66} STCs, about ${money(solar66 * R.stcPrice)}, and a 10 kW system earns ${solar10} STCs, about ${money(solar10 * R.stcPrice)}, if installed in ${year}, with certificates at ${p}. Adelaide is STC zone 3.`],
    ["How much is the battery rebate in South Australia?",
     `A 10 kWh battery installed by ${until} earns ${b10} STCs, about ${money(b10 * R.stcPrice)}, and a 13.5 kWh battery earns ${b135} STCs, about ${money(b135 * R.stcPrice)}, at ${p} per certificate. The federal battery rebate is the same in every state.`],
    ["When does the battery rebate drop?",
     `The battery rebate steps down on ${step}, from ${now.factor} to ${next.factor} STCs per kWh. On a 13.5 kWh battery that is about ${money((b135 - b135n) * R.stcPrice)} less. Under changes announced on ${R.batteryAnnounced}, it drops again for bigger batteries on 1 March 2027, then steps down every quarter from 1 April 2027, and closes to installs from 1 January 2030.`],
    ["What is the REPS VPP incentive?",
     `The Retailer Energy Productivity Scheme (REPS) lets energy retailers and VPP operators offer an incentive for connecting a battery to an approved virtual power plant. The amount depends on the provider and the battery, eligibility rules apply, and it is paid after the VPP connection is approved, not taken off the quote.`],
    ["Is the SA Home Battery Scheme still open?",
     `No. South Australia's Home Battery Scheme has closed. South Australian batteries get the federal Cheaper Home Batteries rebate, plus any REPS VPP incentive the household qualifies for.`],
    ["Does the signing date or the install date set the rebate?",
     `The install date sets the rebate, not the date you sign. A battery signed in December but installed in January gets the lower January rate, so ask the installer for an install date in writing.`],
    ["Do I have to apply for the federal rebates?",
     `No. You assign the certificates to your installer and they take the value off your price as a point-of-sale discount. The quote should show the STC discount as its own line.`],
    ["Is The Solar Standard a government website?",
     `No. The Solar Standard is a private marketing service operated by TMC Innovations Pty Ltd. It publishes rebate guides and calculators and passes quote requests to one installation partner.`]
  ];
};

// Answer-first FAQ for every other state, built from the state facts in config/site.mjs.
const STATE_NAMES = { NSW: "New South Wales", VIC: "Victoria", WA: "Western Australia", TAS: "Tasmania", ACT: "the ACT", NT: "the Northern Territory" };
const stateFaq = (code) => ({ R, money }) => {
  const si = stateInfo[code], name = STATE_NAMES[code], city = si.city, z = si.zone;
  const now = R.currentWindow(), next = R.nextWindow(now) || now;
  const year = Math.min(Math.max(R.yearOf(R.ymd()), 2026), 2030);
  const until = R.longDate(now.to), step = R.longDate(R.addDays(now.to, 1));
  const solar66 = R.solarStcs(6.6, z, year), solar10 = R.solarStcs(10, z, year);
  const b10 = R.batteryStcs(10, now), b135 = R.batteryStcs(13.5, now), b135n = R.batteryStcs(13.5, next);
  const p = R.stcLabel;
  const extra = si.extras[0];
  const stateQ = /no state-wide|Federal rebates apply/.test(extra.title + extra.body) ? null : [`${extra.title.replace(/:.*$/, "")}: what you need to know`, extra.body];
  return [
    [`What solar and battery rebates can I get in ${name}?`,
     `Homes in ${name} get two federal rebates: the STC solar rebate and the Cheaper Home Batteries rebate, both taken off the installer's price. ${si.short}`],
    [`How much is the solar rebate in ${city}?`,
     `A 6.6 kW system in ${city} earns ${solar66} STCs, about ${money(solar66 * R.stcPrice)}, and a 10 kW system earns ${solar10} STCs, about ${money(solar10 * R.stcPrice)}, if installed in ${year}, with certificates at ${p}. ${city} is STC zone ${z}.`],
    [`How much is the battery rebate in ${name}?`,
     `A 10 kWh battery installed by ${until} earns ${b10} STCs, about ${money(b10 * R.stcPrice)}, and a 13.5 kWh battery earns ${b135} STCs, about ${money(b135 * R.stcPrice)}, at ${p} per certificate. The federal battery rebate is the same in every state.`],
    ["When does the battery rebate drop?",
     `The battery rebate steps down on ${step}, from ${now.factor} to ${next.factor} STCs per kWh. On a 13.5 kWh battery that is about ${money((b135 - b135n) * R.stcPrice)} less. Under changes announced on ${R.batteryAnnounced}, it drops again for bigger batteries on 1 March 2027, then steps down every quarter from 1 April 2027, and closes to installs from 1 January 2030.`],
    ...(stateQ ? [stateQ] : []),
    ["Does the signing date or the install date set the rebate?",
     `The install date sets the rebate, not the date you sign. A battery signed in December but installed in January gets the lower January rate, so ask the installer for an install date in writing.`],
    ["Do I have to apply for the federal rebates?",
     `No. You assign the certificates to your installer and they take the value off your price as a point-of-sale discount. The quote should show the STC discount as its own line.`],
    ["Is The Solar Standard a government website?",
     `No. The Solar Standard is a private marketing service operated by TMC Innovations Pty Ltd. It publishes rebate guides and calculators and passes quote requests to one installation partner.`]
  ];
};
const stateGuides = Object.keys(STATE_NAMES).map((code) => {
  const si = stateInfo[code], faq = stateFaq(code), place = code === "ACT" || code === "NT" ? si.city + " and the " + code : si.city + " and " + code;
  return {
    slug: `${si.slug}-solar-battery-rebates-faq`,
    short: `${code} rebates FAQ`,
    title: `${place} solar and battery rebates: questions answered`,
    seoTitle: `${code} Solar & Battery Rebates 2026: FAQ`,
    description: `Short, dated answers on the solar and battery rebates in ${STATE_NAMES[code]}, what they're worth in ${si.city} and the 1 January step-down.`,
    sources: ["batteries"],
    faq,
    html: ({ R, money, L }) => `
<p>Every answer below starts with the figure, worked out with the same rebate maths as the <a href="${L("rebate-quiz/")}">rebate quiz</a>. Certificates are valued at ${R.stcLabel}.</p>
${faq({ R, money }).map(([q, a]) => `<h2>${q}</h2><p>${a}</p>`).join("\n")}
<p>See the full figures on the <a href="${L("rebates/" + si.slug + "/")}">${STATE_NAMES[code].replace(/^the /, "")} rebates page</a>, or check a quote against <a href="${L("the-standard/")}">The Solar Standard checklist</a>.</p>`
  };
});

// Answer-first questions on the federal battery rebate, for the battery price guide.
// Figures come from rebates.js so they step down with the STC factor. Checked against the
// Clean Energy Regulator's solar batteries page (updated 29 October 2026) on 2 December 2026.
const batteryRebateFaq = ({ R, money }) => {
  const now = R.currentWindow(), until = R.longDate(now.to), p = R.stcLabel;
  const b10 = R.batteryStcs(10, now), b135 = R.batteryStcs(13.5, now);
  return [
    ["How much is the solar battery rebate?",
     `The federal Cheaper Home Batteries rebate is worth about ${money(b10 * R.stcPrice)} on a 10 kWh battery (${b10} STCs) and about ${money(b135 * R.stcPrice)} on a 13.5 kWh battery (${b135} STCs) installed by ${until}, with certificates at ${p}. The installer usually takes it off the price, and it is the same in every state.`],
    ["How much is the battery rebate per kWh?",
     `For batteries installed by ${until} it is ${now.factor} STCs per kWh of usable capacity, about ${money(now.factor * R.stcPrice)} per kWh at ${p}. That full rate applies to the first 14 kWh. Each kWh from 14 to 28 earns 60% of it, each kWh from 28 to 50 earns 15%, and nothing above 50 kWh earns certificates. ${R.scheduleText}`],
    ["Is the battery rebate the same in every state?",
     `Yes. The Cheaper Home Batteries rebate is a federal program, so a battery earns the same number of certificates anywhere in Australia. Some states add their own incentives on top, such as payments for joining a virtual power plant.`],
    ["Can I get the rebate for a battery I've already installed?",
     `Only if no certificates have been claimed for it and it is within 12 months of the install date, because certificates can't be created after that. Only one battery per premises can get the rebate, so a second battery added later doesn't qualify. If your installer took the rebate off your price, it has already been claimed.`],
    ["Is the battery rebate paid as cash?",
     `Usually not. You assign the certificates to your installer and they take their value off the price, shown as its own line on the quote. You can choose to keep the certificates and sell them yourself through a REC Registry account, but then you don't get the upfront discount.`]
  ];
};

export const guides = [
  {
    slug: "solar-battery-price",
    short: "Battery prices",
    title: "Solar battery rebate and prices in 2026: how much you get and what you'll pay",
    seoTitle: "Battery Rebate 2026: How Much & Prices",
    description: "How much the federal battery rebate is worth on a 10 or 13.5 kWh battery, typical prices after the rebate, and what changes on 1 January.",
    sources: ["cerBatteries", "dcceewBatteryStcs", "priceSolax", "priceSolarCalc", "priceSolarNerds", "batteries"],
    pageFaq: batteryRebateFaq,
    html: ({ R, money, L }) => {
      const now = R.currentWindow(), next = R.nextWindow(now) || now, step = R.longDate(R.addDays(now.to, 1));
      const bp = marketPrices.batteryPerKwh, rp = marketPrices.batteryRetrofitPerKwh;
      const rows = marketPrices.battery.map((b) => `<tr><td>${b.kwh} kWh</td><td>${money(R.batteryStcs(b.kwh, now) * R.stcPrice)}</td><td>${money(b.low)} to ${money(b.high)}</td><td>${money((R.batteryStcs(b.kwh, now) - R.batteryStcs(b.kwh, next)) * R.stcPrice)}</td></tr>`).join("");
      return `
<p class="lead-sm"><b>Short answer:</b> most Australian homes pay about ${money(bp.low)} to ${money(bp.high)} per usable kWh for a battery installed with solar, after the federal rebate. A 10 kWh battery usually lands around ${money(marketPrices.battery[1].low)} to ${money(marketPrices.battery[1].high)}. Adding a battery to an existing solar system tends to cost more per kWh, about ${money(rp.low)} to ${money(rp.high)}.</p>
<h2>How much is the solar battery rebate?</h2>
${batteryRebateFaq({ R, money }).map(([q, a], i) => i === 0 ? `<p>${a}</p>` : `<h3>${q}</h3><p>${a}</p>`).join("\n")}
<p>State extras differ, so check <a href="${L("rebates/")}">the rebates in your state</a>, or work out your own battery size in the <a href="${L("tools/battery-rebate-calculator/")}">battery rebate calculator</a>.</p>
<h2>Typical battery prices after the federal rebate</h2>
<div class="table-wrap"><table><thead><tr><th>Usable size</th><th>Federal rebate if installed by ${R.longDate(now.to)}</th><th>Typical installed price after the rebate</th><th>Rebate lost from ${step}</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Prices are market ranges as at ${marketPrices.asAt} from the sources below, including installation and GST. Rebates use ${R.stcLabel} per certificate. Your quote depends on the brand, your switchboard and whether you want blackout backup.</p>
<h2>What happens to prices on ${step}</h2>
<p>The federal rebate drops from ${now.factor} to ${next.factor} certificates per kWh, so the same battery costs more by the amount in the last column. The rate is set by the install date, so a battery signed now but installed after ${R.longDate(now.to)} gets the lower rebate. See <a href="${L("guides/battery-rebate-2027/")}">the battery rebate change, explained</a>, or try your own size in the <a href="${L("tools/battery-rebate-calculator/")}">battery rebate calculator</a>.</p>
<h2>What moves the price</h2>
<ul>
<li><b>With solar or added later.</b> Installing the battery with new panels shares one inverter and one install day. Adding it to existing solar often needs a second inverter or a hybrid swap.</li>
<li><b>Size.</b> The cost per kWh falls as batteries get bigger, but the rebate is tiered: the first 14 kWh gets the full rate, 14 to 28 kWh gets 60% and 28 to 50 kWh gets 15%. From 1 April 2027 the 14 kWh-plus share is 30% and nothing above 25 kWh earns a rebate, so big batteries lose the most.</li>
<li><b>Backup.</b> Whole-home or essential-circuit backup during a blackout adds hardware and wiring. Not every battery offers it.</li>
<li><b>Switchboard and site.</b> An old switchboard, a long cable run or a battery that has to go inside can add hundreds to thousands of dollars.</li>
<li><b>Brand and warranty.</b> Compare warranty years and the guaranteed energy throughput, not just the badge.</li>
</ul>
<h2>How to compare two battery quotes</h2>
<p>Divide the price after the rebate by the <b>usable</b> kWh, check that the federal rebate is its own line, and make sure the quote names the battery model, the inverter and whether backup is included. Then check it against <a href="${L("guides/how-to-read-a-solar-quote/")}">how to read a solar quote</a>, or <a href="${L("rebate-quiz/")}">see the rebate for your postcode</a>.</p>`;
    }
  },
  {
    slug: "solar-panel-cost",
    short: "Solar panel cost",
    title: "How much do solar panels cost in 2026?",
    seoTitle: "Solar Panel Cost 2026: 6.6 kW & 10 kW",
    description: "Typical installed prices for 6.6 kW and 10 kW solar systems after the STC rebate, the rebate in each capital city and what changes on 1 January.",
    sources: ["priceGridly", "priceSolarx"],
    html: ({ R, money, L }) => {
      const year = Math.min(Math.max(R.yearOf(R.ymd()), 2026), 2030), next = Math.min(year + 1, 2030);
      const sizes = marketPrices.solar.map((s) => `<tr><td>${s.kw} kW</td><td>${R.solarStcs(s.kw, 3, year)} STCs, ${money(R.solarStcs(s.kw, 3, year) * R.stcPrice)}</td><td>${money(s.low)} to ${money(s.high)}</td></tr>`).join("");
      const cities = [["Darwin", 2, "nt"], ["Brisbane", 3, "qld"], ["Sydney", 3, "nsw"], ["Perth", 3, "wa"], ["Adelaide", 3, "sa"], ["Canberra", 3, "act"], ["Melbourne", 4, "vic"], ["Hobart", 4, "tas"]];
      const cityRows = cities.map(([c, z, st]) => `<tr><td><a href="${L("rebates/" + st + "/")}">${c}</a></td><td>${z}</td><td>${money(R.solarStcs(6.6, z, year) * R.stcPrice)}</td><td>${money(R.solarStcs(6.6, z, next) * R.stcPrice)}</td></tr>`).join("");
      return `
<p class="lead-sm"><b>Short answer:</b> a 6.6 kW solar system usually costs about ${money(marketPrices.solar[0].low)} to ${money(marketPrices.solar[0].high)} installed in ${year}, after the federal STC rebate. A 10 kW system usually costs about ${money(marketPrices.solar[1].low)} to ${money(marketPrices.solar[1].high)}. The rebate is already taken off those prices.</p>
<h2>Typical solar prices after the rebate</h2>
<div class="table-wrap"><table><thead><tr><th>System</th><th>STC rebate in zone 3, installed in ${year}</th><th>Typical installed price after the rebate</th></tr></thead><tbody>${sizes}</tbody></table></div>
<p class="small muted">Market ranges as at ${marketPrices.asAt} from the sources below, for standard-tier panels and a string inverter, including GST. Rebates use ${R.stcLabel} per certificate.</p>
<h2>The solar rebate in each capital city</h2>
<p>The STC rebate depends on how much sun your area gets (its STC zone) and how many years are left in the scheme. Here's the rebate on a 6.6 kW system.</p>
<div class="table-wrap"><table><thead><tr><th>City</th><th>STC zone</th><th>Rebate if installed in ${year}</th><th>Rebate if installed in ${next}</th></tr></thead><tbody>${cityRows}</tbody></table></div>
<p>The solar rebate drops each 1 January as the scheme counts down to 2030. Find your exact figure with the <a href="${L("tools/stc-calculator/")}">STC calculator</a>.</p>
<h2>What moves the price</h2>
<ul>
<li><b>Panels and inverter.</b> Premium panels, microinverters or optimisers can add 20 to 30% over a standard system.</li>
<li><b>Your roof.</b> Two-storey, steep, tiled or multi-direction roofs take longer to install.</li>
<li><b>Switchboard and meter.</b> An old switchboard may need upgrading (<a href="${L("guides/do-i-need-a-switchboard-upgrade/")}">how to tell</a>), and your retailer arranges a solar-ready meter.</li>
<li><b>Network rules.</b> Your electricity network may limit how much you can export, which changes the best system size.</li>
</ul>
<h2>Is a bigger system worth it?</h2>
<p>Extra panels are cheap per kW, but exported power earns a low <a href="${L("guides/solar-feed-in-tariffs-by-state/")}">feed-in tariff</a>. Size the system to your daytime use plus any battery you plan to charge. Try the <a href="${L("tools/solar-savings-calculator/")}">savings calculator</a> or <a href="${L("rebate-quiz/")}">see the rebate for your postcode</a>.</p>`;
    }
  },
  {
    slug: "solar-installation-process",
    short: "Installation, step by step",
    title: "Solar and battery installation: what happens from quote to switch-on",
    seoTitle: "Solar & Battery Installation Steps",
    description: "The steps from first quote to switch-on for solar panels and home batteries: site check, network approval, install day, inspection and the meter.",
    sources: ["batteries"],
    html: ({ R, money, L }) => `
<p class="lead-sm"><b>Short answer:</b> most home solar and battery jobs take two to six weeks from signing to switch-on. The install itself is usually one day for solar and about half a day to a day for a battery. Most of the wait is network approval and the meter change.</p>
<h2>1. Quote and site check</h2>
<p>The installer checks your bills, roof, shading and switchboard, often by satellite first and in person before the install. You should get a written, itemised quote naming the panels, inverter and battery, with the federal rebate as its own line. See <a href="${L("guides/how-to-read-a-solar-quote/")}">how to read a solar quote</a>.</p>
<h2>2. Signing and cooling-off</h2>
<p>If the sale was unsolicited, such as a door-knock or a cold call, Australian Consumer Law gives you 10 business days to cancel. Either way, read the payment terms and warranty before you sign, and don't pay a large deposit up front.</p>
<h2>3. Design and network approval</h2>
<p>The installer applies to your electricity network (for example Energex or Ergon in Queensland, Ausgrid in Sydney, SA Power Networks in South Australia) for approval to connect. The network can limit how much power you export, which may change the design.</p>
<h2>4. Install day</h2>
<p>A Solar Accreditation Australia (SAA) accredited installer has to design and install the system for it to earn the federal rebate, using panels, inverters and batteries on the Clean Energy Council approved lists. Batteries are installed to AS/NZS 5139, which sets where they can go and the clearances around them.</p>
<h2>5. Inspection and paperwork</h2>
<p>The electrician issues a certificate of electrical safety or compliance (the name varies by state), and some states inspect a sample of jobs. The installer creates the STCs for the rebate. You sign to assign them, and they come off your price.</p>
<h2>6. Meter and switch-on</h2>
<p>Your retailer arranges a meter that records exported power, which can take a few weeks. Once it's in, the system can export and you start earning a feed-in tariff. If you're joining a virtual power plant, that's set up after switch-on.</p>
<div class="callout">The rebate is set by the <b>install date</b>, not the signing date. If you're aiming to install before the rebate steps down on ${R.longDate(R.addDays(R.currentWindow().to, 1))}, ask for the install date in writing.</div>
<p><a href="${L("rebate-quiz/")}">See the rebate for your postcode</a> before you get quotes.</p>`
  },
  {
    slug: "how-to-choose-a-home-battery",
    short: "Choosing a battery",
    title: "How to choose a home battery: size, warranty and backup",
    seoTitle: "How to Choose a Home Battery (2026)",
    description: "How to size a home battery to your evening use, compare warranties, decide on blackout backup and keep the federal rebate.",
    sources: ["batteries"],
    html: ({ R, money, L }) => `
<p class="lead-sm"><b>Short answer:</b> size the battery to the power you use after dark, not to the biggest rebate. Compare usable capacity, the warranty's years and energy throughput, and whether it can keep your lights on in a blackout. To get the federal rebate it must be an approved product, installed by an accredited installer.</p>
<h2>1. Size it to your evenings</h2>
<p>Look at your bill or usage app for the kWh you use from late afternoon to morning. A battery around that size covers your evenings; much bigger only helps if you'll export to a virtual power plant or plan for an EV. The federal rebate pays the full rate on the first 14 kWh, 60% from 14 to 28 kWh and 15% from 28 to 50 kWh, so going past 14 kWh earns less rebate per kWh. From 1 April 2027 it pays 30% from 14 to 25 kWh and nothing above 25 kWh.</p>
<h2>2. Compare usable capacity</h2>
<p>Batteries list total and usable capacity. Compare usable kWh, because that's what you can actually draw and what the rebate is based on.</p>
<h2>3. Read the warranty properly</h2>
<p>Check the warranty years, the minimum capacity it guarantees at the end (often 60 to 70%), and the energy throughput limit. A battery that cycles daily can reach its throughput cap before its years are up.</p>
<h2>4. Decide on blackout backup</h2>
<p>Not every battery keeps the power on in an outage. Some back up the whole home, others only chosen circuits, and some need extra hardware. If backup matters, ask for it in writing on the quote.</p>
<h2>5. Check it works with your solar</h2>
<p>With new solar, a hybrid inverter runs both panels and battery. With existing solar, an AC-coupled battery with its own inverter is often simpler than replacing a working inverter.</p>
<h2>6. Keep the rebate</h2>
<p>The battery must be on the Clean Energy Council approved list and installed by a Solar Accreditation Australia accredited installer to AS/NZS 5139. State extras such as WA's battery scheme, NSW's VPP incentive and South Australia's REPS incentive may need the battery to join a virtual power plant. See <a href="${L("rebates/")}">rebates by state</a>.</p>
<p>Compare prices with <a href="${L("guides/solar-battery-price/")}">solar battery prices in 2026</a>, or <a href="${L("rebate-quiz/")}">see your rebate</a>.</p>`
  },
  {
    slug: "adelaide-solar-battery-rebates-faq",
    short: "Adelaide rebates FAQ",
    title: "Adelaide and SA solar and battery rebates: questions answered",
    seoTitle: "SA Solar & Battery Rebates 2026: FAQ",
    description: "Short, dated answers on the federal solar and battery rebates in Adelaide, the 1 January step-down and the REPS VPP incentive.",
    sources: ["batteries", "saReps"],
    faq: saFaq,
    html: ({ R, money, L }) => `
<p>Every answer below starts with the figure, worked out with the same rebate maths as the <a href="${L("rebate-quiz/")}">rebate quiz</a>. Certificates are valued at ${R.stcLabel}.</p>
${saFaq({ R, money }).map(([q, a]) => `<h2>${q}</h2><p>${a}</p>`).join("\n")}
<p>See the full figures on the <a href="${L("rebates/sa/")}">South Australia rebates page</a>, or check a quote against <a href="${L("the-standard/")}">The Solar Standard checklist</a>.</p>`
  },
  {
    slug: "queensland-solar-battery-rebates-faq",
    short: "QLD rebates FAQ",
    title: "Queensland solar and battery rebates: questions answered",
    seoTitle: "QLD Solar & Battery Rebates 2026: FAQ",
    description: "Short, dated answers on the federal solar and battery rebates in Queensland, the 1 January step-down and the landlord rebate.",
    sources: ["batteries", "qldBooster", "qldRenters", "qldRentersRules"],
    faq: qldFaq,
    html: ({ R, money, L }) => `
<p>Every answer below starts with the figure, worked out with the same rebate maths as the <a href="${L("rebate-quiz/")}">rebate quiz</a>. Certificates are valued at ${R.stcLabel}.</p>
${qldFaq({ R, money }).map(([q, a]) => `<h2>${q}</h2><p>${a}</p>`).join("\n")}
<p>See the full figures on the <a href="${L("rebates/qld/")}">Queensland rebates page</a>, or check a quote against <a href="${L("the-standard/")}">The Solar Standard checklist</a>.</p>`
  },
  {
    slug: "how-solar-rebates-work",
    short: "How solar rebates work",
    title: "How solar and battery rebates work in Australia",
    seoTitle: "How Solar & Battery Rebates Work",
    description: "How STCs, zones and deeming years set the federal solar rebate, how the battery rebate works, and which states add a rebate on top.",
    sources: ["batteries", "qldRenters"],
    html: ({ R, money, L }) => {
      const s = R.solarStcs(6.6, 3, 2026);
      return `
<p>Most of the money off a solar or battery system comes from one federal scheme, the Small-scale Renewable Energy Scheme. It doesn't pay you cash. Your system creates certificates, called STCs, and your installer buys them from you by taking their value off the price.</p>
<h2>How many certificates a solar system creates</h2>
<p>Three things set the number: the size of the system, how sunny your area is, and how many years are left in the scheme.</p>
<ul><li><b>Size.</b> More kilowatts, more certificates.</li><li><b>Zone.</b> Australia is split into four STC zones. Zone 1 (Alice Springs, the Pilbara) earns the most per kW. Zone 4 (Victoria, Tasmania) earns the least.</li><li><b>Deeming years.</b> A system installed in 2026 is credited with ${R.deeming[2026]} years of output. That drops by one year every 1 January until the scheme ends in 2030.</li></ul>
<p>A 6.6 kW system in zone 3, installed in 2026, works out at 6.6 × ${R.zoneRating[3]} × ${R.deeming[2026]} = <b class="mono">${s} certificates</b>, worth about <b class="mono">${money(s * R.stcPrice)}</b> at ${R.stcLabel} each.</p>
<h2>The battery rebate</h2>
<p>The Cheaper Home Batteries Program uses the same certificates. Until 31 December 2026 a battery earns ${R.batteryWindows[0].factor} certificates per kWh of usable capacity on the first 14 kWh, 60% of that from 14 to 28 kWh, and 15% from 28 to 50 kWh. It needs to be at least 5 kWh. ${R.scheduleText} Our <a href="${L("guides/battery-rebate-2027/")}">guide to the 2027 changes</a> has the numbers.</p>
<h2>State rebates on top</h2>
<p>Victoria's Solar Homes program pays up to $1,400 towards panels for eligible households. WA pays up to $1,300 on a battery for Synergy customers and up to $3,800 for Horizon Power customers, if the battery joins a virtual power plant. Queensland pays eligible landlords up to $3,500 towards solar on a rental through Supercharged Solar for Renters; the landlord applies to the Queensland Government before the install, and owner-occupiers aren't eligible. Other states currently rely on the federal programs, with some VPP incentives. See <a href="${L("rebates/")}">rebates by state</a>.</p>
<h2>What to look for on the quote</h2>
<p>The quote should show the system price, the STC discount and any state rebate as separate lines, plus the number of certificates. If it only shows one total, ask for the breakdown.</p>`;
    }
  },
  {
    slug: "battery-rebate-2027",
    short: "Battery rebate 2027",
    title: "Battery rebate changes in 2027: 1 January, 1 March and 1 April",
    seoTitle: "Battery Rebate Changes 2027: Jan, Mar & Apr",
    description: "The federal battery rebate drops on 1 January 2027, cuts bigger batteries from 1 March, caps at 25 kWh and steps down quarterly from 1 April, and closes in 2030.",
    sources: ["batteries"],
    html: ({ R, money, L }) => {
      const W = R.batteryWindows, a = W[0], b = W[1], m = W[2], q = W[3];
      const rows = [10, 13.5, 20, 25, 30].map((k) => [k, R.batteryStcs(k, a) * R.stcPrice, R.batteryStcs(k, b) * R.stcPrice, R.batteryStcs(k, m) * R.stcPrice, R.batteryStcs(k, q) * R.stcPrice]);
      const quarters = W.slice(3);
      return `
<p>The Cheaper Home Batteries rebate gets smaller in three steps in early 2027, and it now has an end date. On ${R.batteryAnnounced} the federal government announced changes on top of the 1 January step-down already in the rules:</p>
<ul>
<li><b>1 January 2027:</b> the certificate rate falls from <b>${a.factor}</b> to <b>${b.factor}</b> per kWh (already legislated).</li>
<li><b>1 March 2027:</b> each kWh from 14 to 28 kWh earns 30% of the rate instead of 60%.</li>
<li><b>1 April 2027:</b> only the first 25 kWh earns a rebate (batteries up to 100 kWh stay eligible), the rate drops to <b>${q.factor}</b>, and it then steps down <b>every quarter</b> instead of every six months.</li>
<li><b>1 January 2030:</b> the program closes. Batteries installed from that date get nothing.</li>
</ul>
<h2>What it's worth</h2>
<div class="table-wrap"><table><thead><tr><th>Battery</th><th class="num">Installed in 2026</th><th class="num">Jan to Feb 2027</th><th class="num">Mar 2027</th><th class="num">Apr to Jun 2027</th></tr></thead><tbody>
${rows.map(([k, w, x, y, z]) => `<tr><td>${k} kWh</td><td class="num mono">${money(w)}</td><td class="num mono">${money(x)}</td><td class="num mono">${money(y)}</td><td class="num mono">${money(z)}</td></tr>`).join("")}
</tbody></table></div>
<p class="small muted">At ${R.stcLabel} per certificate. The March and April changes were announced on ${R.batteryAnnounced} and still need the regulations amended.</p>
<p>Batteries up to 14 kWh only feel the rate drop. Bigger batteries lose the most, because the share above 14 kWh halves in March and anything above 25 kWh stops counting in April.</p>
<h2>The new quarterly schedule</h2>
<div class="table-wrap"><table><thead><tr><th>Installed</th><th class="num">Certificates per kWh</th><th class="num">13.5 kWh battery</th></tr></thead><tbody>
${quarters.map((w) => `<tr><td>${w.label.replace("Installed ", "")}</td><td class="num mono">${w.factor}</td><td class="num mono">${money(R.batteryStcs(13.5, w) * R.stcPrice)}</td></tr>`).join("")}
<tr><td>From 1 Jan 2030</td><td class="num mono">0</td><td class="num mono">${money(0)}</td></tr>
</tbody></table></div>
<h2>The install date is what counts</h2>
<p>The rate is set by when the battery is installed and commissioned, not when you sign. Installers are busy before every step-down, so ask for an install date in writing.</p>
<h2>Real deadlines and made-up ones</h2>
<p>The real dates are 1 January, 1 March and 1 April 2027, then the start of each quarter, until the program closes on 1 January 2030. A salesperson who names one of those is telling you something true. One who names any other date, or says the rebate ends next month, isn't. The Clean Energy Regulator has warned retailers that misleading claims get reported to fair trading regulators.</p>
<h2>Should you rush?</h2>
<p>For a battery around 10 to 14 kWh, each step is a few hundred dollars, a small share of the job. For a 20 kWh battery the gap adds up: installing by ${R.longDate(a.to)} instead of April to June 2027 is worth about ${money((R.batteryStcs(20, a) - R.batteryStcs(20, q)) * R.stcPrice)}. Act if you were going to buy anyway, but don't sign a quote you haven't checked: see <a href="${L("guides/how-to-read-a-solar-quote/")}">how to read a solar quote</a>. To see the drop for your battery size, use the <a href="${L("tools/battery-rebate-calculator/")}">battery rebate calculator</a> or <a href="${L("rebate-quiz/")}">check your rebate by postcode</a>.</p>`;
    }
  },
  {
    slug: "how-to-read-a-solar-quote",
    short: "Reading a solar quote",
    title: "How to read a solar quote",
    seoTitle: "How to Read a Solar Quote (Checklist)",
    description: "The seven things a good solar quote should show, from the itemised STC rebate to warranties and export limits, and what to ask if one is missing.",
    html: ({ L }) => `
<p>Two quotes for the "same" system can be thousands of dollars apart for good reasons, or bad ones. These are the things a quote should spell out.</p>
<ol>
<li><b>Itemised price.</b> System price, STC discount, any state rebate and the amount you pay, each on its own line.</li>
<li><b>Panel brand, model and quantity.</b> A model number you can look up, not just "tier 1 panels".</li>
<li><b>Inverter brand and model.</b> Including its size and whether it can run a battery now or later.</li>
<li><b>Battery details.</b> Usable capacity in kWh, whether it gives backup power in a blackout, and whether it's on the approved list for the rebate.</li>
<li><b>Warranties and who holds them.</b> Product warranties come from the manufacturer. The workmanship warranty comes from the installer and is only as good as the business behind it.</li>
<li><b>Export limit.</b> Your network may cap how much you can send to the grid, which affects what a bigger system is worth.</li>
<li><b>Paperwork and timing.</b> Who lodges the grid connection, who arranges the electrical certificate and meter change, and the install date.</li>
</ol>
<h2>Questions worth asking</h2>
<ul><li>Who will physically do the install: your own staff or a subcontractor?</li><li>How long has the business traded under its current ABN?</li><li>What happens if a panel or the inverter fails in year six?</li><li>Is the price fixed if the install date moves into next year?</li></ul>
<h2>Your rights</h2>
<p>If a salesperson sells to you at your home, the Australian Consumer Law gives you a 10 business day cooling-off period for most unsolicited agreements. Take the time to read the quote.</p>
<p>To check the numbers, compare them with typical <a href="${L("guides/solar-panel-cost/")}">solar panel prices</a> and <a href="${L("guides/solar-battery-price/")}">battery prices after the rebate</a>, and make sure any <a href="${L("guides/do-i-need-a-switchboard-upgrade/")}">switchboard upgrade</a> is priced. Or <a href="${L("rebate-quiz/")}">see the rebate for your postcode</a>.</p>`
  },
  {
    slug: "is-a-battery-worth-it",
    short: "Is a battery worth it?",
    title: "Is a home battery worth it?",
    seoTitle: "Is a Home Battery Worth It in 2026?",
    description: "When a home battery pays for itself, when you're better off waiting, and how to size one to your evening use, not the biggest rebate.",
    sources: ["batteries"],
    html: ({ R, money, L }) => {
      const r = R.batteryStcs(13.5, R.batteryWindows[0]) * R.stcPrice;
      return `
<p>A battery stores the solar you'd otherwise export for a few cents, and lets you use it in the evening instead of buying power at full price. Whether that pays off depends on your household more than on the battery.</p>
<h2>A battery tends to pay off when</h2>
<ul><li>You use a lot of power after the sun goes down: cooking, air conditioning, pool pumps, an electric car.</li><li>Your feed-in tariff is low, so exporting earns little. See <a href="${L("guides/solar-feed-in-tariffs-by-state/")}">feed-in tariffs by state</a>.</li><li>You're on a time-of-use plan with expensive evening rates.</li><li>You can join a virtual power plant that pays you, or you're in WA where joining one unlocks the state rebate.</li></ul>
<h2>You might wait when</h2>
<ul><li>Your evening use is small, or someone is home using solar during the day.</li><li>Your solar system is small and has little left over to store.</li><li>Your switchboard needs an upgrade that adds a lot to the price. Ask the installer.</li></ul>
<h2>Sizing it</h2>
<p>Size the battery to your evening and overnight use, not to the biggest rebate. Because of the tiers, kWh above 14 earn 60% of the rate and above 28 only 15% (from 1 April 2027: 30% from 14 to 25 kWh, nothing above 25). A 13.5 kWh battery currently attracts about <b class="mono">${money(r)}</b> in federal rebate.</p>
<p>Try the <a href="${L("tools/solar-savings-calculator/")}">savings calculator</a> with and without a battery to see the difference for your bill.</p>`;
    }
  },
  {
    slug: "solar-feed-in-tariffs-by-state",
    short: "Feed-in tariffs by state",
    title: "Solar feed-in tariffs by state, 2026-27",
    seoTitle: "Solar Feed-in Tariffs by State 2026-27",
    description: "What each state pays for the solar you export from 1 July 2026, who sets it, and why the feed-in tariff now matters less than using your own power.",
    sources: ["fitNsw", "fitVic", "fitQld", "fitTas", "fitWa", "fitNt", "energyMadeEasy"],
    faq: fitFaq,
    html: ({ R, money, L }) => {
      const rows = feedInTariffs.rows.map((r) => `<tr><td>${r.state}</td><td>${r.rate}</td><td>${r.who}</td></tr>`).join("");
      return `
<p class="lead-sm"><b>Short answer:</b> most Australian solar exports now earn somewhere between 0 and 10 cents per kWh. Only Tasmania (9.276c), regional Queensland (6.006c), WA and the NT have a rate set by a regulator or the government for ${feedInTariffs.period}. In NSW, Victoria, south-east Queensland, SA and the ACT each retailer sets its own rate.</p>
<h2>Feed-in tariffs in each state</h2>
<div class="table-wrap"><table><thead><tr><th>State</th><th>Rate (c/kWh)</th><th>Who sets it</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">For ${feedInTariffs.period}, checked ${feedInTariffs.asAt} against the sources below. Retailer offers change often, so compare current plans on Energy Made Easy (or Victorian Energy Compare in Victoria).</p>
${fitFaq({ R, money }).map(([q, a]) => `<h2>${q}</h2><p>${a}</p>`).join("\n")}
<h2>What this means for a new system</h2>
<p>Size solar to your daytime use, plus whatever a battery will store. Exporting the rest is a small bonus, not the reason to buy. Try the <a href="${L("tools/solar-savings-calculator/")}">savings calculator</a>, read <a href="${L("guides/is-a-battery-worth-it/")}">whether a battery is worth it</a>, or <a href="${L("rebate-quiz/")}">see the rebate for your postcode</a>.</p>`;
    }
  },
  {
    slug: "do-i-need-a-switchboard-upgrade",
    short: "Switchboard upgrades",
    title: "Do I need a switchboard upgrade for solar or a battery?",
    seoTitle: "Switchboard Upgrade for Solar & Battery",
    description: "The signs your switchboard will need work before solar or a battery goes in, what it typically costs and how to make sure it's on the quote.",
    sources: ["switchNsw", "switchQld"],
    html: ({ L }) => `
<p class="lead-sm"><b>Short answer:</b> you probably need a switchboard upgrade if your board still has old ceramic fuses, has no safety switches, or has no room for the extra breakers solar and a battery need. The NSW Government puts a typical upgrade at $1,500 to $4,000. Only a licensed electrician can tell you for sure, so ask for it to be checked at the site inspection and priced on the quote.</p>
<h2>Signs your switchboard will need work</h2>
<ul>
<li><b>Ceramic fuses.</b> Old screw-in or wire fuses instead of switch-style circuit breakers.</li>
<li><b>No safety switches.</b> A safety switch (RCD) has a "Test" or "T" button. Many older homes have none, or only on the power points.</li>
<li><b>No spare space.</b> Solar adds at least one breaker and a battery adds more, plus isolators. A full board has nowhere to put them.</li>
<li><b>Asbestos backing.</b> Older boards are often mounted on a panel containing asbestos, which has to be handled by a licensed removalist.</li>
<li><b>Signs of heat or damage.</b> Scorch marks, a burning smell, buzzing or breakers that trip often. Get these checked whether or not you go solar.</li>
</ul>
<h2>Why new solar or battery work can trigger an upgrade</h2>
<p>Any new electrical work has to meet the current wiring rules. In Queensland, for example, safety switches have been compulsory on power and lighting circuits in new homes since 2000, and homes whose wiring is extended need the same protection. When an electrician adds the solar or battery circuits, an old board without that protection often has to be brought up to standard first.</p>
<h2>What it costs</h2>
<p>The NSW Government's household upgrade guide puts a switchboard upgrade at about <b>$1,500 to $4,000</b>, depending on the size of the board and the work involved. Asbestos removal, a move of the board, or a change from single-phase to three-phase power cost extra.</p>
<h2>Make sure it's on the quote</h2>
<ul>
<li>Ask the installer to photograph and assess your switchboard before quoting, not on install day.</li>
<li>Get any switchboard work listed as its own line, with a fixed price.</li>
<li>Ask whether the price covers asbestos handling if the board has an old backing panel.</li>
<li>Be wary of a quote that says "switchboard upgrade may be required" with no price. That is where surprise costs come from.</li>
</ul>
<p>More on what a good quote shows: <a href="${L("guides/how-to-read-a-solar-quote/")}">how to read a solar quote</a>. Or <a href="${L("rebate-quiz/")}">see the rebate for your postcode</a>.</p>`
  },
  waBatteryGuide,
  ...stateGuides
];

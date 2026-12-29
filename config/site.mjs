// Everything brand-specific lives here. Change the name, domain and contact
// details once and rebuild; every page picks them up.
export const brand = {
  name: "The Solar Standard",
  short: "Solar Standard",
  domain: "https://thesolarstandard.com.au", // canonical links and sitemap
  email: "hello@thesolarstandard.com.au",
  phone: "0458 307 697",
  partner: "XF Energy",                // the installation partner that quotes every enquiry
  abn: "84 683 749 153",               // TMC Innovations
  legalName: "TMC Innovations Pty Ltd",
  tagline: "See your solar and battery rebate, then get a free, itemised written quote from an accredited installation partner.",
  metaPixelId: "",                    // e.g. "1234567890"; leave empty to turn the pixel off
  googleTagId: "G-CFYKBF3LJR",         // Google Analytics 4, e.g. "G-XXXXXXX"
  googleAdsId: "",                    // Google Ads account tag, e.g. "AW-1234567890"
  googleAdsConversion: "",            // Google Ads lead conversion, e.g. "AW-1234567890/AbCdEfGhIj"
  googleSiteVerification: "",         // Search Console "HTML tag" code, the content="..." value only
  // What a lead of each grade is worth to us, in dollars, sent to Google with every conversion
  // so Ads bids towards the leads that sell. Roughly A$6,000 commission × the expected close rate.
  // Renters (R) are never counted. Revisit once the pilot has real close rates.
  // Official social profiles. Linked in the footer and listed as sameAs in structured data so
  // Google can confirm the brand. Use each profile's permanent address, not a share link.
  social: {
    facebook: "https://www.facebook.com/profile.php?id=61595691315785",
    instagram: "https://www.instagram.com/thesolarstandardau/"
  },
  leadValues: { A: 450, B: 250, C: 60, R: 0 },
  // Named reviewer shown on guides and rebate pages, and in structured data. AI search and
  // Google both weigh who checked a page and when.
  reviewer: { name: "Tomas Cooper", role: "Director, TMC Innovations" },
  published: "2026-10-29"              // first publish date of the guides
};

// Typical installed prices AFTER the federal rebate, as ranges the market sources broadly agree on.
// Shown on the cost guides with their sources. Re-check every quarter and when the rebate steps down.
export const marketPrices = {
  asAt: "November 2026",
  solar: [
    { kw: 6.6, low: 5000, high: 8000 },
    { kw: 10, low: 8000, high: 12000 }
  ],
  batteryPerKwh: { low: 800, high: 1000 },            // installed with solar, after the federal rebate
  batteryRetrofitPerKwh: { low: 950, high: 1350 },    // added to an existing solar system
  battery: [
    { kwh: 5, low: 4000, high: 7000 },
    { kwh: 10, low: 8000, high: 10000 },
    { kwh: 13.5, low: 10000, high: 13000 }
  ]
};

// Official pages the rebate figures are checked against. Shown as "Sources" on guides and
// rebate pages, and listed in llms.txt, so answers can be traced back.
export const officialSources = {
  batteries: { title: "Clean Energy Regulator: Battery rebates are changing 1 May 2026", url: "https://cer.gov.au/news-and-media/media/2026/march/battery-rebates-are-changing-1-may-2026" },
  qldRenters: { title: "Queensland Government: Supercharged Solar for Renters", url: "https://www.qld.gov.au/housing/home-energy-savings/supercharged-solar-for-renters" },
  cerBatteries: { title: "Clean Energy Regulator: Solar batteries (STC factors and eligibility)", url: "https://cer.gov.au/schemes/renewable-energy-target/small-scale-renewable-energy-scheme/small-scale-renewable-energy-systems/solar-batteries" },
  dcceewBatteryStcs: { title: "DCCEEW: Small-scale technology certificates (STCs) for batteries", url: "https://www.dcceew.gov.au/energy/programs/cheaper-home-batteries/small-scale-technology-certificates" },
  qldRentersRules: { title: "Queensland Treasury: Supercharged Solar for Renters eligibility", url: "https://www.treasury.qld.gov.au/policies-and-programs/energy/supercharged-solar-for-renters/" },
  vicSolarHomes: { title: "Solar Victoria: Solar panel (PV) rebate", url: "https://www.solar.vic.gov.au/solar-panel-rebate" },
  vicBatteryLoans: { title: "Solar Victoria: Solar battery loans (closed)", url: "https://www.solar.vic.gov.au/solar-battery-loan" },
  saReps: { title: "SA Government: Retailer Energy Productivity Scheme (REPS)", url: "https://www.energymining.sa.gov.au/consumers/energy-advisory-service/energy-saving-rebates" },
  // Checked 9 December 2026
  saHbsClosed: { title: "SA Government: The Home Battery Scheme is closed", url: "https://energymining.sa.gov.au/consumers/hbs-closed" },
  saRepsVpp: { title: "ESCOSA: REPS virtual power plant activity for residential customers", url: "https://www.escosa.sa.gov.au/industry/reps/residential-activities/activity-vpp-residential" },
  // Market price sources for the cost guides (not official; checked 13 November 2026)
  priceGridly: { title: "Gridly: Solar panel cost Australia 2026", url: "https://www.gridly.com.au/blog/solar-panel-cost-australia-2026" },
  priceSolarx: { title: "SolarX Energy: Solar installation cost in Australia, 2026 homeowner guide", url: "https://solarxenergy.com.au/solar-installation-cost-in-australia-2026-homeowner-guide/" },
  priceSolax: { title: "SolaX: Solar battery cost in Australia 2026 (June 2026)", url: "https://au.solaxpower.com/blogs/solar-battery-cost-australia-2026-complete-price-guide.html" },
  priceSolarCalc: { title: "SolarCalculator: Solar battery price, savings and payback (May 2026)", url: "https://solarcalculator.com.au/battery-storage/price/" },
  priceSolarNerds: { title: "Solar Nerds: How much does a mid-tier battery cost? (mid-2026)", url: "https://solarnerds.com.au/your-solar-journey/how-much-do-solar-and-batteries-cost/how-much-does-a-mid-tier-battery-cost" },
  // The old Battery Booster page now returns 404. This is the Queensland Government's list of current
  // home energy programs, which no longer includes Battery Booster (checked 1 December 2026).
  qldBooster: { title: "Queensland Government: Current home energy savings programs (Battery Booster has closed)", url: "https://www.qld.gov.au/housing/home-energy-savings" },
  // Feed-in tariff sources (checked 21 November 2026, for 1 July 2026 to 30 June 2027)
  fitNsw: { title: "IPART: Solar feed-in tariff benchmarks 2026-27", url: "https://www.ipart.nsw.gov.au/Home/Industries/Energy/Retail-prices/Solar-Energy" },
  fitVic: { title: "Essential Services Commission: Minimum feed-in tariff (no longer set)", url: "https://www.esc.vic.gov.au/electricity-and-gas/electricity-and-gas-tariffs-and-benchmarks/minimum-feed-tariff" },
  fitQld: { title: "Queensland Competition Authority: Regional Queensland feed-in tariff 2026-27", url: "https://www.qca.org.au/project/customers/solar-feed-in-tariffs/regional-queensland-feed-in-tariff-2026-27/" },
  fitTas: { title: "Tasmanian Economic Regulator: Feed-in tariffs", url: "https://www.economicregulator.tas.gov.au/electricity/pricing/feed-in-tariffs" },
  fitWa: { title: "Synergy: Distributed Energy Buyback Scheme (DEBS)", url: "https://www.synergy.net.au/Your-home/Manage-account/Solar-connections-and-upgrades/Distributed-Energy-Buyback-Scheme" },
  fitNt: { title: "Jacana Energy: Residential pricing and tariffs 2026-27", url: "https://www.jacanaenergy.com.au/residential/pricing" },
  energyMadeEasy: { title: "Australian Government: Energy Made Easy price comparison", url: "https://www.energymadeeasy.gov.au/" },
  // Switchboard sources (checked 21 November 2026)
  switchNsw: { title: "NSW Climate and Energy Action: Switchboard upgrades", url: "https://energy.nsw.gov.au/households/upgrades/switchboard" },
  switchQld: { title: "Queensland Electrical Safety Office: Frequently asked questions", url: "https://electricalsafety.qld.gov.au/frequently-asked-questions" },
  // ACT and NT programs (checked 29 December 2026)
  actHesp: { title: "ACT Government: Home Energy Support rebates for homeowners", url: "https://www.climatechoices.act.gov.au/policy-programs/home-energy-support-rebates-for-homeowners" },
  actShs: { title: "ACT Government: Sustainable Household Scheme", url: "https://www.climatechoices.act.gov.au/policy-programs/sustainable-household-scheme" },
  ntBatteryClosed: { title: "NT Government: Home and Business Battery Scheme (funding cap reached)", url: "https://nt.gov.au/industry/business-grants-funding/home-and-business-battery-scheme" },
  // WA Residential Battery Scheme (checked 3 December 2026)
  waBattery: { title: "Energy Policy WA: WA Residential Battery Scheme", url: "https://www.wa.gov.au/organisation/energy-policy-wa/wa-residential-battery-scheme" },
  waBatteryRules: { title: "Energy Policy WA: WA Residential Battery Scheme eligibility requirements", url: "https://www.wa.gov.au/organisation/energy-policy-wa/wa-residential-battery-scheme-eligibility-requirements" },
  waBatteryQa: { title: "Energy Policy WA: WA Residential Battery Scheme questions and answers", url: "https://www.wa.gov.au/organisation/energy-policy-wa/wa-residential-battery-scheme-questions-answers" }
};

// Feed-in tariffs by state, 1 July 2026 to 30 June 2027. Only regulator or
// government-retailer figures; where retailers set their own rate we say so.
export const feedInTariffs = {
  asAt: "21 November 2026",
  period: "1 July 2026 to 30 June 2027",
  rows: [
    { state: "NSW", rate: "3.4 to 6.5c benchmark", who: "Set by each retailer. IPART publishes a benchmark range, not a minimum.", source: "fitNsw" },
    { state: "VIC", rate: "No minimum", who: "Set by each retailer. The Essential Services Commission stopped setting a minimum from 1 July 2025.", source: "fitVic" },
    { state: "QLD (south-east)", rate: "No minimum", who: "Set by each retailer.", source: "energyMadeEasy" },
    { state: "QLD (regional)", rate: "6.006c", who: "Set by the Queensland Competition Authority, paid by Ergon Energy Retail.", source: "fitQld" },
    { state: "SA", rate: "No minimum", who: "Set by each retailer.", source: "energyMadeEasy" },
    { state: "ACT", rate: "No minimum", who: "Set by each retailer.", source: "energyMadeEasy" },
    { state: "WA (Synergy)", rate: "10c 3pm to 9pm, 2c other times", who: "Set by the WA Government under DEBS, on the first 50 kWh exported each day.", source: "fitWa" },
    { state: "TAS", rate: "9.276c minimum", who: "Set by the Tasmanian Economic Regulator. Retailers can pay more, not less.", source: "fitTas" },
    { state: "NT (Jacana)", rate: "9.33c, or 18.66c 3pm to 9pm", who: "Regulated by the NT Government, paid by Jacana Energy.", source: "fitNt" }
  ]
};

// State pages. Only figures that were checked against official or
// industry sources go here; anything uncertain is described, not quantified.
export const stateInfo = {
  NSW: {
    slug: "nsw", zone: 3, short: "NSW also pays an incentive when a battery joins a virtual power plant, set by the VPP provider.", city: "Sydney", note: "Most of NSW is STC zone 3. Far western NSW can sit in a higher zone.",
    extras: [
      { title: "VPP incentive for batteries", body: "NSW pays an incentive under its Peak Demand Reduction Scheme when a battery is connected to a virtual power plant. The amount depends on the battery and the VPP provider, so your installer confirms it on the quote." }
    ]
  },
  VIC: {
    slug: "vic", zone: 4, short: "Victoria adds up to $1,400 towards solar panels through Solar Homes for eligible owner-occupiers with household income under $150,000. There is no Victorian battery rebate, so batteries get the federal rebate only.", city: "Melbourne", note: "Victoria is STC zone 4, so solar earns slightly fewer certificates per kW than in the northern states.",
    extras: [
      { title: "Solar Homes panel rebate: up to $1,400", body: "Solar Victoria pays up to half the panel cost after the STC discount, to a maximum of $1,400, with an optional interest-free loan of the same amount repaid over four years. From 1 July 2026 the combined household taxable income of all owners must be under $150,000, and the property must be worth under $3 million. The address must not have had an earlier Solar Homes panel or battery rebate, or a solar system installed in the last 10 years. Solar Victoria says panel support moves into the Victorian Energy Upgrades program from 1 July 2027. Check the current rules at solar.vic.gov.au." },
      { title: "Is there a Victorian battery rebate?", body: "No. Victoria has no state battery rebate at present, and Solar Victoria is no longer taking applications for its interest-free battery loans. Victorian homes get the federal Cheaper Home Batteries rebate, which is the same in every state and comes off the installer's price. That rebate doesn't end suddenly: it steps down every 1 January and 1 July until 2030, and the install date sets the rate." }
    ]
  },
  QLD: {
    slug: "qld", zone: 3, short: "", city: "Brisbane", note: "South-east Queensland is STC zone 3. Parts of central and northern Queensland can sit in zone 2.",
    extras: [
      { title: "Federal rebates for owner-occupiers", body: "If you own and live in your home, the federal STC rebate and the Cheaper Home Batteries rebate are the ones that apply. Queensland has no state rebate for owner-occupiers at present. Both federal rebates come off the installer's price, so there's nothing to apply for." },
      { title: "Landlords: Supercharged Solar for Renters, up to $3,500", body: "The Queensland Government pays eligible landlords $2,500 to $3,500 towards rooftop solar on a rental property, depending on system size (3 kW and up). The property must have a current tenancy and no existing solar, the tenant must consent, and the landlord applies directly to the Queensland Government and needs conditional approval before the install. The rebate is paid to the landlord after final approval, not taken off the quote. It covers solar panels, not batteries. Check the current rules at qld.gov.au/solar-for-renters." }
    ]
  },
  WA: {
    slug: "wa", zone: 3, short: "WA adds $130 per kWh up to $1,300 for Synergy customers, or $380 per kWh up to $3,800 for Horizon Power customers, when the battery joins a virtual power plant.", city: "Perth", note: "Perth and the south-west are STC zone 3. The Pilbara and Kimberley are zone 1.",
    extras: [
      { title: "WA Residential Battery Scheme", body: "Synergy customers get $130 per kWh up to $1,300. Horizon Power customers in regional WA get $380 per kWh up to $3,800. The battery must be 5 kWh or more and join a virtual power plant. No-interest loans are also available, subject to a credit check." }
    ]
  },
  SA: {
    slug: "sa", zone: 3, short: "", city: "Adelaide", note: "Adelaide and most of settled South Australia are STC zone 3.",
    extras: [
      { title: "Is there an SA battery scheme in 2026?", body: "Not a state rebate. The South Australian Government's Home Battery Scheme is closed and isn't taking new applications, so the subsidy amounts you may still see quoted online no longer apply. A battery in SA now gets the federal Cheaper Home Batteries rebate, which works the same as in every other state and comes off the installer's price, plus, for some households, the REPS virtual power plant incentive explained below." },
      { title: "Federal rebates come off the price", body: "South Australian homes get the federal STC rebate on solar and the Cheaper Home Batteries rebate on a battery, both taken off the installer's price. You don't apply for either yourself: you assign the certificates to the installer, who claims them." },
      { title: "REPS virtual power plant incentive", body: "Under the state's Retailer Energy Productivity Scheme (REPS), approved energy retailers and their activity providers can offer an incentive for connecting a new or existing battery to an approved virtual power plant (VPP). It can generally be claimed once per property. The amount isn't set by the government: it depends on the provider and the battery, eligibility rules apply, and it's paid after the VPP connection is approved, not taken off the quote. Your installer can tell you which VPPs your battery can join." }
    ]
  },
  TAS: {
    slug: "tas", zone: 4, short: "Tasmania has no state solar or battery rebate at present.", city: "Hobart", note: "Tasmania is STC zone 4.",
    extras: [
      { title: "Federal rebates apply", body: "Tasmania has no state-wide solar or battery rebate at present. Homeowners use the federal STC and battery rebates." }
    ]
  },
  ACT: {
    slug: "act", zone: 3, short: "Canberra homeowners with a Pensioner Concession Card, DVA Gold Card or Health Care Card can get half the cost of rooftop solar back, up to $2,500, through the ACT Home Energy Support Program. There is no ACT battery rebate, but the Sustainable Household Scheme offers loans towards one.", city: "Canberra", note: "Canberra is STC zone 3.",
    extras: [
      { title: "Home Energy Support rebate: up to $2,500 on solar", body: "The ACT Government pays half the supply and installation cost of rooftop solar, up to $2,500, to homeowners who hold a Pensioner Concession Card, DVA Gold Card or Health Care Card and live in the home. The property's unimproved value must be $750,000 or less for houses, units and dual occupancies, or $300,000 or less for unit-titled apartments in multi-storey buildings, and you attend a free online workshop first. You apply and get pre-approval before the install, pay the installer in full, then claim the rebate, which is paid to you rather than taken off the quote. A further rebate of up to $2,500 covers items such as a heat pump hot water system or ceiling insulation, and eligible households can add a zero-interest loan of up to $10,000. Check the current rules at climatechoices.act.gov.au." },
      { title: "Is there an ACT battery rebate?", body: "No. The ACT has no state battery rebate, so a battery gets the federal Cheaper Home Batteries rebate, taken off the installer's price as in every other state. ACT homeowners can also borrow $2,000 to $20,000 towards a battery and other electric upgrades through the Sustainable Household Scheme, at 3% interest over up to 10 years, with no establishment fees. Loans are arranged through Brighte, subject to its lending checks, and households that joined the scheme or applied before 1 July 2026 are capped at $15,000 in total." }
    ]
  },
  NT: {
    slug: "nt", zone: 2, short: "The Northern Territory has no state solar or battery rebate at present.", city: "Darwin", note: "Darwin is STC zone 2. Alice Springs is zone 1, which earns the most certificates per kW in Australia.",
    extras: [
      { title: "Federal rebates apply", body: "The federal STC and battery rebates apply across the Territory, both taken off the installer's price. The NT Government's Home and Business Battery Scheme reached its $6 million funding allocation in June 2025 and is closed to new grants, so the grant amounts still quoted on some sites no longer apply." }
    ]
  }
};

// Average daily output per kW of panels (kWh), used by the savings calculator.
export const yieldPerKw = { NSW: 3.9, VIC: 3.6, QLD: 4.2, WA: 4.4, SA: 4.2, TAS: 3.5, ACT: 4.3, NT: 4.4 };

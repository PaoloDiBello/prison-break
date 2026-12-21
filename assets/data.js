/* Prison Break — data layer.
   Every figure on the dashboard traces to an entry in PB_DATA.sources.
   Edit this file to update numbers, evidence, or model defaults. */

window.PB_DATA = {
  meta: {
    title: "Prison Break",
    tagline: "How AI can actually shrink the prison population",
    updated: "December 21, 2026",
    version: "1.2",
    scope: "United States primary focus, with global comparisons from the World Prison Brief. All model outputs are illustrative scenario arithmetic, not forecasts."
  },

  sources: [
    {
      id: "pie2026",
      short: "PPI, Whole Pie 2026",
      title: "Mass Incarceration: The Whole Pie 2026",
      org: "Prison Policy Initiative",
      url: "https://www.prisonpolicy.org/reports/pie2026.html",
      date: "2026"
    },
    {
      id: "pbp2026",
      short: "PPI, Punishment Beyond Prisons 2026",
      title: "Punishment Beyond Prisons 2026: Incarceration and Supervision by State",
      org: "Prison Policy Initiative",
      url: "https://www.prisonpolicy.org/reports/correctionalcontrol2026.html",
      date: "April 2026"
    },
    {
      id: "money2026",
      short: "PPI, Following the Money 2026",
      title: "Following the Money of Mass Incarceration 2026",
      org: "Prison Policy Initiative",
      url: "https://www.prisonpolicy.org/reports/money2026.html",
      date: "2026"
    },
    {
      id: "global2024",
      short: "PPI, Global Context 2024",
      title: "States of Incarceration: The Global Context 2024",
      org: "Prison Policy Initiative",
      url: "https://www.prisonpolicy.org/global/2024.html",
      date: "2024"
    },
    {
      id: "nevada2026",
      short: "PPI, Nevada mail-scanning (Dec 2026)",
      title: "Nevada's Prison Commissioners greenlight mail scanning despite lack of evidence as required by law",
      org: "Prison Policy Initiative",
      url: "https://www.prisonpolicy.org/blog/2026/12/10/nevada-mail-scanning/",
      date: "2026-12-10"
    },
    {
      id: "wpb",
      short: "World Prison Brief",
      title: "World Prison Brief — highest to lowest prison population rates and country profiles",
      org: "Institute for Crime & Justice Policy Research",
      url: "https://www.prisonstudies.org/highest-lowest",
      date: "accessed 2026-12-21"
    },
    {
      id: "rand",
      short: "RAND RR-266 (2013)",
      title: "Evaluating the Effectiveness of Correctional Education: A Meta-Analysis of Programs That Provide Education to Incarcerated Adults",
      org: "RAND Corporation",
      url: "https://www.rand.org/pubs/research_reports/RR266.html",
      date: "2013"
    },
    {
      id: "propublica",
      short: "ProPublica, Machine Bias (2016)",
      title: "Machine Bias — risk assessments used across the country and bias against Black defendants",
      org: "ProPublica",
      url: "https://www.propublica.org/article/machine-bias-risk-assessments-in-criminal-sentencing",
      date: "2016-05-23"
    },
    {
      id: "euart5",
      short: "EU AI Act, Article 5",
      title: "EU Artificial Intelligence Act — Article 5: prohibited AI practices",
      org: "EU Artificial Intelligence Act",
      url: "https://artificialintelligenceact.eu/article/5/",
      date: "accessed 2026-12-16"
    },
    {
      id: "euannex3",
      short: "EU AI Act, Annex III",
      title: "EU Artificial Intelligence Act — Annex III: high-risk AI systems",
      org: "EU Artificial Intelligence Act",
      url: "https://artificialintelligenceact.eu/annex/3/",
      date: "accessed 2026-12-16"
    },
    {
      id: "nist",
      short: "NIST AI RMF",
      title: "NIST AI Risk Management Framework",
      org: "U.S. National Institute of Standards and Technology",
      url: "https://www.nist.gov/itl/ai-risk-management-framework",
      date: "accessed 2026-12-16"
    }
  ],

  heroStats: [
    { value: "≈2M", label: "people confined in the U.S. on a given day", source: "pie2026" },
    { value: "$445B+", label: "spent every year across the system", source: "money2026" },
    { value: "82%", label: "of people released from state prisons rearrested within 10 years", source: "pie2026" },
    { value: "−13 pp", label: "recidivism risk for people who receive correctional education", source: "rand" }
  ],

  /* ---------- The numbers ---------- */

  populationGroups: [
    { label: "Held pretrial (not convicted)", value: 465000, display: "465,000", note: "426,000 in local jails; 24,000 federal; 13,000 youth; 1,300 tribal", source: "pie2026" },
    { label: "Held for drug offenses", value: 362000, display: "362,000", note: "State prisons 139,000 · local jails 136,000 · federal 86,000", source: "pie2026" },
    { label: "Held for technical violations", value: 125000, display: "≥125,000", note: "Non-criminal probation/parole violations = 27% of state & federal prison admissions", source: "pie2026" },
    { label: "Serving misdemeanor sentences (<1 yr)", value: 120000, display: "≈120,000", note: "On any given day, in local jails", source: "pie2026" },
    { label: "Confined for immigration reasons", value: 88000, display: "≈88,000", note: "ICE civil detention ≈69,000, up 58% (+25,200) in one year", source: "pie2026" },
    { label: "Youth in confinement", value: 34000, display: "34,000", note: "Over 3,000 held for non-criminal probation violations", source: "pie2026" },
    { label: "Forensic psychiatric inpatients", value: 25000, display: "25,000", note: "Involuntarily committed with criminal legal involvement", source: "pie2026" }
  ],

  moneyParts: [
    { label: "Policing", value: 203.2, note: "2025; up from $144.9B in 2017", source: "money2026" },
    { label: "Corrections", value: 115.8, note: "Prisons, jails, probation and parole", source: "money2026" },
    { label: "Immigration policing & detention", value: 54.3, note: "Up from $20B in 2017 — the fastest-growing public expense in the sector", source: "money2026" },
    { label: "Judicial & legal", value: 43.8, note: "Criminal-law share of courts and legal services", source: "money2026" },
    { label: "Paid by families & individuals", value: 27.7, note: "Fines, fees, bail premiums, commissary, phone and video calls", source: "money2026" }
  ],

  moneyCallouts: [
    { value: "$7.9B", label: "public spending on the constitutional right to counsel", source: "money2026" },
    { value: "$15.3B", label: "correctional health care each year (part of corrections spending)", source: "money2026" },
    { value: "$91.96B", label: "annual payroll for 952,690 full-time-equivalent police employees", source: "money2026" },
    { value: "7.6M", label: "jail admissions a year — vs. 472,300 people admitted to prison", source: "pie2026" }
  ],

  recidivism: [
    { stat: "82%", text: "of people released from state prisons were arrested at some point within 10 years — more than half within the first year" },
    { stat: "69%", text: "of people imprisoned for a violent offense were rearrested within 5 years — but only 33% for another violent offense" },
    { stat: "48 pp", text: "is how much higher the 'recidivism rate' for violent offenses is when rearrest, rather than reimprisonment, is the measure" }
  ],

  victims: [
    { value: "75%", text: "of violent-crime victims prefer accountability through options beyond imprisonment" },
    { value: "80%", text: "prefer investing more in mental health treatment than in prisons and jails" },
    { value: "72%", text: "prefer rehabilitation incentives over requiring people to serve the full sentence" },
    { value: "71%", text: "prefer reducing jail populations through pretrial release, diversion, community service, or treatment" }
  ],

  /* ---------- Global prison systems (World Prison Brief, accessed 2026-12-21) ----------
     All 224 prison systems in the World Prison Brief "highest to lowest" table, stored as
     published: pop = prison population total; rate = prisoners per 100,000 national
     residents; pretrial, occupancy, female = percentages of the prison population
     (null = not listed by WPB). estimated: true marks figures WPB publishes as estimates.
     id is the WPB country-profile slug: https://www.prisonstudies.org/country/<id>.
     Reference dates differ by system, so this is not a single-day snapshot.
     Derived figures (shares, ranks, medians, benchmarks) are computed by PB_MODEL. */
  global: [
    {"id":"united-states-america","name":"United States","region":"Northern America","pop":1833700,"rate":542,"pretrial":25.5,"occupancy":86.1,"female":9.8},
    {"id":"china","name":"China","region":"Asia","pop":1690000,"rate":119,"pretrial":null,"occupancy":null,"female":8.6},
    {"id":"brazil","name":"Brazil","region":"South America","pop":964668,"rate":439,"pretrial":25.3,"occupancy":143.8,"female":5.9},
    {"id":"india","name":"India","region":"Asia","pop":511542,"rate":36,"pretrial":72.6,"occupancy":112.7,"female":4.1},
    {"id":"turkey","name":"Türkiye","region":"Europe","pop":437889,"rate":508,"pretrial":16.5,"occupancy":132.9,"female":5},
    {"id":"thailand","name":"Thailand","region":"Asia","pop":301020,"rate":428,"pretrial":29.1,"occupancy":121.2,"female":12.7},
    {"id":"indonesia","name":"Indonesia","region":"Asia","pop":282171,"rate":97,"pretrial":20.5,"occupancy":182.5,"female":5},
    {"id":"russian-federation","name":"Russia","region":"Europe","pop":282000,"rate":197,"pretrial":30.1,"occupancy":67,"female":8.9},
    {"id":"mexico","name":"Mexico","region":"Central America","pop":276873,"rate":202,"pretrial":44.3,"occupancy":119.5,"female":6.5},
    {"id":"iran","name":"Iran","region":"Asia","pop":189000,"rate":228,"pretrial":25.1,"occupancy":153,"female":3.1},
    {"id":"south-africa","name":"South Africa","region":"Africa","pop":173368,"rate":273,"pretrial":37.3,"occupancy":159.3,"female":3.4},
    {"id":"philippines","name":"Philippines","region":"Asia","pop":171247,"rate":149,"pretrial":65.2,"occupancy":362,"female":9.8},
    {"id":"vietnam","name":"Vietnam","region":"Asia","pop":133986,"rate":135,"pretrial":11.5,"occupancy":null,"female":12.1},
    {"id":"argentina","name":"Argentina","region":"South America","pop":133585,"rate":284,"pretrial":38.8,"occupancy":122.9,"female":4.3},
    {"id":"egypt","name":"Egypt","region":"Africa","pop":120000,"rate":113,"pretrial":33.3,"occupancy":207.3,"female":3.7,"estimated":true},
    {"id":"bangladesh","name":"Bangladesh","region":"Asia","pop":116956,"rate":67,"pretrial":67.4,"occupancy":258.8,"female":3.4},
    {"id":"pakistan","name":"Pakistan","region":"Asia","pop":110513,"rate":45,"pretrial":75.1,"occupancy":160.6,"female":1.8},
    {"id":"ethiopia","name":"Ethiopia","region":"Africa","pop":110000,"rate":99,"pretrial":14.9,"occupancy":null,"female":4.2},
    {"id":"el-salvador","name":"El Salvador","region":"Central America","pop":109519,"rate":1659,"pretrial":23.1,"occupancy":162.8,"female":7.4},
    {"id":"peru","name":"Peru","region":"South America","pop":106856,"rate":307,"pretrial":37.8,"occupancy":255.9,"female":5.5},
    {"id":"colombia","name":"Colombia","region":"South America","pop":100962,"rate":193,"pretrial":17.8,"occupancy":123.7,"female":5.7},
    {"id":"myanmar-formerly-burma","name":"Myanmar (formerly Burma)","region":"Asia","pop":100324,"rate":183,"pretrial":15.1,"occupancy":111.5,"female":12.3},
    {"id":"morocco","name":"Morocco","region":"Africa","pop":99366,"rate":253,"pretrial":37.6,"occupancy":153.3,"female":2.5},
    {"id":"algeria","name":"Algeria","region":"Africa","pop":94749,"rate":217,"pretrial":19,"occupancy":119,"female":1.5},
    {"id":"france","name":"France","region":"Europe","pop":90937,"rate":133,"pretrial":31.7,"occupancy":143.3,"female":3.3},
    {"id":"cuba","name":"Cuba","region":"Caribbean","pop":90000,"rate":794,"pretrial":null,"occupancy":null,"female":null},
    {"id":"malaysia","name":"Malaysia","region":"Asia","pop":88609,"rate":255,"pretrial":33.6,"occupancy":118.5,"female":5.4},
    {"id":"united-kingdom-england-wales","name":"United Kingdom (England & Wales)","region":"Europe","pop":86834,"rate":139,"pretrial":18.2,"occupancy":106.5,"female":3.9},
    {"id":"nigeria","name":"Nigeria","region":"Africa","pop":86486,"rate":36,"pretrial":65.2,"occupancy":126.3,"female":2.4},
    {"id":"uganda","name":"Uganda","region":"Africa","pop":84051,"rate":156,"pretrial":45.2,"occupancy":355.1,"female":4.9},
    {"id":"rwanda","name":"Rwanda","region":"Africa","pop":71561,"rate":489,"pretrial":14,"occupancy":140.7,"female":6.5},
    {"id":"poland","name":"Poland","region":"Europe","pop":69697,"rate":193,"pretrial":11.7,"occupancy":82.3,"female":5.4},
    {"id":"cambodia","name":"Cambodia","region":"Asia","pop":67677,"rate":376,"pretrial":32,"occupancy":409.1,"female":6.7},
    {"id":"venezuela","name":"Venezuela","region":"South America","pop":67200,"rate":199,"pretrial":55,"occupancy":145.9,"female":8.9},
    {"id":"iraq","name":"Iraq","region":"Middle East","pop":67000,"rate":145,"pretrial":29.8,"occupancy":268,"female":2.6,"estimated":true},
    {"id":"taiwan","name":"Taiwan","region":"Asia","pop":66307,"rate":283,"pretrial":8.8,"occupancy":106.3,"female":11.3},
    {"id":"italy","name":"Italy","region":"Europe","pop":66285,"rate":112,"pretrial":24.3,"occupancy":129.3,"female":4.5},
    {"id":"kenya","name":"Kenya","region":"Africa","pop":64542,"rate":105,"pretrial":40.3,"occupancy":176.5,"female":4.8},
    {"id":"republic-south-korea","name":"South Korea","region":"Asia","pop":63048,"rate":123,"pretrial":32.6,"occupancy":124.6,"female":8.6},
    {"id":"chile","name":"Chile","region":"South America","pop":63045,"rate":329,"pretrial":35.7,"occupancy":91.3,"female":8.2},
    {"id":"spain","name":"Spain","region":"Europe","pop":62398,"rate":126,"pretrial":17.4,"occupancy":77.2,"female":6.8},
    {"id":"germany","name":"Germany","region":"Europe","pop":57812,"rate":69,"pretrial":26.6,"occupancy":80.2,"female":5.6},
    {"id":"saudi-arabia","name":"Saudi Arabia","region":"Middle East","pop":48660,"rate":140,"pretrial":48.3,"occupancy":null,"female":1.9},
    {"id":"australia","name":"Australia","region":"Oceania","pop":46998,"rate":170,"pretrial":42.2,"occupancy":112.2,"female":8.2},
    {"id":"democratic-republic-congo","name":"DR Congo","region":"Africa","pop":44536,"rate":46,"pretrial":70,"occupancy":322.8,"female":2.3},
    {"id":"japan","name":"Japan","region":"Asia","pop":41232,"rate":33,"pretrial":15.8,"occupancy":47.3,"female":9.1},
    {"id":"canada","name":"Canada","region":"Northern America","pop":39819,"rate":98,"pretrial":49.6,"occupancy":102.2,"female":7},
    {"id":"kazakhstan","name":"Kazakhstan","region":"Asia","pop":38026,"rate":193,"pretrial":20.3,"occupancy":62.4,"female":8.2},
    {"id":"ecuador","name":"Ecuador","region":"South America","pop":37992,"rate":200,"pretrial":39.8,"occupancy":125.6,"female":8.2},
    {"id":"ukraine","name":"Ukraine","region":"Europe","pop":37119,"rate":95,"pretrial":40.2,"occupancy":50.3,"female":6.4},
    {"id":"sri-lanka","name":"Sri Lanka","region":"Asia","pop":35083,"rate":160,"pretrial":67.8,"occupancy":215.6,"female":5.1},
    {"id":"turkmenistan","name":"Turkmenistan","region":"Asia","pop":35000,"rate":576,"pretrial":14,"occupancy":85,"female":6.5,"estimated":true},
    {"id":"cameroon","name":"Cameroon","region":"Africa","pop":34419,"rate":118,"pretrial":55.5,"occupancy":164.3,"female":2.6},
    {"id":"bolivia","name":"Bolivia","region":"South America","pop":33181,"rate":265,"pretrial":55.1,"occupancy":274.1,"female":6.7},
    {"id":"tunisia","name":"Tunisia","region":"Africa","pop":33000,"rate":267,"pretrial":54.9,"occupancy":194.1,"female":3.1},
    {"id":"belarus","name":"Belarus","region":"Europe","pop":32556,"rate":345,"pretrial":16.6,"occupancy":83.4,"female":10.8},
    {"id":"madagascar","name":"Madagascar","region":"Africa","pop":29281,"rate":95,"pretrial":39.6,"occupancy":277.5,"female":5.5},
    {"id":"uzbekistan","name":"Uzbekistan","region":"Asia","pop":29000,"rate":85,"pretrial":10,"occupancy":80,"female":null},
    {"id":"zambia","name":"Zambia","region":"Africa","pop":28225,"rate":137,"pretrial":20.1,"occupancy":265,"female":3.3},
    {"id":"nepal","name":"Nepal","region":"Asia","pop":27798,"rate":86,"pretrial":53,"occupancy":143.6,"female":5.4},
    {"id":"azerbaijan","name":"Azerbaijan","region":"Europe","pop":27673,"rate":271,"pretrial":20.8,"occupancy":98.3,"female":3.1},
    {"id":"cote-divoire","name":"Côte d'Ivoire","region":"Africa","pop":27149,"rate":94,"pretrial":36.2,"occupancy":297.1,"female":2.5},
    {"id":"romania","name":"Romania","region":"Europe","pop":26585,"rate":140,"pretrial":12.4,"occupancy":117.9,"female":4.5},
    {"id":"zimbabwe","name":"Zimbabwe","region":"Africa","pop":25990,"rate":159,"pretrial":15.3,"occupancy":155.5,"female":3.6},
    {"id":"jordan","name":"Jordan","region":"Middle East","pop":25148,"rate":244,"pretrial":36.9,"occupancy":150.6,"female":2.2},
    {"id":"panama","name":"Panama","region":"Central America","pop":25114,"rate":532,"pretrial":35.4,"occupancy":170.9,"female":3.2},
    {"id":"dominican-republic","name":"Dominican Republic","region":"Caribbean","pop":24801,"rate":219,"pretrial":64.6,"occupancy":157.6,"female":2.7},
    {"id":"angola","name":"Angola","region":"Africa","pop":24068,"rate":65,"pretrial":48.5,"occupancy":106.7,"female":2.5},
    {"id":"tanzania","name":"Tanzania","region":"Africa","pop":23940,"rate":34,"pretrial":28.7,"occupancy":109,"female":3.3},
    {"id":"guatemala","name":"Guatemala","region":"Central America","pop":23361,"rate":123,"pretrial":47.2,"occupancy":299.4,"female":12.1},
    {"id":"afghanistan","name":"Afghanistan","region":"Asia","pop":23000,"rate":54,"pretrial":52.2,"occupancy":179.9,"female":4.3,"estimated":true},
    {"id":"sudan","name":"Sudan","region":"Africa","pop":21000,"rate":52,"pretrial":20.4,"occupancy":255.3,"female":1.7,"estimated":true},
    {"id":"nicaragua","name":"Nicaragua","region":"Central America","pop":20918,"rate":332,"pretrial":21.4,"occupancy":177.6,"female":5.4},
    {"id":"paraguay","name":"Paraguay","region":"South America","pop":19949,"rate":260,"pretrial":60.5,"occupancy":140.6,"female":5.6},
    {"id":"israel","name":"Israel","region":"Middle East","pop":19756,"rate":217,"pretrial":25.2,"occupancy":136.2,"female":1},
    {"id":"hungary","name":"Hungary","region":"Europe","pop":19632,"rate":206,"pretrial":23,"occupancy":114.4,"female":8.8},
    {"id":"benin","name":"Benin","region":"Africa","pop":19563,"rate":144,"pretrial":55,"occupancy":279.5,"female":3.1},
    {"id":"honduras","name":"Honduras","region":"Central America","pop":19481,"rate":188,"pretrial":49.2,"occupancy":150,"female":6.1},
    {"id":"costa-rica","name":"Costa Rica","region":"Central America","pop":19406,"rate":368,"pretrial":17.5,"occupancy":120.4,"female":4.7},
    {"id":"libya","name":"Libya","region":"Africa","pop":19103,"rate":269,"pretrial":29,"occupancy":141.6,"female":1.1},
    {"id":"czech-republic","name":"Czechia","region":"Europe","pop":19015,"rate":174,"pretrial":8.9,"occupancy":96.1,"female":9.1},
    {"id":"mozambique","name":"Mozambique","region":"Africa","pop":18957,"rate":52,"pretrial":28.1,"occupancy":213.6,"female":3.9},
    {"id":"malawi","name":"Malawi","region":"Africa","pop":16536,"rate":78,"pretrial":17.6,"occupancy":236.2,"female":1.1},
    {"id":"niger","name":"Niger","region":"Africa","pop":15831,"rate":55,"pretrial":62,"occupancy":97.4,"female":3.1},
    {"id":"uruguay","name":"Uruguay","region":"South America","pop":15767,"rate":449,"pretrial":12.7,"occupancy":130.1,"female":7.9},
    {"id":"tajikistan","name":"Tajikistan","region":"Asia","pop":14911,"rate":145,"pretrial":9.1,"occupancy":61.5,"female":3.1},
    {"id":"greece","name":"Greece","region":"Europe","pop":14239,"rate":137,"pretrial":22.4,"occupancy":132.8,"female":5.9},
    {"id":"senegal","name":"Senegal","region":"Africa","pop":14147,"rate":76,"pretrial":48,"occupancy":329.5,"female":2.6},
    {"id":"ghana","name":"Ghana","region":"Africa","pop":14133,"rate":41,"pretrial":11.4,"occupancy":137.7,"female":1.6},
    {"id":"portugal","name":"Portugal","region":"Europe","pop":13886,"rate":121,"pretrial":25.9,"occupancy":109.3,"female":7.5},
    {"id":"belgium","name":"Belgium","region":"Europe","pop":13434,"rate":112,"pretrial":30.4,"occupancy":124.4,"female":4.2},
    {"id":"netherlands","name":"Netherlands","region":"Europe","pop":12570,"rate":70,"pretrial":29.2,"occupancy":78,"female":4.7},
    {"id":"burundi","name":"Burundi","region":"Africa","pop":12448,"rate":87,"pretrial":49.7,"occupancy":289.9,"female":8.3},
    {"id":"georgia","name":"Georgia","region":"Europe","pop":12375,"rate":313,"pretrial":22.3,"occupancy":98.6,"female":5.2},
    {"id":"laos","name":"Laos","region":"Asia","pop":11885,"rate":166,"pretrial":67,"occupancy":null,"female":13.7},
    {"id":"serbia","name":"Serbia","region":"Europe","pop":11430,"rate":174,"pretrial":21.5,"occupancy":95.6,"female":4.7},
    {"id":"new-zealand","name":"New Zealand","region":"Oceania","pop":11327,"rate":211,"pretrial":41,"occupancy":93.8,"female":7.4},
    {"id":"sweden","name":"Sweden","region":"Europe","pop":11232,"rate":106,"pretrial":26.9,"occupancy":103,"female":7.9},
    {"id":"singapore","name":"Singapore","region":"Asia","pop":10792,"rate":178,"pretrial":12.5,"occupancy":79.2,"female":9.6},
    {"id":"mali","name":"Mali","region":"Africa","pop":10773,"rate":48,"pretrial":71.7,"occupancy":223.3,"female":3.4},
    {"id":"syria","name":"Syria","region":"Middle East","pop":10599,"rate":60,"pretrial":50.5,"occupancy":65.6,"female":7.4},
    {"id":"hong-kong-china","name":"Hong Kong (China)","region":"Asia","pop":10520,"rate":140,"pretrial":42.2,"occupancy":74,"female":22},
    {"id":"united-arab-emirates","name":"United Arab Emirates","region":"Middle East","pop":9826,"rate":104,"pretrial":38.2,"occupancy":158.9,"female":11.7},
    {"id":"austria","name":"Austria","region":"Europe","pop":9800,"rate":105,"pretrial":19.2,"occupancy":116.4,"female":7.7},
    {"id":"chad","name":"Chad","region":"Africa","pop":9589,"rate":56,"pretrial":28.8,"occupancy":133.4,"female":1.5},
    {"id":"lebanon","name":"Lebanon","region":"Middle East","pop":9254,"rate":141,"pretrial":87.1,"occupancy":194.4,"female":2.9},
    {"id":"namibia","name":"Namibia","region":"Africa","pop":8900,"rate":318,"pretrial":54,"occupancy":75.4,"female":2.9,"estimated":true},
    {"id":"burkina-faso","name":"Burkina Faso","region":"Africa","pop":8799,"rate":37,"pretrial":29,"occupancy":162.9,"female":1.8},
    {"id":"united-kingdom-scotland","name":"United Kingdom (Scotland)","region":"Europe","pop":8510,"rate":153,"pretrial":24.2,"occupancy":109,"female":3.9},
    {"id":"south-sudan","name":"South Sudan","region":"Africa","pop":8400,"rate":58,"pretrial":28.9,"occupancy":null,"female":10.9},
    {"id":"slovakia","name":"Slovakia","region":"Europe","pop":8388,"rate":155,"pretrial":18.1,"occupancy":80.3,"female":7.2},
    {"id":"kyrgyzstan","name":"Kyrgyzstan","region":"Asia","pop":7728,"rate":112,"pretrial":20.5,"occupancy":61.7,"female":4.7},
    {"id":"haiti","name":"Haiti","region":"Caribbean","pop":7163,"rate":59,"pretrial":82,"occupancy":302,"female":3.5},
    {"id":"switzerland","name":"Switzerland","region":"Europe","pop":7119,"rate":78,"pretrial":50.1,"occupancy":96.6,"female":6.2},
    {"id":"moldova-republic","name":"Moldova","region":"Europe","pop":5892,"rate":255,"pretrial":20.2,"occupancy":89,"female":5.3},
    {"id":"puerto-rico-usa","name":"Puerto Rico (USA)","region":"Caribbean","pop":5798,"rate":177,"pretrial":13.1,"occupancy":55.9,"female":3.7},
    {"id":"mongolia","name":"Mongolia","region":"Asia","pop":5700,"rate":166,"pretrial":24.3,"occupancy":124.4,"female":4.5},
    {"id":"guinea-republic","name":"Guinea","region":"Africa","pop":5549,"rate":38,"pretrial":55.5,"occupancy":171.4,"female":3},
    {"id":"gabon","name":"Gabon","region":"Africa","pop":5501,"rate":226,"pretrial":70,"occupancy":null,"female":3.5},
    {"id":"ireland-republic","name":"Ireland","region":"Europe","pop":5427,"rate":97,"pretrial":20.4,"occupancy":113,"female":5.4},
    {"id":"bulgaria","name":"Bulgaria","region":"Europe","pop":5404,"rate":84,"pretrial":7,"occupancy":54.9,"female":3.9},
    {"id":"papua-new-guinea","name":"Papua New Guinea","region":"Oceania","pop":5373,"rate":57,"pretrial":42.9,"occupancy":116.5,"female":4.4},
    {"id":"togo","name":"Togo","region":"Africa","pop":4990,"rate":59,"pretrial":60,"occupancy":183.5,"female":2.6},
    {"id":"croatia","name":"Croatia","region":"Europe","pop":4947,"rate":128,"pretrial":42.4,"occupancy":125.8,"female":5.7},
    {"id":"denmark","name":"Denmark","region":"Europe","pop":4650,"rate":77,"pretrial":31.3,"occupancy":108.1,"female":5.9},
    {"id":"eswatiniswaziland","name":"Eswatini","region":"Africa","pop":4500,"rate":369,"pretrial":24.5,"occupancy":171.1,"female":2.9},
    {"id":"kuwait","name":"Kuwait","region":"Middle East","pop":4500,"rate":101,"pretrial":14.6,"occupancy":126.2,"female":5.8},
    {"id":"lithuania","name":"Lithuania","region":"Europe","pop":4453,"rate":154,"pretrial":13.1,"occupancy":66.9,"female":4.5},
    {"id":"sierra-leone","name":"Sierra Leone","region":"Africa","pop":4453,"rate":52,"pretrial":51.1,"occupancy":178.5,"female":3.5},
    {"id":"yemen","name":"Yemen","region":"Middle East","pop":4268,"rate":14,"pretrial":59,"occupancy":null,"female":1.3},
    {"id":"albania","name":"Albania","region":"Europe","pop":4252,"rate":184,"pretrial":53.6,"occupancy":80.3,"female":2.1},
    {"id":"botswana","name":"Botswana","region":"Africa","pop":3971,"rate":161,"pretrial":22.5,"occupancy":86,"female":5},
    {"id":"finland","name":"Finland","region":"Europe","pop":3900,"rate":69,"pretrial":27,"occupancy":109.8,"female":7.7},
    {"id":"trinidad-tobago","name":"Trinidad and Tobago","region":"Caribbean","pop":3802,"rate":276,"pretrial":59.7,"occupancy":81.8,"female":2.9},
    {"id":"liberia","name":"Liberia","region":"Africa","pop":3768,"rate":65,"pretrial":70.3,"occupancy":251.7,"female":2.8},
    {"id":"jamaica","name":"Jamaica","region":"Caribbean","pop":3720,"rate":124,"pretrial":22.5,"occupancy":87,"female":4},
    {"id":"latvia","name":"Latvia","region":"Europe","pop":3505,"rate":188,"pretrial":28.6,"occupancy":76.8,"female":7},
    {"id":"bahrain","name":"Bahrain","region":"Middle East","pop":3485,"rate":234,"pretrial":25.7,"occupancy":110.2,"female":4.7},
    {"id":"mauritius","name":"Mauritius","region":"Africa","pop":3110,"rate":243,"pretrial":45,"occupancy":116.9,"female":7.9},
    {"id":"norway","name":"Norway","region":"Europe","pop":3071,"rate":54,"pretrial":29.8,"occupancy":81.1,"female":5.5},
    {"id":"armenia","name":"Armenia","region":"Europe","pop":3003,"rate":94,"pretrial":48.1,"occupancy":72.9,"female":2.6},
    {"id":"mauritania","name":"Mauritania","region":"Africa","pop":2826,"rate":57,"pretrial":50,"occupancy":101.8,"female":2},
    {"id":"somalia-federal-republic","name":"Somalia","region":"Africa","pop":2799,"rate":16,"pretrial":null,"occupancy":null,"female":null},
    {"id":"cape-verde-cabo-verde","name":"Cape Verde (Cabo Verde)","region":"Africa","pop":2700,"rate":467,"pretrial":31.7,"occupancy":109.4,"female":1.8},
    {"id":"central-african-republic","name":"Central African Republic","region":"Africa","pop":2678,"rate":52,"pretrial":65.3,"occupancy":190.5,"female":3.9},
    {"id":"north-macedonia","name":"North Macedonia","region":"Europe","pop":2668,"rate":147,"pretrial":14.3,"occupancy":103.7,"female":4.5},
    {"id":"lesotho","name":"Lesotho","region":"Africa","pop":2600,"rate":117,"pretrial":19.5,"occupancy":70.6,"female":2.9},
    {"id":"guyana","name":"Guyana","region":"South America","pop":2300,"rate":288,"pretrial":27,"occupancy":151,"female":2.6},
    {"id":"united-kingdom-northern-ireland","name":"United Kingdom (Northern Ireland)","region":"Europe","pop":2283,"rate":118,"pretrial":47.7,"occupancy":88.7,"female":6.4},
    {"id":"fiji","name":"Fiji","region":"Oceania","pop":2169,"rate":232,"pretrial":20.6,"occupancy":103.5,"female":3.1},
    {"id":"qatar","name":"Qatar","region":"Middle East","pop":2055,"rate":69,"pretrial":24.7,"occupancy":null,"female":2.9},
    {"id":"oman","name":"Oman","region":"Middle East","pop":1960,"rate":46,"pretrial":5.6,"occupancy":null,"female":4.5},
    {"id":"kosovokosova","name":"Kosovo/Kosova","region":"Europe","pop":1830,"rate":99,"pretrial":35.6,"occupancy":97.1,"female":2.7},
    {"id":"estonia","name":"Estonia","region":"Europe","pop":1824,"rate":135,"pretrial":25.7,"occupancy":58.4,"female":5},
    {"id":"reunion-france","name":"Reunion (France)","region":"Africa","pop":1680,"rate":180,"pretrial":21.5,"occupancy":140.6,"female":4.1},
    {"id":"slovenia","name":"Slovenia","region":"Europe","pop":1490,"rate":70,"pretrial":34,"occupancy":95.3,"female":5.4},
    {"id":"congo-republic","name":"Republic of the Congo","region":"Africa","pop":1388,"rate":27,"pretrial":60,"occupancy":616.9,"female":3.7},
    {"id":"bahamas","name":"Bahamas","region":"Caribbean","pop":1357,"rate":336,"pretrial":37,"occupancy":161.7,"female":7.4},
    {"id":"belize","name":"Belize","region":"Central America","pop":1296,"rate":296,"pretrial":29.2,"occupancy":64.8,"female":1.8},
    {"id":"macau-china","name":"Macau (China)","region":"Asia","pop":1267,"rate":185,"pretrial":15.8,"occupancy":82.8,"female":17.4},
    {"id":"montenegro","name":"Montenegro","region":"Europe","pop":1244,"rate":200,"pretrial":53.4,"occupancy":84.5,"female":2.8},
    {"id":"maldives","name":"Maldives","region":"Asia","pop":1195,"rate":225,"pretrial":24.4,"occupancy":125,"female":4},
    {"id":"cyprus-republic","name":"Cyprus","region":"Europe","pop":1169,"rate":117,"pretrial":28.1,"occupancy":126.1,"female":6.9},
    {"id":"bhutan","name":"Bhutan","region":"Asia","pop":1119,"rate":145,"pretrial":null,"occupancy":null,"female":4.3},
    {"id":"martinique-france","name":"Martinique (France)","region":"Caribbean","pop":1114,"rate":300,"pretrial":37,"occupancy":150.9,"female":3.7},
    {"id":"bosnia-herzegovina-federation","name":"Bosnia and Herzegovina: Federation","region":"Europe","pop":1108,"rate":52,"pretrial":20.6,"occupancy":50.8,"female":4.6},
    {"id":"guadeloupe-france","name":"Guadeloupe (France)","region":"Caribbean","pop":1031,"rate":258,"pretrial":27,"occupancy":172.4,"female":2.3},
    {"id":"french-guianaguyane-france","name":"French Guiana/Guyane (France)","region":"South America","pop":980,"rate":284,"pretrial":27.9,"occupancy":159.1,"female":5.2},
    {"id":"guam-usa","name":"Guam (USA)","region":"Oceania","pop":928,"rate":530,"pretrial":52.8,"occupancy":147.6,"female":3.9},
    {"id":"suriname","name":"Suriname","region":"South America","pop":808,"rate":134,"pretrial":32.8,"occupancy":102,"female":3.1},
    {"id":"timor-leste-formerly-east-timor","name":"Timor-Leste","region":"Oceania","pop":763,"rate":55,"pretrial":23.2,"occupancy":173.4,"female":4.1},
    {"id":"djibouti","name":"Djibouti","region":"Africa","pop":750,"rate":74,"pretrial":35.8,"occupancy":171.4,"female":3.9},
    {"id":"luxembourg","name":"Luxembourg","region":"Europe","pop":749,"rate":110,"pretrial":45,"occupancy":78.5,"female":5.2},
    {"id":"french-polynesia-france","name":"French Polynesia (France)","region":"Oceania","pop":740,"rate":254,"pretrial":19,"occupancy":132.1,"female":4.5},
    {"id":"barbados","name":"Barbados","region":"Caribbean","pop":692,"rate":240,"pretrial":54.7,"occupancy":61.5,"female":3},
    {"id":"malta","name":"Malta","region":"Europe","pop":689,"rate":120,"pretrial":37.2,"occupancy":118,"female":8},
    {"id":"mayotte-france","name":"Mayotte (France)","region":"Africa","pop":637,"rate":203,"pretrial":56.5,"occupancy":229.1,"female":1.3},
    {"id":"brunei-darussalam","name":"Brunei","region":"Asia","pop":636,"rate":143,"pretrial":7.1,"occupancy":143.8,"female":11.9},
    {"id":"solomon-islands","name":"Solomon Islands","region":"Oceania","pop":598,"rate":77,"pretrial":28.8,"occupancy":77.7,"female":2},
    {"id":"guinea-bissau","name":"Guinea Bissau","region":"Africa","pop":596,"rate":31,"pretrial":67.9,"occupancy":102.2,"female":2.6},
    {"id":"bosnia-herzegovina-republika-srpska","name":"Bosnia and Herzegovina: Republika Srpska","region":"Europe","pop":580,"rate":48,"pretrial":20.7,"occupancy":43.4,"female":0.3},
    {"id":"st-lucia","name":"St. Lucia","region":"Caribbean","pop":579,"rate":310,"pretrial":64.4,"occupancy":102.8,"female":2.7},
    {"id":"new-caledonia-france","name":"New Caledonia (France)","region":"Oceania","pop":565,"rate":188,"pretrial":12.1,"occupancy":144.9,"female":1.4},
    {"id":"tonga","name":"Tonga","region":"Oceania","pop":557,"rate":516,"pretrial":33,"occupancy":81.5,"female":3.8},
    {"id":"gambia","name":"Gambia","region":"Africa","pop":543,"rate":22,"pretrial":55.6,"occupancy":172.5,"female":2.6},
    {"id":"equatorial-guinea","name":"Equatorial Guinea","region":"Africa","pop":500,"rate":63,"pretrial":null,"occupancy":null,"female":5,"estimated":true},
    {"id":"seychelles","name":"Seychelles","region":"Africa","pop":447,"rate":359,"pretrial":19.2,"occupancy":53.8,"female":7.6},
    {"id":"curacao-netherlands","name":"Curaçao (Netherlands)","region":"Caribbean","pop":434,"rate":262,"pretrial":41.7,"occupancy":98.6,"female":3},
    {"id":"comoros","name":"Comoros","region":"Africa","pop":422,"rate":46,"pretrial":43.6,"occupancy":161.7,"female":1.6},
    {"id":"st-vincent-grenadines","name":"St. Vincent and the Grenadines","region":"Caribbean","pop":404,"rate":361,"pretrial":16.1,"occupancy":79.8,"female":2},
    {"id":"antigua-barbuda","name":"Antigua and Barbuda","region":"Caribbean","pop":400,"rate":400,"pretrial":43.3,"occupancy":266.7,"female":5.5,"estimated":true},
    {"id":"grenada","name":"Grenada","region":"Caribbean","pop":370,"rate":324,"pretrial":20.4,"occupancy":205.6,"female":1.6},
    {"id":"samoa","name":"Samoa","region":"Oceania","pop":358,"rate":179,"pretrial":23.2,"occupancy":121.2,"female":5.3},
    {"id":"american-samoa-usa","name":"American Samoa (USA)","region":"Oceania","pop":301,"rate":538,"pretrial":70.1,"occupancy":166.2,"female":9.6},
    {"id":"sao-tome-e-principe","name":"São Tomé and Príncipe","region":"Africa","pop":300,"rate":129,"pretrial":20,"occupancy":333.3,"female":4,"estimated":true},
    {"id":"virgin-islands-usa","name":"Virgin Islands (USA)","region":"Caribbean","pop":261,"rate":251,"pretrial":36.4,"occupancy":74.1,"female":5.2},
    {"id":"dominica","name":"Dominica","region":"Caribbean","pop":260,"rate":356,"pretrial":48.1,"occupancy":73,"female":1.2},
    {"id":"aruba-netherlands","name":"Aruba (Netherlands)","region":"Caribbean","pop":252,"rate":233,"pretrial":33.3,"occupancy":93.3,"female":6.3},
    {"id":"cayman-islands-united-kingdom","name":"Cayman Islands (United Kingdom)","region":"Caribbean","pop":249,"rate":280,"pretrial":29.6,"occupancy":122.8,"female":9.5},
    {"id":"vanuatu","name":"Vanuatu","region":"Oceania","pop":230,"rate":68,"pretrial":16.1,"occupancy":106.7,"female":0},
    {"id":"jersey-united-kingdom","name":"Jersey (United Kingdom)","region":"Europe","pop":175,"rate":168,"pretrial":28.1,"occupancy":87.5,"female":6.3},
    {"id":"northern-mariana-islands-usa","name":"Northern Mariana Islands (USA)","region":"Oceania","pop":170,"rate":304,"pretrial":null,"occupancy":47.8,"female":5.8},
    {"id":"greenland-denmark","name":"Greenland (Denmark)","region":"Northern America","pop":167,"rate":294,"pretrial":22.8,"occupancy":109.2,"female":13.8},
    {"id":"bermuda-united-kingdom","name":"Bermuda (United Kingdom)","region":"Northern America","pop":163,"rate":265,"pretrial":20.2,"occupancy":59.7,"female":6.7},
    {"id":"isle-man-united-kingdom","name":"Isle of Man (United Kingdom)","region":"Europe","pop":160,"rate":186,"pretrial":20.2,"occupancy":95.8,"female":7.6},
    {"id":"st-kitts-nevis","name":"St. Kitts and Nevis","region":"Caribbean","pop":160,"rate":296,"pretrial":30.5,"occupancy":144,"female":3.6,"estimated":true},
    {"id":"iceland","name":"Iceland","region":"Europe","pop":140,"rate":36,"pretrial":42.1,"occupancy":87.5,"female":12.1},
    {"id":"micronesia-federated-states","name":"Micronesia","region":"Oceania","pop":132,"rate":127,"pretrial":16.7,"occupancy":88,"female":0},
    {"id":"virgin-islands-united-kingdom","name":"Virgin Islands (United Kingdom)","region":"Caribbean","pop":132,"rate":426,"pretrial":37,"occupancy":155.3,"female":4.5},
    {"id":"kiribati","name":"Kiribati","region":"Oceania","pop":129,"rate":113,"pretrial":5.4,"occupancy":112.8,"female":0.8},
    {"id":"gibraltar-united-kingdom","name":"Gibraltar (United Kingdom)","region":"Europe","pop":92,"rate":273,"pretrial":26.8,"occupancy":93.9,"female":7.1},
    {"id":"guernsey-united-kingdom","name":"Guernsey (United Kingdom)","region":"Europe","pop":90,"rate":136,"pretrial":33.3,"occupancy":65.7,"female":5.6},
    {"id":"sint-maarten-netherlands","name":"Sint Maarten (Netherlands)","region":"Caribbean","pop":87,"rate":196,"pretrial":33.7,"occupancy":96.5,"female":8},
    {"id":"andorra","name":"Andorra","region":"Europe","pop":72,"rate":81,"pretrial":44.4,"occupancy":46.8,"female":12.5},
    {"id":"palau","name":"Palau","region":"Oceania","pop":66,"rate":367,"pretrial":4.1,"occupancy":132.8,"female":4.5},
    {"id":"monaco","name":"Monaco","region":"Europe","pop":38,"rate":98,"pretrial":55.3,"occupancy":38,"female":10.5},
    {"id":"nauru","name":"Nauru","region":"Oceania","pop":38,"rate":345,"pretrial":34.2,"occupancy":14,"female":5.3},
    {"id":"anguilla-united-kingdom","name":"Anguilla (United Kingdom)","region":"Caribbean","pop":36,"rate":240,"pretrial":45.5,"occupancy":91.7,"female":0},
    {"id":"marshall-islands","name":"Marshall Islands","region":"Oceania","pop":35,"rate":66,"pretrial":11.4,"occupancy":97.2,"female":0},
    {"id":"cook-islands-new-zealand","name":"Cook Islands (New Zealand)","region":"Oceania","pop":28,"rate":156,"pretrial":14.6,"occupancy":50,"female":8.3},
    {"id":"san-marino","name":"San Marino","region":"Europe","pop":21,"rate":62,"pretrial":100,"occupancy":100,"female":9.5},
    {"id":"faeroe-islands-denmark","name":"Faroe Islands (Denmark)","region":"Europe","pop":13,"rate":24,"pretrial":38.5,"occupancy":92.9,"female":0},
    {"id":"liechtenstein","name":"Liechtenstein","region":"Europe","pop":11,"rate":27,"pretrial":81.8,"occupancy":55,"female":9.1},
    {"id":"tuvalu","name":"Tuvalu","region":"Oceania","pop":11,"rate":110,"pretrial":0,"occupancy":null,"female":0}
  ],

  /* 15 high-income democracies used as a comparison set (a judgment call, not a WPB category).
     The dashboard computes the median and ratios from these rows at run time. */
  globalPeers: {
    label: "Rich democracies",
    ids: ["united-kingdom-england-wales","canada","germany","japan","norway","france","italy","spain","netherlands","sweden","australia","new-zealand","ireland-republic","finland","denmark"]
  },

  /* ---------- Global context: copy only; every number is computed from PB_DATA.global ---------- */

  globalContext: {
    tableNote: "Computed from the 224 rows above. World Prison Brief, accessed December 21, 2026.",
    caveat: "The World Prison Brief table covers the 224 prison systems it lists, not every country or territory. National population is implied from each system's reported prison population and rate. Reference dates, definitions, and estimate use differ by system, so totals are a compilation rather than a single-day world census.",
    benchmarkCaveat: "Illustrative arithmetic only: it holds the U.S. population constant and swaps one reported rate for another. Differing reference dates, definitions, and estimates mean the result is a comparison, not a forecast or a policy proposal."
  },

  /* ---------- Mental health and system contact ---------- */

  mentalHealth: [
    { stat: "40%", text: "of people in state prisons have a diagnosed mental health condition" },
    { stat: "44%", text: "of people in local jails have a diagnosed mental health condition" },
    { stat: "66%", text: "of people in prison meet criteria for a substance use disorder" },
    { stat: "2 in 5", text: "people killed by police in the U.S. have a disability, many with mental illness" },
    { stat: "1 in 7", text: "people in state prisons were homeless in the year before admission" },
    { stat: "70%", text: "of youth in the juvenile justice system have a diagnosable mental health condition" },
    { stat: "20%", text: "of people in prison are held in solitary confinement at some point, worsening mental health" }
  ],

  /* ---------- International strategies comparison ---------- */

  internationalStrategies: [
    {
      country: "Norway",
      approach: "Normality principle — prison life as close to freedom as possible; education, work, and family contact prioritized over punishment.",
      outcome: "Recidivism about 20% within 5 years (vs. ~60–80% in the U.S.); among the lowest prison rates in Europe at ~58 per 100,000.",
      aiRelevance: "AI used sparingly, mostly for administrative and education support; heavy investment in human staffing instead of surveillance.",
      lesson: "Humane conditions and reintegration reduce returns more than harsher sentences.",
    },
    {
      country: "Germany",
      approach: "Short sentences, broad use of fines and suspended sentences, prison as last resort; strong vocational training inside.",
      outcome: "Prison rate ~76 per 100,000; much lower reliance on incarceration than the U.S.",
      aiRelevance: "Digital case management and AI-assisted legal research, but judicial decisions remain firmly human.",
      lesson: "Diverting people from prison at the front end keeps the population down without raising crime.",
    },
    {
      country: "United Kingdom",
      approach: "Mix of community sentences, suspended sentences, and prison; recent prison-overcrowding crisis led to early-release schemes.",
      outcome: "Prison rate ~143 per 100,000; prisons at ~109% occupancy; government has released thousands early to ease crowding.",
      aiRelevance: "UK Ministry of Justice pilots AI for case-worker notes and parole risk, but faces strong civil-liberties pushback over bias.",
      lesson: "When the system is overcrowded, policy pressure (not AI) forces releases; AI must not be used to manage crowding by scoring people.",
    },
    {
      country: "Japan",
      approach: "Low imprisonment, heavy reliance on suspended sentences and community supervision; strict discipline inside.",
      outcome: "Prison rate ~38 per 100,000; very low incarceration and low recorded crime.",
      aiRelevance: "Limited AI in justice; strong emphasis on human probation officers and community reintegration.",
      lesson: "Cultural and policy choices matter more than technology for keeping prison populations small.",
    },
    {
      country: "El Salvador",
      approach: "Mass incarceration under a 'state of exception'; tens of thousands arrested with limited due process.",
      outcome: "Highest prison rate in the world at ~1,659 per 100,000; severe overcrowding and human-rights concerns.",
      aiRelevance: "Surveillance and facial recognition used widely; example of the surveillance trap at national scale.",
      lesson: "Mass incarceration and surveillance do not create lasting safety; they create overcrowded, rights-abusing systems.",
    },
    {
      country: "Philippines",
      approach: "War on drugs and heavy pretrial detention; severe overcrowding.",
      outcome: "Prisons at ~362% occupancy; ~65% of people held are pretrial detainees.",
      aiRelevance: "Risk of exporting surveillance AI as a substitute for reducing pretrial detention — one of the red lines in Section 12.",
      lesson: "Overcrowding is a policy failure, not a technology gap; more monitoring won't fix it.",
    },
    {
      country: "Brazil",
      approach: "High incarceration, gang-controlled prisons, extreme overcrowding.",
      outcome: "Prison rate ~439 per 100,000; occupancy ~144%; violence and corruption widespread inside.",
      aiRelevance: "Surveillance vendors target overcrowded systems; the red line on exporting surveillance AI applies directly here.",
      lesson: "Reducing pretrial detention and investing in alternatives beats building more beds.",
    }
  ],

  /* ---------- Root causes → prevention → recurrence ---------- */

  rootCauses: [
    {
      phase: "Why people enter (root causes)",
      drivers: ["Poverty and inability to pay bail", "Untreated mental illness and addiction", "Homelessness and housing instability", "Survival offenses (theft, sex work, drug sales)", "Lack of education and job opportunities", "Racial disparities in policing and sentencing"],
      aiRole: "AI can help identify eligibility for diversion, speed up record clearance, and expand public-defender capacity — but cannot fix poverty or racism alone.",
      focus: "Prevent entry: bail reform, diversion, community treatment, housing, living-wage work."
    },
    {
      phase: "Inside the system (conditions)",
      drivers: ["Overcrowding and violence", "Solitary confinement", "Limited education and treatment", "Family separation", "High phone/commissary costs", "Surveillance and mail scanning"],
      aiRole: "AI can help oversight bodies read grievances and death reviews, expand tutoring, and translate family contact — but must not automate discipline or expand watching.",
      focus: "Reduce harm: cut overcrowding, ban solitary, expand education and family contact, refuse surveillance AI."
    },
    {
      phase: "After release (recurrence)",
      drivers: ["No ID, benefits, or housing", "Employment discrimination (criminal record)", "Technical violations (missed appointments)", "No treatment continuity", "Stigma and isolation"],
      aiRole: "AI navigators can help people get IDs, benefits, housing, and appointments; record clearance removes barriers — but human caseworkers remain essential.",
      focus: "Stop return: reentry navigation, record clearance, education, benefits, stable housing, living-wage jobs."
    }
  ],

  /* ---------- Prevention: stop crime before it happens ---------- */

  prevention: {
    intro: "Most of this dossier asks how to shrink the system after people are inside. This section asks the earlier question: how do we stop harm before it happens? Public health gives a clear answer — act at three levels: before risk, when risk shows up, and after harm to stop it repeating. The evidence is strongest for prevention that changes conditions: early childhood, home visiting, lead removal, youth jobs, housing, crisis care, and violence interruption. None of it requires predicting who will commit a crime.",

    levels: [
      {
        id: "primary",
        name: "Primary prevention",
        health: "Vaccines, clean water, seat belts",
        crime: "Stop harm before anyone is involved",
        examples: "Early childhood education, nurse home visiting, lead hazard removal, summer youth jobs, stable housing, mental health care",
        timing: "Years before harm",
        evidence: "Strongest long-run returns; benefits arrive years later"
      },
      {
        id: "secondary",
        name: "Secondary prevention",
        health: "Blood-pressure screening, early cancer treatment",
        crime: "Stop escalation when risk shows up",
        examples: "Mobile crisis response instead of arrest, youth diversion, restorative justice, violence interruption, focused deterrence, addiction treatment",
        timing: "Weeks to months",
        evidence: "Strong for violence; depends on fidelity, legitimacy, and follow-through"
      },
      {
        id: "tertiary",
        name: "Tertiary prevention",
        health: "Rehabilitation after a heart attack",
        crime: "Stop repeat harm and reoffending",
        examples: "Supportive housing, record clearance, education, jobs, treatment continuity, reentry navigation",
        timing: "At release and after",
        evidence: "Strong for housing and education; mixed for some programs"
      }
    ],

    principles: [
      { title: "Change conditions, not scores", text: "Fund safer housing, schools, jobs, and treatment. Do not build person-level 'future criminal' risk scores. Predictions label children and reproduce bias; conditions change outcomes." },
      { title: "Act early, but do not wait forever", text: "Primary prevention pays back over decades. Secondary prevention cuts violence now. Do both: one long game, one short game." },
      { title: "Fidelity beats labels", text: "A program named 'restorative justice' or 'violence interruption' does little if it is badly funded or poorly run. Pay good staff, train them, and keep programs stable." },
      { title: "Count harm, not just arrests", text: "More policing raises arrests without changing behavior. Track shootings, victimization, jail days, and school and job outcomes alongside arrests." },
      { title: "Fund the community first", text: "Credible messengers, violence interrupters, and local groups have trust that agencies cannot buy. Pay them fairly and give them real authority." },
      { title: "Prove it, publish it, or stop it", text: "Pre-register the evaluation, use a comparison group, report results by race and neighborhood, and end programs that widen gaps or show no effect." }
    ],

    strategies: [
      {
        id: "early-childhood",
        name: "High-quality early childhood education",
        level: "primary",
        evidence: "Strong",
        what: "Intensive preschool for children in high-risk families, with home visits and parent support. It builds language, self-control, and school readiness years before any justice contact.",
        effect: "Perry Preschool RCT: by age 40, 54–62% lower odds of arrest for violent, property, and drug crimes. 32% of the program group was arrested for a violent crime by 40 vs. 48% of the control group.",
        cost: "About $21,000 per child for a two-year intensive model (2014 dollars). Less intensive programs cost less and tend to show smaller effects.",
        bcrText: "$7–$12 returned to the public for every $1 invested (age-40 follow-up)",
        bcr: [7, 12],
        aiRole: "Help families enroll, translate forms, and evaluate programs. Never rank children as future offenders.",
        risk: "Small 1960s program; scale-up quality varies. Long payback: 15–40 years.",
        source: "Heckman et al. (2010), NBER; Schweinhart et al., HighScope Perry Preschool",
        sourceUrl: "https://jenni.uchicago.edu/papers/Heckman_Moon_etal_2010_NBER_wp16180.pdf",
        planner: { costPer: 21000, unit: "child enrolled", low: 7, high: 12, share: 30 }
      },
      {
        id: "home-visiting",
        name: "Nurse home visiting for new parents",
        level: "primary",
        evidence: "Strong",
        what: "Trained nurses visit first-time, low-income mothers during pregnancy and the first two years of the child's life. They support health, parenting, and school readiness.",
        effect: "Nurse-Family Partnership: projected 45% fewer youth arrests and 45% fewer violent crimes ages 11–19. In the Elmira trial, 10% of visited daughters were arrested by 19 vs. 30% of the control group.",
        cost: "About $7,000–$10,000 per family (estimate; program cost varies by site).",
        bcrText: "$1.9–$5.7 returned for every $1 invested",
        bcr: [1.9, 5.7],
        aiRole: "Scheduling, translation, and reminder support for nurses and families. Never flag families as 'high risk'.",
        risk: "Some scale-up studies show smaller effects than the original trials. Effects differ by family risk.",
        source: "Olds et al., Nurse-Family Partnership trials; WSIPP benefit-cost; County Health Rankings",
        sourceUrl: "https://homvee.acf.gov/models/nurse-family-partnership-nfpr",
        planner: { costPer: 9000, unit: "family enrolled", low: 1.9, high: 5.7, share: 20 }
      },
      {
        id: "lead",
        name: "Remove lead hazards from homes and soil",
        level: "primary",
        evidence: "Moderate",
        what: "Find and fix lead paint, contaminated soil, and old water pipes before children are exposed. Lead damages developing brains and is linked to later aggressive and criminal behavior.",
        effect: "Meta-analysis: lead exposure explains an estimated 7–28% of the U.S. fall in homicide and 6–20% of the urban–rural crime convergence. Children with higher exposure are more likely to be suspended and arrested.",
        cost: "Roughly $10,000 per home made lead-safe (estimate; varies widely by hazard and method).",
        bcrText: "Roughly $2.60 to $17+ returned per $1; some estimates run higher",
        bcr: [2.6, 17],
        aiRole: "Map old housing and lead pipes, prioritize neighborhoods, and speed remediation permits. Not surveillance.",
        risk: "Causal debate continues; benefits take about 20 years to appear. Do not promise short-term crime drops.",
        source: "The lead-crime hypothesis: a meta-analysis (2022); Brookings; County Health Rankings",
        sourceUrl: "https://www.sciencedirect.com/science/article/pii/S0166046222000667",
        planner: { costPer: 10000, unit: "home made lead-safe", low: 2.6, high: 17, share: 20 }
      },
      {
        id: "summer-jobs",
        name: "Summer youth employment",
        level: "primary",
        evidence: "Strong",
        what: "A paid summer job plus an adult mentor for disadvantaged high-school youth. Most of the violence drop happens after the job ends.",
        effect: "Chicago RCT: 43% fewer violent-crime arrests over 16 months (3.95 fewer per 100 youth), and 33–42% fewer in replication years. Boston: 35% fewer violent and 29% fewer property arraignments over 17 months.",
        cost: "About $2,500 per youth for an 8-week job and mentor (program-dependent).",
        bcrText: "Promising; a full dollar return is not well established",
        bcr: null,
        aiRole: "Match youth to jobs and mentors, translate applications, and track outcomes. Not a 'future offender' list.",
        risk: "Effects fade after about a year. Works best when jobs are well targeted and pay is real.",
        source: "Heller (2014), Science; Modestino (2019), JPAM; Kessler et al. (2022)",
        sourceUrl: "https://www.science.org/doi/10.1126/science.1257809"
      },
      {
        id: "restorative-justice",
        name: "Restorative justice diversion for youth",
        level: "secondary",
        evidence: "Strong",
        what: "Youth charged with a first or serious offense meet victims and community in a structured conference focused on repair and accountability, instead of prosecution.",
        effect: "Make-it-Right RCT: 44% fewer rearrests within six months, and 32% fewer within four years. Meta-analyses find small-to-moderate reductions overall; poorly run or restitution-only programs show little effect.",
        cost: "Low to moderate per youth — far less than prosecution and detention, but it needs trained facilitators.",
        bcrText: "Cost-saving in several evaluations; not uniformly quantified",
        bcr: null,
        aiRole: "Scheduling, translation, and victim-support information. Never decide guilt or risk.",
        risk: "Do not use it for low-risk youth as a wide net, and do not force victims to take part.",
        source: "Shem-Tov et al. (2024), Econometrica; Kimbrell et al. (2023) meta-analysis",
        sourceUrl: "https://onlinelibrary.wiley.com/doi/full/10.3982/ECTA20996"
      },
      {
        id: "cvi",
        name: "Community violence intervention (CVI)",
        level: "secondary",
        evidence: "Moderate",
        what: "Credible messengers and violence interrupters mediate disputes, interrupt retaliation, and connect the people most at risk to jobs, housing, and care.",
        effect: "Cure Violence in NYC: 14% fewer shootings over 2006–2023 and a 6.5:1 benefit-cost ratio. Safe Streets Baltimore: 22–32% fewer homicides. Portland CVI: 29.4% fewer fatal and injury shootings.",
        cost: "Roughly $5,000–$7,000 per participant reached (estimate; staffing is the main cost).",
        bcrText: "$5.3–$19.2 returned for every $1 invested across evaluations",
        bcr: [5.3, 19.2],
        aiRole: "Coordinate hospital and shooting data at neighborhood level; schedule outreach. Never build a 'shooter list'.",
        risk: "Fidelity varies widely. Needs stable funding, good pay, and community trust to work.",
        source: "Urban Health (2026) Cure Violence NYC; Johns Hopkins Safe Streets (2023); Portland budget note (2025)",
        sourceUrl: "https://link.springer.com/article/10.1007/s11524-026-01169-w",
        planner: { costPer: 6000, unit: "participant reached", low: 5.3, high: 19.2, share: 20 }
      },
      {
        id: "crisis-response",
        name: "Mobile crisis response instead of arrest",
        level: "secondary",
        evidence: "Moderate",
        what: "Counselors and medics respond to mental health and substance-use calls. Warm handoffs to care replace handcuffs and jail holds for behavior that is not a crime.",
        effect: "Michigan 5-county study: mobile crisis recipients had 45% lower arrest incidence in the next year; co-response and office-based models showed no significant effect. CAHOOTS: 24 percentage points lower arrest likelihood. STAR: 34% fewer low-level crime reports.",
        cost: "Cheaper than a police-plus-jail response per call; exact cost depends on coverage hours and staffing.",
        bcrText: "Promising; cost offsets come from avoided jail and ER use",
        bcr: null,
        aiRole: "Route 988 and 911 calls, translate, and pass care notes with consent. Never use crisis data for enforcement.",
        risk: "CIT training for police alone does not reduce arrests. Coverage hours and warm handoffs matter.",
        source: "Swanson et al. (2025), Psychiatric Research; Science Advances (2022) STAR; CAHOOTS evaluation (2026)",
        sourceUrl: "https://onlinelibrary.wiley.com/doi/full/10.1176/appi.prcp.20240100"
      },
      {
        id: "focused-deterrence",
        name: "Focused deterrence with real services",
        level: "secondary",
        evidence: "Strong",
        what: "Police, prosecutors, and community leaders tell the small group driving gun violence that shooting will bring swift attention, and offer real help to those who accept it.",
        effect: "Braga (2026) systematic review: 23% overall crime reduction; 24–25% fewer violent and firearm crimes; 16% in randomized trials. Boston Ceasefire: 63% fewer youth homicides (quasi-experimental).",
        cost: "Moderate; costly if it relies on mass stops or long investigations. Trusted messengers and services drive the effect.",
        bcrText: "Cost-effective in several evaluations; not uniformly quantified",
        bcr: null,
        aiRole: "Analyze group-level shooting networks and case timelines to coordinate services and due process. No individual risk scores.",
        risk: "Can become heavy-handed. Must pair with services and legitimacy, never mass stop-and-frisk.",
        source: "Braga (2026), Criminology & Public Policy; Braga, Weisburd & Turchan (2019)",
        sourceUrl: "https://onlinelibrary.wiley.com/doi/full/10.1111/1745-9133.70012"
      },
      {
        id: "housing",
        name: "Supportive housing (Housing First)",
        level: "tertiary",
        evidence: "Strong",
        what: "Permanent housing plus voluntary services for people who cycle through homelessness and jail. No sobriety or treatment preconditions.",
        effect: "Denver RCT: 40% fewer arrests, 34% fewer police contacts, 27% fewer jail days over three years. Los Angeles: 24 fewer jail days per participant. King County: 37.6% fewer jail bookings within three years of housing.",
        cost: "About $15,000 per person-year in supportive housing (estimate; offsets 42–113% of public costs in evaluations).",
        bcrText: "Public-cost offsets of roughly $0.4–$1.1 per $1; the main returns are human",
        bcr: [0.4, 1.1],
        aiRole: "Speed up voucher and benefit paperwork, match people to units, and coordinate care with consent. Not tenant screening.",
        risk: "Housing supply is the binding limit. Without enough units, the program cannot scale.",
        source: "Urban Institute Denver SIB (2021); RAND Pima County (2021); King County (2026)",
        sourceUrl: "https://www.urban.org/features/housing-first-breaks-homelessness-jail-cycle",
        planner: { costPer: 15000, unit: "person housed for a year", low: 0.4, high: 1.1, share: 10 }
      },
      {
        id: "moud",
        name: "Medication for opioid use disorder",
        level: "tertiary",
        evidence: "Mixed",
        what: "Methadone or buprenorphine plus counseling, including at release from jail or prison. It treats addiction as a health condition.",
        effect: "Observational studies: methadone and buprenorphine are linked to roughly 23–50% lower arrest rates. A Campbell systematic review found strong reductions in non-fatal overdose but did not confirm reductions in reoffending.",
        cost: "Low per person compared with a jail bed; medication and monitoring are inexpensive.",
        bcrText: "Cost-saving on overdose and health care; crime effects are mixed",
        bcr: null,
        aiRole: "Clinical decision support, refill reminders, and coverage navigation. Never deny care or flag patients for police.",
        risk: "Crime effects are uncertain; do not oversell. Continuity of care at release is the hard part.",
        source: "Campbell Systematic Reviews (2022); American Journal of Psychiatry (2018)",
        sourceUrl: "https://onlinelibrary.wiley.com/doi/full/10.1002/cl2.1215"
      },
      {
        id: "hot-spots",
        name: "Place-based hot-spot policing (with guardrails)",
        level: "secondary",
        evidence: "Strong",
        what: "Short, unpredictable patrol and problem-solving at the few street segments where crime concentrates. It targets places, not people.",
        effect: "Meta-analyses find small but reliable crime reductions and no displacement. A 2024 review found 24% less violence and 36% less firearm violence; problem-oriented tactics outperform more stops.",
        cost: "Moderate; mostly police overtime. Costs rise fast if it becomes mass enforcement.",
        bcrText: "About $2.20 returned per $1 in a UK evaluation",
        bcr: null,
        aiRole: "Map recent incident places and times. Never use person-level predictive policing or stop lists.",
        risk: "Heavy policing can harm legitimacy and widen disparities. Monitor stops and complaints; do not use as a substitute for prevention.",
        source: "Braga et al. (2019), Campbell; 2024 violence meta-analysis; UK Grip evaluation (2024)",
        sourceUrl: "https://onlinelibrary.wiley.com/doi/full/10.1002/cl2.1046"
      }
    ],

    aiUses: [
      { title: "Benefit and housing navigation", text: "Help people enroll in food, health, housing, and ID programs. This reduces the economic pressure that leads to survival crimes." },
      { title: "Crisis routing and translation", text: "Route 988 and 911 calls to the right responder and translate in real time, so mental health crises end in care, not jail." },
      { title: "Lead and hazard mapping", text: "Combine housing, water, and health data to find neighborhoods with the worst lead exposure and speed remediation." },
      { title: "Program matching with human review", text: "Help caseworkers find open beds, jobs, and slots for the people they already serve. A human makes the call." },
      { title: "Evaluation and oversight", text: "Clean data, find patterns in shootings and complaints, and check whether programs narrow or widen racial gaps." }
    ],

    aiLimits: [
      "No person-level 'future criminal' prediction or pre-crime scores — especially for children.",
      "No predictive policing that sends stops based on individual risk scores or social media.",
      "No new surveillance of families, schools, or neighborhoods under the name of prevention.",
      "No automated school discipline, benefits denial, or child-welfare referrals.",
      "No 'shooter lists' built from hospital or school data."
    ],

    guardrails: [
      "Target places, times, and conditions — not people.",
      "Fund to fidelity: pay staff well, train them, and keep programs running long enough to work.",
      "Measure harm (shootings, victimization, jail days), not just arrests — arrests track policing.",
      "Report results by race, ethnicity, and neighborhood; stop if gaps widen.",
      "No net-widening: diversion must not add new surveillance, fees, or charges.",
      "Pre-register the evaluation; publish null and negative results."
    ],

    playbook: [
      { step: "1", title: "Pick your level", text: "Primary prevention pays back over decades. Secondary cuts violence now. Tertiary stops returns. Fund one of each — do not spread thin." },
      { step: "2", title: "Pick evidence and a real partner", text: "Choose one strategy with strong evidence and one community-led group. Write down what fidelity requires before you fund it." },
      { step: "3", title: "Get neighborhood data, not risk scores", text: "Collect counts of shootings, arrests, jail days, and enrollment by neighborhood and race. Never build a list of 'high-risk' people." },
      { step: "4", title: "Check the same money against prison", text: "One bed-year costs about $61,000. Compare that with the number of people a prevention program can reach for the same budget." },
      { step: "5", title: "Evaluate and decide", text: "Use a comparison group, publish results, and scale only if harm falls and disparities do not widen. Stop programs that fail." }
    ]
  },

  /* ---------- Real-world results: programs that already worked ---------- */

  results: {
    intro: "These programs already ran and were measured. Each one shows a real result: fewer arrests, fewer shootings, or fewer people confined. The numbers come from randomized trials or strong quasi-experiments. Local results will vary, and effects are usually smaller at scale than in the first study.",
    caseStudies: [
      {
        id: "perry",
        title: "Perry Preschool",
        place: "Ypsilanti, Michigan",
        program: "Intensive two-year preschool with home visits for children in high-risk families",
        category: "Early childhood",
        headline: "44% lower odds of arrest by age 40",
        numbers: [
          { value: "−44%", label: "odds of arrest by age 40" },
          { value: "−33%", label: "odds of incarceration by age 40" },
          { value: "$7–$12", label: "public return per $1 invested" }
        ],
        detail: "The program group had 32% arrested for a violent crime by age 40 vs. 48% of the control group. Benefits also included higher earnings and less welfare use. Long payback: 15–40 years.",
        source: "Heckman et al. (2010), NBER; Schweinhart et al., HighScope Perry Preschool",
        url: "https://jenni.uchicago.edu/papers/Heckman_Moon_etal_2010_NBER_wp16180.pdf"
      },
      {
        id: "nfp",
        title: "Nurse-Family Partnership",
        place: "Elmira, New York",
        program: "Nurse home visits to first-time mothers from pregnancy through age 2",
        category: "Home visiting",
        headline: "59% fewer arrests at age 15",
        numbers: [
          { value: "−59%", label: "arrests at age 15" },
          { value: "−90%", label: "adjudications as PINS at age 15" },
          { value: "$5.70", label: "return per $1 (Washington State Institute)" }
        ],
        detail: "Effects were largest for children of low-income, unmarried mothers. Follow-ups showed fewer convictions and less substance use into adulthood.",
        source: "Olds et al. (1998); Washington State Institute for Public Policy benefit-cost",
        url: "https://www.nursefamilypartnership.org/about/proven-results/"
      },
      {
        id: "chicago-jobs",
        title: "One Summer Chicago Plus (OSC+)",
        place: "Chicago, Illinois",
        program: "Eight-week summer jobs with mentoring and cognitive behavioral therapy for at-risk youth",
        category: "Youth jobs",
        headline: "43% fewer violent-crime arrests over 16 months",
        numbers: [
          { value: "−43%", label: "violent-crime arrests over 16 months" },
          { value: "−35%", label: "violent-crime arrests (J-PAL replication)" },
          { value: "$3,000", label: "cost per youth (approx.)" }
        ],
        detail: "In a randomized trial of 1,634 disadvantaged high-school youth, assignment to the program cut violent crime by 43% (3.95 fewer violent-crime arrests per 100 youth). Most of the decline came after the 8-week job ended.",
        source: "Heller (2014), Science; J-PAL 'Stopping Bullets'",
        url: "https://www.science.org/doi/10.1126/science.1257809"
      },
      {
        id: "boston-jobs",
        title: "Boston Summer Youth Employment Program",
        place: "Boston, Massachusetts",
        program: "Seven-week summer jobs for city youth",
        category: "Youth jobs",
        headline: "35% fewer violent-crime arraignments",
        numbers: [
          { value: "−35%", label: "violent-crime arraignments over 17 months" },
          { value: "−29%", label: "property-crime arraignments over 17 months" }
        ],
        detail: "Embedded randomized trial. Effects were driven by a small share of youth with prior justice contact, which suggests targeting, not universal enrollment.",
        source: "Modestino (2019), Journal of Policy Analysis and Management",
        url: "https://onlinelibrary.wiley.com/doi/10.1002/pam.22138"
      },
      {
        id: "nyc-jobs",
        title: "New York City Summer Youth Employment Program",
        place: "New York City",
        program: "Lottery-assigned summer jobs for youth",
        category: "Youth jobs",
        headline: "17% fewer arrests during the program summer",
        numbers: [
          { value: "−17%", label: "arrests during the program summer" },
          { value: "−23%", label: "felony arrests during the program summer" },
          { value: "−10%", label: "chance of serving prison time by 2013" }
        ],
        detail: "Effects were concentrated among the 3% of youth with prior arrests. The program also cut convictions during the summer by 31%.",
        source: "Kessler (2022), Journal of Policy Analysis and Management",
        url: "https://onlinelibrary.wiley.com/doi/full/10.1002/pam.22393"
      },
      {
        id: "bam",
        title: "Becoming a Man (BAM)",
        place: "Chicago, Illinois",
        program: "School-based cognitive behavioral therapy groups for at-risk young men",
        category: "Cognitive skills",
        headline: "45–50% fewer violent-crime arrests during the program",
        numbers: [
          { value: "−28% to −35%", label: "total arrests during the program" },
          { value: "−45% to −50%", label: "violent-crime arrests during the program" },
          { value: "+12 to +19 pp", label: "high-school graduation rate" }
        ],
        detail: "Two randomized studies. Arrest effects did not persist after the program ended, but graduation gains did. Cheap per participant relative to incarceration.",
        source: "Heller et al. (2017), Quarterly Journal of Economics / PMC",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5810151/"
      },
      {
        id: "cure-nyc",
        title: "Cure Violence (NYC)",
        place: "New York City",
        program: "Community violence interruption with credible messengers",
        category: "Violence interruption",
        headline: "14% fewer shootings; $2.45B net social surplus",
        numbers: [
          { value: "−14%", label: "shootings in treated precincts" },
          { value: "1,296", label: "shootings avoided, 2012–2023" },
          { value: "6.5 : 1", label: "benefit-cost ratio" }
        ],
        detail: "Difference-in-differences and event-study models using NYPD data 2006–2023. Reductions were immediate and persistent. Each shooting avoided is valued at roughly $1.9M in social cost.",
        source: "Journal of Urban Health (2026); NYC Council Data Team",
        url: "https://link.springer.com/article/10.1007/s11524-026-01169-w"
      },
      {
        id: "oakland-ceasefire",
        title: "Oakland Ceasefire",
        place: "Oakland, California",
        program: "Focused deterrence with life coaching and community outreach",
        category: "Focused deterrence",
        headline: "50% fewer homicides and shootings, 2012–2019",
        numbers: [
          { value: "−50%", label: "homicides and shootings citywide" },
          { value: "−43%", label: "gang-involved shootings" },
          { value: "−34%", label: "homicides and shootings in 2024" }
        ],
        detail: "Northeastern University quasi-experimental evaluation. Produced the longest sustained homicide decline in the city in 50 years. Results varied by neighborhood and implementation quality.",
        source: "City of Oakland / Northeastern evaluation; Oakland CPSC 2025",
        url: "https://www.oaklandca.gov/files/assets/city/v/1/violence-prevention/cpsc-audit-update-2025.pdf"
      },
      {
        id: "detroit-ceasefire",
        title: "Detroit Ceasefire",
        place: "Detroit, Michigan",
        program: "Focused deterrence for high-risk youth and young adults",
        category: "Focused deterrence",
        headline: "13–14% fewer fatal and non-fatal shootings",
        numbers: [
          { value: "−13% to −14%", label: "fatal and non-fatal shootings" },
          { value: "−22%", label: "shootings for ages 15–24" }
        ],
        detail: "Synthetic control design comparing Ceasefire precincts with matched parts of the city. Clients had 23% fewer overall arrests and 23% fewer violent arrests than a matched comparison group.",
        source: "Michigan State University, final report (2018)",
        url: "https://edge.sitecorecloud.io/michigansta4a14-msu70a4-prod718c-8cd0/media/project/msu/criminaljustice/docs/mjsc/mjsc-detceasefire-finalreport-dec2018.pdf"
      },
      {
        id: "focused-deterrence-meta",
        title: "Focused deterrence (meta-analysis)",
        place: "U.S. and international",
        program: "Targeted notification, services, and consequences for high-risk groups",
        category: "Focused deterrence",
        headline: "23% crime reduction across studies",
        numbers: [
          { value: "−23%", label: "crime reduction (all studies)" },
          { value: "−16%", label: "crime reduction (RCTs only)" },
          { value: "−35%", label: "arrests by organized crime groups (UK RCT)" }
        ],
        detail: "Systematic review of RCTs and quasi-experiments (Braga 2026). Largest effects for gang and group gun violence. Community outcomes were generally positive.",
        source: "Braga et al. (2026), Criminology & Public Policy",
        url: "https://onlinelibrary.wiley.com/doi/full/10.1111/1745-9133.70012"
      },
      {
        id: "star",
        title: "STAR mobile crisis response",
        place: "Denver, Colorado",
        program: "Civilian health-first responders instead of police for mental health crises",
        category: "Crisis response",
        headline: "34% fewer targeted crimes; no effect on serious crime",
        numbers: [
          { value: "−34%", label: "targeted crimes (trespassing, disorder, resisting)" },
          { value: "0", label: "detectable effect on serious crimes" }
        ],
        detail: "The reduction reflects that health responders report fewer people as offenders, plus spillover benefits. The program did not increase serious crime.",
        source: "Dee & Pyne (2022), Science Advances",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9176742/"
      },
      {
        id: "pj-hotspots",
        title: "Procedural justice training at hot spots",
        place: "Multiple U.S. cities",
        program: "Police training in fair, respectful treatment at high-crime hot spots",
        category: "Policing reform",
        headline: "14% fewer crime incidents at hot spots",
        numbers: [
          { value: "−14%", label: "crime incidents in treated hot spots" },
          { value: "−60%", label: "arrests by trained officers" }
        ],
        detail: "Multicity randomized trial. Residents felt less harassed and saw less unnecessary force. Lower arrests did not mean higher crime.",
        source: "Weisburd et al. (2022), PNAS",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9168920/"
      },
      {
        id: "make-it-right",
        title: "Make-it-Right restorative justice",
        place: "New Orleans, Louisiana",
        program: "Restorative justice for youth charged with felony-level offenses",
        category: "Restorative justice",
        headline: "27% lower rearrest over two years",
        numbers: [
          { value: "−27%", label: "rearrest over 2 years" }
        ],
        detail: "Randomized trial. Victims also reported higher satisfaction. Effects were larger when the process was completed with fidelity and victim participation.",
        source: "Shem-Tov, Raphael & Skog (2024), NBER",
        url: "https://www.nber.org/papers/w32311"
      },
      {
        id: "denver-housing",
        title: "Denver supportive housing",
        place: "Denver, Colorado",
        program: "Housing plus services for people experiencing chronic homelessness and justice involvement",
        category: "Housing",
        headline: "88% housing retention; fewer jail days",
        numbers: [
          { value: "88%", label: "retained housing at 12 months" },
          { value: "−40%", label: "jail days vs. comparison group" }
        ],
        detail: "Randomized controlled trial. Stable housing reduced emergency and justice contacts. Cost offsets were large but not full.",
        source: "Urban Institute (2021), Denver Supportive Housing Social Impact Bond",
        url: "https://www.urban.org/research/publication/evaluation-denver-supportive-housing-social-impact-bond"
      },
      {
        id: "lead",
        title: "Lead hazard removal",
        place: "U.S. cities",
        program: "Removing lead paint and pipes from homes and water systems",
        category: "Environmental",
        headline: "Strong link between childhood lead and later violent crime",
        numbers: [
          { value: "1.2%", label: "more violent crime per 1 mcg/dL higher blood lead (meta-analysis)" }
        ],
        detail: "Lead exposure in early childhood is one of the best-documented upstream drivers of later offending. Cleanup is slow and expensive but pays back across health, education, and crime.",
        source: "Lead-crime meta-analysis (2022); Lanphear et al.",
        url: "https://pubmed.ncbi.nlm.nih.gov/35396056/"
      }
    ]
  },

  /* ---------- Equity and disparity analysis ---------- */

  equity: {
    intro: "Disparities in who gets locked up are one of the clearest signals of where the criminal-justice system treats people differently. These gaps are driven by policing patterns, poverty, bail unaffordability, sentencing laws, and bias — not by any group being inherently more criminal. Rearrest data also measures policing, not behavior, so disparity gaps can reflect where police look as much as what people do.",
    caveat: "Race and ethnicity in criminal-justice data are usually recorded by officers, not self-reported, and can encode officer bias. Religion is not systematically collected in U.S. criminal-justice data, so religion-based crime or incarceration statistics are not included — using them would risk religious profiling and would not be reliable.",
    whyItMatters: "AI tools trained on this data can inherit and amplify these gaps. That is why every project in this portfolio must report disparity by race, ethnicity, and other protected characteristics before deployment — and stop if gaps widen.",
  },

  equityByRace: [
    { group: "Black", shareOfUSPopulation: "13.6%", shareOfPrisonPopulation: "38%", incarcerationRate: 1067, vsWhite: "~5x" },
    { group: "Hispanic/Latino", shareOfUSPopulation: "19.1%", shareOfPrisonPopulation: "21%", incarcerationRate: 397, vsWhite: "~1.4x" },
    { group: "White", shareOfUSPopulation: "58.9%", shareOfPrisonPopulation: "31%", incarcerationRate: 218, vsWhite: "1x" },
    { group: "American Indian / Alaska Native", shareOfUSPopulation: "1.3%", shareOfPrisonPopulation: "2.3%", incarcerationRate: 756, vsWhite: "~3.5x" },
    { group: "Asian", shareOfUSPopulation: "6.2%", shareOfPrisonPopulation: "1.5%", incarcerationRate: 77, vsWhite: "~0.4x" },
  ],

  equityByOffense: [
    { offense: "Drug offenses", blackShare: "27%", whiteShare: "70%", note: "Similar usage rates across races, but Black people are arrested and imprisoned at much higher rates for drug offenses." },
    { offense: "Property offenses", blackShare: "28%", whiteShare: "63%", note: "Driven partly by poverty and policing concentration in certain neighborhoods." },
    { offense: "Public order", blackShare: "31%", whiteShare: "61%", note: "Includes loitering, disorderly conduct — categories with high officer discretion." },
  ],

  equityDrivers: [
    { driver: "Policing concentration", explanation: "Heavier police presence in certain neighborhoods leads to more stops, arrests, and charges — even where underlying behavior is similar." },
    { driver: "Bail and pretrial", explanation: "People who cannot afford bail stay in jail pretrial, which itself increases the chance of conviction and longer sentences." },
    { driver: "Sentencing laws", explanation: "Mandatory minimums and sentence enhancements have fallen disproportionately on Black and Latino defendants." },
    { driver: "Legal representation", explanation: "Underfunded public defense means people without money get less effective representation at every stage." },
    { driver: "Criminal-record penalties", explanation: "A record blocks jobs, housing, and licenses — creating a cycle that makes return more likely." },
  ],

  /* ---------- Mental model: how to solve the problem ---------- */

  mentalModel: {
    title: "How to solve the problem",
    subtitle: "A mental model for reducing confinement — organized as problem → solution → priorities → metrics → guardrails → future",
    problem: {
      title: "The problem",
      summary: "About 1.9 million people are confined in the U.S. on any given day. Crime is near historic lows, yet confinement remains massive, expensive, and fragmented. People enter because of poverty, untreated illness, unaffordable bail, housing instability, and discrimination. The system grows because budgets reward beds, not exits.",
      coreInsight: "Confinement is driven by policy choices and economic conditions, not by crime rates. You cannot AI your way out of a political problem — but AI can make the exits cheaper, faster, and more visible.",
    },
    framework: [
      {
        phase: "1. Prevent entry (root causes)",
        summary: "Stop people from being locked up in the first place.",
        drivers: ["Poverty and unaffordable bail", "Untreated mental illness and addiction", "Homelessness and housing instability", "Survival offenses", "Lack of education and jobs", "Racial disparity in policing and sentencing"],
        levers: ["Bail reform", "Diversion", "Community treatment", "Housing", "Living-wage work", "Record clearance"],
        aiRole: "AI helps identify diversion eligibility, speed record clearance, and expand public-defender capacity — but cannot fix poverty or racism alone.",
      },
      {
        phase: "2. Reduce harm inside (conditions)",
        summary: "Make confinement shorter, safer, and less damaging.",
        drivers: ["Overcrowding and violence", "Solitary confinement", "Limited education and treatment", "Family separation", "High phone/commissary costs", "Surveillance and mail scanning"],
        levers: ["Cut overcrowding", "Ban solitary", "Expand education and family contact", "Refuse surveillance AI"],
        aiRole: "AI helps oversight bodies read grievances and death reviews, expand tutoring, and translate family contact — but must not automate discipline or expand watching.",
      },
      {
        phase: "3. Stop return (recurrence)",
        summary: "Keep people from coming back after release.",
        drivers: ["No ID, benefits, or housing", "Employment discrimination (criminal record)", "Technical violations (missed appointments)", "No treatment continuity", "Stigma and isolation"],
        levers: ["Reentry navigation", "Record clearance", "Education", "Benefits", "Stable housing", "Living-wage jobs"],
        aiRole: "AI navigators help people get IDs, benefits, housing, and appointments; record clearance removes barriers — but human caseworkers remain essential.",
      },
    ],
    levers: [
      { name: "Policy reform", description: "Sentencing, bail, parole, diversion — the biggest driver of change.", impact: "high", evidence: "Historical precedent (pandemic decarceration)" },
      { name: "Post-labor economics", description: "Decouple survival from wage labor; removes economically-driven confinement at the baseline.", impact: "potentially large", evidence: "Speculative — no large-scale example yet" },
      { name: "AI levers (direct)", description: "Record clearance, reentry navigation, tutoring, pretrial reduction — about 1%–7% of confined population even at full reach.", impact: "modest", evidence: "Central estimate ~61,000 people; high ~129,000" },
      { name: "Scientific progress", description: "Better addiction and mental-health treatment cuts returns and lengths of stay.", impact: "uncertain", evidence: "Speculative — access is the binding constraint" },
    ],
    priorities: [
      { rank: 1, title: "Decarceration test for every AI purchase", summary: "Before any jail or prison buys AI, require a written answer: does this reduce people confined and harm?" },
      { rank: 2, title: "Record clearance and public defense first", summary: "Fastest measurable exits; rebalance capacity toward the side that protects liberty." },
      { rank: 3, title: "Post-labor economics pilot", summary: "Test whether decoupling survival from wage labor reduces confinement." },
      { rank: 4, title: "Teacher-led AI tutoring inside", summary: "Strongest existing evidence base (RAND: 43% lower odds of recidivating)." },
      { rank: 5, title: "Refuse the eight red lines", summary: "Never build, buy, pilot, or export surveillance-prediction or autonomous-discipline AI." },
    ],
    metrics: [
      { name: "People confined", direction: "Down", why: "The north-star metric — fewer people locked up." },
      { name: "Pretrial detention", direction: "Down", why: "465,000 people held pretrial, many because they can't afford bail." },
      { name: "Recidivism (reconviction/reincarceration)", direction: "Down", why: "Rearrest measures policing; track conviction and reincarceration separately." },
      { name: "Education gains", direction: "Up", why: "Correctional education has the strongest causal evidence base." },
      { name: "Disparity gaps", direction: "Narrowed", why: "Track by race and ethnicity; AI must not widen gaps." },
      { name: "Surveillance expansion", direction: "Zero", why: "No new always-on cell/family surveillance; no red-line systems." },
    ],
    guardrails: [
      "Human decision-maker on every consequential output — AI may support, never decide.",
      "Source-linked explanations — every AI claim cites the document or rule it relied on.",
      "No expansion of surveillance — no new data collection that can be reused for enforcement.",
      "Mandatory bias and accuracy testing — before deployment and ongoing, disaggregated by race/ethnicity.",
      "Independent evaluation with pre-registration — publish null and negative results.",
      "Sunset and kill switches — every pilot expires; if harm widens, it stops automatically.",
    ],
    futureForces: [
      { name: "AI & math breakthroughs", effect: "Multiplies what the levers can reach", confidence: "Speculative", verdict: "Helpful but not sufficient — still under 7% without policy" },
      { name: "Post-labor economics", effect: "Moves the baseline itself — fewer economically-driven commitments", confidence: "Speculative", verdict: "The one force that can dwarf the AI-only ceiling" },
      { name: "Scientific progress", effect: "Cuts returns and lengths of stay via better treatment", confidence: "Speculative", verdict: "Helpful only if access reaches the people courts currently hold" },
      { name: "Surveillance expansion", effect: "Hardens the system; makes confinement cheaper and harder to see", confidence: "High", verdict: "Harmful — the default path without a decarceration frame" },
    ],
  },

  /* ---------- Trends ---------- */

  trends: [
    { direction: "down", label: "Crime", text: "Preliminary 2025 FBI data show the Index crime rate hit its lowest level since 1960.", source: "pie2026" },
    { direction: "mixed", label: "State prisons", text: "About 15% fewer people than at the end of 2019 — but nearly 56,000 people added back since 2022, undoing 22% of pandemic decarceration.", source: "pie2026" },
    { direction: "down", label: "Local jails", text: "Average daily population about 12% smaller than 2019 — yet 465,000 people are still held pretrial.", source: "pie2026" },
    { direction: "up", label: "Immigration detention", text: "ICE detention rose 58% (+25,200) between 2025 and 2026 and accounts for virtually all growth in mass incarceration.", source: "pie2026" }
  ],

  /* ---------- Complexity map ---------- */

  complexity: [
    {
      title: "Fragmented",
      stat: "6,000+",
      unit: "agencies",
      text: "Thousands of independent systems: state prisons, federal prisons, 3,116 local jails, 1,277 juvenile facilities, 220 immigration detention facilities, 77 tribal jails. No shared IDs, no shared data model, no single owner."
    },
    {
      title: "Churning",
      stat: "7.6M",
      unit: "jail bookings / yr",
      text: "Only 472,300 people enter prison each year, but jails book people over 7.6 million times. Most confinement is short, local, and pretrial."
    },
    {
      title: "Expensive",
      stat: "$445B",
      unit: "per year",
      text: "Policing ($203.2B) and corrections ($115.8B) dominate; families pay $27.7B+ more in fees, commissary, and calls. Every 10,000 people not confined frees roughly $0.6B per year."
    },
    {
      title: "Punitive by default",
      stat: "4 of 5",
      unit: "not drug offenses",
      text: "Most people are held for something other than a drug offense; 47% for legally 'violent' offenses. Yet only about 120,000 are convicted misdemeanor sentence-servers. 'Reform' that exempts both drugs and violence cannot reach scale."
    },
    {
      title: "Opaque",
      stat: "1 measure",
      unit: "of recidivism tracked",
      text: "States typically publish only one recidivism measure and few publish probation recidivism at all. Vendor algorithms and contracts are often secret. Rearrest is not conviction, and conviction is not harm."
    },
    {
      title: "Political",
      stat: "22%",
      unit: "of decarceration reversed",
      text: "Budgets reward beds and headcount; jail-bed rentals and supervision fees create revenue; tough-on-crime cycles reverse progress quickly. Procurement is a political act, not just a technical one."
    }
  ],

  /* ---------- Portfolio ---------- */

  portfolio: [
    {
      id: "records",
      tier: "push",
      name: "Record clearance at scale",
      kicker: "Flagship exit",
      what: "AI reads a person's record, matches it against current eligibility rules, produces a source-linked report, and drafts the filing. A lawyer or trained advocate verifies before anything is filed.",
      why: "Directly creates exits from the collateral consequences that block jobs, housing, and licenses. Builds on Clear My Record-style models and can be open-source and reusable state to state.",
      impact: 5, feasibility: 4, evidence: 3, risk: 2,
      time: "6–12 months",
      beds: "Lever 3 in model",
      needed: ["State eligibility rules as an open rulebook", "Legal aid or public defender partner", "Court e-filing formats", "Multilingual plain-language output"],
      metrics: "Applications filed · records cleared · days per case · accuracy audit · wrongful denials",
      guardrails: "Human verification before filing; citations for every claim; no auto-denial; audit log of every decision; open rulebook."
    },
    {
      id: "jaildata",
      tier: "push",
      name: "Jail-use & decarceration data commons",
      kicker: "See the system",
      what: "AI extracts, cleans, and standardizes county jail rosters, pretrial populations, admissions, lengths of stay, and budgets; turns them into public dashboards and anomaly alerts.",
      why: "The U.S. has no real-time picture of jail use. Better data shows where decarceration is possible and gives advocates and officials something to act on.",
      impact: 3, feasibility: 3, evidence: 4, risk: 1,
      time: "6–18 months",
      beds: "Enables the policy lever",
      needed: ["Data-sharing MOU with 2–3 counties", "Open data standard", "Privacy-preserving aggregation", "Local advocate partners"],
      metrics: "Counties published · dashboard users · policy changes · pretrial population",
      guardrails: "No personal identifiers in public data; aggregation thresholds; community review before publication; no data sold or shared with enforcement."
    },
    {
      id: "defense",
      tier: "push",
      name: "Public defense & legal aid AI lab",
      kicker: "Expand the liberty side",
      what: "Privileged, defense-side tools: draft routine motions, summarize discovery, surface missing discovery, translate client interviews, explain court notices, manage deadlines. Attorneys stay in charge.",
      why: "The state spends about $7.9B on the constitutional right to counsel — the side that protects liberty is structurally outgunned. AI leverage here rebalances capacity.",
      impact: 4, feasibility: 3, evidence: 3, risk: 2,
      time: "6–12 months",
      beds: "Lever 4 (pretrial) in model",
      needed: ["Defender office pilot", "Private, privileged cloud environment", "Bar guidance", "Citation-verification workflow"],
      metrics: "Cases handled · motions drafted · hours saved · clients reached · error audits",
      guardrails: "No data sharing with prosecutors or vendors; no training on client data; human attorney review; hallucination checks against primary sources."
    },
    {
      id: "education",
      tier: "push",
      name: "AI tutoring inside correctional education",
      kicker: "Best evidence base",
      what: "Adaptive tutoring for literacy, math, GED, English, and vocational skills on secure tablets or offline classroom devices — complementing teachers, not replacing them.",
      why: "RAND's meta-analysis: correctional education participants had 43% lower odds of recidivating, a 13 percentage-point reduction in recidivism risk, and 13% higher odds of post-release employment.",
      impact: 4, feasibility: 3, evidence: 5, risk: 2,
      time: "12–24 months",
      beds: "Lever 1 in model",
      needed: ["Facility and teacher partner", "Secure offline-capable devices", "Curriculum aligned to state standards", "Independent evaluation"],
      metrics: "Enrollment · hours of instruction · literacy/math gains · GED pass rate · post-release outcomes",
      guardrails: "No surveillance creep; no use of learning data for discipline; teacher oversight; offline functionality; independent evaluation published whatever the result."
    },
    {
      id: "reentry",
      tier: "push",
      name: "Reentry & benefits navigator",
      kicker: "Fewer returns",
      what: "Voice- and text-first assistant for state ID, Social Security, Medicaid, food assistance, housing, jobs, court-date reminders, and expungement follow-ups. Works on basic phones and kiosks; human caseworker backup.",
      why: "Reentry failure is often administrative failure: a missing ID or missed appointment becomes a technical violation and a new prison admission.",
      impact: 3, feasibility: 4, evidence: 3, risk: 1,
      time: "6–12 months",
      beds: "Lever 2 in model",
      needed: ["Reentry nonprofit or county partner", "Benefit-rule content owners", "Phone/kiosk channel", "Human escalation pathway"],
      metrics: "IDs obtained · benefits enrolled · housing placements · reincarceration within 12 months",
      guardrails: "Strict privacy; no data sharing with probation or parole for enforcement; no paid placement kickbacks; plain language; human handoff."
    },
    {
      id: "family",
      tier: "push",
      name: "Family contact without new barriers",
      kicker: "Protect the lifeline",
      what: "Translation for letters, calls, and visits; scheduling help; reading support for children and low-literacy family members; low-cost document translation. Never replaces physical mail or in-person contact with scan-only systems.",
      why: "Family contact improves in-prison safety and post-release success. Families already pay $27.7B+ a year in fees, commissary, and communications.",
      impact: 3, feasibility: 4, evidence: 4, risk: 1,
      time: "3–9 months",
      beds: "Protects releases and conditions",
      needed: ["Facility or family-org partner", "Translation/reading tools", "Low-cost device channels", "Policy advocacy against scan-only rules"],
      metrics: "Families reached · cost per contact · visit completion · language coverage",
      guardrails: "No scanning or filtering of family contact; no use of conversations for investigations; preserve physical mail; no new fees."
    },
    {
      id: "oversight",
      tier: "push",
      name: "Independent oversight lens",
      kicker: "Read the record",
      what: "Classifies and summarizes grievances, use-of-force reports, death reviews, solitary logs, and inspection findings; flags patterns for independent monitors, journalists, and defenders.",
      why: "A small oversight body cannot read thousands of pages; AI can. Nevada's data already hints at the pattern: at least 9 overdose deaths but at least 13 suicides in 2025, amid untreated conditions.",
      impact: 4, feasibility: 3, evidence: 3, risk: 2,
      time: "6–18 months",
      beds: "Conditions + safety",
      needed: ["Independent monitor or newsroom partner", "Lawful access to documents", "Secure document pipeline", "Human investigator follow-up"],
      metrics: "Documents reviewed · patterns surfaced · investigations opened · policy changes",
      guardrails: "Built for independent monitors, not facility risk management; no automated discipline; source documents preserved; every flag human-reviewed."
    },
    {
      id: "budget",
      tier: "push",
      name: "Budget & contract transparency",
      kicker: "Follow the money",
      what: "Extracts line items from state and county budgets, contracts, commissary accounts, and vendor reports; compares cost per person, staffing, phone rates, and fee revenue across jurisdictions.",
      why: "Money shows what a system is built to do. AI makes public budgets legible to local journalists, officials, and organizers — and exposes where families pay for incarceration.",
      impact: 3, feasibility: 4, evidence: 4, risk: 1,
      time: "3–6 months",
      beds: "Enables the policy lever",
      needed: ["Open budget documents", "Finance-savvy partner", "Public methodology", "Local newsroom partnerships"],
      metrics: "Budgets parsed · contracts published · stories cited in budget debates · dollars reallocated",
      guardrails: "Verify every extracted figure against the source document; publish methodology and code; no speculative figures; label estimates."
    },

    {
      id: "risk",
      tier: "pilot",
      name: "Risk & needs assessment as decision support",
      kicker: "Only as support — never as decision",
      what: "Validated, locally recalibrated screening tools used to route people to services and to inform a human decision-maker — never to set bail, sentence, or release automatically.",
      why: "Can help divert low-risk people from custody if used to reduce confinement — but ProPublica's Machine Bias showed a widely used tool falsely flagged Black defendants more often. Labels are usually 'rearrest,' which measures policing.",
      impact: 3, feasibility: 3, evidence: 2, risk: 5,
      time: "12–24 months",
      beds: "Tier 2 — guarded pilot",
      needed: ["Local validation study", "Disparity reporting", "Override logging", "Public model card"],
      metrics: "Subgroup error rates · override rate and reasons · pretrial population · disparity gaps",
      guardrails: "Human decision-maker; appealable explanation; exclude race proxies; publish validation; sunset if disparities widen. EU AI Act treats law-enforcement risk assessment and administration of justice as high-risk."
    },
    {
      id: "triage",
      tier: "pilot",
      name: "911 triage & pre-arrest deflection",
      kicker: "Route away from custody",
      what: "AI helps route non-emergency calls to mental-health and social services, translate in real time, and surface prior contacts — with clinician-led response and no autonomous dispatch of coercive action.",
      why: "A large share of jail bookings begin with behavioral health, poverty, or quality-of-life calls. Better triage can prevent arrests and bookings.",
      impact: 3, feasibility: 2, evidence: 2, risk: 4,
      time: "12–24 months",
      beds: "Tier 2 — guarded pilot",
      needed: ["City and behavioral-health partner", "911 data access", "Clinician-led response team", "Community oversight"],
      metrics: "Arrests avoided · diversions completed · repeat calls · disparities by race, disability, neighborhood",
      guardrails: "No autonomous dispatch; disability and language access; audit every routing decision; community review; stop if disparities widen."
    },
    {
      id: "scribe",
      tier: "pilot",
      name: "Clinician documentation & risk routing",
      kicker: "Free up care",
      what: "AI scribing and scheduling reduce paperwork so clinicians can treat more people; structured prompts help surface untreated mental illness and suicide risk earlier.",
      why: "Suicide and untreated illness are bigger killers inside than contraband. In Nevada, at least 13 suicides vs 9 overdose deaths in 2025. Freeing clinician time is a direct safety intervention.",
      impact: 3, feasibility: 4, evidence: 2, risk: 3,
      time: "6–12 months",
      beds: "Conditions + safety",
      needed: ["Facility health partner", "Secure EHR integration", "Clinician sign-off workflow", "Crisis-response protocol"],
      metrics: "Clinician time returned · patients seen · suicide-risk flags acted on · deaths",
      guardrails: "No use of notes for discipline or prosecution; clinician sign-off required; suicide-risk outputs route to a clinician, never to custody staff alone."
    },
    {
      id: "contraband",
      tier: "pilot",
      name: "Contraband detection (mail, X-ray, content)",
      kicker: "Only if evidence survives",
      what: "Automated scanning and anomaly detection to find drugs or weapons — as one layer among many, with human confirmation before any consequence.",
      why: "Vendors sell safety, but Nevada approved mail scanning on a study with 18 identified methodological weaknesses; drug detectors have shown false-positive rates up to 80% elsewhere; Pennsylvania, Missouri, and Illinois saw drug use or overdoses worsen after scanning.",
      impact: 1, feasibility: 4, evidence: 1, risk: 4,
      time: "3–6 months",
      beds: "Tier 2 — evidence threshold not met",
      needed: ["Published false-positive rates", "Independent audit", "Comparison with staff/visitor pathways", "Outcome data on overdoses"],
      metrics: "True vs false positives · overdoses · suicides · family contact preserved",
      guardrails: "Human confirmation before consequences; never cut off physical mail; independent audit; pilot with a kill switch."
    },
    {
      id: "legalresearch",
      tier: "pilot",
      name: "Legal research & brief analysis",
      kicker: "Cite or don't use it",
      what: "Summarizing precedent, checking citations, and analyzing filings for counsel or courts — with source links, disclosure of use, and human verification.",
      why: "Courts and counsel spend much time on research; careful AI support can improve quality and speed — if hallucinated citations are impossible to miss.",
      impact: 2, feasibility: 4, evidence: 2, risk: 2,
      time: "3–9 months",
      beds: "Tier 2 — guarded pilot",
      needed: ["Primary-source retrieval", "Citation verification", "Disclosure policy", "Bar or court guidance"],
      metrics: "Citation accuracy · time saved · correction rate · judicial acceptance",
      guardrails: "Source-linked outputs only; disclosure of AI use; human verification; never the sole basis for a ruling; audit of hallucination rates."
    },

    {
      id: "red-prediction",
      tier: "red",
      name: "'Future criminal' prediction from biometrics, emotion, voice stress, or personality",
      kicker: "Red line",
      what: "Any model that claims to infer criminality, dangerousness, or deception from faces, voices, bodies, emotions, or personality traits.",
      why: "The science is contested and the law is moving against it. EU AI Act Article 5 bans criminal risk assessment based solely on profiling or personality traits and bans emotion recognition in workplace and education.",
      impact: 1, feasibility: 0, evidence: 0, risk: 5,
      time: "Never",
      beds: "Not built",
      needed: ["A ban in state and local procurement rules"],
      metrics: "Number of prohibited systems blocked",
      guardrails: "Refuse to build, buy, pilot, or export."
    },
    {
      id: "red-autonomous",
      tier: "red",
      name: "Autonomous arrest, bail, sentencing, parole, or discipline decisions",
      kicker: "Red line",
      what: "Any system that makes a consequential liberty decision without a named human decision-maker, written reasons, and an appeal.",
      why: "Legitimacy and due process are not model outputs. Administration of justice AI is classified high-risk under EU AI Act Annex III for a reason.",
      impact: 1, feasibility: 0, evidence: 0, risk: 5,
      time: "Never",
      beds: "Not built",
      needed: ["Laws requiring human decisions and contestability"],
      metrics: "Decisions without human sign-off",
      guardrails: "Refuse to build, buy, pilot, or export."
    },
    {
      id: "red-surveillance",
      tier: "red",
      name: "Always-on cell, shower, or family surveillance; facial recognition over scraping",
      kicker: "Red line",
      what: "Continuous audio or video in private spaces, biometric tracking of visitors and families, or facial recognition built on scraped databases.",
      why: "Disproportionate, chilling, and often illegal. Coerces silence in the places where people most need to be seen by a lawyer, clinician, or family.",
      impact: 1, feasibility: 0, evidence: 0, risk: 5,
      time: "Never",
      beds: "Not built",
      needed: ["Statutory privacy bans; contract exclusions"],
      metrics: "Cameras/microphones in private spaces",
      guardrails: "Refuse to build, buy, pilot, or export."
    },
    {
      id: "red-aiscipline",
      tier: "red",
      name: "AI-driven discipline, solitary assignment, or privilege revocation",
      kicker: "Red line",
      what: "Using behavior data, scores, flags, or 'risk' to restrict visits, assign solitary, revoke good time, or punish.",
      why: "Automates punishment without due process and turns every sensor into a disciplinary witness.",
      impact: 1, feasibility: 0, evidence: 0, risk: 5,
      time: "Never",
      beds: "Not built",
      needed: ["Due-process safeguards; bans on automated discipline"],
      metrics: "Automated restrictions",
      guardrails: "Refuse to build, buy, pilot, or export."
    },
    {
      id: "red-socialscore",
      tier: "red",
      name: "Social scoring by public authorities",
      kicker: "Red line",
      what: "Scoring residents or benefit recipients across unrelated contexts to allocate burdens or benefits.",
      why: "Explicitly prohibited for public authorities under EU AI Act Article 5.",
      impact: 1, feasibility: 0, evidence: 0, risk: 5,
      time: "Never",
      beds: "Not built",
      needed: ["Procurement bans; data protection law"],
      metrics: "Social-scoring systems in use",
      guardrails: "Refuse to build, buy, pilot, or export."
    },
    {
      id: "red-carceralopt",
      tier: "red",
      name: "Carceral optimization without decarceration",
      kicker: "Red line",
      what: "Tools that maximize bed capacity, justify new jail construction, cut staffing via 'incident prediction,' or expand immigration detention — while calling themselves evidence-based.",
      why: "The efficiency trap: optimizing confinement makes mass incarceration cheaper and harder to see. Immigration detention grew 58% last year — that is the wrong curve.",
      impact: 1, feasibility: 0, evidence: 0, risk: 5,
      time: "Never",
      beds: "Not built",
      needed: ["A decarceration test in every procurement"],
      metrics: "Beds built; detained population; 'efficiency' claims vs exits",
      guardrails: "Refuse to build, buy, pilot, or export."
    },
    {
      id: "red-replace",
      tier: "red",
      name: "Replacing counsel, clinicians, interpreters, or judges with unreviewed models",
      kicker: "Red line",
      what: "Substituting an AI output for a lawyer, clinician, interpreter, or judge — especially in high-stakes, trauma-heavy, or language-access settings.",
      why: "Legal and medical judgment requires accountability, privilege, and a human relationship. AI can support; it cannot be the professional.",
      impact: 1, feasibility: 0, evidence: 0, risk: 5,
      time: "Never",
      beds: "Not built",
      needed: ["Professional standards; supervision requirements"],
      metrics: "Client-facing decisions made by unreviewed AI",
      guardrails: "Refuse to build, buy, pilot, or export."
    },
    {
      id: "red-export",
      tier: "red",
      name: "Exporting surveillance AI as a substitute for reform in overcrowded systems",
      kicker: "Red line",
      what: "Selling or donating scanning, scoring, and monitoring tools to overcrowded prison systems — the Philippines (362% occupancy), Brazil (144% occupancy), India (72.6% held pretrial) — in place of reducing pretrial detention and overcrowding.",
      why: "It exports the worst of carceral tech to the systems where overcrowding costs the most, and forecloses the decarceration those systems most need. The World Prison Brief data show the need is fewer people detained, not more monitoring.",
      impact: 1, feasibility: 0, evidence: 0, risk: 5,
      time: "Never",
      beds: "Not built",
      needed: ["A no-export pledge and human-rights due diligence", "Local decarceration funding instead of surveillance procurement"],
      metrics: "Surveillance systems sold or donated to overcrowded systems",
      guardrails: "Refuse to build, buy, pilot, or export."
    }
  ],

  /* ---------- Impact model ---------- */

  model: {
    baselineConfined: 1900000,
    prisonAdmissions: 472300,
    pretrialDetained: 465000,
    avgStayYears: 2.5,
    correctionsSpend: 115.8e9,
    notes: [
      "Baseline confined population: 1.9 million — PPI's 'nearly 2 million' (Whole Pie 2026).",
      "Annual prison admissions: 472,300 (PPI, Whole Pie 2026).",
      "Average stay per admission: 2.5 years (assumption; every 1,000 fewer returns per year ≈ 2,500 fewer prison beds at steady state).",
      "Pretrial detained: 465,000 (PPI, Whole Pie 2026).",
      "Cost per bed-year: $115.8B corrections spending ÷ 1.9M confined ≈ $61,000 (indicative system average; not a marginal cost, and does not net program costs)."
    ]
  },

  levers: [
    {
      id: "education",
      name: "Correctional education",
      venue: "inside",
      kind: "prison",
      ai: "AI tutoring expands access to literacy, math, GED, English, and vocational instruction where teachers are scarce.",
      central: { reach: 30, effect: 3.0 },
      high: { reach: 45, effect: 5.0 },
      low: { reach: 10, effect: 1.0 },
      bounds: { reach: [0, 80], effect: [0, 10] },
      evidence: "RAND RR-266: participants had 43% lower odds of recidivating and a 13 percentage-point reduction in recidivism risk.",
      basis: "3 pp population effect is conservative: RAND's 13 pp × 30% reach would be ~3.9 pp before any dosage discount.",
      needed: ["Teacher and facility partner", "Secure tablets / offline mode", "Independent evaluation"]
    },
    {
      id: "reentry",
      name: "Reentry & benefits navigation",
      venue: "inside→community",
      kind: "prison",
      ai: "AI navigator helps people secure IDs, benefits, housing, jobs, and appointments at release, with human backup.",
      central: { reach: 30, effect: 2.0 },
      high: { reach: 45, effect: 3.5 },
      low: { reach: 10, effect: 0.5 },
      bounds: { reach: [0, 80], effect: [0, 8] },
      evidence: "Most rearrests happen within 3 years; reentry failure is frequently administrative (missing ID, benefits, housing, appointments).",
      basis: "2 pp is an assumption: a modest population-level reduction where navigation reaches 30% of releases.",
      needed: ["Reentry nonprofit or county partner", "Benefits rule content", "Phone/kiosk access", "Human handoff"]
    },
    {
      id: "records",
      name: "Record clearance",
      venue: "court→community",
      kind: "prison",
      ai: "AI screens eligibility, produces source-linked reports, and drafts filings; a human verifies and files.",
      central: { reach: 25, effect: 2.0 },
      high: { reach: 40, effect: 3.0 },
      low: { reach: 10, effect: 1.0 },
      bounds: { reach: [0, 80], effect: [0, 8] },
      evidence: "Removing old records lifts employment and housing barriers; Clear My Record-style tools show eligibility review can be automated at scale.",
      basis: "2 pp is an assumption: record clearance removes one barrier among several, for the share of releases reached.",
      needed: ["Open rulebook of state eligibility law", "Legal aid / defender partner", "Court filing formats"]
    },
    {
      id: "pretrial",
      name: "Pretrial reduction",
      venue: "court→jail",
      kind: "jail",
      ai: "Defense-side AI capacity plus open jail-use data reduce unnecessary pretrial detention (people held because they cannot afford bail).",
      central: { reduction: 8 },
      high: { reduction: 15 },
      low: { reduction: 3 },
      bounds: { reduction: [0, 25] },
      evidence: "465,000 people are held pretrial (426,000 in local jails); median felony bail is about 8 months' income for the typical person in jail.",
      basis: "8% reduction in the pretrial detained population is an assumption about what better representation and transparency can achieve.",
      needed: ["Defender office pilot", "Jail data-sharing MOU", "Local bail reform advocacy"]
    }
  ],

  presets: [
    { id: "statusquo", label: "Status quo + AI as usual", description: "Low reach, weak evidence use, no new policy reform. Surveillance AI dominates.", policy: 0, use: "low" },
    { id: "aionly", label: "AI without reform", description: "Central AI levers at scale, but no new sentencing, parole, or bail policy.", policy: 0, use: "central" },
    { id: "reform", label: "Reform + AI (the agenda)", description: "Central AI levers plus 12% policy-driven reduction in confinement.", policy: 12, use: "central" },
    { id: "transform", label: "Transform (10-year)", description: "High reach and high evidence, plus 30% policy-driven reduction.", policy: 30, use: "high" }
  ],

  referenceScenarios: [
    { id: "today", label: "Today", value: 1900000, kind: "fixed", note: "PPI 2026: nearly 2 million confined" },
    { id: "statusquo", label: "Status-quo trajectory (2030)", value: 1938000, kind: "fixed", note: "Illustrative +2%: state add-backs and immigration detention growth continue" },
    { id: "aionly-high", label: "AI at full power, no reform", value: 1770917, kind: "fixed", note: "High reach + high effect, zero policy reform — the ceiling of AI-only" },
    { id: "live", label: "Your scenario", value: null, kind: "live", note: "Driven by the sliders above" },
    { id: "transform", label: "Transform (10-year, 2035)", value: 1200917, kind: "fixed", note: "High AI levers + 30% policy reform" }
  ],

  /* ---------- Predictions (forecasts, not facts) ---------- */

  predictions: [
    {
      horizon: "2027–2028",
      confidence: "High",
      title: "Surveillance AI outspends decarceration AI",
      text: "Mail scanning, X-ray, 'incident prediction,' and risk scoring keep selling because custody agencies have procurement budgets and political cover. Decarceration tools stay grant-funded and small. Expect more Nevada-style fights — and more evidence that scanning does not reduce drugs."
    },
    {
      horizon: "2027–2028",
      confidence: "High",
      title: "Record clearance becomes the beachhead",
      text: "Automatic expungement laws keep spreading and AI eligibility tools become standard in legal aid. Expect tens of thousands of records cleared per year in adopting states, with legal aid and defenders owning the workflow — not courts or vendors."
    },
    {
      horizon: "2027–2028",
      confidence: "Medium",
      title: "Public defense gets AI leverage — unevenly",
      text: "Larger defender offices adopt drafting, discovery summarization, and translation; smaller offices lag behind on budget and security. Bar associations issue privilege and confidentiality guidance by 2028."
    },
    {
      horizon: "2027–2028",
      confidence: "Medium",
      title: "Risk-assessment tools face more audits and litigation",
      text: "More jurisdictions require validation and subgroup accuracy reporting; a few retire tools. EU AI Act high-risk rules shape vendor specs globally. The fight shifts from 'does it work?' to 'who can contest it?'"
    },
    {
      horizon: "2028–2032",
      confidence: "Medium",
      title: "Direct AI levers: ≈24,000–59,000 fewer prison beds, ≈14,000–70,000 fewer jail beds",
      text: "At central reach and effect assumptions: about 23,600 prison beds plus 37,200 jail beds — roughly 61,000 people, or 21% of a reform-driven reduction. At high assumptions: about 59,300 prison beds plus 69,800 jail beds (about 129,000 people). Low assumptions give about 17,000. Even the high case leaves AI alone under 7% of today's confined population."
    },
    {
      horizon: "2028–2032",
      confidence: "Medium",
      title: "AI alone has a ceiling under 7%; policy does the heavy lifting",
      text: "Even if every AI lever works at the top of its plausible range, the confined population falls only about 7% without policy change. A reform path (12% policy reduction + central AI) reaches about −15% (≈289,000 people); a 10-year transform path (30% policy + high AI) reaches about −37% (≈699,000 people)."
    },
    {
      horizon: "2028–2032",
      confidence: "Medium",
      title: "The money is real but secondary",
      text: "Indicative annual corrections savings: about $3.7B from direct AI levers at central assumptions, up to $7.9B at high assumptions; about $17.6B/year in the reform path and $42.6B/year in the transform path. Net of program costs and before any safety or victim-repair benefits."
    },
    {
      horizon: "2030–2035",
      confidence: "Speculative",
      title: "Education is the lever with the best chance to compound",
      text: "If AI tutoring can expand correctional education without displacing teachers — and three or more independent evaluations confirm learning and recidivism gains — education becomes the most defensible AI investment in the system."
    },
    {
      horizon: "2030–2040",
      confidence: "Speculative",
      title: "AI breakthroughs multiply the levers but do not replace policy",
      text: "Cheaper legal drafting, record clearance, and oversight analysis could push direct AI levers toward or past the high end (~129,000 people). Even so, AI alone stays under 7% of the confined population without policy reform — better tools need a decarceration frame to matter at scale."
    },
    {
      horizon: "2030–2045",
      confidence: "Speculative",
      title: "Post-labor economics moves the baseline, not just the levers",
      text: "If income, housing, health care, and basic goods are decoupled from wage labor, the economic drivers of incarceration — bail inability, survival offenses, technical violations from missed appointments — weaken. A 10% reduction in economically-driven confinement removes ~190,000 people, dwarfing the entire AI-only ceiling. Economics is the one force that moves the number the model treats as fixed."
    },
    {
      horizon: "2030–2045",
      confidence: "Speculative",
      title: "Scientific progress treats the conditions behind system contact",
      text: "Breakthroughs in addiction, mental illness, and neurodevelopmental treatment could reduce pretrial detention, lengths of stay, and returns — but only if access reaches the people courts and jails currently hold. Treatment without access is just better diagnosis."
    }
  ],

  /* ---------- Future forces beyond the model ---------- */

  futureFactors: [
    {
      id: "ai-breakthroughs",
      category: "technology",
      title: "AI and mathematics breakthroughs",
      direction: "down",
      magnitude: "modest-to-large",
      confidence: "speculative",
      mechanism: "Cheaper legal drafting, discovery review, record-clearance screening, and oversight analysis at scale; better tutoring and translation; automated anomaly detection in grievance and budget data. Multiplies what the four direct AI levers can reach without new headcount.",
      impactOnStats: "Could push direct AI levers from central (~61,000 people) toward the high end (~129,000) or beyond if automated defense-side throughput expands pretrial and records reach. Still bounded by procurement choices, politics, and whether the work is built to open exits rather than watch people.",
      caveat: "Breakthroughs in reasoning do not automatically become fewer people confined. A better model is only as good as the policy that deploys it — and the surveillance trap can absorb the same technical gains.",
    },
    {
      id: "post-labor-economics",
      category: "economics",
      title: "Money abundance & post-labor economics",
      direction: "down",
      magnitude: "potentially large",
      confidence: "speculative",
      mechanism: "If income, housing, health care, and basic goods are decoupled from wage labor (abundant energy, automation, UBI or similar), the economic drivers of incarceration weaken: technical violations from missed appointments, survival offenses, inability to pay bail, coercive plea bargaining, and supervision fees tied to employment all lose force.",
      impactOnStats: "Could reduce the baseline confined population (P₀) itself — not merely the AI lever effect. A 10% reduction in economically-driven confinement removes ~190,000 people, dwarfing the entire AI-only ceiling (~7%). Money abundance is the one force that moves the number the model treats as fixed.",
      caveat: "Purely speculative; no large-scale post-labor economy exists yet. Abundance can also concentrate power and surveillance if distributed unevenly — economics alone does not decarcerate.",
    },
    {
      id: "scientific-breakthroughs",
      category: "science",
      title: "Scientific breakthroughs (mental health, addiction, neuroscience)",
      direction: "down",
      magnitude: "uncertain",
      confidence: "speculative",
      mechanism: "Better treatment of addiction, serious mental illness, and neurodevelopmental conditions — major drivers of system contact. Reduced untreated illness inside (suicide, overdose) and earlier diversion from courts into care.",
      impactOnStats: "Affects pretrial detention, lengths of stay, returns, and conditions — mostly reducing harm and reentry failure rather than the headline confined count, unless paired with diversion and sentencing policy.",
      caveat: "Treatment without access is just better diagnosis. Access is a distribution and political problem, not a scientific one.",
    },
    {
      id: "surveillance-expansion",
      category: "technology",
      title: "Surveillance AI expansion",
      direction: "up",
      magnitude: "moderate",
      confidence: "high",
      mechanism: "More mail scanning, emotion detection, risk scoring, 'incident prediction,' and automated discipline. Makes confinement cheaper to run, harder to see, and more politically durable — the efficiency trap.",
      impactOnStats: "May not raise the confined count directly, but reduces political pressure to decarcerate, expands the carceral footprint's legitimacy, and can convert technical gains into more beds rather than fewer.",
      caveat: "The eight red lines in Section 12 exist precisely to block this vector. It is the default path absent a decarceration frame.",
    }
  ],

  /* ---------- Facility Simulation: flagship 10-year stock-flow board ---------- */

  systemSim: {
    title: "The Facility Simulation",
    subtitle: "Eight solutions sit between today's 1,900,000 confined people and a 950,000 goal. Move them and watch ten years of admissions, releases, and returns play out - or backcast a target and see what policy package it would take.",
    constants: {
      stock0: 1900000,
      inflow0: 456000,
      avgStay: 2.5,
      recidivismRate: 0.40,
      targetStock: 950000,
      years: 10,
      costPerTenThousandBillions: 0.6,
      costPerBedYear: 61000,
      cellSize: 10000
    },
    explainer: "Each year some people enter the system (new admissions), some finish their stay and leave (releases), and some of those released come back (returns). The board runs that loop for ten years. Sliders are percent adoption: at 100% a lever delivers its full stated effect. Every result is scenario arithmetic from the assumptions below - not a forecast.",
    baselineNote: "Baseline assumptions: 1,900,000 confined; 456,000 new admissions a year (calibrated so the all-off board holds flat at 1,900,000); 2.5-year average stay; 40% of releases return. Savings use about $61,000 per person-year - the system average, not a marginal cost, and not net of program costs.",
    notModeled: "What this does not model: individual people, sentence lengths, offense types, racial disparities, policing, or whether a released person stays free for life. It is a population-level stock-flow board - directional, not predictive.",
    categories: [
      {
        id: "front-end",
        name: "Front end - fewer admissions",
        color: "#0c6e63",
        description: "Bail reform, diversion, defense capacity, and record clearance so fewer people enter the system in the first place.",
        levers: [
          { id: "bail", name: "Bail reform", description: "Fewer people held pretrial because they can't afford bail.", type: "inflow", effect: 18, kind: "policy", source: "pie2026" },
          { id: "diversion", name: "Diversion", description: "Route people to treatment, mental-health care, or community supervision instead of prison.", type: "inflow", effect: 12, kind: "policy", source: "pie2026" },
          { id: "defense", name: "Public defense expansion", description: "Better legal representation reduces wrongful and excessive confinement.", type: "inflow", effect: 5, kind: "policy", source: "money2026" },
          { id: "records", name: "Record clearance", description: "Clear old records so people are not re-confined or blocked from work and housing.", type: "inflow", effect: 7, kind: "ai", source: "pie2026" }
        ]
      },
      {
        id: "inside",
        name: "Inside - faster releases & fewer returns",
        color: "#a85a06",
        description: "Shorter sentences and education inside: people leave sooner and come back less often.",
        levers: [
          { id: "sentencing", name: "Sentencing reform", description: "Shorter sentences for the same conduct mean faster releases.", type: "outflow", effect: 12, kind: "policy", source: "pie2026" },
          { id: "tutoring", name: "Teacher-led AI tutoring", description: "Correctional education cuts recidivism and is the strongest evidence base of the eight.", type: "recidivism", effect: 5, kind: "ai", source: "rand" }
        ]
      },
      {
        id: "back-end",
        name: "Back end - fewer returns",
        color: "#19a396",
        description: "Reentry support - IDs, benefits, housing, and a living-wage job - so releases stick.",
        levers: [
          { id: "reentry", name: "Reentry support", description: "Housing, benefits, IDs, and work at release so fewer people return.", type: "recidivism", effect: 10, kind: "policy", source: "pie2026" }
        ]
      },
      {
        id: "economics",
        name: "Economics - move the baseline",
        color: "#a92c1f",
        description: "Post-labor economics decouples survival from wage labor and lowers the admissions baseline itself.",
        levers: [
          { id: "postlabor", name: "Post-labor economics", description: "Income, housing, and goods not tied to wage labor, reducing the economic drivers of confinement.", type: "baseline", effect: 25, kind: "economics", source: "model" }
        ]
      },
      {
        id: "guardrails",
        name: "Guardrails - refuse what hardens the system",
        color: "#5f6d77",
        description: "Refuse surveillance AI. It does not empty a cell - it builds a better cell. Locked at zero on purpose.",
        levers: [
          { id: "surveillance", name: "Refuse surveillance AI", description: "No expansion of watching, scoring, and control. It hardens the system instead of shrinking it.", type: "guardrail", effect: 0, kind: "guardrail", locked: true, source: "model" }
        ]
      }
    ],
    presets: [
      {
        id: "reset",
        name: "Reset",
        description: "All solutions off. The board starts and stays at 1,900,000 confined.",
        adoption: { bail: 0, diversion: 0, defense: 0, records: 0, sentencing: 0, tutoring: 0, reentry: 0, postlabor: 0, surveillance: 0 }
      },
      {
        id: "reform",
        name: "Reform",
        description: "Bail reform, diversion, and reentry support at moderate strength. A real dent - not yet half.",
        adoption: { bail: 50, diversion: 45, defense: 0, records: 0, sentencing: 0, tutoring: 0, reentry: 40, postlabor: 0, surveillance: 0 }
      },
      {
        id: "transform",
        name: "Transform",
        description: "A broad package across every exit. Gets within one percent of the 950,000 goal in ten years.",
        adoption: { bail: 80, diversion: 75, defense: 70, records: 80, sentencing: 80, tutoring: 70, reentry: 80, postlabor: 60, surveillance: 0 }
      },
      {
        id: "max",
        name: "Max all",
        description: "Every non-guardrail solution at 100% adoption. Crosses the 950,000 goal in year 5.",
        adoption: { bail: 100, diversion: 100, defense: 100, records: 100, sentencing: 100, tutoring: 100, reentry: 100, postlabor: 100, surveillance: 0 }
      }
    ],
    backcast: {
      targetMin: 700000,
      targetMax: 1900000,
      targetStep: 10000,
      defaultTarget: 950000,
      policyLevers: ["bail", "diversion", "defense", "sentencing", "reentry"],
      aiLevers: ["records", "tutoring"],
      explainer: "Backcast flips the question: pick a year-10 population target and see how much uniform adoption of the five policy levers would be needed to reach it. AI-enabled levers (record clearance and AI tutoring) are held at full adoption, post-labor economics stays where you left it on the board, and surveillance AI stays refused."
    },
    jurisdictions: {
      source: "pbp2026",
      nationalConfinedTotal: 1884871,
      note: "State confined totals sum six PPI categories: state prisons (Dec 31, 2023), federal prisons (apportioned to state of origin; Jan 22, 2026 plus FY2025 Marshals projection), local jails (spring 2024), Indian Country jails (June 30, 2024), youth facilities (Oct 25, 2023; state counts rounded to nearest 3), and involuntary commitment (latest available, 2018-2026). Reference dates vary by system, so these are not a single-day count. State boards scale the national Facility constants; state-specific stay, return, and cost figures are not modeled.",
      list: [
      { id: "AL", name: "Alabama", statePrisons: 27181, federalPrisons: 3353, localJails: 12743, tribalJails: 0, youth: 762, involuntaryCommitment: 140, confined: 44179, probation: 44202, parole: 6547, population: 5108468 },
      { id: "AK", name: "Alaska", statePrisons: 4478, federalPrisons: 382, localJails: 0, tribalJails: 0, youth: 168, involuntaryCommitment: 10, confined: 5038, probation: 2568, parole: 1115, population: 733406 },
      { id: "AZ", name: "Arizona", statePrisons: 34473, federalPrisons: 3293, localJails: 13016, tribalJails: 716, youth: 399, involuntaryCommitment: 329, confined: 52226, probation: 75564, parole: 6471, population: 7431344 },
      { id: "AR", name: "Arkansas", statePrisons: 18503, federalPrisons: 2871, localJails: 7463, tribalJails: 0, youth: 486, involuntaryCommitment: 246, confined: 29569, probation: 50578, parole: 21519, population: 3067732 },
      { id: "CA", name: "California", statePrisons: 95962, federalPrisons: 9737, localJails: 52688, tribalJails: 0, youth: 2433, involuntaryCommitment: 6802, confined: 167622, probation: 147983, parole: 38206, population: 38965193 },
      { id: "CO", name: "Colorado", statePrisons: 17459, federalPrisons: 1646, localJails: 9802, tribalJails: 60, youth: 474, involuntaryCommitment: 420, confined: 29861, probation: 74177, parole: 8749, population: 5877610 },
      { id: "CT", name: "Connecticut", statePrisons: 11099, federalPrisons: 823, localJails: 0, tribalJails: 0, youth: 69, involuntaryCommitment: 229, confined: 12220, probation: 29819, parole: 2535, population: 3617176 },
      { id: "DE", name: "Delaware", statePrisons: 4867, federalPrisons: 341, localJails: 0, tribalJails: 0, youth: 108, involuntaryCommitment: 47, confined: 5363, probation: 10740, parole: 295, population: 1031890 },
      { id: "DC", name: "District of Columbia", statePrisons: 0, federalPrisons: 3313, localJails: 1479, tribalJails: 0, youth: 144, involuntaryCommitment: 133, confined: 5069, probation: 4374, parole: 1611, population: 678972 },
      { id: "FL", name: "Florida", statePrisons: 87207, federalPrisons: 11424, localJails: 48772, tribalJails: 0, youth: 1749, involuntaryCommitment: 1657, confined: 150809, probation: 182987, parole: 3631, population: 22610726 },
      { id: "GA", name: "Georgia", statePrisons: 50425, federalPrisons: 6625, localJails: 36510, tribalJails: 0, youth: 858, involuntaryCommitment: 768, confined: 95186, probation: 360916, parole: 13666, population: 11029227 },
      { id: "HI", name: "Hawaii", statePrisons: 3942, federalPrisons: 643, localJails: 0, tribalJails: 0, youth: 33, involuntaryCommitment: 430, confined: 5048, probation: 14031, parole: 1096, population: 1435138 },
      { id: "ID", name: "Idaho", statePrisons: 9829, federalPrisons: 863, localJails: 3405, tribalJails: 46, youth: 249, involuntaryCommitment: 72, confined: 14464, probation: 32875, parole: 6452, population: 1964726 },
      { id: "IL", name: "Illinois", statePrisons: 29828, federalPrisons: 5300, localJails: 12502, tribalJails: 0, youth: 672, involuntaryCommitment: 1723, confined: 50025, probation: 118856, parole: 16172, population: 12549689 },
      { id: "IN", name: "Indiana", statePrisons: 25088, federalPrisons: 3132, localJails: 16911, tribalJails: 0, youth: 894, involuntaryCommitment: 266, confined: 46291, probation: 86558, parole: 5966, population: 6862199 },
      { id: "IA", name: "Iowa", statePrisons: 8831, federalPrisons: 3915, localJails: 3678, tribalJails: 0, youth: 279, involuntaryCommitment: 204, confined: 16907, probation: 26451, parole: 6538, population: 3207004 },
      { id: "KS", name: "Kansas", statePrisons: 9125, federalPrisons: 1767, localJails: 5605, tribalJails: 0, youth: 285, involuntaryCommitment: 373, confined: 17155, probation: 13816, parole: 5289, population: 2940547 },
      { id: "KY", name: "Kentucky", statePrisons: 19175, federalPrisons: 3514, localJails: 10584, tribalJails: 0, youth: 486, involuntaryCommitment: 40, confined: 33799, probation: 52189, parole: 12132, population: 4526154 },
      { id: "LA", name: "Louisiana", statePrisons: 28186, federalPrisons: 2650, localJails: 20441, tribalJails: 0, youth: 771, involuntaryCommitment: 425, confined: 52473, probation: 34643, parole: 17535, population: 4573749 },
      { id: "ME", name: "Maine", statePrisons: 1873, federalPrisons: 422, localJails: 1680, tribalJails: 0, youth: 36, involuntaryCommitment: 0, confined: 4011, probation: 5507, parole: 0, population: 1395722 },
      { id: "MD", name: "Maryland", statePrisons: 16236, federalPrisons: 2911, localJails: 15285, tribalJails: 0, youth: 270, involuntaryCommitment: 946, confined: 35648, probation: 74242, parole: 9254, population: 6180253 },
      { id: "MA", name: "Massachusetts", statePrisons: 6002, federalPrisons: 1225, localJails: 5461, tribalJails: 0, youth: 285, involuntaryCommitment: 172, confined: 13145, probation: 42257, parole: 1611, population: 7001399 },
      { id: "MI", name: "Michigan", statePrisons: 32986, federalPrisons: 4156, localJails: 11338, tribalJails: 3, youth: 768, involuntaryCommitment: 429, confined: 49680, probation: 100159, parole: 7900, population: 10037261 },
      { id: "MN", name: "Minnesota", statePrisons: 8725, federalPrisons: 2068, localJails: 4033, tribalJails: 34, youth: 438, involuntaryCommitment: 758, confined: 16056, probation: 82558, parole: 6366, population: 5737915 },
      { id: "MS", name: "Mississippi", statePrisons: 19526, federalPrisons: 1948, localJails: 6450, tribalJails: 81, youth: 234, involuntaryCommitment: 93, confined: 28332, probation: 34672, parole: 9387, population: 2939690 },
      { id: "MO", name: "Missouri", statePrisons: 24223, federalPrisons: 6666, localJails: 8680, tribalJails: 0, youth: 705, involuntaryCommitment: 1168, confined: 41442, probation: 37543, parole: 15810, population: 6196156 },
      { id: "MT", name: "Montana", statePrisons: 4985, federalPrisons: 1004, localJails: 2430, tribalJails: 343, youth: 114, involuntaryCommitment: 54, confined: 8930, probation: 10477, parole: 1115, population: 1132812 },
      { id: "NE", name: "Nebraska", statePrisons: 5931, federalPrisons: 1626, localJails: 3059, tribalJails: 13, youth: 321, involuntaryCommitment: 297, confined: 11247, probation: 11238, parole: 820, population: 1978379 },
      { id: "NV", name: "Nevada", statePrisons: 10463, federalPrisons: 1064, localJails: 6182, tribalJails: 6, youth: 504, involuntaryCommitment: 202, confined: 18421, probation: 15964, parole: 5203, population: 3194176 },
      { id: "NH", name: "New Hampshire", statePrisons: 2115, federalPrisons: 382, localJails: 1195, tribalJails: 0, youth: 33, involuntaryCommitment: 35, confined: 3760, probation: 2783, parole: 1439, population: 1402054 },
      { id: "NJ", name: "New Jersey", statePrisons: 11675, federalPrisons: 2088, localJails: 8151, tribalJails: 0, youth: 432, involuntaryCommitment: 856, confined: 23202, probation: 27300, parole: 14819, population: 9290841 },
      { id: "NM", name: "New Mexico", statePrisons: 5586, federalPrisons: 1907, localJails: 4443, tribalJails: 136, youth: 222, involuntaryCommitment: 88, confined: 12382, probation: 16521, parole: 2125, population: 2114371 },
      { id: "NY", name: "New York", statePrisons: 32583, federalPrisons: 7629, localJails: 13488, tribalJails: 0, youth: 1119, involuntaryCommitment: 1146, confined: 55965, probation: 63769, parole: 22958, population: 19571216 },
      { id: "NC", name: "North Carolina", statePrisons: 30685, federalPrisons: 7669, localJails: 15106, tribalJails: 44, youth: 573, involuntaryCommitment: 250, confined: 54327, probation: 58184, parole: 9663, population: 10835491 },
      { id: "ND", name: "North Dakota", statePrisons: 1899, federalPrisons: 863, localJails: 1222, tribalJails: 153, youth: 42, involuntaryCommitment: 41, confined: 4220, probation: 5780, parole: 724, population: 783926 },
      { id: "OH", name: "Ohio", statePrisons: 46530, federalPrisons: 4899, localJails: 14508, tribalJails: 0, youth: 1824, involuntaryCommitment: 1104, confined: 68865, probation: 186434, parole: 15705, population: 11785935 },
      { id: "OK", name: "Oklahoma", statePrisons: 22283, federalPrisons: 3815, localJails: 8909, tribalJails: 19, youth: 270, involuntaryCommitment: 302, confined: 35598, probation: 50135, parole: 2220, population: 4053824 },
      { id: "OR", name: "Oregon", statePrisons: 12316, federalPrisons: 1225, localJails: 4396, tribalJails: 0, youth: 603, involuntaryCommitment: 914, confined: 19454, probation: 17868, parole: 9651, population: 4233358 },
      { id: "PA", name: "Pennsylvania", statePrisons: 38860, federalPrisons: 5320, localJails: 21121, tribalJails: 0, youth: 1122, involuntaryCommitment: 416, confined: 66839, probation: 131139, parole: 70360, population: 12961683 },
      { id: "RI", name: "Rhode Island", statePrisons: 2519, federalPrisons: 281, localJails: 0, tribalJails: 0, youth: 99, involuntaryCommitment: 54, confined: 2953, probation: 16286, parole: 362, population: 1095962 },
      { id: "SC", name: "South Carolina", statePrisons: 16453, federalPrisons: 3152, localJails: 10053, tribalJails: 0, youth: 618, involuntaryCommitment: 473, confined: 30749, probation: 35473, parole: 3126, population: 5373555 },
      { id: "SD", name: "South Dakota", statePrisons: 3764, federalPrisons: 1526, localJails: 2359, tribalJails: 350, youth: 138, involuntaryCommitment: 37, confined: 8174, probation: 5478, parole: 3231, population: 919318 },
      { id: "TN", name: "Tennessee", statePrisons: 24408, federalPrisons: 6003, localJails: 20792, tribalJails: 0, youth: 309, involuntaryCommitment: 138, confined: 51650, probation: 103926, parole: 11684, population: 7126489 },
      { id: "TX", name: "Texas", statePrisons: 149264, federalPrisons: 22848, localJails: 71331, tribalJails: 0, youth: 2955, involuntaryCommitment: 1889, confined: 248287, probation: 367156, parole: 93613, population: 30503301 },
      { id: "UT", name: "Utah", statePrisons: 6402, federalPrisons: 1124, localJails: 4544, tribalJails: 0, youth: 255, involuntaryCommitment: 133, confined: 12458, probation: 14919, parole: 3431, population: 3417734 },
      { id: "VT", name: "Vermont", statePrisons: 1334, federalPrisons: 181, localJails: 0, tribalJails: 0, youth: 6, involuntaryCommitment: 4, confined: 1525, probation: 3330, parole: 696, population: 647464 },
      { id: "VA", name: "Virginia", statePrisons: 27442, federalPrisons: 3975, localJails: 15263, tribalJails: 0, youth: 879, involuntaryCommitment: 1557, confined: 49116, probation: 71666, parole: 1506, population: 8715698 },
      { id: "WA", name: "Washington", statePrisons: 14441, federalPrisons: 2148, localJails: 6999, tribalJails: 358, youth: 543, involuntaryCommitment: 740, confined: 25229, probation: 72654, parole: 9406, population: 7812880 },
      { id: "WV", name: "West Virginia", statePrisons: 5800, federalPrisons: 1285, localJails: 2758, tribalJails: 0, youth: 414, involuntaryCommitment: 84, confined: 10341, probation: 4101, parole: 3831, population: 1770071 },
      { id: "WI", name: "Wisconsin", statePrisons: 22418, federalPrisons: 1606, localJails: 9215, tribalJails: 38, youth: 399, involuntaryCommitment: 721, confined: 34397, probation: 38656, parole: 20976, population: 5910955 },
      { id: "WY", name: "Wyoming", statePrisons: 2212, federalPrisons: 522, localJails: 883, tribalJails: 31, youth: 87, involuntaryCommitment: 57, confined: 3792, probation: 5116, parole: 791, population: 584057 },
      ]
    }
  },

  /* ---------- Dynamic simulation: year-by-year stock-flow model ---------- */

  dynamics: {
    T: 2.5,
    A: 472300,
    newShare: 0.70,
    baseReturnRate: 0.30,
    prisonStock0: 1200000,
    jailStock0: 700000,
    simYears: 20,
    postLaborMaxNewCommitmentCut: 0.30,
    scientificMaxReturnRateCut: 0.20,
    surveillanceMaxReturnRateAdd: 0.15,
    aiMaxMultiplier: 1.6,
    notes: [
      "Starts at today's confined population: 1,200,000 in state and federal prisons + 700,000 in local jails = 1,900,000. Year 0 is today; the model then runs 20 annual steps.",
      "Prison stock: next year's stock = this year's stock + new commitments + returns - exits (this year's stock / 2.5-year average stay).",
      "New commitments = 472,300 annual admissions x 70% new court commitments x (1 - policy reform) x (1 - post-labor cut).",
      "Returns = prior-year exits x base return rate (30%), adjusted down by scientific progress (up to -20%) and up by surveillance expansion (up to +15%); AI levers reduce returns by reach x effect.",
      "Jail (pretrial) stock responds immediately: 700,000 x (1 - pretrial reduction).",
      "Forces ramp linearly from 0 today to full stated adoption over the 20-year horizon. AI acceleration scales AI lever reach and effect from 1.0x to 1.6x.",
      "Doing-nothing baseline for comparisons (no AI levers, no policy reform, no macro shifts): 1,880,823 people confined after 20 years.",
      "All outputs are illustrative scenario arithmetic from stated assumptions - not a forecast."
    ]
  },

  // Named 20-year scenarios. `use` selects the AI-lever strength (low | central | high) from the `levers` data.
  macroScenarios: [
    {
      id: "statusquo",
      label: "Status quo",
      description: "Current incentives continue: low AI adoption as usual, no new policy, no macro shift, and modest surveillance expansion.",
      use: "low",
      aiAcceleration: 0, postLaborAdoption: 0, scientificProgress: 0, surveillanceExpansion: 0.25, policy: 0
    },
    {
      id: "reform",
      label: "Reform + AI (the agenda)",
      description: "Central AI levers, 12% policy reform, and modest tailwinds: AI acceleration 40%, post-labor 10%, scientific 20%, surveillance 10%.",
      use: "central",
      aiAcceleration: 0.4, postLaborAdoption: 0.1, scientificProgress: 0.2, surveillanceExpansion: 0.1, policy: 12
    },
    {
      id: "transform",
      label: "Transform (10-year)",
      description: "High AI levers, 30% policy reform, and strong tailwinds: AI acceleration 80%, post-labor 50%, scientific 50%, surveillance 5%.",
      use: "high",
      aiAcceleration: 0.8, postLaborAdoption: 0.5, scientificProgress: 0.5, surveillanceExpansion: 0.05, policy: 30
    },
    {
      id: "postlabor",
      label: "Post-labor breakthrough",
      description: "Money abundance decouples survival from wage labor (90% adoption), with central AI levers, 10% policy reform, AI acceleration 20%, scientific 30%, and surveillance 10%.",
      use: "central",
      aiAcceleration: 0.2, postLaborAdoption: 0.9, scientificProgress: 0.3, surveillanceExpansion: 0.1, policy: 10
    },
    {
      id: "surveillance",
      label: "Surveillance trap",
      description: "Efficiency AI hardens the system (80% surveillance expansion) with central AI levers, no new policy, no economic shift, AI acceleration 30%, and scientific 10%.",
      use: "central",
      aiAcceleration: 0.3, postLaborAdoption: 0, scientificProgress: 0.1, surveillanceExpansion: 0.8, policy: 0
    }
  ],

  /* ---------- Proposal: what to focus on first ---------- */

  proposalPriorities: [
    {
      rank: 1,
      title: "Set a decarceration test for every AI purchase",
      what: "Before any jail or prison buys AI, require a written answer: does this reduce people confined and harm, or just make confinement cheaper and harder to see? Ban purchases that fail.",
      metric: "Number of AI contracts with a decarceration test attached; dollars shifted from surveillance to exit-building tools.",
      target: "100% of new justice-AI contracts pass the test within 24 months.",
      why: "The surveillance trap is the default path. Without this rule, every technical gain gets absorbed into watching people instead of freeing them.",
      confidence: "high",
    },
    {
      rank: 2,
      title: "Push record clearance and public defense first",
      what: "Fund AI that clears old records and expands public-defender capacity — the two levers with the clearest path to direct exits. Keep a human verifying every filing.",
      metric: "Records cleared per year; public-defender cases handled with AI support; time saved per case.",
      target: "Tens of thousands of records cleared per year in adopting states within 3–5 years.",
      why: "These are the fastest measurable exits and rebalance capacity toward the side that protects liberty.",
      confidence: "medium",
    },
    {
      rank: 3,
      title: "Test post-labor economics as the baseline mover",
      what: "Pilot policies that decouple survival from wage labor — unconditional cash, universal benefits, housing guarantees — and measure whether confinement falls when people no longer need money to avoid jail.",
      metric: "Change in confined population where economic-support pilots run vs. similar areas without them; reduction in bail-inability and technical-violation admissions.",
      target: "A measurable drop in admissions tied to economic need within 5 years in pilot jurisdictions.",
      why: "Money abundance is the only force that moves the baseline itself — it can remove far more people than AI alone ever could.",
      confidence: "speculative",
    },
    {
      rank: 4,
      title: "Run AI tutoring inside correctional education, teacher-led",
      what: "Pilot adaptive tutoring for literacy, math, and GED where teachers are scarce. Teachers stay in charge; learning gains are independently evaluated.",
      metric: "Literacy/math gains; GED pass rates; post-release employment; independent evaluation results (including null results).",
      target: "Three or more independent evaluations published by 2030 matching or exceeding RAND's 13-point recidivism reduction.",
      why: "Correctional education has the strongest existing evidence base (43% lower odds of recidivating); AI can expand access without displacing teachers.",
      confidence: "medium",
    },
    {
      rank: 5,
      title: "Refuse the eight red lines, absolutely",
      what: "Never build, buy, pilot, or export: future-criminal prediction, autonomous liberty decisions, always-on cell/family surveillance, AI-driven discipline, social scoring, carceral optimization without decarceration, unreviewed replacement of professionals, or surveillance AI sold to overcrowded systems.",
      metric: "Number of red-line systems blocked or retired; number of jurisdictions with red-line procurement bans.",
      target: "At least three jurisdictions ban criminal-risk prediction from biometrics/personality within 24 months.",
      why: "These uses invert the mission — they make confinement smarter and more permanent, not smaller.",
      confidence: "high",
    },
  ],

  /* ---------- Plain-language glossary ---------- */

  glossary: [
    { term: "Confined population", plain: "The number of people locked up in prisons and jails on a typical day — about 1.9 million in the U.S." },
    { term: "Baseline", plain: "The starting number we compare everything against. Right now that's about 1.9 million people confined." },
    { term: "Doing-nothing baseline", plain: "The 20-year path with no new AI levers, no policy reform, and no macro shifts: about 1.88 million people confined after 20 years, starting from 1.9 million today." },
    { term: "Returns", plain: "People who get locked up again after being released." },
    { term: "Recidivism", plain: "A measure of how often people come back to the justice system after release. It's usually counted as 'rearrest,' which tracks policing more than actual harm." },
    { term: "Pretrial detention", plain: "People held in jail before their trial, often because they can't afford bail — about 465,000 people." },
    { term: "Average stay", plain: "How long a typical admission lasts — used here as 2.5 years for prison. Shorter stays mean the population turns over faster." },
    { term: "AI levers", plain: "Specific ways AI could directly help free people: record clearance, reentry help, correctional tutoring, and reducing unnecessary pretrial detention." },
    { term: "AI acceleration", plain: "How far those AI levers scale up over the 20-year horizon — from 1.0× at 0% to 1.6× at 100%." },
    { term: "Policy reform", plain: "Changes to laws and rules — sentencing, parole, diversion, bail — that reduce who gets locked up and for how long. This is the biggest driver of change." },
    { term: "Post-labor economics", plain: "A future where income, housing, health care, and basics are not tied to having a job. If survival no longer depends on wages, fewer people end up jailed for poverty-related reasons." },
    { term: "Surveillance trap", plain: "When technology makes it cheaper and easier to watch and control people in prison, which makes the system bigger and harder to shrink — the opposite of what we want." },
    { term: "Stock-flow model", plain: "A year-by-year calculator: next year's confined population = this year's population + new people locked up + people returning − people released." },
  ],

  /* ---------- Roadmap ---------- */

  roadmap: [
    {
      phase: "Days 0–30",
      title: "Get the insider view and pick the wedge",
      items: [
        "Use the field guide (docs/03-field-guide.md) to run confidential, consent-based conversations with the person working inside: what programs exist, what data is kept, where people get stuck at release.",
        "Choose the flagship: record clearance (fastest measurable exits) unless local law makes it unattractive — then reentry navigation or jail-use data.",
        "Recruit one legal aid / defender partner and one data partner; agree on data ethics and public-interest ownership.",
        "List existing tools and contracts to avoid duplicating work; check what the state already publishes."
      ]
    },
    {
      phase: "Days 31–90",
      title: "Build the evidence base and the prototype",
      items: [
        "Encode eligibility rules or benefit rules as an open, versioned rulebook with citations.",
        "Build a thin prototype on synthetic or consented cases; measure accuracy before measuring scale.",
        "Set up source-linked outputs, human-verification workflow, audit logging, and a red-team review.",
        "Pre-register the evaluation: what will count as success, and what will make you stop."
      ]
    },
    {
      phase: "Months 4–6",
      title: "Pilot in one jurisdiction",
      items: [
        "Launch with a small caseload or single facility; keep a human in the loop on every consequential output.",
        "Publish a public dashboard of throughput and errors; report disparities from day one.",
        "Start the policy ask: a decarceration test for procurement, automatic record clearance, open jail data."
      ]
    },
    {
      phase: "Months 7–12",
      title: "Prove, publish, scale — or kill",
      items: [
        "Independent evaluation of outcomes: records cleared, pretrial days reduced, reincarceration, learning gains.",
        "Publish results including null and negative findings; open-source the rulebook and tooling.",
        "Scale to a second jurisdiction only if the first shows population-level benefit and no widening disparities.",
        "Push one red-line rule into state or county procurement (ban criminal-risk prediction from personality/biometrics)."
      ]
    }
  ],

  /* ---------- Field kit (condensed — full guide in docs/03-field-guide.md) ---------- */

  fieldKit: {
    unlock: [
      "Ground truth on what daily life and programs are actually like — not what the org chart says.",
      "Which decisions are bottlenecks: release timing, IDs, medication, program waitlists, phone/tablet access, mail rules.",
      "Aggregate counts and flows the agency already keeps (and what it refuses to publish).",
      "A safe route to a pilot site, participants, and staff feedback.",
      "A reality check on vendor claims and on our own assumptions."
    ],
    askFor: [
      { item: "Population & flow counts", detail: "Average daily population, admissions, releases, returns within 12/36 months, pretrial vs sentenced, lengths of stay — aggregate, de-identified." },
      { item: "Program capacity", detail: "Which education, treatment, and job programs exist; slots vs. waitlists; who is eligible but excluded; teacher/staff vacancies." },
      { item: "Technology access", detail: "Tablets, kiosks, phones, wifi, library hours, costs to families, mail and visit rules." },
      { item: "Release process", detail: "Walk through the last 30 days: ID, benefits, medication, housing, court dates, transportation — where do people fall through?" },
      { item: "Documents & schedules", detail: "Public policies, handbooks, vendor contracts, budget lines, grievance procedures, schedules of inspections." },
      { item: "Conditions & events", detail: "Use of force, solitary, suicide/overdose deaths, grievances, mail-scanning flags — aggregate and already reported to oversight bodies where possible." }
    ],
    doNot: [
      "Do not ask for names, case files, or identifying details of incarcerated people.",
      "Do not ask anyone to record, film, or surveil incarcerated people or coworkers.",
      "Do not ask staff to take documents or break confidentiality or facility rules.",
      "Do not promise anyone release, benefits, money, or special treatment.",
      "Do not publish anything that could get an insider or a prisoner disciplined or harmed."
    ],
    ethics: [
      "Informed consent and plain-language explanation at every step; people can stop anytime.",
      "Trauma-informed and non-extractive: compensate time where permitted, credit contributors, and return findings to the community.",
      "Data minimization and secure storage; aggregate reporting thresholds; IRB review before publishing human-subjects research.",
      "Review findings with incarcerated people and families before publishing — they should not be surprised by the story.",
      "Assume any data you collect could be subpoenaed; collect less, anonymize early."
    ]
  },

  /* ---------- Brief builder: "Make the case" ---------- */

  brief: {
    audiences: [
      {
        id: "legislator",
        label: "Legislator / county official",
        forLine: "a legislator or county official",
        headline: "AI alone won’t shrink your prison population. These choices can.",
        deck: "Correctional education, record clearance, and a better defense-side pretrial process are measurable exits. AI makes them cheaper and faster — but only if policy opens the door.",
        askLabel: "What to do",
        asks: [
          { title: "Fund exits, not surveillance.", text: "Put money into education, reentry navigation, record clearance, and defense capacity. Add a decarceration test to every new justice AI purchase." },
          { title: "Make record clearance automatic.", text: "After a sentence is completed, check eligibility automatically, with a human verifying before filing. Publish the eligibility rules so counties can reuse them." },
          { title: "Ask for the counts.", text: "Require aggregate reporting on jail population, pretrial detention, program waitlists, and returns within 36 months. No names, no case files." }
        ],
        question: "Which part of this budget actually reduces the number of people confined — and how will we know within 12 months?",
        stats: ["confined", "ai_ceiling", "reform", "cost"]
      },
      {
        id: "journalist",
        label: "Journalist / editor",
        forLine: "a journalist or editor",
        headline: "The AI-prison story everyone is missing: the exits, not the cell.",
        deck: "Nearly two million people are confined in the U.S. AI can clear records, teach, and untangle reentry paperwork. It is also being sold as a way to watch and score people. These numbers separate the two.",
        askLabel: "What to ask",
        asks: [
          { title: "Ask vendors for the error rate.", text: "Any claim about accuracy, bias, or savings needs an independent audit, a disparity report, and a way for a person to appeal." },
          { title: "Count people, not press releases.", text: "The test for any pilot: did fewer people stay confined, and did disparities shrink? Arrest counts alone do not answer that." },
          { title: "Follow the exits.", text: "The strongest story is a person who gets out and stays out: a cleared record, a GED, an ID, a bed at release. That is where the data lives." }
        ],
        question: "Does this tool open an exit from confinement, or does it help the system watch people better?",
        stats: ["confined", "ai_ceiling", "rearrest", "education"]
      },
      {
        id: "funder",
        label: "Funder / philanthropist",
        forLine: "a funder or philanthropic partner",
        headline: "Fund the exits. They cost less than the cell — and the evidence is already here.",
        deck: "Corrections spending runs about $115.8B a year. The direct AI levers are small on their own. Paired with policy reform, they help move about 289,000 people out of confinement. Your money goes furthest on open rules, a real partner with a caseload, and independent evaluation.",
        askLabel: "What to fund",
        asks: [
          { title: "Back the flagship first.", text: "Record clearance at scale is the fastest, most measurable exit: an open rulebook, a legal aid partner, and a public count of records cleared." },
          { title: "Pay for evaluation, not just prototypes.", text: "Build pre-registered evaluation into every grant. Publish null and negative results. Reward teams that show fewer people confined." },
          { title: "Own the public goods.", text: "Fund open, versioned eligibility and benefit rules that any county can reuse. Public law should not sit behind a proprietary lock." }
        ],
        question: "What would have to be true in 12 months for this grant to count as a success — and what would make us stop funding it?",
        stats: ["cost", "reform", "transform", "ai_ceiling"]
      },
      {
        id: "insider",
        label: "Facility or agency leader",
        forLine: "a facility or agency leader",
        headline: "Better exits make your facility safer, your budget steadier, and your data stronger.",
        deck: "You see the bottlenecks before anyone else: IDs, medication, waitlists, release timing. An AI tutor or a reentry navigator can widen the exit. It works only if it never becomes a surveillance tool and staff stay in charge.",
        askLabel: "What to try first",
        asks: [
          { title: "Start with one bottleneck.", text: "Pick one place where people get stuck at release — an ID, benefits, a bed, a court date — and run a 90-day test with a human on every consequential step." },
          { title: "Keep learning data out of discipline.", text: "Put it in writing: no use of education or health data for discipline, classification, or enforcement. No new cell surveillance." },
          { title: "Publish aggregate results.", text: "Counts of enrollment, waitlists, release delays, and returns within 12 and 36 months. Publish the null results too." }
        ],
        question: "Where do people actually get stuck in the last 30 days before release — and what would it take to fix that one step?",
        stats: ["confined", "education", "rearrest", "pretrial"]
      }
    ],

    focuses: [
      {
        id: "all",
        label: "All four AI levers",
        note: "Education, reentry navigation, record clearance, and pretrial reduction together reach about 60,800 people at central assumptions with no policy change — under 4% of the confined population.",
        step: "Fund the levers as a set. Each one is small alone, and the exits reinforce each other."
      },
      {
        id: "education",
        label: "Correctional education",
        note: "Best evidence base: people who receive correctional education have 43% lower odds of returning to prison and a 13 percentage-point lower recidivism risk (RAND meta-analysis).",
        step: "Run an AI tutoring pilot inside one facility, with teachers in charge and an independent evaluation."
      },
      {
        id: "reentry",
        label: "Reentry navigation",
        note: "Most returns happen within three years, and much of the failure is administrative: a missing ID, a missed appointment, no bed at release.",
        step: "Build a voice- and text-first navigator that works on basic phones and kiosks, with a human caseworker on call."
      },
      {
        id: "records",
        label: "Record clearance",
        note: "Removing old records lifts employment and housing barriers. Clear My Record-style tools show eligibility review can be automated at scale.",
        step: "Encode state eligibility rules as an open rulebook, then draft filings with human verification."
      },
      {
        id: "pretrial",
        label: "Pretrial reduction",
        note: "465,000 people are held pretrial and not convicted. Median felony bail is about eight months’ income for the typical person in jail.",
        step: "Give defenders AI capacity, open the jail-use data, and cut unnecessary pretrial detention."
      },
      {
        id: "prevention",
        label: "Prevention first",
        note: "The strongest evidence is in changing conditions: early childhood, home visiting, lead removal, youth jobs, housing, and crisis care. None of it needs a risk score.",
        step: "Fund prevention that changes conditions, not person-level predictions."
      }
    ],

    facts: {
      confined: { value: "1,900,000", text: "people are confined in the U.S. on a typical day", source: "pie2026" },
      pretrial: { value: "465,000", text: "are held pretrial, not convicted — often because they cannot afford bail", source: "pie2026" },
      rearrest: { value: "82%", text: "of people released from state prison are rearrested within 10 years", source: "pie2026" },
      education: { value: "−13 pp", text: "lower recidivism risk for people who receive correctional education", source: "rand" },
      cost: { value: "$115.8B", text: "spent on corrections each year — about $61,000 per person confined, on average", source: "money2026" },
      ai_ceiling: { value: "<7%", text: "is the ceiling for AI alone: 17,000–129,000 fewer people confined at full reach and effect", source: "model" },
      reform: { value: "−289,000", text: "people (−15.2%) under Reform + AI; AI’s direct share is about a fifth", source: "model" },
      transform: { value: "−699,000", text: "people (−36.8%) on a ten-year path: 30% policy reform plus high AI", source: "model" }
    },

    redLines: [
      "No “future criminal” prediction from faces, voices, bodies, emotions, or personality.",
      "No autonomous arrest, bail, sentencing, parole, or discipline decisions without a named human, written reasons, and an appeal.",
      "No AI-driven discipline, solitary assignment, or loss of good time.",
      "No always-on cell, shower, or family surveillance."
    ],

    disclaimer: "Illustrative scenario arithmetic from stated assumptions — not a forecast. Not legal advice."
  }
};

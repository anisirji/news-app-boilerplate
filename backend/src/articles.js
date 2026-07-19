// Hardcoded "news database" so the demo works without any external news API.
// Kept in memory to keep the teaching example focused on auth + LLM search.

export const ARTICLES = [
  {
    id: "a1",
    title: "Scientists observe strange behavior in a distant black hole",
    summary:
      "A team of astronomers has recorded unusual X-ray flares from a supermassive black hole 300 million light-years away, hinting at accretion physics we don't yet understand.",
    category: "science",
    publishedAt: "2026-07-18",
  },
  {
    id: "a2",
    title: "New open-source LLM matches GPT-4 on coding benchmarks",
    summary:
      "A community-trained 70B parameter model has posted competitive results on HumanEval and SWE-bench, reigniting the debate over closed vs open frontier models.",
    category: "technology",
    publishedAt: "2026-07-17",
  },
  {
    id: "a3",
    title: "Global chip supply tightens as demand for AI accelerators surges",
    summary:
      "Foundries report multi-quarter backlogs for advanced GPUs, pushing hyperscalers to accelerate custom silicon roadmaps.",
    category: "business",
    publishedAt: "2026-07-16",
  },
  {
    id: "a4",
    title: "City council approves expansion of downtown bike lane network",
    summary:
      "The proposal adds 40km of protected lanes over three years, funded by a mix of federal grants and parking-revenue reallocation.",
    category: "local",
    publishedAt: "2026-07-15",
  },
  {
    id: "a5",
    title: "Underdog side wins domestic cup final in penalty shootout",
    summary:
      "A second-tier club defeated the reigning champions after 120 goalless minutes, sealing the trophy 5-4 on spot kicks.",
    category: "sports",
    publishedAt: "2026-07-14",
  },
  {
    id: "a6",
    title: "Researchers publish first draft of a universal flu vaccine",
    summary:
      "Early trials show broad protection across influenza strains, though large-scale efficacy data is still 18-24 months away.",
    category: "health",
    publishedAt: "2026-07-13",
  },
  {
    id: "a7",
    title: "Startup raises $50M to build small nuclear reactors for data centers",
    summary:
      "The company plans modular reactors designed to power a single hyperscale campus, betting on regulatory tailwinds for advanced fission.",
    category: "business",
    publishedAt: "2026-07-12",
  },
  {
    id: "a8",
    title: "Museum unveils newly restored Renaissance fresco",
    summary:
      "After a decade of painstaking cleaning, the 500-year-old ceiling piece is on public view for the first time since the 1970s.",
    category: "culture",
    publishedAt: "2026-07-11",
  },
];

export interface Source { id: string; t: string; url: string; fact: string; seen: "opened" | "search" }
export const SOURCES: Source[] = [
  { id: "S1", t: "The Business Standard: Why Bangladesh's farmers do not benefit much from smart farming (2026)", url: "https://www.tbsnews.net/node/1396961", fact: "Farmers typically receive only 26 to 40% of the final retail price of vegetables. 25 to 30% of vegetables are lost after harvest.", seen: "opened" },
  { id: "S2", t: "The Business Standard: Fixing the broken chain that keeps farmers poor (2025)", url: "https://www.tbsnews.net/node/1263611", fact: "A national study estimated that 34% of farm produce is lost before it reaches a consumer.", seen: "opened" },
  { id: "S3", t: "The Financial Express: Why Bangladesh's farmers lose while city consumers pay more (2026)", url: "https://thefinancialexpress.com.bd/trade/why-bangladeshs-farmers-lose-while-city-consumers-pay-more", fact: "Describes the dadon advance as an informal credit trap, and says farmers lack real-time price information.", seen: "opened" },
  { id: "S4", t: "Frontiers in Public Health: pesticide use among potato farmers in Bangladesh (2024)", url: "https://www.frontiersin.org/journals/public-health/articles/10.3389/fpubh.2024.1408096/full", fact: "Farmers learned about pesticides from fellow farmers (83.2%), pesticide dealers (46.3%) and agriculture staff (31.1%).", seen: "opened" },
  { id: "S5", t: "Asian Development Policy Review: smallholder access to formal credit (2019)", url: "https://ideas.repec.org/a/asi/adprev/v7y2019i3p162-170id236.html", fact: "More than half of the respondents had no access to formal credit.", seen: "opened" },
  { id: "S6", t: "CGIAR: Bridging the smallholder finance gap, with WeGro in Bangladesh", url: "https://www.cgiar.org/news-events/news/bridging-the-smallholder-finance-gap-collaborative-research-with-wegro-in-bangladesh", fact: "Farmers lack access to collateral, and bank staff tend to know less about farm risks.", seen: "opened" },
  { id: "S7", t: "Review of Development Economics: pesticide traders and farmers' benefit (2023)", url: "https://ideas.repec.org/a/bla/rdevec/v27y2023i4p2248-2270.html", fact: "Studied 379 farmers in Bangladesh. Input traders often stand in for public extension agents.", seen: "opened" },
  { id: "S8", t: "iFarmer: About", url: "https://www.ifarmer.asia/about", fact: "Company-reported: over 310,000 farmers in 42 districts, linking finance, inputs and markets.", seen: "opened" },
  { id: "S9", t: "ADB: Dysfunctional horticulture value chains, the case of Bangladesh", url: "https://www.adb.org/publications/dysfunctional-horticulture-value-chains-bangladesh", fact: "Notes the farmers' low share of the consumer price, price swings and high postharvest losses.", seen: "opened" },
  { id: "S10", t: "arXiv 2203.10382: end-users' values in agriculture apps, Bangladeshi female farmers", url: "https://arxiv.org/abs/2203.10382", fact: "Argues that agriculture apps should reflect the values of the women farmers who use them.", seen: "opened" },
  { id: "S11", t: "Jurnal Komunikasi: agro-based mobile apps in Chandpura village, Barisal (2023)", url: "https://ejournals.ukm.my/mjc/article/view/66068", fact: "Device and internet access, digital knowledge, ease of use and a support network shaped whether farmers used apps.", seen: "search" },
  { id: "S12", t: "Social Sciences and Humanities Open: smartphone knowledge among farmers (2024)", url: "https://doaj.org/article/2249ae0f8e674c8090ccf501c904f137", fact: "56% of surveyed farmers had low knowledge of using smartphones in agriculture, and 3% had high knowledge.", seen: "search" },
  { id: "S13", t: "Waiting days on vegetables, 330 farmers in eleven districts (2018)", url: "https://ageconsearch.umn.edu/record/350333", fact: "Half of the farmers harvested brinjal 0 to 2 days after spraying.", seen: "search" },
  { id: "S14", t: "Plantwise blog: Teaching an app to help farmers (2020)", url: "https://blog.plantwise.org/2020/06/19/teaching-an-app-to-help-farmers/", fact: "In an early check with 900 photos, Plantix returned the correct diagnosis in more than 51% of cases.", seen: "search" },
  { id: "S15", t: "Discover Public Health: vegetable farmers in Manikganj (2026)", url: "https://link.springer.com/article/10.1186/s12982-026-03474-w", fact: "Growers depend largely on commercial pesticide sellers for advice.", seen: "search" },
];
export const GAP = "Existing tools answer one question at a time: what is this disease, what is the price, who lends. Nobody shows a small farmer, in one place and in taka, which choice leaves the most money in hand while it is still safe to sell. KhetHaat can, because its diagnosis, waiting days, market costs and buyers share one set of records.";
export const PROBLEMS5: [string, string, string, string][] = [
  ["1", "Low share of the final price", "Vegetable farmers with small lots. They receive about 26 to 40% of the retail price.", "S1, S9"],
  ["2", "Crop lost after harvest", "Growers of brinjal, tomato and other fast-spoiling crops. Estimates run from 25 to 34%.", "S1, S2"],
  ["3", "Advice from sellers, not officers", "Farmers far from an extension office. Dealers inform more farmers than agriculture staff do.", "S4, S7, S15"],
  ["4", "No formal credit, so dadon", "Farmers without land papers or records. More than half in one survey had no formal credit.", "S3, S5, S6"],
  ["5", "Selling too soon after spraying", "Farmers' families and buyers. It is also a reason to be refused by better buyers.", "S13 (search summary)"],
];
export const DECISIONS6: [string, string, string, string][] = [
  ["Many farmers have little practice with smartphone tools (S11, S12)", "One box for a plain sentence, four one-tap examples, voice typing and read aloud", "/app", "My farm, Ask"],
  ["Farmers think in taka and are cheated on weight and price (S1, S3)", "The haat scale: every choice is weighed against what usually happens", "/app", "My farm, Ask"],
  ["Advice often comes from people selling the product (S4, S15)", "An officer checks every choice, and we never name an amount to spray", "/admin", "Officer desk"],
  ["Farmers sell soon after spraying (S13)", "Unsafe sprays are locked with the reason, and a safe date goes on the calendar", "/app?tab=calendar", "Calendar"],
  ["The highest market price is not the best price after travel and spoiling (S1, S2)", "Prices are ranked by what is left per kg, with the lost part shown in yellow", "/app?tab=prices", "Prices and buyers"],
  ["No records and no collateral means no bank loan (S5, S6)", "The cost book fills the loan checklist, and the dadon calculator shows the hidden cost", "/app?tab=loan", "Loan"],
];

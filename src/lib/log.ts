export const MUST: [string, string, string, string][] = [
  ["1", "Haat scale: ask in plain words, get choices weighed in taka (signature)", "/app", "Problems 1, 3, 5"], ["2", "Crop problem diagnosis with waiting-day lock", "/app?ask=My%20potato%20leaves%20have%20dark%20wet%20patches", "Problems 3, 5"], ["3", "Planting calendar and dated steps", "/app?tab=calendar", "Problem 2"],
  ["4", "Cost and sales book with break-even price", "/app?tab=costs", "Problems 1, 4"], ["5", "Market prices after travel, fee and spoiling, with buyer matching", "/app?tab=prices", "Problems 1, 2"], ["6", "Loan readiness checklist and loan comparison", "/app?tab=loan", "Problem 4"],
];
export const SHOULD: [string, string, string, string][] = [
  ["1", "Search and filters over requests, offers and knowledge", "/admin?tab=records", ""], ["2", "Notification centre for every role (bell in the header)", "/app", ""], ["3", "Numbers calculated from app data", "/admin?tab=numbers", ""], ["4", "Timeline of approved work", "/app?tab=calendar", ""],
  ["5", "Message drafts that need your approval", "/app?tab=messages", ""], ["6", "Alerts with the reason shown", "/admin?tab=alerts", ""], ["7", "What-if sliders under every answer", "/app?ask=I%20want%20to%20sell%20400%20kg%20brinjal", ""], ["8", "CSV and JSON export, printable report", "/audit", ""],
];
export const CAN: [string, string, string, string][] = [
  ["1", "Dadon calculator: the hidden cost of a trader's advance", "/app?tab=loan", "Live"], ["2", "Sell together with neighbours to reach a buyer's minimum", "/app?tab=prices", "Live"], ["3", "Read the answer aloud", "/app", "Live"], ["4", "Voice typing, where the browser supports it", "/app", "Live"],
  ["5", "Farmers share prices, odd ones are checked", "/app?tab=prices", "Live"], ["6", "Save dates to a phone calendar file", "/app?tab=calendar", "Live"], ["7", "Printable farm summary for a lender", "/app?tab=loan", "Live"], ["8", "Photo of the sick plant for the officer (the simulated AI does not read it)", "/app", "Live"], ["9", "Map of current problems, with a warning to farmers nearby who grow the same crop", "/admin?tab=alerts", "Live"],
];
export const DECISIONS: [string, string][] = [
  ["Folder and project name", "The message left [PROJECT] open. The empty repository prepared for today, ztl-r3, was used for the folder, GitHub and Vercel."],
  ["Country", "The challenge names none, so the product is set in Bangladesh, with sources from there."],
  ["Three portals", "The challenge asks for farmers, extension officers and buyers. A buyer desk and /demo-buyer were added to the default two roles."],
  ["No spray amounts", "A wrong dose can hurt people. The app names a treatment type and leaves the amount to the officer and the label."],
  ["Taka in hand as the main measure", "Farmers compare money, not scores. The score is kept under “Why this?”."],
  ["Demo values", "Prices, yields, costs and waiting days are plausible demo numbers, not official data. Market, buyer and lender names are fictional."],
  ["Winter season", "Planting records cover September to February. For other months the app says “Not sure”."],
  ["Emergency number", "999 is the national emergency number in Bangladesh. It is the only real contact in the app."],
  ["Role by address", "Opening /admin, /buyer or /app puts the visitor in that role at once. This is a demo choice, not security."],
  ["Bangla coverage", "Navigation, the workflow, buttons, forms, messages and errors are in Bangla. Long documents, slides and saved log reasons are in English with a Bangla summary where asked."],
];
export const LIMITS = ["The AI is simulated. It knows 8 crops and 13 problems, and it reads by word lists, so unusual wording can fail.", "The AI cannot read photos. Only the officer sees them, and a real diagnosis needs a person in the field.", "Data stays in one browser. A farmer and an officer on two phones cannot see each other's work yet.", "Demo prices do not follow real markets.", "Voice typing and Bangla speech depend on the browser and phone.", "No interviews were held. User needs come from the listed sources and are marked as assumptions where no source exists."];
export const TESTS: [string, string][] = [
  ["Reading 34 varied sentences in English, Bangla and Banglish", "Pass"], ["Empty, gibberish, unknown crop, wrong season", "Pass"], ["Danger to a person, in both languages", "Pass"], ["Spray locked when selling too soon", "Pass"], ["Demo farm not used when the text describes someone else", "Pass"],
  ["Submit, duplicate, too long, empty", "Pass"], ["Approve, approve twice, reject, undo, override without a reason", "Pass"], ["Approval writes one log line, two notifications and tasks", "Pass"], ["Export, damaged storage, permanent delete", "Pass"],
  ["Browser: English workflow at 1280 px, Bangla at 390 px", "Pass"], ["Browser: sale from farmer to officer to buyer to payment", "Pass"], ["Browser: error cases and own farm at 390 px", "Pass"], ["Tests with real farmers", "Not done"],
];
export const CYCLES: { at: string; score: [number, number, number, number]; weak: string; done: string }[] = [
  { at: "09:33 to 09:37", score: [76, 78, 82, 80], weak: "Approval diagram drew wrong arrows; approve button far down on phones; slides cut by the footer; some everyday sentences not understood; clipped button label on the home page", done: "Diagram redrawn, sticky approve bar on phones, full-height slides, 11 new kinds of wording read (34 tested), sales of sprayed crops now held for an officer" },
  { at: "09:37 to 09:40", score: [81, 82, 86, 82], weak: "Slide tables cut off on phones; three bare slides; no photo for the officer; nothing led from a treated crop to selling it; cost book out of date order", done: "Tables stack on phones, new slide drawings, photo attached to a request, “Find who to sell to” after treatment, cost book sorted. An axe scan of 25 views found no WCAG A or AA violations" },
  { at: "09:40 to 09:43", score: [84, 84, 87, 83], weak: "Words typed before the page finished loading were lost; officers saw problems one by one, with no picture of where they are; nobody nearby was warned; crossed labels in the data model diagram", done: "Early typing is kept, problem map on the Alerts tab, “Warn these farmers” with news and a log line, clearer data diagram" },
  { at: "09:43 to 09:46", score: [86, 87, 88, 84], weak: "The heading said the first choice leaves the most money even when it did not; the first fix for early typing failed the live test; examples needed a second press; the photo button sat below Send on phones; the map jumped away after a warning", done: "The heading now says which choice pays more and why it is not first, early typing and early button presses are kept by a small script, examples open their choices at once, photo sits above the choices" },
  { at: "09:46 to 09:51", score: [87, 89, 88, 86], weak: "Calendar and messages opened empty; the activity log showed code words such as on_hold; richer crops that cost more than the farmer has did not say so; a fast press while loading could be lost", done: "Calendar and messages open with work in them, plain words in the log, budget and late-money warnings on each choice, the text box is no longer replaced while loading" },
];

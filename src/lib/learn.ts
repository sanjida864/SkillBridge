export const topics = (s: string) => s === "SQL" ? ["Basics", "SELECT/WHERE", "JOIN", "Practice"] : ["Basics", "Core ideas", "Small project", "Practice"];
export const resource = (s: string) => `https://www.google.com/search?q=${encodeURIComponent(s + " free tutorial w3schools OR freecodecamp")}`;
// [question, correct, wrong, wrong]
const set = (k: string, v: string) => ({ [k]: v.split(";").map((q) => q.split("|")) });
export const QUIZ: Record<string, string[][]> = {
  ...set("TypeScript", "Adds to JavaScript?|types|styles|servers;Type for text?|string|text|char;Optional property mark?|?|!|*;Defines an object shape?|interface|loop|module.css;File extension?|.ts|.tp|.java"),
  ...set("React", "UI is split into?|components|tables|schemas;State hook?|useState|useData|setState;List items need a?|key|class|name;Data passed to a child?|props|cookies|routes;Side effects hook?|useEffect|useStyle|useLoop"),
  ...set("Node.js", "Node.js runs?|JavaScript|Java|PHP only;Package manager?|npm|pip|gem;Secrets are read from?|process.env|window.env|document.env;Read files with?|fs|dom|css;Project file?|package.json|index.css|app.sql"),
  ...set("MongoDB", "MongoDB stores?|documents|rows only|images only;Group of documents?|collection|table space|folder;Default id field?|_id|key|uid;Find query method?|find|select|search;Speeds up queries?|index|comment|alias"),
  ...set("SQL", "Read data with?|SELECT|READ|PULL;Filter rows with?|WHERE|ORDER|LIMITS;Combine tables with?|JOIN|MIX|LINK;Sort with?|ORDER BY|SORT ON|GROUP;Count rows with?|COUNT|TOTALS|NUM"),
  ...set("Python", "Define a function?|def|func|fn;List syntax?|[1, 2]|{1: 2: 3}|<1, 2>;Comment sign?|#|//|--;Block structure uses?|indentation|braces only|tags;Length of a list?|len|size|count_all"),
  ...set("Git", "Save a snapshot?|commit|keep|store;Upload to remote?|push|pull|fetch;Copy a repository?|clone|copy|fork-local;Separate line of work?|branch|leaf|folder;Show changed files?|status|list|look"),
  ...set("Excel", "Formulas start with?|=|#|@;Add a range?|SUM|ADDALL|TOTAL;Average function?|AVERAGE|MEANS|MID;Fixed cell reference?|$A$1|#A#1|A-1;Summarise large data?|PivotTable|WordArt|Header"),
  ...set("Data Entry", "Most important quality?|accuracy|font choice|colour;After typing data?|verify it|delete source|share it;Save shortcut?|Ctrl+S|Ctrl+P|Ctrl+Q;Personal data should be?|kept private|posted|forwarded;Next cell key?|Tab|Esc|Alt"),
  ...set("Figma", "Figma is used for?|interface design|databases|hosting;Reusable element?|component|layer lock|export;Responsive stacking?|auto layout|pen tool|crop;Clickable demo?|prototype|raster|mask;Container for a screen?|frame|cell|page break"),
  ...set("Canva", "Canva is used for?|graphic design|coding|accounting;Ready-made layout?|template|macro|query;Brand consistency uses?|same colours and fonts|random fonts|many styles;Transparent image format?|PNG|TXT|CSV;Elements stack in?|layers|rows|tables"),
  ...set("Communication", "Good listening means?|paying attention|interrupting|guessing;A work email needs?|clear subject|all capitals|no greeting;If unsure you should?|ask|assume|ignore;Feedback should be?|specific|personal|vague;Before a meeting?|prepare|arrive late|mute all goals"),
  ...set("Digital Marketing", "SEO improves?|search visibility|battery|storage;CTR means?|click-through rate|cost to run|content total rank;Audience choice is?|targeting|hosting|parsing;A/B testing compares?|two versions|two companies|two passwords;Call to action asks users to?|act|wait|leave"),
  HTML: [["Tag for a link?", "a", "link", "href"], ["Image text attribute?", "alt", "title", "src"], ["Largest heading?", "h1", "h6", "head"], ["Ordered list tag?", "ol", "ul", "li"], ["Email field type?", "email", "mail", "text-email"]],
  CSS: [["Property for text colour?", "color", "font-color", "text"], ["Class selector starts with?", ".", "#", "@"], ["Space inside a border?", "padding", "margin", "gap"], ["Flex layout is set by?", "display: flex", "position: flex", "flex: on"], ["Screen size rules use?", "@media", "@screen", "@size"]],
  JavaScript: [["Constant keyword?", "const", "var", "fix"], ["Strict equality?", "===", "==", "="], ["typeof [] gives?", "object", "array", "list"], ["Add to end of array?", "push", "pop", "shift"], ["await is used with a?", "Promise", "loop", "class"]],
};

// CFE-CMStatistics 2026 (Berlin, 12-14 Dec 2026): 20-minute talk on survivalMPL,
// told from the software-engineering side. Companion to build-deck.js (the
// methods version), which it leaves untouched.
//
//   cd dev/Germany/build && npm install && node build-deck-engineering.js
//
// Figures come from figures.R plus the website screenshots in ../figures/web-*.png.

const path = require("path");
const pptxgen = require("pptxgenjs");
const { applyTheme } = require("./apply_theme.js");

const FIG = (f) => path.join(__dirname, "..", "figures", f);
const LOGO = path.join(__dirname, "..", "..", "..", "man", "figures", "logo.png");
const OUT = path.join(__dirname, "..", "CFE-CMStatistics-2026-survivalMPL-engineering.pptx");

const THEME = {
  name: "survivalMPL",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "121417", lt1: "FFFFFF", dk2: "003A68", lt2: "EEF3F8",
    accent1: "025894", accent2: "EB883B", accent3: "903300",
    accent4: "12776F", accent5: "6A4C93", accent6: "B4530A",
    hlink: "025894", folHlink: "6A4C93",
  },
};
const MUTE = "5A5E66";
const RULE = "C9D0DA";
const BLUE_LT = "CFE0F2";
const ORANGE_LT = "FCE6D9";
const TEAL_LT = "D7ECEA";
const MONO = "Consolas";
const MATH = "Cambria Math";

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 in
pres.title = "From research code to maintainable software: modernising the survivalMPL R package";
pres.author = "Nikita Mozgunov";
pres.subject = "CFE-CMStatistics 2026, Berlin";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;

const W = 13.333, X0 = 0.6, CW = W - 2 * X0;

// ---------------------------------------------------------------- layouts --
pres.defineSlideMaster({
  title: "Title",
  background: { color: C.text2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 1.3, w: 8.9, h: 2.2,
        fontSize: 44, bold: true, color: C.background1, valign: "bottom", align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "subtitle", type: "body", x: 0.8, y: 3.65, w: 8.9, h: 0.7,
        fontSize: 26, color: BLUE_LT, valign: "top", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "authors", type: "body", x: 0.8, y: 4.65, w: 11.7, h: 0.8,
        fontSize: 20, bold: true, color: C.background1, valign: "top", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "affil", type: "body", x: 0.8, y: 5.55, w: 11.7, h: 0.5,
        fontSize: 14, color: BLUE_LT, valign: "top", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "venue", type: "body", x: 0.8, y: 6.45, w: 11.7, h: 0.4,
        fontSize: 15, color: C.background1, valign: "top", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "Content",
  background: { color: C.background1 },
  margin: [0.5, 0.6, 0.6, 0.6],
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: X0, y: 0.38, w: CW, h: 0.85,
        fontSize: 32, bold: true, color: C.text2, valign: "middle", align: "left", margin: 0 }, text: "" } },
  ],
  slideNumber: { x: 12.13, y: 7.0, w: 0.6, h: 0.3, fontSize: 11, color: MUTE, align: "right" },
});
pres.defineSlideMaster({
  title: "Closing",
  background: { color: C.text2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: X0, y: 0.38, w: CW, h: 0.85,
        fontSize: 32, bold: true, color: C.background1, valign: "middle", align: "left", margin: 0 }, text: "" } },
  ],
  slideNumber: { x: 12.13, y: 7.0, w: 0.6, h: 0.3, fontSize: 11, color: BLUE_LT, align: "right" },
});

// ---------------------------------------------------------------- helpers --
let section = "";
function slide(master, title) {
  const s = pres.addSlide({ masterName: master, sectionTitle: section });
  if (title) s.addText(title, { placeholder: "title" });
  return s;
}
function newSection(t) { section = t; pres.addSection({ title: t }); }
function eqRuns(src, opts = {}) {
  const runs = [], re = /([_^])\{([^}]*)\}/g, base = { fontFace: MATH, ...opts };
  let last = 0, m;
  while ((m = re.exec(src)) !== null) {
    if (m.index > last) runs.push({ text: src.slice(last, m.index), options: { ...base } });
    runs.push({ text: m[2], options: { ...base, [m[1] === "_" ? "subscript" : "superscript"]: true } });
    last = re.lastIndex;
  }
  if (last < src.length) runs.push({ text: src.slice(last), options: { ...base } });
  return runs;
}
function eq(s, src, box, opts = {}) {
  s.addText(eqRuns(src, opts), { isTextBox: true, margin: 0, color: C.text1, fontSize: 22, ...box });
}
function text(s, t, box) {
  s.addText(t, { isTextBox: true, margin: 0, color: C.text1, fontSize: 18, valign: "top", ...box });
}
function code(s, lines, box, fontSize = 15) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { ...box, fill: { color: C.background2 },
    line: { color: C.background2 }, rectRadius: 0.08, objectName: "code card" });
  const runs = lines.map((ln, i) => ({ text: ln.length ? ln : " ", options: {
    fontFace: MONO, fontSize,
    color: ln.trimStart().startsWith("#") ? MUTE : (ln.startsWith("> ") ? C.accent1 : C.text1),
    breakLine: i < lines.length - 1 } }));
  s.addText(runs, { isTextBox: true, x: box.x + 0.25, y: box.y + 0.2, w: box.w - 0.5,
    h: box.h - 0.4, margin: 0, valign: "top", lineSpacingMultiple: 1.05, objectName: "code" });
}
function badge(s, n, x, y, d = 0.5, fill = C.accent1, size = 18) {
  s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fill }, line: { color: fill },
    objectName: `badge ${n}` });
  s.addText(String(n), { isTextBox: true, x, y, w: d, h: d, margin: 0, align: "center",
    valign: "middle", fontSize: size, bold: true, color: C.background1 });
}
function card(s, box, fill = C.background2, name = "card") {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { ...box, fill: { color: fill }, line: { color: fill },
    rectRadius: 0.1, objectName: name });
}
function stat(s, big, label, x, y, w, color = C.text2, bigSize = 44, labelSize = 15) {
  s.addText(big, { isTextBox: true, x, y, w, h: bigSize / 60, margin: 0, fontSize: bigSize,
    bold: true, color, fontFace: THEME.headFontFace, valign: "bottom" });
  s.addText(label, { isTextBox: true, x, y: y + bigSize / 60 + 0.05, w, h: 0.75, margin: 0,
    fontSize: labelSize, color: C.text1, valign: "top" });
}
function image(s, f, box, alt) { s.addImage({ path: FIG(f), ...box, altText: alt }); }
function caption(s, t, box) {
  s.addText(t, { isTextBox: true, margin: 0, fontSize: 13, color: MUTE, italic: true, valign: "top", ...box });
}
function arrowDown(s, x, y) {
  s.addShape(pres.shapes.DOWN_ARROW, { x, y, w: 0.4, h: 0.32, fill: { color: C.accent2 },
    line: { color: C.accent2 }, objectName: "arrow" });
}
function arrowRight(s, x, y, w = 0.4, h = 0.42) {
  s.addShape(pres.shapes.RIGHT_ARROW, { x, y, w, h, fill: { color: C.accent2 },
    line: { color: C.accent2 }, objectName: "arrow" });
}

// =========================================================== 1. title ====
newSection("Opening");
{
  const s = slide("Title");
  s.addText("From research code to maintainable software", { placeholder: "title" });
  s.addText([{ text: "Modernising the " }, { text: "survivalMPL", options: { bold: true } }, { text: " R package" }],
    { placeholder: "subtitle" });
  s.addText("Nikita Mozgunov¹, Dominique-Laurent Couturier¹, Jun Ma², Stephane Heritier³, Maurizio Manuguerra², Serigne Lo⁴",
    { placeholder: "authors" });
  s.addText("¹ MRC Biostatistics Unit, University of Cambridge   ² Macquarie University   ³ Monash University   ⁴ Melanoma Institute Australia",
    { placeholder: "affil" });
  s.addText("CFE-CMStatistics 2026  ·  HTW Berlin  ·  12–14 December 2026", { placeholder: "venue" });
  s.addImage({ path: LOGO, x: 10.35, y: 1.2, w: 2.1, h: 2.6, altText: "survivalMPL hex logo" });
  s.addNotes(
    "[0:00, 30 s] Hello, I'm Nikita, a software engineer at the MRC Biostatistics Unit in Cambridge. " +
    "The statistics in this talk belong to my co-authors: Jun Ma, Stephane Heritier and Serigne Lo developed the " +
    "method; Maurizio Manuguerra maintained the package from 2017 and Dominique-Laurent Couturier maintains it now. " +
    "My part is the software: how we took a twelve-year-old research package and made it something people can " +
    "maintain, extend and learn from.");
}

// ============================================================ 2. hook ====
{
  const s = slide("Content", "A good method deserves code people can extend");
  text(s, "survivalMPL fits a well-established survival model that handles messy, real-world follow-up data. The method is published and the package has been on CRAN since 2014. The code had stood still: one large function, no tests, no tutorials.",
    { x: X0, y: 1.45, w: CW, h: 1.2, fontSize: 20 });
  text(s, "This talk", { x: X0, y: 2.95, w: 4, h: 0.4, fontSize: 18, bold: true, color: C.accent1 });
  const steps = [
    ["1", "The problem", "survival analysis in plain words"],
    ["2", "The history", "twelve years on CRAN"],
    ["3", "The rewrite", "safety net, modules, registry"],
    ["4", "What's new", "features and a website"],
    ["5", "Lessons", "and what comes next"],
  ];
  const bw = (CW - 4 * 0.25) / 5;
  steps.forEach(([n, h, b], i) => {
    const x = X0 + i * (bw + 0.25);
    card(s, { x, y: 3.5, w: bw, h: 2.0 }, i === 2 ? BLUE_LT : C.background2, `step ${n}`);
    badge(s, n, x + 0.25, 3.72, 0.5, i === 2 ? C.accent2 : C.accent1);
    text(s, h, { x: x + 0.25, y: 4.35, w: bw - 0.4, h: 0.45, fontSize: 20, bold: true, color: C.text2 });
    text(s, b, { x: x + 0.25, y: 4.82, w: bw - 0.4, h: 0.6, fontSize: 15 });
  });
  text(s, [
    { text: "Constraint throughout: ", options: { bold: true } },
    { text: "the main call keeps its shape, and tests pin the results at fixed smoothing while the code moves underneath." },
  ], { x: X0, y: 5.85, w: CW, h: 0.8, fontSize: 18 });
  s.addNotes(
    "[0:30, 1 min] The method is sound and published. What was missing was the engineering: the whole model lived " +
    "in one function, nothing was tested, and there was no documentation beyond the help pages. Here's the plan: " +
    "two minutes on what the package does, a short history, then the rewrite, which is most of the talk, then the new " +
    "features, the website, and what I learned. One constraint ran through everything: users keep the same call, and " +
    "tests pin the results while the code moves.");
}

// ===================================================== 3. survival 101 ===
newSection("The problem");
{
  const s = slide("Content", "Survival analysis: how long until something happens?");
  image(s, "observed.png", { x: X0, y: 1.45, w: 6.1, h: 4.53 },
    "Follow-up of 22 trial patients: blue lines while known event-free, orange boxes where the event lies.");
  caption(s, "A breast-cosmesis trial. Blue: known to be event-free. Orange: the event happened somewhere in here.",
    { x: X0, y: 6.05, w: 6.1, h: 0.6 });
  const rx = 7.15, rw = W - X0 - rx;
  const items = [
    ["Time to event", "time until relapse, death or, here, cosmetic deterioration after breast cancer treatment."],
    ["We rarely see the moment", "patients are checked at visits, so we only know a window: between two visits (interval), before the first (left) or not yet (right)."],
    ["The question", "how do treatment and patient characteristics change the risk over time?"],
  ];
  items.forEach(([h, b], i) => {
    const y = 1.5 + i * 1.6;
    badge(s, i + 1, rx, y, 0.45, C.accent2, 16);
    text(s, h, { x: rx + 0.65, y: y - 0.02, w: rw - 0.65, h: 0.45, fontSize: 20, bold: true, color: C.text2 });
    text(s, b, { x: rx + 0.65, y: y + 0.45, w: rw - 0.65, h: 1.05, fontSize: 17 });
  });
  s.addNotes(
    "[1:30, 1.5 min] Survival analysis asks how long until something happens. In clinical trials we almost never " +
    "see the exact moment: patients come to clinic every few months, so we only learn that the event happened " +
    "between two visits. That is interval censoring. If it happened before the first visit it's left-censored; if " +
    "it hasn't happened by the last contact, right-censored. In this trial not one of the 94 event times is known " +
    "exactly. A common shortcut is to pretend the event happened at the midpoint; survivalMPL uses the windows as " +
    "they are.\n\nIf asked 'why not just use the midpoint?': it treats a guess as data, so uncertainty is understated, " +
    "and you get no smooth hazard curve back.");
}

// ====================================================== 4. what it does ==
{
  const s = slide("Content", "What survivalMPL does: windows in, risk curves out");
  const lw = 5.4;
  const boxes = [
    ["Input", "each patient's window (left, right) plus covariates such as treatment and age", C.background2],
    ["coxph_mpl()", "one call fits a Cox proportional hazards model by penalised likelihood", BLUE_LT],
    ["Output", "hazard ratios with confidence intervals, survival and hazard curves with approximate 95% bands, predictions at any time", C.background2],
  ];
  boxes.forEach(([h, b, fill], i) => {
    const y = 1.45 + i * 1.75;
    card(s, { x: X0, y, w: lw, h: 1.38 }, fill, `flow ${h}`);
    s.addText(h, { isTextBox: true, x: X0 + 0.25, y: y + 0.12, w: lw - 0.5, h: 0.42, margin: 0,
      fontSize: 20, bold: true, color: C.text2, fontFace: i === 1 ? MONO : undefined });
    text(s, b, { x: X0 + 0.25, y: y + 0.55, w: lw - 0.5, h: 0.8, fontSize: 16 });
    if (i < 2) arrowDown(s, X0 + lw / 2 - 0.2, y + 1.4);
  });
  const rx = 6.55, rw = W - X0 - rx;
  text(s, "Survival by treatment arm (M-spline basis)", { x: rx, y: 1.45, w: rw, h: 0.4, fontSize: 18, bold: true, color: C.text2 });
  image(s, "survival-arms.png", { x: rx, y: 1.9, w: 6.0, h: 4.58 },
    "Fitted survival curves for the two treatment arms with 95% bands.");
  s.addNotes(
    "[3:00, 1.5 min] From a user's point of view: you give it each patient's window and their covariates, call " +
    "coxph_mpl(), and get back hazard ratios, which say how much a treatment changes the risk, plus smooth survival " +
    "curves with uncertainty bands. The 'MPL' is maximum penalised likelihood: the baseline risk curve is built from " +
    "smooth pieces, and a penalty stops it from wiggling. The statistical details are in the appendix, and my " +
    "co-authors are the right people for deep method questions.\n\nThe curves here: chemotherapy plus radiotherapy " +
    "(lower) deteriorates faster than radiotherapy alone.");
}

// ========================================================= 5. history ====
newSection("History");
{
  const s = slide("Content", "Twelve years on CRAN, eight releases");
  const ty = 3.35, tx0 = X0 + 0.3, tx1 = W - X0 - 0.3;
  s.addShape(pres.shapes.LINE, { x: tx0, y: ty, w: tx1 - tx0, h: 0, line: { color: RULE, width: 3 } });
  const ev = [
    ["2014", "0.1.0 – 0.1.1", "First CRAN releases, the year of the method paper. Right censoring.", "up"],
    ["2017", "0.1.2 → 0.2", "New maintainer (M. Manuguerra). Interval censoring added.", "down"],
    ["2021", "0.2-1", "New maintainer (D.-L. Couturier). Minor fixes.", "up"],
    ["2022", "0.2-2 – 0.2-3", "Models without covariates, more examples.", "down"],
    ["2025", "0.2-4", "Maintenance release.", "up"],
    ["2026", "0.2-4.9xxx", "The rewrite: development version on GitHub.", "down"],
  ];
  const step = (tx1 - tx0) / (ev.length - 1);
  ev.forEach(([yr, ver, desc, dir], i) => {
    const x = tx0 + i * step, last = i === ev.length - 1;
    const col = last ? C.accent2 : C.accent1;
    s.addShape(pres.shapes.OVAL, { x: x - 0.14, y: ty - 0.14, w: 0.28, h: 0.28, fill: { color: col },
      line: { color: C.background1, width: 2 }, objectName: `dot ${yr}` });
    const bw = 2.3, bx = last ? x + 0.14 - bw : x - 0.14;
    const by = dir === "up" ? 1.45 : 3.7;
    if (dir === "down") s.addShape(pres.shapes.LINE, { x, y: ty + 0.14, w: 0, h: by - ty - 0.14,
      line: { color: RULE, width: 1 } });
    const al = last ? "right" : "left";
    if (dir === "up") s.addShape(pres.shapes.LINE, { x, y: 3.0, w: 0, h: ty - 0.14 - 3.0, line: { color: RULE, width: 1 } });
    s.addText(yr, { isTextBox: true, x: bx, y: by, w: bw, h: 0.42, margin: 0, fontSize: 22, bold: true,
      color: col, fontFace: THEME.headFontFace, align: al });
    s.addText(ver, { isTextBox: true, x: bx, y: by + 0.42, w: bw, h: 0.3, margin: 0, fontSize: 14,
      fontFace: MONO, color: MUTE, align: al });
    text(s, desc, { x: bx, y: by + 0.75, w: bw, h: 0.85, fontSize: 14, align: al });
  });
  card(s, { x: X0, y: 5.75, w: CW, h: 0.9 }, ORANGE_LT, "takeaway");
  text(s, "Each maintainer kept it working on CRAN. But fixes landed on top of research code, and the structure never changed.",
    { x: X0 + 0.3, y: 5.82, w: CW - 0.6, h: 0.76, fontSize: 18, valign: "middle" });
  s.addNotes(
    "[4:30, 1.5 min] A quick history, from the CRAN archive. The first version went up in April 2014, the same year " +
    "as the method paper by Jun Ma, Stephane Heritier and Serigne Lo, and it handled right-censored data. In 2017 " +
    "Maurizio Manuguerra took over, and version 0.2 added interval censoring, the feature that makes the package special. In " +
    "2021 Dominique-Laurent Couturier became maintainer. Releases since then have been small fixes. That's normal " +
    "for academic software: each person keeps it alive, nobody has time to restructure it. This year " +
    "I did the rewrite.");
}

// ===================================================== 6. starting point =
{
  const s = slide("Content", "Where we started: CRAN 0.2-4");
  const tiles = [
    ["2", "R files for the whole package"],
    ["480", "lines in coxph_mpl() alone"],
    ["0", "tests"],
    ["0", "tutorials or vignettes"],
    ["12", "exported functions, methods included"],
    ["1", "example dataset"],
  ];
  const tw = 2.08, th = 1.45, gap = 0.2;
  tiles.forEach(([n, l], i) => {
    const x = X0 + (i % 3) * (tw + gap), y = 1.5 + Math.floor(i / 3) * (th + gap);
    card(s, { x, y, w: tw, h: th }, C.background2, `tile ${i}`);
    s.addText(n, { isTextBox: true, x: x + 0.2, y: y + 0.12, w: tw - 0.4, h: 0.65, margin: 0,
      fontSize: 36, bold: true, color: n === "0" ? C.accent3 : C.text2, fontFace: THEME.headFontFace });
    text(s, l, { x: x + 0.2, y: y + 0.78, w: tw - 0.35, h: 0.6, fontSize: 14 });
  });
  text(s, "Basis choice was an if/else chain, repeated across the basis helpers and reached from 18 call sites.",
    { x: X0, y: 4.95, w: 3 * tw + 2 * gap, h: 0.9, fontSize: 17 });

  const rx = 7.35, rw = W - X0 - rx;
  text(s, "knots_mpl(), CRAN 0.2-4 (abridged)", { x: rx, y: 1.45, w: rw, h: 0.35, fontSize: 15, bold: true, color: MUTE });
  code(s, [
    "if(control$basis==\"gaussian\"){",
    "  ...",
    "}else{if(control$basis==\"msplines\"|",
    "         control$basis==\"epanechikov\"){",
    "  ...",
    "}else{if(control$basis==\"uniform\"){",
    "  ...",
    "}else{stop(\"Unkown basis choice\")}}}",
  ], { x: rx, y: 1.85, w: rw, h: 2.85 }, 15);
  text(s, "Adding a basis meant editing every one of these chains, by hand, with no tests to catch a miss.",
    { x: rx, y: 4.95, w: rw, h: 0.9, fontSize: 17 });
  s.addNotes(
    "[6:00, 1.5 min] Here is what I inherited. The whole package was two R files. The model-fitting function " +
    "coxph_mpl() was a single 480-line function. No tests, no vignettes, one dataset. The NAMESPACE exported twelve " +
    "functions, including the S3 methods themselves. On the right is how the code chose a basis: an if/else chain. " +
    "The same pattern appears in each basis helper, reached from eighteen places. To add a new basis you'd have " +
    "to find and edit every chain, and nothing would tell you if you missed one. Note the typo 'epanechikov': it's " +
    "in the original code, and still the registered name today, with the correct spelling as an alias.");
}

// ======================================================= 7. safety net ===
newSection("The rewrite");
{
  const s = slide("Content", "Build the safety net, then move the code");
  const phases = [
    ["!", "January: one big first commit", "restyle, crossprod, API and docs together, before any test"],
    ["0", "Golden snapshot tests", "pin β and log-likelihood for all 4 bases (fixed smoothing)"],
    ["1", "Split into per-concern files", "zero logic change: 623 lines in, 624 out"],
    ["2", "Registry infrastructure", "basis.R and zzz.R"],
    ["3", "One file per basis", "each registers itself at load time"],
    ["4", "Wire the dispatchers", "all 18 call sites switched over"],
    ["5", "Delete the dead code", "about 250 lines out of coxph.r; prove extensibility"],
  ];
  const lw = 7.3;
  phases.forEach(([n, h, b], i) => {
    const y = 1.45 + i * 0.74;
    badge(s, n, X0, y + 0.05, 0.5, i === 0 ? C.accent3 : (i === 1 ? C.accent2 : C.accent1));
    text(s, h, { x: X0 + 0.7, y: y + 0.02, w: 3.3, h: 0.6, fontSize: 18, bold: true, color: C.text2, valign: "middle" });
    text(s, b, { x: X0 + 4.05, y: y + 0.02, w: lw - 4.05, h: 0.6, fontSize: 16, valign: "middle" });
    if (i < phases.length - 1) s.addShape(pres.shapes.LINE, { x: X0 + 0.25, y: y + 0.56, w: 0, h: 0.2,
      line: { color: RULE, width: 1.5 } });
  });
  const rx = 8.3, rw = W - X0 - rx;
  card(s, { x: rx, y: 1.45, w: rw, h: 5.15 }, BLUE_LT, "rules");
  text(s, "Commit rules", { x: rx + 0.3, y: 1.65, w: rw - 0.6, h: 0.45, fontSize: 20, bold: true, color: C.text2 });
  text(s, [
    { text: "Tests green after every change; snapshots must match before committing.", options: { bullet: true, breakLine: true } },
    { text: "Never mix moving code with changing it in one commit.", options: { bullet: true, breakLine: true } },
    { text: "Delete replaced internal code outright.", options: { bullet: true, breakLine: true } },
    { text: "A quick smoke test before and after each edit; the full suite before each commit.", options: { bullet: true } },
  ], { x: rx + 0.3, y: 2.2, w: rw - 0.6, h: 4.2, fontSize: 17, paraSpaceAfter: 10 });
  s.addNotes(
    "[7:30, 1.5 min] An honest start: my very first commit, in January, broke the rule on this slide. It restyled the " +
    "code, changed the matrix arithmetic, trimmed the API and added docs, all at once, with no tests, and it is where " +
    "a small numerical drift came in. So from April the first job was to make change safe. Phase zero records " +
    "'golden' results: fit the model with each of the four bases at a fixed smoothing value and snapshot the " +
    "coefficients and log-likelihood. From then on, any change that moves a " +
    "number fails a test. Phase one only moved code into files, one concern per file: 623 lines added, 624 removed, " +
    "no logic touched. Phases two to four introduced the registry, which I'll show next, and phase five deleted the " +
    "old helpers. Each phase is its own commit, so any step can be reviewed or reverted on its own.\n\nIf asked " +
    "'how do you know results didn't change?': at fixed smoothing, coefficients and log-likelihood match CRAN 0.2-4 for all four bases. With automatic " +
    "smoothing, interval-censored fits differ in about the fourth decimal (roughly 0.003 standard errors), traced to " +
    "the January commit. The golden tests don't cover automatic smoothing yet; that's on the list.");
}

// ===================================================== 8. before/after ===
{
  const s = slide("Content", "Two files became twenty, one concern each");
  // Before
  const bx = X0, bw = 3.3, by = 1.5;
  text(s, "CRAN 0.2-4", { x: bx, y: by, w: bw, h: 0.4, fontSize: 18, bold: true, color: C.accent3 });
  const before = [
    ["coxph.r", "fitting engine, control, knots, basis matrices, penalty, all four bases"],
    ["methods.R", "every S3 method: print, summary, coef, plot, predict, residuals"],
  ];
  before.forEach(([f, d], i) => {
    const y = by + 0.5 + i * 2.2;
    card(s, { x: bx, y, w: bw, h: 1.95 }, ORANGE_LT, `old ${f}`);
    s.addText(f, { isTextBox: true, x: bx + 0.25, y: y + 0.15, w: bw - 0.5, h: 0.4, margin: 0,
      fontFace: MONO, fontSize: 18, bold: true, color: C.accent3 });
    text(s, d, { x: bx + 0.25, y: y + 0.62, w: bw - 0.5, h: 1.25, fontSize: 15 });
  });
  arrowRight(s, bx + bw + 0.2, 3.5, 0.55, 0.5);

  // After
  const ax = bx + bw + 0.95, aw = W - X0 - ax;
  text(s, "Development version", { x: ax, y: by, w: aw, h: 0.4, fontSize: 18, bold: true, color: C.accent4 });
  const groups = [
    ["Registry", ["basis.R", "zzz.R"], BLUE_LT],
    ["Bases", ["basis-uniform.R", "basis-msplines.R", "basis-gaussian.R", "basis-epanechnikov.R"], BLUE_LT],
    ["Engine", ["coxph.r", "control.R", "coxph_mpl-object.R"], TEAL_LT],
    ["S3 methods", ["print.R", "summary.R", "coef.R", "vcov.R", "plot.R", "predict.R", "residuals.R"], TEAL_LT],
    ["Data and package docs", ["data-bcos2.R", "data-melanoma.R", "data-hiroshima.R", "survivalMPL-package.R"], C.background2],
  ];
  const gw = (aw - 0.25) / 2, rowH = [1.65, 1.65], rowY = [by + 0.5, by + 0.5 + 1.65 + 0.15];
  groups.slice(0, 4).forEach(([g, files, fill], i) => {
    const x = ax + (i % 2) * (gw + 0.25), y = rowY[Math.floor(i / 2)], h = rowH[Math.floor(i / 2)];
    card(s, { x, y, w: gw, h }, fill, `group ${g}`);
    text(s, g, { x: x + 0.2, y: y + 0.1, w: gw - 0.4, h: 0.35, fontSize: 15, bold: true, color: C.text2 });
    const cols = files.length > 4 ? 2 : 1, colW = (gw - 0.4) / cols;
    files.forEach((f, k) => {
      s.addText(f, { isTextBox: true, x: x + 0.2 + (k % cols) * colW, y: y + 0.5 + Math.floor(k / cols) * 0.27,
        w: colW, h: 0.27, margin: 0, fontFace: MONO, fontSize: 13, color: C.text1 });
    });
  });
  {
    const [g, files, fill] = groups[4], y = rowY[1] + 1.65 + 0.15;
    card(s, { x: ax, y, w: aw, h: 0.85 }, fill, `group ${g}`);
    text(s, g, { x: ax + 0.2, y: y + 0.08, w: aw - 0.4, h: 0.3, fontSize: 15, bold: true, color: C.text2 });
    s.addText(files.join("   "), { isTextBox: true, x: ax + 0.2, y: y + 0.45, w: aw - 0.4, h: 0.3, margin: 0,
      fontFace: MONO, fontSize: 13, color: C.text1 });
  }
  caption(s, "20 files in R/. Exported API: coxph_mpl(), coxph_mpl.control(), list_bases(); methods are registered, not exported.",
    { x: X0, y: 6.6, w: CW, h: 0.3 });
  s.addNotes(
    "[9:00, 1 min] Before and after. Two files, one of which held everything numerical. Now there are twenty files, " +
    "grouped by job: the registry, one file per basis, the engine, one file per S3 method, and data documentation. " +
    "The public API shrank too: three exported functions, with the methods registered the standard S3 way instead of " +
    "exported by name.");
}

// ======================================================== 9. registry ====
{
  const s = slide("Content", "Strategy + registry: a new basis is one new file");
  code(s, [
    "# R/basis-msplines.R",
    ".msplines_spec <- list(",
    "  name       = \"msplines\",",
    "  aliases    = c(\"m\", \"ms\"),",
    "  knots_fn   = .msplines_knots_fn,",
    "  matrix_fn  = .msplines_matrix_fn,",
    "  penalty_fn = .msplines_penalty_fn,",
    "  ...",
    ")",
    "",
    "# R/zzz.R, inside .onLoad()",
    "register_basis(.msplines_spec)",
    "",
    "# the engine asks the registry:",
    "compute_basis_matrix(t, knots, basis, ...)",
  ], { x: X0, y: 1.45, w: 6.5, h: 5.15 }, 15);

  const rx = 7.5, rw = W - X0 - rx;
  text(s, "The proof: B-splines", { x: rx, y: 1.45, w: rw, h: 0.4, fontSize: 18, bold: true, color: C.accent1 });
  stat(s, "94 lines", "one new file plus one registration line. Nothing in the engine had to change for it.", rx, 1.95, rw, C.accent4, 40, 16);
  text(s, [
    { text: "list_bases() listed five bases", options: { bullet: true, breakLine: true } },
    { text: "coxph_mpl(..., basis = \"b\") fitted the trial data end to end", options: { bullet: true, breakLine: true } },
    { text: "all snapshot tests still passed", options: { bullet: true } },
  ], { x: rx, y: 3.55, w: rw, h: 1.5, fontSize: 17, paraSpaceAfter: 6 });
  card(s, { x: rx, y: 5.3, w: rw, h: 1.3 }, ORANGE_LT, "poc note");
  text(s, "It was a proof of concept, so it was removed again on the development branch. The registry stays.",
    { x: rx + 0.25, y: 5.4, w: rw - 0.5, h: 1.1, fontSize: 16, valign: "middle" });
  s.addNotes(
    "[10:00, 1.5 min] This is the core design change: a strategy pattern with a registry. Each basis is described by " +
    "a small spec: its name, aliases, and three functions that compute knots, the basis matrices and the penalty. " +
    "When the package loads, each spec registers itself. The fitting engine calls dispatchers like " +
    "compute_basis_matrix(), which look up the registry; only a couple of special cases, such as the uniform " +
    "fallback for delayed entry, still name a basis. To prove it worked, I added a B-spline " +
    "basis as a fifth family: 94 lines in one new file plus one registration line, with no engine changes, and it ran end " +
    "to end with all tests passing. We removed it afterwards because it was never meant for production, but the " +
    "point stands.");
}

// ======================================================= 10. numerics ====
{
  const s = slide("Content", "Leaner numerics: stop building giant matrices");
  const lw = 6.6;
  text(s, "The optimiser needs a matrix of second derivatives", { x: X0, y: 1.45, w: lw, h: 0.4, fontSize: 18, bold: true, color: C.accent1 });
  text(s, "Before", { x: X0, y: 2.05, w: 2, h: 0.35, fontSize: 16, bold: true, color: C.accent3 });
  code(s, ["t(X) %*% diag(w, n) %*% X"], { x: X0, y: 2.45, w: lw, h: 0.75 }, 18);
  text(s, "builds an n × n matrix that is all zeros off the diagonal", { x: X0, y: 3.27, w: lw, h: 0.35, fontSize: 16, color: MUTE });
  text(s, "After", { x: X0, y: 3.85, w: 2, h: 0.35, fontSize: 16, bold: true, color: C.accent4 });
  code(s, ["crossprod(X, w * X)"], { x: X0, y: 4.25, w: lw, h: 0.75 }, 18);
  text(s, "same arithmetic, memory grows with n instead of n²", { x: X0, y: 5.07, w: lw, h: 0.35, fontSize: 16, color: MUTE });
  text(s, "n = observations of one censoring type, p = covariates (a handful)", { x: X0, y: 5.7, w: lw, h: 0.35, fontSize: 15, color: MUTE, italic: true });

  const rx = 7.75, rw = W - X0 - rx;
  stat(s, "20 GB", "what the old code would allocate for one such matrix on the 50,620 deaths in the hiroshima data (50,620² × 8 bytes)", rx, 1.45, rw, C.accent3, 40);
  stat(s, "86,611", "subjects in hiroshima, reconstructed from the atomic-bomb survivor tables, fitted with delayed entry", rx, 3.3, rw, C.text2, 40);
  stat(s, "10 dp", "β and log-likelihood agree with CRAN 0.2-4 at fixed smoothing, all four bases", rx, 5.0, rw, C.accent4, 40);
  s.addNotes(
    "[11:30, 1.5 min] One performance fix worth showing. To optimise, the code needs a matrix of second derivatives " +
    "for the coefficients. It was built by multiplying through diag(w): an n by n matrix that is zero everywhere " +
    "except the diagonal. For the hiroshima cohort's 50,620 deaths, that one matrix would need about 20 GB. " +
    "crossprod() with a weighted X does exactly the same arithmetic without ever forming it. At fixed smoothing, " +
    "the coefficients and log-likelihood agree with the CRAN release to ten decimal places.");
}

// ======================================================= 11. features ====
newSection("What's new");
{
  const s = slide("Content", "New in the development version");
  const feats = [
    ["vcov() and confint()", "Standard R idioms for standard errors and confidence intervals now just work."],
    ["list_bases()", "Shows every registered basis by name and label."],
    ["entry =", "Delayed entry (left truncation). Uniform basis only; other bases fall back with a warning."],
    ["plot()", "Legends now show only what is drawn; a new xlim argument zooms the time axis."],
    ["Two new datasets", "melanoma: 300 simulated patients. hiroshima: 86,611 subjects, rebuilt one row per person."],
    ["Familiar call", "coxph_mpl(formula, data, control) keeps its shape; methods are reached through the usual generics."],
  ];
  const cw = (CW - 2 * 0.3) / 3, ch = 2.25;
  feats.forEach(([h, b], i) => {
    const x = X0 + (i % 3) * (cw + 0.3), y = 1.5 + Math.floor(i / 3) * (ch + 0.3);
    const last = i === 5;
    card(s, { x, y, w: cw, h: ch }, last ? BLUE_LT : C.background2, `feature ${i}`);
    s.addText(h, { isTextBox: true, x: x + 0.3, y: y + 0.25, w: cw - 0.6, h: 0.5, margin: 0, fontSize: 20,
      bold: true, color: C.text2, fontFace: (i < 4) ? MONO : undefined });
    text(s, b, { x: x + 0.3, y: y + 0.85, w: cw - 0.6, h: 1.35, fontSize: 17 });
  });
  caption(s, "On GitHub now; not yet on CRAN.", { x: X0, y: 6.55, w: CW, h: 0.35 });
  s.addNotes(
    "[13:00, 1.5 min] New features. vcov and confint: before, the package had no vcov method, so R's standard " +
    "confint() failed. Now the usual idioms work. list_bases() shows what is registered. entry= supports delayed " +
    "entry, where people join a study after time zero; for now only with the uniform basis, and other bases fall " +
    "back with a warning. The plot legends used to list things the code never drew; they now match the picture. " +
    "Two new datasets, including the Hiroshima cohort rebuilt as one row per person. And for users, the call " +
    "keeps its shape. Honest caveat: a few rarely used basis aliases such as 'unif' were dropped in the rewrite " +
    "and need restoring before release.");
}

// ======================================================== 12. website ====
{
  const s = slide("Content", "A website with worked tutorials");
  image(s, "web-home.png", { x: X0, y: 1.45, w: 5.9, h: 3.43 }, "survivalMPL website home page.");
  image(s, "web-article.png", { x: X0 + 6.23, y: 1.45, w: 5.9, h: 3.43 }, "Interval censoring tutorial page.");
  caption(s, "Home page", { x: X0, y: 4.95, w: 5.9, h: 0.3 });
  caption(s, "Interval-censoring tutorial", { x: X0 + 6.23, y: 4.95, w: 5.9, h: 0.3 });
  const tiles = [
    ["7", "tutorials: getting started, right and interval censoring, delayed entry, modelling choices"],
    ["23", "help pages, one per function or dataset topic"],
    ["1", "book page mapping each tutorial to the textbook"],
    ["pkgdown", "survivalmpl.github.io/survivalMPL"],
  ];
  const tw = (CW - 3 * 0.25) / 4;
  tiles.forEach(([n, l], i) => {
    const x = X0 + i * (tw + 0.25);
    s.addText(n, { isTextBox: true, x, y: 5.35, w: tw, h: 0.55, margin: 0, fontSize: 30,
      bold: true, color: C.text2, fontFace: THEME.headFontFace, valign: "bottom" });
    text(s, l, { x, y: 5.95, w: tw, h: 0.75, fontSize: 14 });
  });
  s.addNotes(
    "[14:30, 1.5 min] Before, the only documentation was the help pages. Now there's a pkgdown website: a home page, " +
    "a reference page for every function and dataset, and seven tutorials: getting started, right censoring, interval censoring, " +
    "delayed entry, and three on modelling choices, including how the package compares with the standard coxph(). A " +
    "Book page links each tutorial to the matching chapter of Ma, Webb and Hudson's 2024 textbook. The site is built " +
    "from the package source with pkgdown and published on GitHub Pages.");
}

// ======================================================== 13. lessons ====
newSection("Lessons");
{
  const s = slide("Content", "What I would tell the next maintainer");
  const lessons = [
    ["Pin behaviour before you move code", "Learned the hard way: the one change made before the tests is the one that moved results."],
    ["Move code or change code, never both", "One kind of change per commit keeps every diff reviewable."],
    ["Make extension a new file, not an edit", "The registry keeps basis-specific code out of the fitting engine."],
    ["Snapshots pin old bugs too", "Tests anchored to the old release also preserve its mistakes. Add property tests, e.g. a prediction at time t must not depend on which other times you ask for."],
  ];
  const lw = 8.0;
  lessons.forEach(([h, b], i) => {
    const y = 1.45 + i * 1.3;
    badge(s, i + 1, X0, y + 0.02, 0.5, i === 3 ? C.accent3 : C.accent2);
    text(s, h, { x: X0 + 0.75, y, w: lw - 0.75, h: 0.45, fontSize: 20, bold: true, color: C.text2 });
    text(s, b, { x: X0 + 0.75, y: y + 0.45, w: lw - 0.75, h: 0.8, fontSize: 16 });
  });
  const rx = 9.1, rw = W - X0 - rx;
  card(s, { x: rx, y: 1.45, w: rw, h: 5.1 }, C.background2, "tests");
  stat(s, "0 → 22", "tests in 4 files: smoke, golden snapshots, left truncation, vcov", rx + 0.3, 1.7, rw - 0.6, C.accent4, 40);
  stat(s, "0 → 7", "tutorials on the website", rx + 0.3, 3.35, rw - 0.6, C.accent1, 40);
  stat(s, "12 → 3", "exported functions", rx + 0.3, 4.9, rw - 0.6, C.text2, 40);
  s.addNotes(
    "[16:00, 1.5 min] Four lessons. First, pin behaviour before moving anything. Second, keep moving code and changing " +
    "code in separate commits. Third, design so that extension is a new file, not an edit. Fourth, a caution: " +
    "snapshot tests anchored to an old release preserve its behaviour, including any bugs it had. They tell you " +
    "nothing changed, not that it was right. So add property tests that check invariants, for example that a " +
    "prediction at one time doesn't depend on which other times you asked for in the same call.");
}

// ===================================================== 14. what's next ===
{
  const s = slide("Content", "What comes next");
  const items = [
    ["Reconcile and release", "bring main and test-dev together, then a CRAN release with the features and website", C.accent2],
    ["Restore dropped aliases", "\"unif\", \"discr\", \"mspline\" worked on CRAN and should again", C.accent2],
    ["Continuous integration", "not in place yet: run R CMD check and the tests on every push", C.accent2],
    ["Split the engine", "coxph_mpl() is still one large function; optimiser helpers are the next extraction", C.accent1],
    ["Left truncation for every basis", "today entry = works with the uniform basis only", C.accent1],
    ["More property tests", "invariants that hold for any input, beyond the snapshots", C.accent1],
  ];
  items.forEach(([h, b, col], i) => {
    const y = 1.45 + i * 0.84;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: X0, y: y + 0.08, w: 0.42, h: 0.42, fill: { color: C.background1 },
      line: { color: col, width: 2.5 }, rectRadius: 0.06, objectName: `check ${i}` });
    text(s, h, { x: X0 + 0.7, y, w: 4.1, h: 0.6, fontSize: 20, bold: true, color: C.text2, valign: "middle" });
    text(s, b, { x: X0 + 4.9, y, w: CW - 4.9, h: 0.6, fontSize: 17, valign: "middle" });
    if (i < items.length - 1) s.addShape(pres.shapes.LINE, { x: X0, y: y + 0.72, w: CW, h: 0, line: { color: RULE, width: 0.75 } });
  });
  caption(s, "Orange: before the next CRAN release. Blue: after.", { x: X0, y: 6.6, w: CW, h: 0.3 });
  s.addNotes(
    "[17:30, 1 min] What's next. First, bring the two development branches together and release to CRAN, restoring a few basis aliases the rewrite dropped. Second, continuous " +
    "integration: there's none yet, and it's the cheapest way to keep the tests honest. After that, the fitting " +
    "engine itself is still one large function and is the next thing to split; left truncation should work with " +
    "every basis; and we want more property tests.");
}

// ========================================================= 15. close =====
{
  const s = slide("Closing", "Thank you");
  s.addText([
    { text: "Twelve-year-old research code, restructured step by step:", options: { breakLine: true } },
    { text: "tests first, one concern per file, extension by registration, and a website to learn from." },
  ], { isTextBox: true, x: X0, y: 1.5, w: 8.2, h: 1.3, margin: 0, fontSize: 22, color: C.background1, valign: "top" });

  s.addText([
    { text: "Development version", options: { bold: true, color: C.background1, breakLine: true } },
    { text: "github.com/survivalMPL/survivalMPL (branch test-dev)", options: { fontFace: MONO, fontSize: 15, breakLine: true } },
    { text: " ", options: { fontSize: 8, breakLine: true } },
    { text: "Website", options: { bold: true, color: C.background1, breakLine: true } },
    { text: "survivalmpl.github.io/survivalMPL", options: { fontFace: MONO, fontSize: 15, breakLine: true } },
    { text: " ", options: { fontSize: 8, breakLine: true } },
    { text: "CRAN (0.2-4, before the rewrite)", options: { bold: true, color: C.background1, breakLine: true } },
    { text: "install.packages(\"survivalMPL\")", options: { fontFace: MONO, fontSize: 15, breakLine: true } },
    { text: " ", options: { fontSize: 8, breakLine: true } },
    { text: "Contact", options: { bold: true, color: C.background1, breakLine: true } },
    { text: "nikita.mozgunov@mrc-bsu.cam.ac.uk", options: { fontSize: 16 } },
  ], { isTextBox: true, x: X0, y: 2.75, w: 8.2, h: 3.3, margin: 0, fontSize: 17, color: BLUE_LT, valign: "top" });

  s.addImage({ path: LOGO, x: 10.2, y: 1.5, w: 2.2, h: 2.73, altText: "survivalMPL hex logo" });
  s.addText("Method and earlier versions: Jun Ma, Stephane Heritier, Serigne Lo, Maurizio Manuguerra, Dominique-Laurent Couturier.",
    { isTextBox: true, x: X0, y: 6.15, w: CW - 0.8, h: 0.6, margin: 0, fontSize: 14, color: BLUE_LT, valign: "bottom" });
  s.addNotes(
    "[18:30] Thank you. The development version is on GitHub, and the CRAN version is the pre-rewrite release " +
    "until we publish. Happy to take questions.\n\nLikely questions:\n" +
    "- 'Is it on CRAN?' Not the rewrite yet; that's the next step.\n" +
    "- 'Did results change?' At fixed smoothing, no: identical to CRAN 0.2-4. With automatic smoothing, " +
    "interval-censored fits differ in about the fourth decimal (around 0.003 SE), traced to the January commit.\n" +
    "- 'Why not rewrite from scratch?' The numbers were the asset. Refactoring under snapshot tests kept every " +
    "result while the structure changed.\n" +
    "- 'How does it compare with icenReg or other interval-censoring packages?' Honest answer: the method " +
    "comparison is my co-authors' area; the distinguishing features are the smooth baseline hazard with standard " +
    "errors and the choice of bases. Point to the appendix.\n" +
    "- 'Did you use Rcpp / C++?' No, still pure R; the memory fix came from avoiding dense matrices, not from " +
    "compiled code.");
}

// ======================================================== appendix =======
newSection("Appendix: the method");
{
  const s = slide("Content", "Appendix · One likelihood for every observation scheme");
  eq(s, "h_{i}(t) = h_{0}(t) exp(x_{i}^{T}β),     S_{i}(t) = exp{ −H_{0}(t) exp(x_{i}^{T}β) }",
    { x: X0, y: 1.45, w: CW, h: 0.55 }, { fontSize: 24 });
  const rows = [
    ["Exact event", "h_{i}(t_{i}) S_{i}(t_{i})"],
    ["Right censored", "S_{i}(t_{i}^{L})"],
    ["Left censored", "1 − S_{i}(t_{i}^{R})"],
    ["Interval censored", "S_{i}(t_{i}^{L}) − S_{i}(t_{i}^{R})"],
    ["Left truncated", "( · ) ∕ S_{i}(e_{i})"],
  ];
  text(s, "contribution to the likelihood", { x: 6.5, y: 2.25, w: 6.2, h: 0.3, fontSize: 14, color: MUTE });
  rows.forEach(([n, l], k) => {
    const y = 2.65 + k * 0.78;
    if (k > 0) s.addShape(pres.shapes.LINE, { x: X0, y, w: CW, h: 0, line: { color: RULE, width: 0.75 } });
    text(s, n, { x: X0, y: y + 0.17, w: 5, h: 0.45, fontSize: 20, bold: true });
    eq(s, l, { x: 6.5, y: y + 0.12, w: 6.2, h: 0.5, valign: "middle" });
  });
  s.addNotes("Backup for method questions. Each censoring type contributes a different function of the survival curve; all of them need H0, which is why the baseline hazard has to be estimated, not left out as in the partial likelihood.");
}
{
  const s = slide("Content", "Appendix · Penalised likelihood and estimation");
  const lw = 6.2;
  text(s, "Baseline hazard as a non-negative mixture", { x: X0, y: 1.45, w: lw, h: 0.4, fontSize: 18, bold: true, color: C.accent1 });
  eq(s, "h_{0}(t) = Σ_{u} θ_{u} ψ_{u}(t),     θ_{u} ≥ 0", { x: X0 + 0.2, y: 1.95, w: lw, h: 0.5 });
  text(s, "Penalised log-likelihood", { x: X0, y: 2.75, w: lw, h: 0.4, fontSize: 18, bold: true, color: C.accent1 });
  eq(s, "Φ(β, θ) = ℓ(β, θ) − λ θ^{T}Rθ", { x: X0 + 0.2, y: 3.25, w: lw, h: 0.5 });
  text(s, "Inference", { x: X0, y: 4.05, w: lw, h: 0.4, fontSize: 18, bold: true, color: C.accent1 });
  eq(s, "√n (η̂ − η_{0}) → N(0, F^{−1}G F^{−1})", { x: X0 + 0.2, y: 4.55, w: lw, h: 0.5 });
  text(s, "η = (β, θ); F: Hessian of Φ; G: covariance of the score", { x: X0 + 0.2, y: 5.1, w: lw, h: 0.4, fontSize: 15, color: MUTE });
  const rx = 7.2, rw = W - X0 - rx;
  const steps = [
    ["β", "Newton step with line search"],
    ["θ", "multiplicative-iterative step that keeps θ ≥ 0"],
    ["λ", "marginal likelihood: θ ~ N(0, σ²R⁻¹), λ = 1/(2σ²)"],
  ];
  text(s, "Each iteration", { x: rx, y: 1.45, w: rw, h: 0.4, fontSize: 18, bold: true, color: C.accent1 });
  steps.forEach(([k, d], i) => {
    const y = 2.0 + i * 1.1;
    card(s, { x: rx, y, w: rw, h: 0.9 }, C.background2, `iter ${k}`);
    s.addText(k, { isTextBox: true, x: rx + 0.2, y, w: 0.6, h: 0.9, margin: 0, valign: "middle", fontFace: MATH,
      fontSize: 26, color: C.text2 });
    text(s, d, { x: rx + 0.9, y, w: rw - 1.1, h: 0.9, fontSize: 16, valign: "middle" });
  });
  caption(s, "Ma, Heritier & Lo (2014), Computational Statistics & Data Analysis 74, 142–156; Ma, Webb & Hudson (2024), Likelihood Methods in Survival Analysis, CRC.",
    { x: X0, y: 6.2, w: CW, h: 0.6 });
  s.addNotes("Backup. The baseline hazard is a non-negative combination of basis functions; a roughness penalty with weight lambda keeps it smooth; lambda is chosen by marginal likelihood. Point detailed questions to the co-authors.");
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})();

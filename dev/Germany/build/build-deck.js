// CFE-CMStatistics 2026 (Berlin, 12-14 Dec 2026): 20-minute talk on survivalMPL.
//
//   cd dev/Germany/build && npm install && node build-deck.js
//
// Figures come from figures.R (run it first, from the repository root).
// Writes ../CFE-CMStatistics-2026-survivalMPL.pptx; export-pdf.ps1 makes the PDF
// for the room PC.

const path = require("path");
const pptxgen = require("pptxgenjs");
const { applyTheme } = require("./apply_theme.js");

const FIG = (f) => path.join(__dirname, "..", "figures", f);
const OUT = path.join(__dirname, "..", "CFE-CMStatistics-2026-survivalMPL.pptx");

// Poster palette, so the talk and the ICTMC poster read as one project.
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
// Tints and greys the theme has no slot for.
const MUTE = "5A5E66";
const RULE = "C9D0DA";
const BLUE_LT = "CFE0F2";
const ORANGE_LT = "FCE6D9";
const MONO = "Consolas";
const MATH = "Cambria Math";

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 in
pres.title = "Penalised maximum likelihood for interval-censored survival data: the survivalMPL R package";
pres.author = "Nikita Mozgunov";
pres.subject = "CFE-CMStatistics 2026, Berlin";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;

const W = 13.333, X0 = 0.6, CW = W - 2 * X0; // content width 12.133

// ---------------------------------------------------------------- layouts --
pres.defineSlideMaster({
  title: "Title",
  background: { color: C.text2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 1.45, w: 11.7, h: 2.0,
        fontSize: 44, bold: true, color: C.background1, valign: "bottom", align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "subtitle", type: "body", x: 0.8, y: 3.6, w: 11.7, h: 0.7,
        fontSize: 28, color: BLUE_LT, valign: "top", margin: 0 }, text: "" } },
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

// Mini-markup for maths: _{sub} and ^{sup}; everything set in Cambria Math.
function eqRuns(src, opts = {}) {
  const runs = [];
  const re = /([_^])\{([^}]*)\}/g;
  let last = 0, m;
  const base = { fontFace: MATH, ...opts };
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
  const runs = [];
  lines.forEach((ln, i) => {
    const prompt = ln.startsWith("> ");
    runs.push({ text: ln.length ? ln : " ", options: {
      fontFace: MONO, fontSize,
      color: ln.startsWith("#") ? MUTE : (prompt ? C.accent1 : C.text1),
      breakLine: i < lines.length - 1 } });
  });
  s.addText(runs, { isTextBox: true, x: box.x + 0.25, y: box.y + 0.2, w: box.w - 0.5,
    h: box.h - 0.4, margin: 0, valign: "top", lineSpacingMultiple: 1.05, objectName: "code" });
}
function numberBadge(s, n, x, y, d = 0.5, fill = C.accent1) {
  s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fill }, line: { color: fill },
    objectName: `badge ${n}` });
  s.addText(String(n), { isTextBox: true, x, y, w: d, h: d, margin: 0, align: "center",
    valign: "middle", fontSize: 18, bold: true, color: C.background1 });
}
function card(s, box, fill = C.background2, name = "card") {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { ...box, fill: { color: fill }, line: { color: fill },
    rectRadius: 0.1, objectName: name });
}
function stat(s, big, label, x, y, w, color = C.text2, bigSize = 44) {
  s.addText(big, { isTextBox: true, x, y, w, h: bigSize / 60, margin: 0, fontSize: bigSize,
    bold: true, color, fontFace: THEME.headFontFace, valign: "bottom" });
  s.addText(label, { isTextBox: true, x, y: y + bigSize / 60 + 0.05, w, h: 0.75, margin: 0,
    fontSize: 15, color: C.text1, valign: "top" });
}
function image(s, f, box, alt) { s.addImage({ path: FIG(f), ...box, altText: alt }); }
function caption(s, t, box) {
  s.addText(t, { isTextBox: true, margin: 0, fontSize: 13, color: MUTE, italic: true, valign: "top", ...box });
}

// =========================================================== 1. title ====
newSection("Opening");
{
  const s = slide("Title");
  s.addText("Penalised maximum likelihood for interval-censored survival data", { placeholder: "title" });
  s.addText([{ text: "The " }, { text: "survivalMPL", options: { bold: true } }, { text: " R package" }],
    { placeholder: "subtitle" });
  s.addText("Nikita Mozgunov¹, Dominique-Laurent Couturier¹, Jun Ma², Stephane Heritier³, Maurizio Manuguerra², Serigne Lo⁴",
    { placeholder: "authors" });
  s.addText("¹ MRC Biostatistics Unit, University of Cambridge   ² Macquarie University   ³ Monash University   ⁴ Melanoma Institute Australia",
    { placeholder: "affil" });
  s.addText("CFE-CMStatistics 2026  ·  HTW Berlin  ·  12–14 December 2026", { placeholder: "venue" });
  s.addNotes(
    "[0:00, 30 s] Hello. This talk is about survivalMPL, an R package for Cox models when event times are " +
    "not observed exactly: right-, left- and interval-censored data, with optional delayed entry. " +
    "The method is penalised likelihood (Ma, Heritier and Lo); the news is the software: a modular rewrite, " +
    "leaner numerics and full documentation.");
}

// ============================================================ 2. problem ===
newSection("Problem and method");
{
  const s = slide("Content", "Trials observe visits, not events");
  image(s, "observed.png", { x: X0, y: 1.45, w: 6.4, h: 4.75 },
    "Follow-up of 22 bcos2 patients: blue lines while known event-free, orange boxes where the event lies.");
  caption(s, "bcos2 breast-cosmesis trial, 22 of 94 women. Blue: known to be event-free. Orange: the event lies somewhere in here.",
    { x: X0, y: 6.25, w: 6.4, h: 0.6 });

  const rx = 7.55, rw = W - X0 - rx;
  s.addText("0 of 94", { isTextBox: true, x: rx, y: 1.5, w: rw, h: 1.05, margin: 0, fontSize: 66,
    bold: true, color: C.accent3, fontFace: THEME.headFontFace, valign: "bottom" });
  text(s, "event times in bcos2 are observed exactly", { x: rx, y: 2.6, w: rw, h: 0.45, fontSize: 20 });

  const tiles = [["51", "interval"], ["38", "right"], ["5", "left"]];
  const tw = (rw - 2 * 0.25) / 3;
  tiles.forEach(([n, l], i) => {
    const x = rx + i * (tw + 0.25);
    card(s, { x, y: 3.35, w: tw, h: 1.2 }, C.background2, `tile ${l}`);
    s.addText(n, { isTextBox: true, x, y: 3.42, w: tw, h: 0.62, margin: 0, align: "center",
      fontSize: 34, bold: true, color: C.text2, fontFace: THEME.headFontFace });
    s.addText(`${l} censored`, { isTextBox: true, x, y: 4.02, w: tw, h: 0.4, margin: 0, align: "center",
      fontSize: 15, color: C.text1 });
  });
  text(s, [
    { text: "The usual workaround: ", options: { bold: true } },
    { text: "put each event at the interval midpoint and run coxph(). In bcos2 that means making up 56 of 94 event times, and no baseline hazard comes back." },
  ], { x: rx, y: 4.85, w: rw, h: 1.6, fontSize: 19 });
  s.addNotes(
    "[0:30, 1.5 min] In a trial, the event is detected at a visit. We know it happened between two visits, " +
    "not when. bcos2 is the classic breast-cosmesis trial: 94 women, and not a single exact event time. " +
    "51 are interval-censored, 38 right-censored, 5 left-censored. The common workaround is to impute a midpoint " +
    "and fit a standard Cox model: 56 of the 94 times are then made up, and the partial likelihood gives no " +
    "hazard function at all.");
}

// ===================================================== 3. one likelihood ===
{
  const s = slide("Content", "One likelihood covers every observation scheme");
  eq(s, "h_{i}(t) = h_{0}(t) exp(x_{i}^{T}β),     S_{i}(t) = exp{ −H_{0}(t) exp(x_{i}^{T}β) }",
    { x: X0, y: 1.45, w: CW, h: 0.55 }, { fontSize: 24 });

  // Legend
  const ly = 2.2;
  s.addShape(pres.shapes.LINE, { x: X0, y: ly + 0.15, w: 0.45, h: 0, line: { color: C.accent1, width: 4 } });
  text(s, "under observation, event-free", { x: X0 + 0.55, y: ly, w: 3.2, h: 0.3, fontSize: 14, color: MUTE });
  s.addShape(pres.shapes.RECTANGLE, { x: 4.2, y: ly + 0.07, w: 0.45, h: 0.16,
    fill: { color: C.accent2, transparency: 25 }, line: { color: C.accent2, width: 1 } });
  text(s, "the event lies in here", { x: 4.75, y: ly, w: 2.5, h: 0.3, fontSize: 14, color: MUTE });
  s.addShape(pres.shapes.OVAL, { x: 7.15, y: ly + 0.06, w: 0.18, h: 0.18,
    fill: { color: C.accent3 }, line: { color: C.accent3 } });
  text(s, "exact event time", { x: 7.45, y: ly, w: 2.2, h: 0.3, fontSize: 14, color: MUTE });
  text(s, "contribution to the likelihood", { x: 9.05, y: ly, w: 3.68, h: 0.3, fontSize: 14, color: MUTE, align: "right" });

  const rows = [
    { name: "Exact event", lik: "h_{i}(t_{i}) S_{i}(t_{i})", kind: "exact" },
    { name: "Right censored", lik: "S_{i}(t_{i}^{L})", kind: "right" },
    { name: "Left censored", lik: "1 − S_{i}(t_{i}^{R})", kind: "left" },
    { name: "Interval censored", lik: "S_{i}(t_{i}^{L}) − S_{i}(t_{i}^{R})", kind: "interval" },
    { name: "Left truncated", lik: "( · ) ∕ S_{i}(e_{i})", kind: "trunc" },
  ];
  const gx0 = 3.55, gx1 = 8.6, rh = 0.76, y0 = 2.62;
  const gx = (f) => gx0 + f * (gx1 - gx0);
  rows.forEach((r, k) => {
    const y = y0 + k * rh, mid = y + rh / 2;
    if (k > 0) s.addShape(pres.shapes.LINE, { x: X0, y, w: CW, h: 0, line: { color: RULE, width: 0.75 } });
    text(s, r.name, { x: X0, y: mid - 0.2, w: 2.9, h: 0.4, fontSize: 20, bold: true, valign: "middle" });
    s.addShape(pres.shapes.LINE, { x: gx0, y: mid, w: gx1 - gx0, h: 0, line: { color: RULE, width: 1.5 } });
    const blue = (a, b) => s.addShape(pres.shapes.LINE, { x: gx(a), y: mid, w: gx(b) - gx(a), h: 0,
      line: { color: C.accent1, width: 4 } });
    const box = (a, b) => s.addShape(pres.shapes.RECTANGLE, { x: gx(a), y: mid - 0.1, w: gx(b) - gx(a), h: 0.2,
      fill: { color: C.accent2, transparency: 25 }, line: { color: C.accent2, width: 1 } });
    const tick = (a) => s.addShape(pres.shapes.LINE, { x: gx(a), y: mid - 0.2, w: 0, h: 0.4,
      line: { color: C.text2, width: 2.5 } });
    if (r.kind === "exact") {
      blue(0, 0.62);
      s.addShape(pres.shapes.OVAL, { x: gx(0.62) - 0.11, y: mid - 0.11, w: 0.22, h: 0.22,
        fill: { color: C.accent3 }, line: { color: C.accent3 } });
    } else if (r.kind === "right") { blue(0, 0.62); box(0.62, 1); tick(0.62); }
    else if (r.kind === "left") { box(0, 0.35); tick(0.35); }
    else if (r.kind === "interval") { blue(0, 0.42); box(0.42, 0.8); tick(0.42); tick(0.8); }
    else { tick(0.28); blue(0.28, 1); }
    eq(s, r.lik, { x: 9.05, y: mid - 0.25, w: 3.68, h: 0.5, align: "right", valign: "middle" }, { fontSize: 22 });
  });
  caption(s, "Left truncation (delayed entry, entry =) combines with any of the four. It currently requires the uniform basis.",
    { x: X0, y: 6.52, w: CW, h: 0.3 });
  s.addNotes(
    "[2:00, 1.5 min] The model is the ordinary proportional hazards model. What changes is the likelihood " +
    "contribution of each subject: f = hS for an exact event, S at the last contact for right censoring, " +
    "one minus S for left censoring, and the difference of two survival values for an interval. Delayed entry " +
    "divides by S at entry. All of these are functions of the cumulative baseline hazard, so if we can write " +
    "H0 down, we can write the full likelihood. That is why we need h0 itself, not just beta.");
}

// ======================================================= 4. the penalty ===
{
  const s = slide("Content", "The baseline hazard is a non-negative mixture of bases");
  const lw = 6.3;
  text(s, "Approximate h₀ in an m-dimensional space", { x: X0, y: 1.5, w: lw, h: 0.4, fontSize: 18, bold: true, color: C.accent1 });
  eq(s, "h_{0}(t) = Σ_{u} θ_{u} ψ_{u}(t),     θ_{u} ≥ 0", { x: X0 + 0.2, y: 1.98, w: lw, h: 0.5 });
  eq(s, "H_{0}(t) = Σ_{u} θ_{u} Ψ_{u}(t),     Ψ_{u}(t) = ∫_{0}^{t} ψ_{u}(s) ds", { x: X0 + 0.2, y: 2.52, w: lw, h: 0.5 });

  text(s, "Maximise a penalised log-likelihood", { x: X0, y: 3.3, w: lw, h: 0.4, fontSize: 18, bold: true, color: C.accent1 });
  eq(s, "Φ(β, θ) = ℓ(β, θ) − λ θ^{T}Rθ", { x: X0 + 0.2, y: 3.78, w: lw, h: 0.5 });
  eq(s, "R_{uv} = ∫ ψ_{u}^{(k)}(t) ψ_{v}^{(k)}(t) dt   (roughness of order k)", { x: X0 + 0.2, y: 4.32, w: lw, h: 0.5 }, { fontSize: 20 });

  text(s, [
    { text: "Knots at quantiles of the observed times; m moderate and fixed, λ does the smoothing.", options: { bullet: true, breakLine: true } },
    { text: "θ ≥ 0 is a constraint inside the optimiser, not a correction applied afterwards.", options: { bullet: true } },
  ], { x: X0, y: 5.1, w: lw, h: 1.6, fontSize: 18, paraSpaceAfter: 8 });

  image(s, "basis-shapes.png", { x: 7.15, y: 1.45, w: 5.58, h: 4.27 },
    "The four basis families psi_u(t): uniform steps, M-splines, Gaussian and Epanechnikov kernels.");
  caption(s, "ψᵤ(t) for the four families on the melanoma event times (t in years, 6 interior knots for legibility).",
    { x: 7.15, y: 5.85, w: 5.58, h: 0.6 });
  s.addNotes(
    "[3:30, 1.5 min] We represent h0 as a non-negative combination of m basis functions, so H0 is the same " +
    "combination of their integrals. Four families are available: uniform steps, cubic M-splines, Gaussian and " +
    "Epanechnikov kernels. The roughness penalty lambda theta' R theta keeps the estimate smooth; R integrates " +
    "products of k-th derivatives. Knots sit at quantiles of the observed times. Non-negativity of theta is a " +
    "constraint, which matters for the algorithm and for inference.");
}

// ===================================================== 5. estimation ======
{
  const s = slide("Content", "Estimation: three alternating updates");
  const cw = (CW - 2 * 0.35) / 3, cy = 1.5, ch = 3.3;
  const cards = [
    { n: 1, head: "β: Newton step", eq: "β ← β + ω_{1} [−∇^{2}_{β}Φ]^{−1} ∇_{β}Φ",
      body: "Line search on ω₁ ∈ (0, 1] so Φ never decreases." },
    { n: 2, head: "θ: multiplicative step", eq: "θ ← θ + ω_{2} D ∇_{θ}Φ",
      body: "D is diagonal and built from θ itself, so every θᵤ stays non-negative." },
    { n: 3, head: "λ: marginal likelihood", eq: "θ ~ N(0, σ^{2}R^{−1})",
      body: "λ = 1 ∕ (2σ²). Outer loop: σ² = θᵀRθ ∕ df, with df the model degrees of freedom, until df settles." },
  ];
  cards.forEach((c, i) => {
    const x = X0 + i * (cw + 0.35);
    card(s, { x, y: cy, w: cw, h: ch }, C.background2, `step ${c.n}`);
    numberBadge(s, c.n, x + 0.3, cy + 0.3);
    text(s, c.head, { x: x + 0.95, y: cy + 0.3, w: cw - 1.15, h: 0.5, fontSize: 20, bold: true, color: C.text2, valign: "middle" });
    eq(s, c.eq, { x: x + 0.3, y: cy + 1.1, w: cw - 0.5, h: 0.6, valign: "middle" }, { fontSize: 20 });
    text(s, c.body, { x: x + 0.3, y: cy + 1.95, w: cw - 0.6, h: 1.2, fontSize: 17 });
  });

  card(s, { x: X0, y: 5.1, w: CW, h: 1.55 }, BLUE_LT, "inference");
  text(s, "Inference", { x: X0 + 0.3, y: 5.25, w: 2.2, h: 0.4, fontSize: 20, bold: true, color: C.text2 });
  eq(s, "√n (η̂ − η_{0}) → N(0, F^{−1}G F^{−1}),   η = (β, θ)", { x: X0 + 2.5, y: 5.22, w: 9.2, h: 0.5 }, { fontSize: 21 });
  text(s, "Active constraints (θᵤ = 0) are handled by restricting F to the free parameters. vcov(), confint() and predict() all use this covariance.",
    { x: X0 + 0.3, y: 5.8, w: CW - 0.6, h: 0.75, fontSize: 17 });
  s.addNotes(
    "[5:00, 2 min] Estimation alternates two updates. Beta gets a Newton step with a line search. Theta gets a " +
    "multiplicative-iterative step: a gradient step scaled by a diagonal matrix built from theta itself, which " +
    "keeps every component non-negative without projection. Lambda is chosen by marginal likelihood: read the " +
    "penalty as a normal prior on theta with variance sigma squared R inverse, and update sigma squared in an " +
    "outer loop as theta' R theta over the effective degrees of freedom. For inference, the constrained MPL " +
    "estimator is asymptotically normal with a sandwich covariance; parameters at the boundary are dropped from F. " +
    "This is what vcov, confint and predict return.");
}

// ===================================================== 6. four bases ======
{
  const s = slide("Content", "Same model, four bases: the hazards differ, survival agrees");
  image(s, "four-bases.png", { x: X0 + 0.05, y: 1.4, w: 12.0, h: 4.33 },
    "Baseline hazard and baseline survival on the melanoma data for the four basis families.");
  stat(s, "2.9×", "largest ratio between any two of the four baseline-hazard estimates", X0, 5.8, 3.9, C.accent3, 32);
  stat(s, "6.3 pp", "largest spread between the four baseline-survival curves", X0 + 4.2, 5.8, 3.9, C.accent4, 32);
  caption(s, "melanoma: 300 simulated subjects, partly interval-censored, 8 covariates. λ chosen automatically for each basis.",
    { x: X0 + 8.4, y: 5.95, w: CW - 8.4, h: 0.9 });
  s.addNotes(
    "[7:00, 1.5 min] Here is the same melanoma model fitted with each basis, smoothing chosen automatically. " +
    "On the hazard scale (log axes) the bases visibly disagree: up to a factor of 2.9 at early times, where " +
    "data are thin. On the survival scale they agree to within about 6 percentage points. The basis matters " +
    "if you want to read the hazard; the survival curve and the coefficients are robust to the choice. " +
    "M-splines are our usual recommendation.");
}

// =================================================== 7. architecture ======
newSection("The package");
{
  const s = slide("Content", "Four separated stages behind one stable call");
  const bw = 2.72, gap = (CW - 4 * bw) / 3, by = 1.5, bh = 2.85;
  const stages = [
    ["Specification", ["formula with Surv()", "type = \"interval2\"", "entry =", "basis =", "control ="]],
    ["Estimation", ["penalised likelihood", "Newton + MI updates", "θ ≥ 0 constraint", "λ by marginal", "  likelihood"]],
    ["Inference", ["sandwich covariance", "SEs for β and θ", "hazard and survival", "  bands"]],
    ["Post-processing", ["print   summary", "predict residuals", "plot    coef", "vcov    confint"]],
  ];
  stages.forEach(([h, items], i) => {
    const x = X0 + i * (bw + gap);
    card(s, { x, y: by, w: bw, h: bh }, C.background2, `stage ${h}`);
    text(s, h, { x: x + 0.25, y: by + 0.22, w: bw - 0.5, h: 0.45, fontSize: 21, bold: true, color: C.text2 });
    s.addText(items.map((t, k) => ({ text: t, options: { breakLine: k < items.length - 1 } })),
      { isTextBox: true, x: x + 0.25, y: by + 0.8, w: bw - 0.4, h: bh - 1.0, margin: 0, fontFace: MONO,
        fontSize: 14, color: C.text1, valign: "top", paraSpaceAfter: 4 });
    if (i < 3) s.addShape(pres.shapes.CHEVRON,
      { x: x + bw + gap / 2 - 0.13, y: by + bh / 2 - 0.2, w: 0.26, h: 0.4,
        fill: { color: C.accent2 }, line: { color: C.accent2 }, objectName: "arrow" });
  });

  text(s, "8 S3 methods for fitted objects", { x: X0, y: 4.65, w: 6, h: 0.4, fontSize: 18, bold: true, color: C.accent1 });
  const chips = ["coef()", "confint()", "plot()", "predict()", "print()", "residuals()", "summary()", "vcov()"];
  const chw = (CW - 7 * 0.14) / 8;
  chips.forEach((c, i) => {
    const x = X0 + i * (chw + 0.14);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 5.1, w: chw, h: 0.5, fill: { color: BLUE_LT },
      line: { color: BLUE_LT }, rectRadius: 0.06, objectName: `chip ${c}` });
    s.addText(c, { isTextBox: true, x, y: 5.1, w: chw, h: 0.5, margin: 0, align: "center", valign: "middle",
      fontFace: MONO, fontSize: 15, color: C.text2 });
  });
  text(s, "Each stage talks only to its neighbours. A new basis, penalty or censoring scheme changes one stage and leaves coxph_mpl() as it was. vcov() and confint() are new in the development version.",
    { x: X0, y: 5.85, w: CW, h: 0.9, fontSize: 18 });
  s.addNotes(
    "[8:30, 1.5 min] The software. The old code was one long function. It is now split into four stages: " +
    "specification, estimation, inference and post-processing, with the same coxph_mpl() call on top. " +
    "Fitted objects get eight S3 methods; vcov and confint are new, so the standard R idioms for intervals now " +
    "just work. The point of the split is that new functionality lands in one stage only.");
}

// ================================================== 8. extension point ====
{
  const s = slide("Content", "Adding a basis means writing one new file");
  code(s, [
    "# R/basis-msplines.R",
    ".msplines_spec <- list(",
    "  name             = \"msplines\",",
    "  aliases          = c(\"m\", \"ms\"),",
    "  label            = \"M-Splines\",",
    "  default_n_knots  = c(8L, 2L),",
    "  penalty_order_fn = function(p, order) order - 1L,",
    "  knots_fn         = .msplines_knots_fn,",
    "  matrix_fn        = .msplines_matrix_fn,",
    "  penalty_fn       = .msplines_penalty_fn",
    ")",
    "",
    "# R/zzz.R, inside .onLoad()",
    "register_basis(.msplines_spec)",
  ], { x: X0, y: 1.5, w: 6.9, h: 4.6 }, 15);

  const rx = 7.85, rw = W - X0 - rx;
  const steps = [
    ["Write three functions", "knot placement, the basis matrices ψ(t) and Ψ(t), the penalty matrix R"],
    ["Describe them in a spec", "name, aliases, default knots, penalty order"],
    ["Register it at load time", "one line in zzz.R; list_bases() then shows it"],
  ];
  steps.forEach(([h, b], i) => {
    const y = 1.55 + i * 1.3;
    numberBadge(s, i + 1, rx, y, 0.5, C.accent2);
    text(s, h, { x: rx + 0.7, y: y + 0.02, w: rw - 0.7, h: 0.45, fontSize: 20, bold: true, color: C.text2 });
    text(s, b, { x: rx + 0.7, y: y + 0.48, w: rw - 0.7, h: 0.75, fontSize: 16 });
  });
  card(s, { x: rx, y: 5.1, w: rw, h: 1.0 }, ORANGE_LT, "registry note");
  text(s, "Registry dispatchers replaced the if/else chains at all 18 call sites.",
    { x: rx + 0.25, y: 5.2, w: rw - 0.5, h: 0.8, fontSize: 16, valign: "middle" });
  s.addNotes(
    "[10:00, 1.5 min] The extension point. Each basis is a spec: three functions (knots, basis matrices, penalty) " +
    "plus metadata, registered when the package loads. The fitting code never names a basis; it calls " +
    "dispatchers like compute_basis_matrix(). So a fifth family is a new file, not an edit to coxph_mpl(). " +
    "The same idea is the route for alternative penalties.");
}

// ===================================================== 9. numerics =======
{
  const s = slide("Content", "Leaner numerics: no n × n matrices");
  const lw = 6.6;
  text(s, "Hessian blocks for β, one per censoring type", { x: X0, y: 1.5, w: lw, h: 0.4, fontSize: 18, bold: true, color: C.accent1 });
  text(s, "Before", { x: X0, y: 2.1, w: 2, h: 0.35, fontSize: 16, bold: true, color: C.accent3 });
  code(s, ["t(X) %*% diag(w, n) %*% X"], { x: X0, y: 2.5, w: lw, h: 0.75 }, 18);
  text(s, "materialises a dense n × n diagonal matrix", { x: X0, y: 3.32, w: lw, h: 0.35, fontSize: 16, color: MUTE });
  text(s, "After", { x: X0, y: 3.9, w: 2, h: 0.35, fontSize: 16, bold: true, color: C.accent4 });
  code(s, ["crossprod(X, w * X)"], { x: X0, y: 4.3, w: lw, h: 0.75 }, 18);
  text(s, "n × p work and a p × p result; gradients rewritten the same way", { x: X0, y: 5.12, w: lw, h: 0.35, fontSize: 16, color: MUTE });

  const rx = 7.75, rw = W - X0 - rx;
  stat(s, "20 GB", "the dense diagonal the old code would build for hiroshima's 50,620 deaths (50,620² × 8 bytes)", rx, 1.45, rw, C.accent3, 40);
  stat(s, "86,611", "subjects in hiroshima, rebuilt from the RERF survivor tables, fitted with delayed entry", rx, 3.2, rw, C.text2, 40);
  stat(s, "v0.2-4", "β and log-likelihood agree with CRAN 0.2-4 at fixed smoothing", rx, 4.95, rw, C.accent4, 40);
  s.addNotes(
    "[11:30, 1.5 min] A small change with a large effect. The Hessian for beta was assembled as X' diag(w) X, " +
    "which builds an n by n diagonal matrix for each censoring type. For the hiroshima cohort, the 50,620 deaths " +
    "alone would need a 20 GB matrix. crossprod with a weighted X does the same arithmetic in n by p. At fixed " +
    "smoothing, coefficients and log-likelihood agree with the CRAN release to ten decimal places. With automatic " +
    "smoothing, interval-censored fits differ in about the fourth decimal (around 0.003 SE).");
}

// ================================================= 10. worked example ====
newSection("Example");
{
  const s = slide("Content", "A worked example: breast cosmesis after radiotherapy");
  code(s, [
    "library(survivalMPL)",
    "fit <- coxph_mpl(",
    "  Surv(left, right, type = \"interval2\") ~ treatment,",
    "  data = bcos2, basis = \"msplines\")",
    "",
    "> round(exp(cbind(HR = coef(fit), confint(fit))), 2)",
    "                   HR 2.5 % 97.5 %",
    "treatmentRadChem 2.44  1.37   4.35",
    "",
    "> predict(fit, type = \"survival\", i = 47, time = c(24, 36))",
    "  time survival     se    low   high",
    "    24   0.4499 0.0574 0.3351 0.5648",
    "    36   0.2273 0.0461 0.1351 0.3194",
  ], { x: X0, y: 1.5, w: 7.75, h: 4.0 }, 15);
  caption(s, "i = 47 is a woman in the radiotherapy + chemotherapy arm.", { x: X0, y: 5.6, w: 7.75, h: 0.35 });

  const rx = 8.75, rw = W - X0 - rx;
  text(s, "What it means", { x: rx, y: 1.5, w: rw, h: 0.4, fontSize: 18, bold: true, color: C.accent1 });
  stat(s, "2.44", "hazard ratio for adding chemotherapy (95% CI 1.37 to 4.35)", rx, 1.95, rw, C.accent3, 40);
  stat(s, "45%", "chance of no deterioration at 2 years with both treatments (34 to 56)", rx, 3.45, rw, C.text2, 40);
  stat(s, "23%", "at 3 years (14 to 32)", rx, 4.95, rw, C.text2, 40);
  s.addNotes(
    "[13:00, 1.5 min] The whole analysis is one call, with a standard Surv object of type interval2. " +
    "Standard R idioms work: exp of coef and confint gives a hazard ratio of 2.44, 1.37 to 4.35. " +
    "predict gives absolute survival at any time you name, with standard errors: 45 percent free of " +
    "deterioration at two years for a woman given both treatments, 23 percent at three. " +
    "Every woman here is censored; no event time was invented.");
}

// ================================================= 11. what comes back ===
{
  const s = slide("Content", "Smooth survival with bands, and no event times made up");
  text(s, "Survival by arm, 95% bands", { x: X0, y: 1.42, w: 5.9, h: 0.38, fontSize: 18, bold: true, color: C.text2 });
  image(s, "survival-arms.png", { x: X0, y: 1.85, w: 5.65, h: 4.31 },
    "Fitted survival curves for radiotherapy and radiotherapy plus chemotherapy, with 95% bands.");
  text(s, "Baseline survival against midpoint + coxph()", { x: 6.95, y: 1.42, w: 5.8, h: 0.38, fontSize: 18, bold: true, color: C.text2 });
  image(s, "vs-midpoint.png", { x: 6.95, y: 1.85, w: 5.65, h: 4.31 },
    "MPL baseline survival with band against the step function from midpoint imputation and coxph().");
  text(s, [
    { text: "The treatment effect barely moves (log HR 0.894 against 0.906). ", options: {} },
    { text: "What differs: the midpoint fit needs 56 made-up event times and returns a step function with no hazard.", options: { bold: true } },
  ], { x: X0, y: 6.25, w: CW, h: 0.65, fontSize: 17 });
  s.addNotes(
    "[14:30, 1.5 min] Left: survival by arm, with pointwise 95% bands, smooth because the hazard is smooth. " +
    "Right: our baseline survival against the usual workaround, midpoint imputation and coxph. Honestly, " +
    "the treatment effect is almost the same here, 0.894 against 0.906. The difference is what you have to " +
    "assume to get there, 56 invented event times, and what you get back: a step function with no hazard, " +
    "against a smooth hazard with standard errors.");
}

// ====================================================== 12. docs =========
newSection("Documentation and close");
{
  const s = slide("Content", "Worked articles on the package website");
  const groups = [
    ["GETTING STARTED", ["Getting started"]],
    ["CENSORING AND TRUNCATION", ["Right censoring", "Interval censoring", "Left truncation"]],
    ["MODELLING CHOICES", ["Control parameters", "Basis comparison", "coxph() vs coxph_mpl()"]],
  ];
  let y = 1.5;
  const lw = 5.9;
  groups.forEach(([g, items]) => {
    text(s, g, { x: X0, y, w: lw, h: 0.3, fontSize: 13, bold: true, color: C.accent2, charSpacing: 1.5 });
    y += 0.38;
    items.forEach((it) => {
      s.addShape(pres.shapes.RECTANGLE, { x: X0, y: y + 0.12, w: 0.14, h: 0.14,
        fill: { color: C.accent1 }, line: { color: C.accent1 }, objectName: "marker" });
      text(s, it, { x: X0 + 0.35, y, w: lw - 0.35, h: 0.38, fontSize: 19 });
      y += 0.42;
    });
    y += 0.22;
  });
  caption(s, "pkgdown site: function reference, 7 articles, searchable and cross-linked.", { x: X0, y: 6.3, w: lw, h: 0.4 });

  const rx = 6.75, rw = W - X0 - rx;
  text(s, "Three datasets ship with the package", { x: rx, y: 1.45, w: rw, h: 0.4, fontSize: 18, bold: true, color: C.accent1 });
  const ds = [
    ["bcos2", "94 women, breast cosmesis; interval-, left- and right-censored"],
    ["melanoma", "300 simulated subjects, partly interval-censored, 8 covariates"],
    ["hiroshima", "86,611 subjects, delayed entry"],
  ];
  ds.forEach(([n, d], i) => {
    const yy = 1.95 + i * 0.95;
    card(s, { x: rx, y: yy, w: rw, h: 0.8 }, C.background2, `dataset ${n}`);
    s.addText(n, { isTextBox: true, x: rx + 0.25, y: yy, w: 1.75, h: 0.8, margin: 0, valign: "middle",
      fontFace: MONO, fontSize: 18, bold: true, color: C.text2 });
    text(s, d, { x: rx + 2.05, y: yy, w: rw - 2.25, h: 0.8, fontSize: 16, valign: "middle" });
  });
  text(s, "Smoke and snapshot tests run before every commit.",
    { x: rx, y: 4.95, w: rw, h: 0.7, fontSize: 17 });
  code(s, ["remotes::install_github(\"survivalMPL/survivalMPL\",", "                        ref = \"test-dev\")"], { x: rx, y: 5.6, w: rw, h: 0.95 }, 14);
  s.addNotes(
    "[16:00, 1.5 min] Adoption needs documentation. There is a pkgdown site with a reference page per function " +
    "and seven articles: one per observation scheme, plus control parameters, a basis comparison, and MPL against " +
    "coxph. Three datasets ship with the package, and every example runs as written. The development version " +
    "installs from the test-dev branch on GitHub; CRAN currently has 0.2-4.");
}

// ===================================================== 13. close ========
{
  const s = slide("Closing", "Take-home");
  const pts = [
    ["Fit the intervals directly", "Right, left and interval censoring and delayed entry in one likelihood. Nothing imputed, nothing discarded."],
    ["A smooth baseline hazard with standard errors", "Four basis families, θ ≥ 0 by construction, λ chosen by marginal likelihood."],
    ["Built to be extended", "A new basis is one file. Leaner numerics, 8 S3 methods, documented and tested."],
  ];
  pts.forEach(([h, b], i) => {
    const y = 1.55 + i * 1.3;
    numberBadge(s, i + 1, X0, y + 0.02, 0.55, C.accent2);
    s.addText(h, { isTextBox: true, x: X0 + 0.8, y, w: 7.0, h: 0.5, margin: 0, fontSize: 24, bold: true,
      color: C.background1, valign: "middle" });
    s.addText(b, { isTextBox: true, x: X0 + 0.8, y: y + 0.52, w: 7.0, h: 0.7, margin: 0, fontSize: 17,
      color: BLUE_LT, valign: "top" });
  });

  const rx = 8.95, rw = W - X0 - rx;
  s.addText([
    { text: "Development version", options: { bold: true, color: C.background1, breakLine: true } },
    { text: "github.com/survivalMPL/survivalMPL", options: { fontFace: MONO, fontSize: 14, breakLine: true } },
    { text: " ", options: { fontSize: 8, breakLine: true } },
    { text: "CRAN (0.2-4, before this rewrite)", options: { bold: true, color: C.background1, breakLine: true } },
    { text: "install.packages(\"survivalMPL\")", options: { fontFace: MONO, fontSize: 14, breakLine: true } },
    { text: " ", options: { fontSize: 8, breakLine: true } },
    { text: "Contact", options: { bold: true, color: C.background1, breakLine: true } },
    { text: "nikita.mozgunov@mrc-bsu.cam.ac.uk", options: { fontSize: 15 } },
  ], { isTextBox: true, x: rx, y: 1.55, w: rw, h: 2.9, margin: 0, fontSize: 16, color: BLUE_LT, valign: "top" });

  s.addText([
    { text: "Ma J, Heritier S, Lo SN (2014). On the maximum penalized likelihood approach for proportional hazard models with right censored survival data. Computational Statistics & Data Analysis 74, 142–156.", options: { breakLine: true } },
    { text: "Ma J, Webb A, Hudson HM (2024). Likelihood Methods in Survival Analysis: With R Examples. Chapman & Hall/CRC." },
  ], { isTextBox: true, x: X0, y: 5.75, w: CW - 0.8, h: 0.95, margin: 0, fontSize: 12, color: BLUE_LT,
    valign: "bottom", paraSpaceAfter: 4 });
  s.addNotes(
    "[17:30, 1 min] Three things to take away. Fit the intervals you observe, not imputed times. You get a smooth " +
    "baseline hazard with standard errors, so absolute risk and survival, not only hazard ratios. And the package " +
    "is now built to be extended. Code and docs are on GitHub. Thank you; happy to take questions.");
}

// ------------------------------------------------------------------ write --
(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})();

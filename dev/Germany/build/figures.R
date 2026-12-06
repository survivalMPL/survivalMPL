## Slide-size figures for the CFE-CMStatistics 2026 talk (Berlin, Dec 2026).
##
## Re-draws the poster figures (dev/poster/0[2-4]*.R) one panel per picture, at
## the size each one occupies on a 13.33 x 7.5 in slide, so a point of type here
## is a point on the slide.  Reuses the poster's cached fits, so nothing is refit.
##
##   Rscript dev/Germany/build/figures.R      (run from the repository root)
##
## Also prints the numbers quoted on the worked-example slide, straight from
## the cached bcos2 fit, so the slide can be checked against them.

suppressMessages(pkgload::load_all(quiet = TRUE))
library(survival)
source(file.path("dev", "poster", "_theme.R"))

## Deck typography: Calibri / Consolas, white slide background.
systemfonts::register_font("SlideSans",
  plain = "C:/Windows/Fonts/calibri.ttf", bold = "C:/Windows/Fonts/calibrib.ttf",
  italic = "C:/Windows/Fonts/calibrii.ttf", bolditalic = "C:/Windows/Fonts/calibriz.ttf")
systemfonts::register_font("SlideMono",
  plain = "C:/Windows/Fonts/consola.ttf", bold = "C:/Windows/Fonts/consolab.ttf")
SANS <- "SlideSans"
MONO <- "SlideMono"
PAL$paper <- "#FFFFFF"

OUT <- file.path("dev", "Germany", "figures")
dir.create(OUT, recursive = TRUE, showWarnings = FALSE)

slide_png <- function(name, width, height, pointsize = 17) {
  ragg::agg_png(file.path(OUT, name), width = width, height = height,
                units = "in", res = 300, background = PAL$paper,
                scaling = 1, pointsize = pointsize)
}

cache <- readRDS(file.path("dev", "poster", "cache", "fits.rds"))
fit   <- cache$fit_bcos2
data(bcos2)
data(melanoma)

## ---------------------------------------------------------------------------
## 1. What bcos2 records: three censoring types, no exact event time
## ---------------------------------------------------------------------------
bc <- transform(bcos2,
  type = ifelse(is.na(left), "left", ifelse(is.na(right), "right", "interval")))
message("bcos2 censoring types: ",
        paste(names(table(bc$type)), table(bc$type), collapse = ", "))

set.seed(4)
pick <- function(ty, n) {
  ok <- which(bc$type == ty)
  ok <- sample(ok, min(n, length(ok)))
  key <- ifelse(bc$type[ok] == "left", bc$right[ok], bc$left[ok])
  ok[order(key)]
}
groups <- list(interval = pick("interval", 10), right = pick("right", 7),
               left = pick("left", 5))
glab <- c(interval = "interval", right = "right", left = "left")

rows <- list(); y <- 0; ticks <- c()
for (g in names(groups)) {
  ys <- y + seq_along(groups[[g]])
  rows[[g]] <- data.frame(i = groups[[g]], y = ys)
  ticks[g] <- mean(ys)
  y <- max(ys) + 1.6
}

slide_png("observed.png", width = 6.6, height = 4.9, pointsize = 17)
par(mar = c(3.2, 5.6, 0.6, 0.6), bg = PAL$paper, family = SANS, lend = 1, ljoin = 1)
x_max <- 62
plot(NA, xlim = c(0, x_max), ylim = c(y - 0.6, -0.4), axes = FALSE,
     xlab = "", ylab = "", yaxs = "i")
abline(v = seq(0, 60, 10), col = PAL$grid, lwd = 1.4)
bar <- 0.36
for (g in names(rows)) {
  for (k in seq_len(nrow(rows[[g]]))) {
    i <- rows[[g]]$i[k]; yy <- rows[[g]]$y[k]
    tL <- bc$left[i]; tR <- bc$right[i]
    if (g == "interval") {
      segments(0, yy, tL, yy, col = PAL$blue, lwd = 3)
      rect(tL, yy - bar, tR, yy + bar, col = adjustcolor(PAL$orange, 0.45),
           border = PAL$orange, lwd = 1.8)
    } else if (g == "right") {
      segments(0, yy, tL, yy, col = PAL$blue, lwd = 3)
      rect(tL, yy - bar, x_max, yy + bar, col = adjustcolor(PAL$orange, 0.16),
           border = NA)
      arrows(tL, yy, x_max * 0.99, yy, length = 0.07, angle = 22,
             col = PAL$orange, lwd = 2.2)
    } else {
      rect(0, yy - bar, tR, yy + bar, col = adjustcolor(PAL$orange, 0.45),
           border = PAL$orange, lwd = 1.8)
    }
  }
}
axis(1, at = seq(0, 60, 10), col = PAL$rule, col.axis = PAL$mute, lwd = 1.6,
     cex.axis = 0.95, family = SANS, tck = -0.02, mgp = c(3, 0.5, 0))
axis(2, at = ticks, labels = glab[names(ticks)], tick = FALSE, las = 1,
     cex.axis = 1.0, col.axis = PAL$ink2, family = SANS, mgp = c(3, 0.3, 0))
mtext("months since treatment", side = 1, line = 2.0, adj = 1, cex = 0.95,
      col = PAL$mute, family = SANS)
invisible(dev.off())

## ---------------------------------------------------------------------------
## 2. Survival by arm, with 95% bands  /  3. against midpoint + coxph()
## ---------------------------------------------------------------------------
tt <- seq(min(fit$knots$Alpha), max(fit$knots$Alpha), length.out = 400)
i_rad  <- which(bcos2$treatment == "Rad")[1]
i_chem <- which(bcos2$treatment == "RadChem")[1]
s_rad  <- predict(fit, type = "survival", i = i_rad,  time = tt)
s_chem <- predict(fit, type = "survival", i = i_chem, time = tt)

slide_png("survival-arms.png", width = 5.9, height = 4.5, pointsize = 17)
par(mar = c(3.4, 4.0, 0.8, 0.8), bg = PAL$paper, family = SANS, lend = 1, ljoin = 1)
plot(NA, xlim = range(tt), ylim = c(0, 1), axes = FALSE, xlab = "", ylab = "")
soft_grid()
ribbon(tt, s_rad$low,  s_rad$high,  PAL$blue,     alpha = 0.16)
ribbon(tt, s_chem$low, s_chem$high, PAL$orange_d, alpha = 0.16)
lines(tt, s_rad$survival,  col = PAL$blue,     lwd = 4)
lines(tt, s_chem$survival, col = PAL$orange_d, lwd = 4)
clean_axes(xlab = "months", ylab = expression(hat(S)(t)), cex.axis = 0.95)
legend("topright", legend = c("radiotherapy", "radiotherapy + chemotherapy"),
       col = c(PAL$blue, PAL$orange_d), lwd = 4, bty = "n", cex = 0.95,
       seg.len = 1.4, text.col = PAL$ink2, y.intersp = 1.2)
invisible(dev.off())

s0 <- baseline(fit, tt, "survival")
bc_mid  <- data.frame(t = cache$bcos2_mid, d = cache$bcos2_status,
                      treatment = bcos2$treatment)
cox_mid <- coxph(Surv(t, d) ~ treatment, data = bc_mid)
bh <- basehaz(cox_mid, centered = FALSE)
bh <- rbind(data.frame(hazard = 0, time = 0), bh[bh$time <= max(tt), ])

slide_png("vs-midpoint.png", width = 5.9, height = 4.5, pointsize = 17)
par(mar = c(3.4, 4.0, 0.8, 0.8), bg = PAL$paper, family = SANS, lend = 1, ljoin = 1)
plot(NA, xlim = range(tt), ylim = c(0, 1), axes = FALSE, xlab = "", ylab = "")
soft_grid()
ribbon(tt, s0$lo, s0$hi, PAL$blue, alpha = 0.16)
lines(bh$time, exp(-bh$hazard), type = "s", col = PAL$orange_d, lwd = 3)
lines(tt, s0$est, col = PAL$blue, lwd = 4)
clean_axes(xlab = "months", ylab = expression(hat(S)[0](t)), cex.axis = 0.95)
legend("bottomleft", legend = c("coxph_mpl() on the intervals", "midpoint + coxph()"),
       col = c(PAL$blue, PAL$orange_d), lwd = c(4, 3), bty = "n", cex = 0.95,
       seg.len = 1.4, text.col = PAL$ink2, y.intersp = 1.2)
invisible(dev.off())

## ---------------------------------------------------------------------------
## 4. The four basis families, psi_u(t), as a 2 x 2 grid
## ---------------------------------------------------------------------------
events <- sort(c(melanoma$t_L[melanoma$t_L > 0],
                 melanoma$t_R[is.finite(melanoma$t_R)]))
bases <- c("uniform", "msplines", "gaussian", "epanechikov")

slide_png("basis-shapes.png", width = 6.4, height = 4.9, pointsize = 16)
par(mfrow = c(2, 2), mar = c(2.4, 0.8, 2.0, 0.8), bg = PAL$paper,
    family = SANS, xaxs = "i", yaxs = "i", lend = 1, ljoin = 1)
for (b in bases) {
  ctrl  <- coxph_mpl.control(basis = b, n.obs = 200, n.knots = c(0, 6))
  knots <- survivalMPL:::compute_knots(ctrl, events)
  tv    <- seq(min(events[events > 0]), max(events), length.out = 1200)
  psi   <- survivalMPL:::compute_basis_matrix(tv, knots, b, ctrl$order, which = 1)
  m     <- ncol(psi)
  ymax  <- max(psi[is.finite(psi)]) * 1.12
  base_col <- BASIS_COL[[b]]
  cols <- colorRampPalette(c(lighten(base_col, 0.66), base_col,
                             darken(base_col, 0.30)))(m)
  plot(NA, xlim = range(tv), ylim = c(0, ymax), axes = FALSE, xlab = "", ylab = "")
  a <- knots$Alpha[knots$Alpha >= min(tv) & knots$Alpha <= max(tv)]
  abline(v = a, col = PAL$rule, lty = 3, lwd = 1.2)
  if (b == "uniform") {
    for (u in seq_len(m)) {
      inside <- which(psi[, u] > 0)
      if (!length(inside)) next
      rect(tv[min(inside)], 0, tv[max(inside)], psi[inside[1], u],
           col = adjustcolor(cols[u], alpha.f = 0.45), border = cols[u], lwd = 2)
    }
  } else {
    for (u in seq_len(m)) lines(tv, psi[, u], col = cols[u], lwd = 2.6)
  }
  axis(1, col = PAL$rule, col.axis = PAL$mute, lwd = 1.4, cex.axis = 0.85,
       family = SANS, tck = -0.035, mgp = c(3, 0.4, 0))
  mtext(BASIS_LAB[[b]], side = 3, line = 0.5, adj = 0, font = 2, cex = 1.0,
        col = base_col, family = MONO)
  mtext(sprintf("m = %d", m), side = 3, line = 0.5, adj = 1, cex = 0.85,
        col = PAL$mute, family = SANS)
}
invisible(dev.off())

## ---------------------------------------------------------------------------
## 5. Same melanoma model, four bases: baseline hazard and survival
## ---------------------------------------------------------------------------
fits  <- cache$fits
bn    <- names(fits)
cols  <- unname(BASIS_COL[bn])
labs  <- unname(BASIS_LAB[bn])
ev    <- events
tt2   <- exp(seq(log(0.005), log(as.numeric(quantile(ev, 0.95))), length.out = 600))
H <- sapply(fits, function(f) baseline(f, tt2, "hazard")$est)
S <- sapply(fits, function(f) baseline(f, tt2, "survival")$est)
message(sprintf("melanoma: hazard differs by up to %.1fx; survival agrees to %.1f pp",
                max(apply(H, 1, function(x) max(x) / min(x))),
                100 * max(apply(S, 1, function(x) diff(range(x))))))

XAT <- c(0.005, 0.02, 0.1, 0.5); XLB <- c("0.005", "0.02", "0.1", "0.5")
XLAB <- "t  (years, log scale)"
slide_png("four-bases.png", width = 12.2, height = 4.4, pointsize = 17)
par(mfrow = c(1, 2), mar = c(3.4, 4.4, 1.8, 1.2), bg = PAL$paper,
    family = SANS, lend = 1, ljoin = 1)
plot(NA, xlim = range(tt2), ylim = range(H) * c(1, 1.18), log = "xy",
     axes = FALSE, xlab = "", ylab = "")
soft_grid()
for (i in seq_along(bn)) lines(tt2, H[, i], col = cols[i], lwd = 3)
clean_axes(xlab = XLAB, ylab = expression(hat(h)[0](t)), cex.axis = 0.95,
           xat = XAT, xlabels = XLB)
panel_title("Baseline hazard: where the bases differ", cex = 1.05, line = 0.4)
plot(NA, xlim = range(tt2), ylim = c(0, 1), log = "x", axes = FALSE,
     xlab = "", ylab = "")
soft_grid()
for (i in seq_along(bn)) lines(tt2, S[, i], col = cols[i], lwd = 3)
clean_axes(xlab = XLAB, ylab = expression(hat(S)[0](t)), cex.axis = 0.95,
           xat = XAT, xlabels = XLB)
panel_title("Baseline survival: where they agree", cex = 1.05, line = 0.4)
legend("bottomleft", legend = labs, col = cols, lwd = 3, bty = "n",
       cex = 0.95, seg.len = 1.5, text.col = PAL$ink2, ncol = 2,
       x.intersp = 0.6, y.intersp = 1.15)
invisible(dev.off())

## ---------------------------------------------------------------------------
## Numbers for the worked-example slide
## ---------------------------------------------------------------------------
cat("\n--- worked example (bcos2, msplines) ---\n")
print(summary(fit)$Beta)
print(round(exp(cbind(HR = coef(fit), confint(fit))), 2))
print(predict(fit, type = "survival", i = 47, time = c(24, 36)))
cat("bcos2 row 47 treatment:", as.character(bcos2$treatment[47]), "\n")
cat("n =", nrow(bcos2), "\n")
cat("midpoint coxph log HR:", coef(cox_mid), " SE:", sqrt(diag(vcov(cox_mid))), "\n")
message("figures written to ", OUT)

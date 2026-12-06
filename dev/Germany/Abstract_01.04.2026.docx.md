**Penalised Maximum Likelihood for Interval-Censored Survival Data: The survivalMPL R Package**

**Introduction**

Interval-censored survival data arise naturally in clinical trials where the exact event time is not directly observed but is known to lie between two assessment visits. The survivalMPL R package provides penalised maximum likelihood estimation of Cox proportional hazards models that handle right, left and interval censoring within a unified framework, producing a smooth, non-parametric estimate of the baseline hazard function. We present the latest developments in the package, focusing on software architecture, extensibility, usability and reproducibility.

**Methods/Approach**

The internal codebase has been reorganised around a modular structure that cleanly separates model specification, estimation, inference and post-processing. This separation makes it straightforward to extend the package with new functionality, such as additional basis families, alternative penalty structures or novel censoring schemes, without disrupting the existing user-facing API. Targeted improvements to the numerical routines have substantially reduced memory consumption while preserving full numerical agreement with prior versions. A new pkgdown website has been built as a central resource, providing detailed function reference pages, annotated worked examples covering right, left and interval-censored analyses, a getting-started vignette and guidance on interpreting model outputs, all accessible through a searchable, cross-linked interface.

**Results**

The restructured package supports four flexible basis function families (step functions, Gaussian kernels, M-splines and Epanechnikov kernels) for representing the baseline hazard, and provides S3 methods for coefficient extraction, summary, prediction, residual diagnostics and publication-quality plots. Smoothing is controlled via restricted maximum likelihood or user-specified parameters. The modular architecture has already facilitated the integration of new features with minimal changes to existing code.

**Discussion**

By combining a rigorous penalised likelihood methodology with a well-architected, extensible and openly documented implementation, the updated survivalMPL package promotes the wider adoption of principled methods for interval-censored data in clinical trials. The comprehensive online documentation and worked examples lower the barrier to adoption for clinicians, trialists and applied statisticians, supporting reproducibility and reducing reliance on ad hoc approaches that may discard or misrepresent the censoring mechanism.
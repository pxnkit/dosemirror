# Statistical analysis plan

## Primary hypotheses

- H1 tests mechanism-aware nDCG@10 against dense retrieval
- H2 tests delivered-dose concordance against nominal-dose concordance
- H3 tests value-of-information acquisition cost against fixed and uncertainty-only policies
- H4 tests selective risk under controlled database omissions

## Confirmatory unit

The unit is an expert-annotated benchmark episode.

Splits must be grouped by nanoparticle family or laboratory.

Random passage splits are prohibited.

## Metrics

- Recall at k
- MAP
- nDCG at 10
- Compatibility macro F1
- Selective risk and coverage
- Critical-field extraction F1
- Delivered-dose error
- Interval coverage
- Calibration error
- Brier score
- Actions and total cost
- Human burden

## Inference

- Paired bootstrap confidence intervals by episode
- Paired permutation tests where assumptions hold
- Effect sizes with uncertainty
- Multiple-seed reporting
- Multiplicity correction for confirmatory comparisons
- Failure-stratum analysis

## Missing data

Critical fields must not be silently imputed.

Analyses will report bounded results, unresolved outcomes, and complete-case sensitivity.

## Reporting

Every hypothesis is labeled supported, unsupported, or inconclusive.

Engineering smoke metrics are excluded from confirmatory tables.

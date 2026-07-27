# Comparability model card

## Purpose

Rank candidate studies by experimental comparability and explain why each candidate is accepted, translated, excluded, or left unresolved.

## Inputs

- Material identity and coating
- Particle characterization
- Biological system
- Exposure geometry
- Nominal dose and duration
- Assay endpoint
- Evidence status

## Decision order

1. Apply hard material, biological, and endpoint gates
2. Check critical dosimetry fields
3. Evaluate reduced-order model applicability
4. Estimate bounded delivered dose
5. Score signed graded terms
6. Select an acquisition or abstain

## Outputs

- Compatibility label
- Calibrated score placeholder
- Signed contribution table
- Exclusion reasons
- Critical missing fields
- Dose estimate and interval
- Next action

## Refusal behavior

The model returns `unresolved` when critical evidence is missing or conflicting.

The model returns `incompatible` when a hard gate fails.

It does not predict toxicity.

## Validation status

Engineering tests pass on synthetic fixtures.

Expert calibration and external validation have not been completed.

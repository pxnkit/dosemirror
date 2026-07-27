# Claims and evidence ledger

| Claim | Status | Required evidence | Current evidence |
| --- | --- | --- | --- |
| H1 mechanism-aware reranking improves expert-labeled nDCG@10 | Unsupported | Expert labels and paired evaluation | Synthetic smoke mechanics only |
| H2 delivered-dose normalization improves response concordance | Unsupported | Measured deposition and held-out responses | Analytic transport tests only |
| H3 value-of-information uses fewer actions | Unsupported | Registered policy comparison | Deterministic action policy tests only |
| H4 abstention reduces unsafe assertions under omissions | Unsupported | Controlled omission study with expert labels | Synthetic refusal tests only |
| The software preserves critical missingness | Supported for fixtures | Unit, property, and integration tests | Automated tests |
| Hard incompatibilities cannot be repaired by text similarity | Supported for fixtures | Adversarial lookalike tests | Automated tests |

## Kill criteria

Reframe the work as a missing-metadata study when any condition holds:

- Fewer than 30 percent of sampled studies support bounded dosimetry
- Expert pairwise agreement is poor
- Mechanism-aware ranking does not improve registered outcomes
- Results require silent critical-field imputation
- No domain collaborator validates the assumptions

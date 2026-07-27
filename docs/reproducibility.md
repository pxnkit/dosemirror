# Reproducibility checklist

Every scientific run should include:

- Run identifier
- UTC timestamp
- Git commit
- Configuration checksum
- Random seed
- Python and Node versions
- Dependency locks
- Fixture snapshot checksum
- Source registry checksum
- Model specification version
- Prompt version when an optional language model is used
- Action costs
- Raw predictions
- Per-episode metrics
- Latency
- External API usage
- Generated tables and figures

## Example manifest

```json
{
  "run_id": "2026-07-27-smoke-001",
  "seed": 202507,
  "commit": "replace-with-git-sha",
  "config": "configs/smoke.yaml",
  "fixture": "data/fixtures/mini/studies.json",
  "model_version": "0.1.0",
  "claim_scope": "engineering_smoke_only"
}
```

## Replay

```bash
dosemirror reproduce --manifest runs/2026-07-27-smoke-001/manifest.json
```

Scientific figures must be generated from saved per-episode outputs.

Manual editing of numerical figure content is prohibited.

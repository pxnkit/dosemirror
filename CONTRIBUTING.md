# Contributing

## Expectations

- Preserve the research-use boundary
- Add evidence spans for observed fields
- Keep missing, imputed, derived, and conflicting values distinct
- Add a test for every scientific rule
- Keep fixtures synthetic or legally redistributable
- Document model assumptions and failure conditions
- Do not weaken abstention to improve a metric

## Development

```bash
npm ci
npm test
python -m pip install -e ".[dev]"
pytest
```

## Pull requests

Describe:

- Scientific behavior changed
- New assumptions
- Added or changed refusal paths
- Tests
- Reproducibility impact

# Source registry

Access date: 2026-07-27

The default benchmark does not require a live service.

Only frozen synthetic fixtures are redistributed.

| Source | Intended use | Access and limits | Redistribution | Fallback |
| --- | --- | --- | --- | --- |
| [eNanoMapper data portal](https://www.enanomapper.net/data) | Optional nanomaterial metadata adapter | Public records with service-defined limits | Only records with compatible terms | Synthetic fixtures |
| [Europe PMC REST API](https://europepmc.org/RestfulWebService) | Optional metadata and open full text lookup | Public API with record-specific rights | Follow record terms | Synthetic fixtures |
| [OpenAlex](https://docs.openalex.org/) | Optional bibliographic discovery | Public API with polite pool guidance | Metadata only | Synthetic fixtures |
| [OECD dosimetry guidance](https://doi.org/10.1787/87ec4ecc-en) | Human review of preparation and dosimetry practice | Public landing page under OECD terms | Link only | Local model card |

## Adapter rules

- Require confirmation before sending document text or metadata to an external service
- Record URL, timestamp, response headers, and checksum
- Throttle to the published service limits
- Preserve retractions, corrections, and publication versions
- Do not treat supplements as independent studies
- Do not place future publications or benchmark labels in a retrieval index
- Fail closed to frozen fixtures when a service times out or changes schema

The machine-readable registry is in `configs/sources.yaml`.

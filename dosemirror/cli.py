from __future__ import annotations

import argparse
import json
from pathlib import Path

from dosemirror.benchmark import run_smoke
from dosemirror.dosimetry import estimate_delivered_dose
from dosemirror.ingestion import load_fixture


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="dosemirror",
        description="Research-only nanotoxicology evidence workbench",
    )
    subcommands = parser.add_subparsers(dest="command", required=True)

    ingest = subcommands.add_parser("ingest")
    ingest.add_argument("--fixture", required=True)

    benchmark = subcommands.add_parser("benchmark")
    benchmark.add_argument("--config", required=True)
    benchmark.add_argument("--seed", type=int, default=202507)

    compare = subcommands.add_parser("compare")
    compare.add_argument("--target", required=True)

    reproduce = subcommands.add_parser("reproduce")
    reproduce.add_argument("--manifest", required=True)
    return parser


def main() -> int:
    args = build_parser().parse_args()
    if args.command == "ingest":
        root = Path(args.fixture)
        files = sorted(root.glob("*.json")) if root.is_dir() else [root]
        records = sum(len(load_fixture(path).get("studies", [])) for path in files)
        print(json.dumps({"fixtures": len(files), "records": records}, indent=2))
        return 0
    if args.command == "benchmark":
        print(json.dumps(run_smoke(seed=args.seed), indent=2))
        return 0
    if args.command == "compare":
        target = load_fixture(args.target)
        result = estimate_delivered_dose(**target["dosimetry"])
        print(json.dumps(result.model_dump(), indent=2))
        return 0
    manifest = load_fixture(args.manifest)
    print(
        json.dumps(
            {
                "status": "manifest_validated",
                "seed": manifest.get("seed"),
                "commit": manifest.get("commit"),
            },
            indent=2,
        )
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

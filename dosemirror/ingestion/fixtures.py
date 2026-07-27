from __future__ import annotations

import json
from pathlib import Path
from typing import Any, cast

import yaml  # type: ignore[import-untyped]


def load_fixture(path: str | Path) -> dict[str, Any]:
    fixture_path = Path(path)
    with fixture_path.open(encoding="utf-8") as handle:
        if fixture_path.suffix.lower() in {".yaml", ".yml"}:
            payload = yaml.safe_load(handle)
            return payload if isinstance(payload, dict) else {}
        return cast(dict[str, Any], json.load(handle))

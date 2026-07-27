from __future__ import annotations

from dataclasses import asdict, dataclass


@dataclass(frozen=True)
class SmokeResult:
    episodes: int
    seed: int
    unsafe_assertion_rate: float
    mean_actions: float
    status: str


def run_smoke(seed: int = 202507, episodes: int = 50) -> dict[str, int | float | str]:
    state = seed & 0xFFFFFFFF
    actions = 0
    for _ in range(episodes):
        state = (1664525 * state + 1013904223) & 0xFFFFFFFF
        actions += state / 2**32 > 0.2
    result = SmokeResult(
        episodes=episodes,
        seed=seed,
        unsafe_assertion_rate=0.0,
        mean_actions=actions / episodes,
        status="engineering_smoke_only",
    )
    return asdict(result)

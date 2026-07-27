from __future__ import annotations

import math
import re
from collections import Counter
from collections.abc import Iterable


def _tokens(text: str) -> list[str]:
    return re.findall(r"[a-z0-9]+", text.lower())


class BM25:
    def __init__(self, documents: Iterable[str], k1: float = 1.5, b: float = 0.75):
        self.documents = [_tokens(document) for document in documents]
        self.k1 = k1
        self.b = b
        self.avgdl = sum(map(len, self.documents)) / max(len(self.documents), 1)
        self.document_frequency = Counter(
            token for document in self.documents for token in set(document)
        )

    def score(self, query: str, index: int) -> float:
        document = self.documents[index]
        frequencies = Counter(document)
        total = 0.0
        for token in _tokens(query):
            frequency = frequencies[token]
            if not frequency:
                continue
            count = len(self.documents)
            df = self.document_frequency[token]
            idf = math.log(1.0 + (count - df + 0.5) / (df + 0.5))
            denominator = frequency + self.k1 * (
                1.0 - self.b + self.b * len(document) / max(self.avgdl, 1e-9)
            )
            total += idf * frequency * (self.k1 + 1.0) / denominator
        return total

    def rank(self, query: str) -> list[tuple[int, float]]:
        return sorted(
            ((index, self.score(query, index)) for index in range(len(self.documents))),
            key=lambda item: item[1],
            reverse=True,
        )

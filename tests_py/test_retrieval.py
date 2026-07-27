from dosemirror.retrieval import BM25


def test_bm25_prioritizes_material_and_assay_overlap() -> None:
    documents = [
        "TiO2 PVP A549 Alamar Blue viability",
        "ZnO citrate THP-1 LDH release",
        "TiO2 macrophage membrane damage",
    ]
    ranker = BM25(documents)
    assert ranker.rank("TiO2 A549 viability")[0][0] == 0


def test_document_reordering_preserves_document_scores() -> None:
    documents = ["TiO2 A549 viability", "ZnO THP-1 inflammation"]
    forward = BM25(documents)
    reverse = BM25(list(reversed(documents)))
    assert forward.score("TiO2 viability", 0) == reverse.score("TiO2 viability", 1)

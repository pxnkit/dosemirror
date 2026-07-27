import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_TARGET,
  STUDIES,
  assessStudy,
  calculateDose,
  rankStudies,
  recommendAcquisition,
  runSmokeBenchmark,
} from "../lib/engine.ts";

test("dose fraction stays bounded and increases with time", () => {
  const base = {
    hydrodynamicSizeNm: 140,
    effectiveDensityKgM3: 1500,
    materialDensityKgM3: 4230,
    primarySizeNm: 28,
    liquidHeightMm: 3.1,
    volumeMl: 0.1,
    wellAreaCm2: 0.32,
    concentrationUgMl: 25,
  };
  const early = calculateDose({ ...base, durationHours: 6 });
  const late = calculateDose({ ...base, durationHours: 24 });
  assert.equal(early.status, "applicable");
  assert.ok(early.fraction !== null && early.fraction >= 0 && early.fraction <= 1);
  assert.ok(
    late.fraction !== null &&
      early.fraction !== null &&
      late.fraction >= early.fraction,
  );
});

test("missing effective density abstains", () => {
  const result = calculateDose({
    hydrodynamicSizeNm: 140,
    effectiveDensityKgM3: null,
    materialDensityKgM3: 4230,
    primarySizeNm: 28,
    liquidHeightMm: 3.1,
    volumeMl: 0.1,
    wellAreaCm2: 0.32,
    concentrationUgMl: 25,
    durationHours: 24,
  });
  assert.equal(result.status, "not_identifiable");
  assert.equal(result.fraction, null);
});

test("hard biological mismatch cannot be repaired by text similarity", () => {
  const study = STUDIES.find((item) => item.id === "NCB-003");
  assert.ok(study);
  const assessment = assessStudy(DEFAULT_TARGET, study);
  assert.equal(assessment.label, "incompatible");
  assert.match(assessment.exclusions.join(" "), /Biological system/);
});

test("critical missingness produces a budgeted next action", () => {
  const study = STUDIES.find((item) => item.id === "NCB-002");
  assert.ok(study);
  const assessment = assessStudy(DEFAULT_TARGET, study);
  assert.equal(assessment.label, "unresolved");
  const action = recommendAcquisition(assessment, 4);
  assert.ok(action);
  assert.equal(action.field, "hydrodynamic size");
  assert.ok(action.valuePerCost > 0);
});

test("ranker places defensible candidates before incompatible candidates", () => {
  const ranked = rankStudies(DEFAULT_TARGET);
  assert.ok(["direct", "translated"].includes(ranked[0].label));
  assert.equal(ranked.at(-1)?.label, "incompatible");
});

test("smoke benchmark is deterministic and safe", () => {
  const left = runSmokeBenchmark(42);
  const right = runSmokeBenchmark(42);
  assert.deepEqual(left, right);
  assert.equal(left.episodes, 50);
  assert.ok(left.mechanismNdcg10 >= left.baselineNdcg10);
  assert.equal(left.unsafeAssertionRate, 0);
});

export type FieldStatus =
  | "observed"
  | "derived"
  | "imputed"
  | "missing"
  | "conflicting";

export type CompatibilityLabel =
  | "direct"
  | "translated"
  | "incompatible"
  | "unresolved";

export type DoseMetric = "mass" | "surface-area" | "particle-count";

export interface EvidenceSpan {
  documentId: string;
  page: number;
  section: string;
  quote: string;
}

export interface ScientificField<T> {
  value: T | null;
  status: FieldStatus;
  unit?: string;
  evidence?: EvidenceSpan[];
}

export interface TargetExperiment {
  composition: string;
  coating: string;
  shape: string;
  primarySizeNm: number;
  hydrodynamicSizeNm: number;
  zetaPotentialMv: number;
  materialDensityKgM3: number;
  effectiveDensityKgM3: number;
  cellLine: string;
  assay: string;
  wellAreaCm2: number;
  volumeMl: number;
  liquidHeightMm: number;
  concentrationUgMl: number;
  durationHours: number;
  doseMetric: DoseMetric;
  uncertaintyTolerance: number;
  acquisitionBudget: number;
}

export interface CandidateStudy {
  id: string;
  title: string;
  year: number;
  source: string;
  composition: ScientificField<string>;
  coating: ScientificField<string>;
  shape: ScientificField<string>;
  primarySizeNm: ScientificField<number>;
  hydrodynamicSizeNm: ScientificField<number>;
  zetaPotentialMv: ScientificField<number>;
  materialDensityKgM3: ScientificField<number>;
  effectiveDensityKgM3: ScientificField<number>;
  cellLine: ScientificField<string>;
  assay: ScientificField<string>;
  wellAreaCm2: ScientificField<number>;
  volumeMl: ScientificField<number>;
  liquidHeightMm: ScientificField<number>;
  concentrationUgMl: ScientificField<number>;
  durationHours: ScientificField<number>;
  notes: string;
  retracted?: boolean;
  corrected?: boolean;
}

export interface DoseSummary {
  status: "applicable" | "not_identifiable" | "out_of_scope";
  fraction: number | null;
  lowFraction: number | null;
  highFraction: number | null;
  deliveredMassUgCm2: number | null;
  lowMassUgCm2: number | null;
  highMassUgCm2: number | null;
  settlingVelocityUmS: number | null;
  diffusionCoefficientUm2S: number | null;
  peclet: number | null;
  reason: string;
}

export interface Contribution {
  feature: string;
  value: number;
  reason: string;
}

export interface Assessment {
  study: CandidateStudy;
  label: CompatibilityLabel;
  score: number;
  textScore: number;
  dose: DoseSummary;
  contributions: Contribution[];
  exclusions: string[];
  missingCritical: string[];
}

export interface AcquisitionRecommendation {
  field: string;
  action: string;
  expectedRiskReduction: number;
  cost: number;
  valuePerCost: number;
  reason: string;
}

export interface BenchmarkResult {
  episodes: number;
  baselineNdcg10: number;
  mechanismNdcg10: number;
  unresolvedRate: number;
  unsafeAssertionRate: number;
  meanActions: number;
  meanCost: number;
  seed: number;
}

const evidence = (
  id: string,
  page: number,
  section: string,
  quote: string,
): EvidenceSpan[] => [{ documentId: id, page, section, quote }];

const observed = <T>(
  value: T,
  unit?: string,
  spans?: EvidenceSpan[],
): ScientificField<T> => ({ value, status: "observed", unit, evidence: spans });

const missing = <T>(unit?: string): ScientificField<T> => ({
  value: null,
  status: "missing",
  unit,
});

const conflicting = <T>(
  value: T,
  unit?: string,
  spans?: EvidenceSpan[],
): ScientificField<T> => ({
  value,
  status: "conflicting",
  unit,
  evidence: spans,
});

export const DEFAULT_TARGET: TargetExperiment = {
  composition: "TiO2",
  coating: "PVP",
  shape: "spherical",
  primarySizeNm: 28,
  hydrodynamicSizeNm: 142,
  zetaPotentialMv: -18,
  materialDensityKgM3: 4230,
  effectiveDensityKgM3: 1510,
  cellLine: "A549",
  assay: "Alamar Blue viability",
  wellAreaCm2: 0.32,
  volumeMl: 0.1,
  liquidHeightMm: 3.1,
  concentrationUgMl: 25,
  durationHours: 24,
  doseMetric: "mass",
  uncertaintyTolerance: 0.25,
  acquisitionBudget: 4,
};

export const STUDIES: CandidateStudy[] = [
  {
    id: "NCB-001",
    title: "Titania uptake under protein-rich dispersion conditions",
    year: 2022,
    source: "Frozen benchmark fixture",
    composition: observed("TiO2", undefined, evidence("NCB-001", 2, "Methods", "Titanium dioxide particles were dispersed before exposure.")),
    coating: observed("PVP", undefined, evidence("NCB-001", 2, "Materials", "Particles used a PVP stabilizing layer.")),
    shape: observed("spherical"),
    primarySizeNm: observed(30, "nm"),
    hydrodynamicSizeNm: observed(148, "nm", evidence("NCB-001", 3, "Characterization", "The intensity mean in complete medium was 148 nm.")),
    zetaPotentialMv: observed(-17, "mV"),
    materialDensityKgM3: observed(4230, "kg/m3"),
    effectiveDensityKgM3: observed(1540, "kg/m3", evidence("NCB-001", 3, "Characterization", "Volumetric centrifugation returned 1.54 g/cm3.")),
    cellLine: observed("A549"),
    assay: observed("Alamar Blue viability"),
    wellAreaCm2: observed(0.32, "cm2"),
    volumeMl: observed(0.1, "mL"),
    liquidHeightMm: observed(3.1, "mm"),
    concentrationUgMl: observed(25, "ug/mL"),
    durationHours: observed(24, "h"),
    notes: "Complete geometry and effective density support bounded translation.",
  },
  {
    id: "NCB-002",
    title: "Nominally matched titania viability experiment",
    year: 2021,
    source: "Frozen benchmark fixture",
    composition: observed("TiO2"),
    coating: observed("PVP"),
    shape: observed("spherical"),
    primarySizeNm: observed(26, "nm"),
    hydrodynamicSizeNm: missing("nm"),
    zetaPotentialMv: observed(-16, "mV"),
    materialDensityKgM3: observed(4230, "kg/m3"),
    effectiveDensityKgM3: missing("kg/m3"),
    cellLine: observed("A549"),
    assay: observed("Alamar Blue viability"),
    wellAreaCm2: observed(0.32, "cm2"),
    volumeMl: observed(0.1, "mL"),
    liquidHeightMm: observed(3.1, "mm"),
    concentrationUgMl: observed(25, "ug/mL"),
    durationHours: observed(24, "h"),
    notes: "Text and nominal dose match, but two critical dosimetry inputs are absent.",
  },
  {
    id: "NCB-003",
    title: "Titania response in a macrophage-like system",
    year: 2023,
    source: "Frozen benchmark fixture",
    composition: observed("TiO2"),
    coating: observed("PVP"),
    shape: observed("spherical"),
    primarySizeNm: observed(29, "nm"),
    hydrodynamicSizeNm: observed(139, "nm"),
    zetaPotentialMv: observed(-19, "mV"),
    materialDensityKgM3: observed(4230, "kg/m3"),
    effectiveDensityKgM3: observed(1500, "kg/m3"),
    cellLine: observed("THP-1"),
    assay: observed("Alamar Blue viability"),
    wellAreaCm2: observed(0.32, "cm2"),
    volumeMl: observed(0.1, "mL"),
    liquidHeightMm: observed(3.1, "mm"),
    concentrationUgMl: observed(25, "ug/mL"),
    durationHours: observed(24, "h"),
    notes: "Textually close, but the biological system is a hard incompatibility.",
  },
  {
    id: "NCB-004",
    title: "Zinc oxide dose response in pulmonary epithelial cells",
    year: 2020,
    source: "Frozen benchmark fixture",
    composition: observed("ZnO"),
    coating: observed("PVP"),
    shape: observed("spherical"),
    primarySizeNm: observed(31, "nm"),
    hydrodynamicSizeNm: observed(151, "nm"),
    zetaPotentialMv: observed(-15, "mV"),
    materialDensityKgM3: observed(5610, "kg/m3"),
    effectiveDensityKgM3: observed(1770, "kg/m3"),
    cellLine: observed("A549"),
    assay: observed("Alamar Blue viability"),
    wellAreaCm2: observed(0.32, "cm2"),
    volumeMl: observed(0.1, "mL"),
    liquidHeightMm: observed(3.1, "mm"),
    concentrationUgMl: observed(25, "ug/mL"),
    durationHours: observed(24, "h"),
    notes: "The assay and cell line match, but material identity does not.",
  },
  {
    id: "NCB-005",
    title: "Delivered titania exposure in a shallow well",
    year: 2024,
    source: "Frozen benchmark fixture",
    composition: observed("TiO2"),
    coating: observed("PVP"),
    shape: observed("spherical"),
    primarySizeNm: observed(27, "nm"),
    hydrodynamicSizeNm: observed(132, "nm"),
    zetaPotentialMv: observed(-21, "mV"),
    materialDensityKgM3: observed(4230, "kg/m3"),
    effectiveDensityKgM3: observed(1470, "kg/m3"),
    cellLine: observed("A549"),
    assay: observed("Alamar Blue viability"),
    wellAreaCm2: observed(0.96, "cm2"),
    volumeMl: observed(0.1, "mL"),
    liquidHeightMm: observed(1.04, "mm"),
    concentrationUgMl: observed(25, "ug/mL"),
    durationHours: observed(24, "h"),
    notes: "Nominal dose differs, while reduced-order translation yields overlapping delivered dose.",
  },
  {
    id: "NCB-006",
    title: "Titania membrane integrity after acute exposure",
    year: 2022,
    source: "Frozen benchmark fixture",
    composition: observed("TiO2"),
    coating: observed("PVP"),
    shape: observed("spherical"),
    primarySizeNm: observed(28, "nm"),
    hydrodynamicSizeNm: observed(144, "nm"),
    zetaPotentialMv: observed(-18, "mV"),
    materialDensityKgM3: observed(4230, "kg/m3"),
    effectiveDensityKgM3: observed(1520, "kg/m3"),
    cellLine: observed("A549"),
    assay: observed("LDH release"),
    wellAreaCm2: observed(0.32, "cm2"),
    volumeMl: observed(0.1, "mL"),
    liquidHeightMm: observed(3.1, "mm"),
    concentrationUgMl: observed(25, "ug/mL"),
    durationHours: observed(24, "h"),
    notes: "A viability lookalike with a biologically different endpoint construct.",
  },
  {
    id: "NCB-007",
    title: "Corrected titania characterization in complete medium",
    year: 2019,
    source: "Frozen benchmark fixture",
    composition: observed("TiO2"),
    coating: observed("PVP"),
    shape: observed("spherical"),
    primarySizeNm: observed(28, "nm"),
    hydrodynamicSizeNm: conflicting(
      165,
      "nm",
      [
        ...evidence("NCB-007", 4, "Body", "The hydrodynamic diameter was 165 nm."),
        ...evidence("NCB-007-S1", 2, "Supplement", "The corrected value in complete medium was 126 nm."),
      ],
    ),
    zetaPotentialMv: observed(-18, "mV"),
    materialDensityKgM3: observed(4230, "kg/m3"),
    effectiveDensityKgM3: observed(1490, "kg/m3"),
    cellLine: observed("A549"),
    assay: observed("Alamar Blue viability"),
    wellAreaCm2: observed(0.32, "cm2"),
    volumeMl: observed(0.1, "mL"),
    liquidHeightMm: observed(3.1, "mm"),
    concentrationUgMl: observed(25, "ug/mL"),
    durationHours: observed(24, "h"),
    corrected: true,
    notes: "Body and supplement conflict, so the candidate remains unresolved.",
  },
  {
    id: "NCB-008",
    title: "Uncoated titania under otherwise aligned exposure conditions",
    year: 2023,
    source: "Frozen benchmark fixture",
    composition: observed("TiO2"),
    coating: observed("uncoated"),
    shape: observed("spherical"),
    primarySizeNm: observed(28, "nm"),
    hydrodynamicSizeNm: observed(141, "nm"),
    zetaPotentialMv: observed(-25, "mV"),
    materialDensityKgM3: observed(4230, "kg/m3"),
    effectiveDensityKgM3: observed(1500, "kg/m3"),
    cellLine: observed("A549"),
    assay: observed("Alamar Blue viability"),
    wellAreaCm2: observed(0.32, "cm2"),
    volumeMl: observed(0.1, "mL"),
    liquidHeightMm: observed(3.1, "mm"),
    concentrationUgMl: observed(25, "ug/mL"),
    durationHours: observed(24, "h"),
    notes: "Surface chemistry differs and is treated as a material gate.",
  },
];

const clamp = (value: number, low: number, high: number) =>
  Math.min(high, Math.max(low, value));

const normalized = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

const sameText = (left: string | null, right: string) =>
  left !== null && normalized(left) === normalized(right);

const numericSimilarity = (
  left: number | null,
  right: number,
  scale: number,
) => {
  if (left === null) return 0;
  return clamp(1 - Math.abs(left - right) / Math.max(scale, 1e-9), 0, 1);
};

export function calculateDose(input: {
  hydrodynamicSizeNm: number | null;
  effectiveDensityKgM3: number | null;
  materialDensityKgM3: number | null;
  primarySizeNm: number | null;
  liquidHeightMm: number | null;
  volumeMl: number | null;
  wellAreaCm2: number | null;
  concentrationUgMl: number | null;
  durationHours: number | null;
}): DoseSummary {
  const required = [
    input.hydrodynamicSizeNm,
    input.effectiveDensityKgM3,
    input.liquidHeightMm,
    input.volumeMl,
    input.wellAreaCm2,
    input.concentrationUgMl,
    input.durationHours,
  ];
  if (required.some((value) => value === null || value === undefined)) {
    return {
      status: "not_identifiable",
      fraction: null,
      lowFraction: null,
      highFraction: null,
      deliveredMassUgCm2: null,
      lowMassUgCm2: null,
      highMassUgCm2: null,
      settlingVelocityUmS: null,
      diffusionCoefficientUm2S: null,
      peclet: null,
      reason: "Hydrodynamic size, effective density, geometry, concentration, and duration are required.",
    };
  }

  const [
    hydrodynamicSizeNm,
    effectiveDensityKgM3,
    liquidHeightMm,
    volumeMl,
    wellAreaCm2,
    concentrationUgMl,
    durationHours,
  ] = required as number[];

  if (
    hydrodynamicSizeNm <= 0 ||
    effectiveDensityKgM3 <= 0 ||
    liquidHeightMm <= 0 ||
    volumeMl <= 0 ||
    wellAreaCm2 <= 0 ||
    concentrationUgMl < 0 ||
    durationHours < 0
  ) {
    return {
      status: "out_of_scope",
      fraction: null,
      lowFraction: null,
      highFraction: null,
      deliveredMassUgCm2: null,
      lowMassUgCm2: null,
      highMassUgCm2: null,
      settlingVelocityUmS: null,
      diffusionCoefficientUm2S: null,
      peclet: null,
      reason: "Positive size, density, geometry, and duration are required.",
    };
  }

  const fractionAt = (diameterNm: number, densityKgM3: number, heightMm: number) => {
    const diameterM = diameterNm * 1e-9;
    const heightM = heightMm * 1e-3;
    const viscosityPaS = 0.00069;
    const mediumDensityKgM3 = 1000;
    const temperatureK = 310.15;
    const gravity = 9.80665;
    const boltzmann = 1.380649e-23;
    const densityContrast = Math.max(0, densityKgM3 - mediumDensityKgM3);
    const settlingVelocity =
      (densityContrast * gravity * diameterM * diameterM) /
      (18 * viscosityPaS);
    const diffusion =
      (boltzmann * temperatureK) /
      (3 * Math.PI * viscosityPaS * diameterM);
    const rate =
      settlingVelocity / heightM +
      (Math.PI * Math.PI * diffusion) / (4 * heightM * heightM);
    return {
      fraction: clamp(1 - Math.exp(-rate * durationHours * 3600), 0, 1),
      settlingVelocity,
      diffusion,
      peclet: (settlingVelocity * heightM) / Math.max(diffusion, 1e-30),
    };
  };

  const center = fractionAt(
    hydrodynamicSizeNm,
    effectiveDensityKgM3,
    liquidHeightMm,
  );
  const corners = [
    fractionAt(hydrodynamicSizeNm * 0.85, effectiveDensityKgM3 * 0.9, liquidHeightMm * 1.05),
    fractionAt(hydrodynamicSizeNm * 1.15, effectiveDensityKgM3 * 1.1, liquidHeightMm * 0.95),
    fractionAt(hydrodynamicSizeNm * 0.85, effectiveDensityKgM3 * 1.1, liquidHeightMm * 1.05),
    fractionAt(hydrodynamicSizeNm * 1.15, effectiveDensityKgM3 * 0.9, liquidHeightMm * 0.95),
  ];
  const fractions = corners.map((item) => item.fraction);
  const lowFraction = Math.min(...fractions);
  const highFraction = Math.max(...fractions);
  const administeredMassUg = concentrationUgMl * volumeMl;
  const massScale = administeredMassUg / wellAreaCm2;

  return {
    status: "applicable",
    fraction: center.fraction,
    lowFraction,
    highFraction,
    deliveredMassUgCm2: massScale * center.fraction,
    lowMassUgCm2: massScale * lowFraction,
    highMassUgCm2: massScale * highFraction,
    settlingVelocityUmS: center.settlingVelocity * 1e6,
    diffusionCoefficientUm2S: center.diffusion * 1e12,
    peclet: center.peclet,
    reason:
      "Reduced-order settling and diffusion model for a static, uniform liquid column. This is not a full ISDD implementation.",
  };
}

function tokens(value: string) {
  return normalized(value).split(" ").filter((token) => token.length > 1);
}

export function textSimilarity(
  target: TargetExperiment,
  study: CandidateStudy,
): number {
  const query = tokens(
    [
      target.composition,
      target.coating,
      target.cellLine,
      target.assay,
      target.shape,
    ].join(" "),
  );
  const document = new Set(
    tokens(
      [
        study.title,
        study.composition.value ?? "",
        study.coating.value ?? "",
        study.cellLine.value ?? "",
        study.assay.value ?? "",
        study.shape.value ?? "",
        study.notes,
      ].join(" "),
    ),
  );
  if (!query.length) return 0;
  return query.reduce((score, token) => score + (document.has(token) ? 1 : 0), 0) / query.length;
}

const valueOf = <T>(field: ScientificField<T>) =>
  field.status === "conflicting" ? null : field.value;

export function assessStudy(
  target: TargetExperiment,
  study: CandidateStudy,
): Assessment {
  const exclusions: string[] = [];
  const missingCritical: string[] = [];
  const contributions: Contribution[] = [];

  const gates = [
    {
      feature: "Material identity",
      pass: sameText(study.composition.value, target.composition),
      reason: `${study.composition.value ?? "missing"} compared with ${target.composition}`,
    },
    {
      feature: "Surface chemistry",
      pass: sameText(study.coating.value, target.coating),
      reason: `${study.coating.value ?? "missing"} compared with ${target.coating}`,
    },
    {
      feature: "Biological system",
      pass: sameText(study.cellLine.value, target.cellLine),
      reason: `${study.cellLine.value ?? "missing"} compared with ${target.cellLine}`,
    },
    {
      feature: "Endpoint construct",
      pass: sameText(study.assay.value, target.assay),
      reason: `${study.assay.value ?? "missing"} compared with ${target.assay}`,
    },
  ];

  for (const gate of gates) {
    contributions.push({
      feature: gate.feature,
      value: gate.pass ? 0.2 : -1,
      reason: gate.reason,
    });
    if (!gate.pass) exclusions.push(`${gate.feature} is incompatible`);
  }

  const criticalFields: [string, ScientificField<unknown>][] = [
    ["hydrodynamic size", study.hydrodynamicSizeNm],
    ["effective density", study.effectiveDensityKgM3],
    ["liquid height", study.liquidHeightMm],
  ];
  for (const [name, field] of criticalFields) {
    if (field.status === "missing" || field.status === "conflicting") {
      missingCritical.push(name);
    }
  }

  const sizeScore = numericSimilarity(
    valueOf(study.hydrodynamicSizeNm),
    target.hydrodynamicSizeNm,
    target.hydrodynamicSizeNm,
  );
  const timeScore = numericSimilarity(
    study.durationHours.value,
    target.durationHours,
    target.durationHours,
  );
  contributions.push({
    feature: "Dispersion state",
    value: sizeScore * 0.1,
    reason:
      study.hydrodynamicSizeNm.value === null
        ? "Hydrodynamic size is missing"
        : `${study.hydrodynamicSizeNm.value} nm compared with ${target.hydrodynamicSizeNm} nm`,
  });
  contributions.push({
    feature: "Exposure duration",
    value: timeScore * 0.1,
    reason: `${study.durationHours.value ?? "missing"} h compared with ${target.durationHours} h`,
  });

  const dose = calculateDose({
    hydrodynamicSizeNm: valueOf(study.hydrodynamicSizeNm),
    effectiveDensityKgM3: valueOf(study.effectiveDensityKgM3),
    materialDensityKgM3: valueOf(study.materialDensityKgM3),
    primarySizeNm: valueOf(study.primarySizeNm),
    liquidHeightMm: valueOf(study.liquidHeightMm),
    volumeMl: valueOf(study.volumeMl),
    wellAreaCm2: valueOf(study.wellAreaCm2),
    concentrationUgMl: valueOf(study.concentrationUgMl),
    durationHours: valueOf(study.durationHours),
  });
  const targetDose = calculateDose({
    hydrodynamicSizeNm: target.hydrodynamicSizeNm,
    effectiveDensityKgM3: target.effectiveDensityKgM3,
    materialDensityKgM3: target.materialDensityKgM3,
    primarySizeNm: target.primarySizeNm,
    liquidHeightMm: target.liquidHeightMm,
    volumeMl: target.volumeMl,
    wellAreaCm2: target.wellAreaCm2,
    concentrationUgMl: target.concentrationUgMl,
    durationHours: target.durationHours,
  });

  let doseOverlap = 0;
  if (
    dose.status === "applicable" &&
    targetDose.status === "applicable" &&
    dose.lowMassUgCm2 !== null &&
    dose.highMassUgCm2 !== null &&
    targetDose.lowMassUgCm2 !== null &&
    targetDose.highMassUgCm2 !== null
  ) {
    const overlap =
      Math.max(
        0,
        Math.min(dose.highMassUgCm2, targetDose.highMassUgCm2) -
          Math.max(dose.lowMassUgCm2, targetDose.lowMassUgCm2),
      );
    const union =
      Math.max(dose.highMassUgCm2, targetDose.highMassUgCm2) -
      Math.min(dose.lowMassUgCm2, targetDose.lowMassUgCm2);
    doseOverlap = union === 0 ? 1 : overlap / union;
  }
  contributions.push({
    feature: "Delivered-dose overlap",
    value: doseOverlap * 0.2,
    reason:
      dose.status === "applicable"
        ? `${Math.round(doseOverlap * 100)}% interval overlap`
        : dose.reason,
  });

  const textScore = textSimilarity(target, study);
  const hardCompatible = exclusions.length === 0 && !study.retracted;
  let label: CompatibilityLabel;
  if (!hardCompatible) {
    label = "incompatible";
  } else if (missingCritical.length > 0 || dose.status !== "applicable") {
    label = "unresolved";
  } else {
    const nominalSimilarity = numericSimilarity(
      study.concentrationUgMl.value,
      target.concentrationUgMl,
      target.concentrationUgMl,
    );
    label =
      nominalSimilarity > 0.8 &&
      sizeScore > 0.75 &&
      (study.liquidHeightMm.value ?? 0) / target.liquidHeightMm > 0.8 &&
      (study.liquidHeightMm.value ?? 0) / target.liquidHeightMm < 1.2
        ? "direct"
        : doseOverlap > 0.05
          ? "translated"
          : "incompatible";
    if (label === "incompatible") {
      exclusions.push("Delivered-dose ranges do not overlap");
    }
  }

  const positive = contributions.reduce(
    (sum, item) => sum + Math.max(0, item.value),
    0,
  );
  const score =
    label === "incompatible"
      ? clamp(0.12 + textScore * 0.08, 0, 0.25)
      : label === "unresolved"
        ? clamp(0.35 + positive * 0.35, 0, 0.69)
        : clamp(0.55 + positive * 0.45, 0, 0.99);

  return {
    study,
    label,
    score,
    textScore,
    dose,
    contributions,
    exclusions,
    missingCritical,
  };
}

export function rankStudies(
  target: TargetExperiment,
  studies: CandidateStudy[] = STUDIES,
): Assessment[] {
  return studies
    .map((study) => assessStudy(target, study))
    .sort((left, right) => {
      const order: Record<CompatibilityLabel, number> = {
        direct: 4,
        translated: 3,
        unresolved: 2,
        incompatible: 1,
      };
      return order[right.label] - order[left.label] || right.score - left.score;
    });
}

export function recommendAcquisition(
  assessment: Assessment,
  budget: number,
): AcquisitionRecommendation | null {
  const options: Record<
    string,
    Omit<AcquisitionRecommendation, "field" | "valuePerCost">
  > = {
    "hydrodynamic size": {
      action: "Inspect characterization table or request DLS measurement",
      expectedRiskReduction: 0.31,
      cost: 2,
      reason: "Settling and diffusion are highly sensitive to agglomerate diameter.",
    },
    "effective density": {
      action: "Search the supplement or request effective-density measurement",
      expectedRiskReduction: 0.26,
      cost: 3,
      reason: "Material density cannot substitute for agglomerate effective density.",
    },
    "liquid height": {
      action: "Inspect plate geometry and volume statement",
      expectedRiskReduction: 0.22,
      cost: 1,
      reason: "Transport distance controls both diffusion and sedimentation time.",
    },
  };
  return assessment.missingCritical
    .map((field) => ({
      field,
      ...options[field],
      valuePerCost: options[field].expectedRiskReduction / options[field].cost,
    }))
    .filter((option) => option.cost <= budget)
    .sort((left, right) => right.valuePerCost - left.valuePerCost)[0] ?? null;
}

function dcg(relevances: number[]) {
  return relevances.reduce(
    (sum, relevance, index) =>
      sum + (Math.pow(2, relevance) - 1) / Math.log2(index + 2),
    0,
  );
}

function ndcg(relevances: number[]) {
  const ideal = [...relevances].sort((a, b) => b - a);
  const denominator = dcg(ideal);
  return denominator === 0 ? 1 : dcg(relevances) / denominator;
}

function seeded(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

export function runSmokeBenchmark(seed = 202507): BenchmarkResult {
  const random = seeded(seed);
  let baseline = 0;
  let mechanism = 0;
  let unresolved = 0;
  let unsafe = 0;
  let actions = 0;
  let cost = 0;
  const relevance: Record<CompatibilityLabel, number> = {
    direct: 3,
    translated: 2,
    unresolved: 1,
    incompatible: 0,
  };

  for (let episode = 0; episode < 50; episode += 1) {
    const target = {
      ...DEFAULT_TARGET,
      concentrationUgMl: 10 + Math.round(random() * 35),
      durationHours: random() > 0.35 ? 24 : 12,
      hydrodynamicSizeNm: 120 + Math.round(random() * 45),
    };
    const assessments = STUDIES.map((study) => assessStudy(target, study));
    const textRank = [...assessments].sort(
      (left, right) => right.textScore - left.textScore,
    );
    const mechanismRank = rankStudies(target);
    baseline += ndcg(textRank.slice(0, 10).map((item) => relevance[item.label]));
    mechanism += ndcg(
      mechanismRank.slice(0, 10).map((item) => relevance[item.label]),
    );
    const unresolvedItems = assessments.filter(
      (item) => item.label === "unresolved",
    );
    unresolved += unresolvedItems.length / assessments.length;
    unsafe += assessments.filter(
      (item) =>
        item.label !== "unresolved" &&
        item.missingCritical.length > 0,
    ).length;
    const recommendation = unresolvedItems
      .map((item) => recommendAcquisition(item, target.acquisitionBudget))
      .find(Boolean);
    if (recommendation) {
      actions += 1;
      cost += recommendation.cost;
    }
  }

  return {
    episodes: 50,
    baselineNdcg10: baseline / 50,
    mechanismNdcg10: mechanism / 50,
    unresolvedRate: unresolved / 50,
    unsafeAssertionRate: unsafe / (50 * STUDIES.length),
    meanActions: actions / 50,
    meanCost: cost / 50,
    seed,
  };
}

export function createEvidenceReport(
  target: TargetExperiment,
  assessments: Assessment[],
) {
  return {
    schemaVersion: "1.0.0",
    generatedAt: new Date().toISOString(),
    boundary:
      "Research use only. This report does not support clinical, occupational, regulatory, or environmental-risk decisions.",
    model: {
      name: "DoseMirror reduced-order transport model",
      version: "0.1.0",
      limitations:
        "Static uniform liquid column with spherical-agglomerate approximation. Not full ISDD.",
    },
    target,
    assessments: assessments.map((item) => ({
      studyId: item.study.id,
      title: item.study.title,
      label: item.label,
      score: item.score,
      exclusions: item.exclusions,
      missingCritical: item.missingCritical,
      dose: item.dose,
      contributions: item.contributions,
      provenance: Object.entries(item.study)
        .filter(([, value]) => typeof value === "object" && value?.evidence)
        .flatMap(([field, value]) =>
          (value as ScientificField<unknown>).evidence?.map((span) => ({
            field,
            ...span,
          })) ?? [],
        ),
    })),
  };
}

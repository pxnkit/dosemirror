"use client";

import { useMemo, useState } from "react";
import {
  Assessment,
  CompatibilityLabel,
  DEFAULT_TARGET,
  DoseMetric,
  TargetExperiment,
  createEvidenceReport,
  rankStudies,
  recommendAcquisition,
  runSmokeBenchmark,
} from "@/lib/engine";

type View = "compare" | "evidence" | "benchmark" | "methods";

const labelCopy: Record<CompatibilityLabel, string> = {
  direct: "Direct",
  translated: "Translated",
  unresolved: "Unresolved",
  incompatible: "Incompatible",
};

function format(value: number | null, digits = 2) {
  return value === null ? "Not identifiable" : value.toFixed(digits);
}

function NumberField({
  label,
  value,
  unit,
  onChange,
  min = 0,
  step = 1,
}: {
  label: string;
  value: number;
  unit: string;
  onChange: (value: number) => void;
  min?: number;
  step?: number;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <span className="input-shell">
        <input
          type="number"
          value={value}
          min={min}
          step={step}
          onChange={(event) => onChange(Number(event.target.value))}
        />
        <b>{unit}</b>
      </span>
    </label>
  );
}

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}

function DoseInterval({
  nominal,
  low,
  center,
  high,
  max,
  tone,
}: {
  nominal?: number;
  low: number | null;
  center: number | null;
  high: number | null;
  max: number;
  tone: "target" | "candidate";
}) {
  if (low === null || center === null || high === null) {
    return <div className="dose-empty">Insufficient evidence for a bounded estimate</div>;
  }
  const left = Math.max(0, (low / max) * 100);
  const width = Math.max(2, ((high - low) / max) * 100);
  const marker = Math.min(100, Math.max(0, (center / max) * 100));
  return (
    <div className={`interval ${tone}`} aria-label={`${low.toFixed(2)} to ${high.toFixed(2)} micrograms per square centimetre`}>
      {nominal !== undefined && (
        <span
          className="nominal-marker"
          style={{ left: `${Math.min(100, (nominal / max) * 100)}%` }}
        />
      )}
      <span className="interval-band" style={{ left: `${left}%`, width: `${width}%` }} />
      <span className="interval-center" style={{ left: `${marker}%` }} />
    </div>
  );
}

function StudyCard({
  assessment,
  selected,
  onSelect,
}: {
  assessment: Assessment;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      className={`study-card ${selected ? "selected" : ""}`}
      onClick={onSelect}
      aria-pressed={selected}
    >
      <span className="study-topline">
        <span className={`label label-${assessment.label}`}>
          {labelCopy[assessment.label]}
        </span>
        <span className="score">{Math.round(assessment.score * 100)}%</span>
      </span>
      <strong>{assessment.study.title}</strong>
      <span className="study-meta">
        {assessment.study.id} · {assessment.study.year}
      </span>
      <span className="study-reason">
        {assessment.exclusions[0] ??
          (assessment.missingCritical.length
            ? `Missing ${assessment.missingCritical.join(", ")}`
            : assessment.study.notes)}
      </span>
    </button>
  );
}

function CompareView({
  target,
  setTarget,
  assessments,
  selected,
  setSelected,
}: {
  target: TargetExperiment;
  setTarget: (target: TargetExperiment) => void;
  assessments: Assessment[];
  selected: Assessment;
  setSelected: (assessment: Assessment) => void;
}) {
  const targetDose = useMemo(
    () =>
      rankStudies(target)[0]
        ? {
            administered:
              (target.concentrationUgMl * target.volumeMl) / target.wellAreaCm2,
            low: null,
          }
        : null,
    [target],
  );
  const maxDose = Math.max(
    1,
    ...assessments
      .map((item) => item.dose.highMassUgCm2 ?? 0)
      .concat((targetDose?.administered ?? 0) * 1.1),
  );
  const direct = assessments.filter((item) => item.label === "direct");
  const translated = assessments.filter((item) => item.label === "translated");
  const unresolved = assessments.filter((item) => item.label === "unresolved");
  const incompatible = assessments.filter((item) => item.label === "incompatible");
  const recommendation = recommendAcquisition(selected, target.acquisitionBudget);

  const update = <K extends keyof TargetExperiment>(
    key: K,
    value: TargetExperiment[K],
  ) => setTarget({ ...target, [key]: value });

  return (
    <div className="workspace-grid">
      <aside className="panel target-panel">
        <div className="panel-heading">
          <span className="eyebrow">Target experiment</span>
          <button className="text-button" onClick={() => setTarget(DEFAULT_TARGET)}>
            Reset
          </button>
        </div>
        <div className="field-section">
          <h3>Material</h3>
          <div className="field-grid">
            <SelectField label="Composition" value={target.composition} options={["TiO2", "ZnO", "CeO2"]} onChange={(value) => update("composition", value)} />
            <SelectField label="Coating" value={target.coating} options={["PVP", "uncoated", "citrate"]} onChange={(value) => update("coating", value)} />
            <NumberField label="Primary size" value={target.primarySizeNm} unit="nm" onChange={(value) => update("primarySizeNm", value)} />
            <NumberField label="Hydrodynamic size" value={target.hydrodynamicSizeNm} unit="nm" onChange={(value) => update("hydrodynamicSizeNm", value)} />
            <NumberField label="Effective density" value={target.effectiveDensityKgM3} unit="kg/m³" onChange={(value) => update("effectiveDensityKgM3", value)} />
            <NumberField label="Zeta potential" value={target.zetaPotentialMv} unit="mV" min={-200} onChange={(value) => update("zetaPotentialMv", value)} />
          </div>
        </div>
        <div className="field-section">
          <h3>Exposure</h3>
          <div className="field-grid">
            <SelectField label="Cell line" value={target.cellLine} options={["A549", "THP-1", "BEAS-2B"]} onChange={(value) => update("cellLine", value)} />
            <SelectField label="Assay" value={target.assay} options={["Alamar Blue viability", "LDH release", "MTT viability"]} onChange={(value) => update("assay", value)} />
            <NumberField label="Concentration" value={target.concentrationUgMl} unit="µg/mL" onChange={(value) => update("concentrationUgMl", value)} />
            <NumberField label="Duration" value={target.durationHours} unit="h" onChange={(value) => update("durationHours", value)} />
            <NumberField label="Liquid height" value={target.liquidHeightMm} unit="mm" step={0.1} onChange={(value) => update("liquidHeightMm", value)} />
            <NumberField label="Well area" value={target.wellAreaCm2} unit="cm²" step={0.01} onChange={(value) => update("wellAreaCm2", value)} />
          </div>
        </div>
        <div className="field-section compact">
          <SelectField label="Dose metric" value={target.doseMetric} options={["mass", "surface-area", "particle-count"]} onChange={(value) => update("doseMetric", value as DoseMetric)} />
          <NumberField label="Acquisition budget" value={target.acquisitionBudget} unit="units" step={1} onChange={(value) => update("acquisitionBudget", value)} />
        </div>
      </aside>

      <main className="results-column">
        <section className="summary-strip">
          <div>
            <span>Retrieved</span>
            <strong>{assessments.length}</strong>
          </div>
          <div>
            <span>Defensible matches</span>
            <strong>{direct.length + translated.length}</strong>
          </div>
          <div>
            <span>Need evidence</span>
            <strong>{unresolved.length}</strong>
          </div>
          <div>
            <span>Abstention</span>
            <strong>{unresolved.length ? "Active" : "Clear"}</strong>
          </div>
        </section>

        <section className="lanes">
          {[
            ["Comparable", [...direct, ...translated]],
            ["Unresolved", unresolved],
            ["Incompatible", incompatible],
          ].map(([title, items]) => (
            <div className="lane" key={title as string}>
              <div className="lane-heading">
                <h2>{title as string}</h2>
                <span>{(items as Assessment[]).length}</span>
              </div>
              <div className="lane-cards">
                {(items as Assessment[]).map((assessment) => (
                  <StudyCard
                    key={assessment.study.id}
                    assessment={assessment}
                    selected={selected.study.id === assessment.study.id}
                    onSelect={() => setSelected(assessment)}
                  />
                ))}
              </div>
            </div>
          ))}
        </section>
      </main>

      <aside className="panel detail-panel">
        <div className="detail-header">
          <div>
            <span className="eyebrow">Assessment</span>
            <h2>{selected.study.id}</h2>
          </div>
          <span className={`label label-${selected.label}`}>{labelCopy[selected.label]}</span>
        </div>
        <h3 className="detail-title">{selected.study.title}</h3>
        <p className="detail-note">{selected.study.notes}</p>

        <div className="confidence">
          <span>Comparability confidence</span>
          <strong>{Math.round(selected.score * 100)}%</strong>
          <div><span style={{ width: `${selected.score * 100}%` }} /></div>
        </div>

        <div className="dose-card">
          <div className="section-title">
            <h3>Delivered dose</h3>
            <span>µg/cm²</span>
          </div>
          <DoseInterval
            nominal={
              selected.study.concentrationUgMl.value !== null &&
              selected.study.volumeMl.value !== null &&
              selected.study.wellAreaCm2.value !== null
                ? (selected.study.concentrationUgMl.value *
                    selected.study.volumeMl.value) /
                  selected.study.wellAreaCm2.value
                : undefined
            }
            low={selected.dose.lowMassUgCm2}
            center={selected.dose.deliveredMassUgCm2}
            high={selected.dose.highMassUgCm2}
            max={maxDose}
            tone="candidate"
          />
          <div className="dose-values">
            <span>
              Estimate <strong>{format(selected.dose.deliveredMassUgCm2)}</strong>
            </span>
            <span>
              Interval <strong>{format(selected.dose.lowMassUgCm2)} to {format(selected.dose.highMassUgCm2)}</strong>
            </span>
          </div>
          <p>{selected.dose.reason}</p>
        </div>

        <div className="contributions">
          <div className="section-title">
            <h3>Signed contributions</h3>
            <span>auditable</span>
          </div>
          {selected.contributions.map((item) => (
            <div className="contribution" key={item.feature}>
              <span>
                <strong>{item.feature}</strong>
                <small>{item.reason}</small>
              </span>
              <b className={item.value < 0 ? "negative" : "positive"}>
                {item.value > 0 ? "+" : ""}
                {item.value.toFixed(2)}
              </b>
            </div>
          ))}
        </div>

        <div className="next-action">
          <span className="eyebrow">Best next action</span>
          {recommendation ? (
            <>
              <h3>{recommendation.action}</h3>
              <p>{recommendation.reason}</p>
              <div>
                <span>Risk reduction {Math.round(recommendation.expectedRiskReduction * 100)}%</span>
                <span>Cost {recommendation.cost}</span>
              </div>
            </>
          ) : (
            <>
              <h3>{selected.label === "incompatible" ? "Stop comparison" : "No acquisition required"}</h3>
              <p>
                {selected.label === "incompatible"
                  ? "A hard scientific gate failed, so more metadata cannot repair this comparison."
                  : "The current evidence supports a bounded assessment within the selected budget."}
              </p>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}

function EvidenceView({
  assessments,
  onExport,
}: {
  assessments: Assessment[];
  onExport: () => void;
}) {
  const fields = [
    "composition",
    "coating",
    "hydrodynamicSizeNm",
    "effectiveDensityKgM3",
    "cellLine",
    "assay",
    "liquidHeightMm",
  ] as const;
  return (
    <div className="evidence-view">
      <section className="view-header">
        <div>
          <span className="eyebrow">Evidence ledger</span>
          <h1>Every value keeps its status and source</h1>
          <p>Observed, missing, conflicting, and derived values are never silently merged.</p>
        </div>
        <button className="primary-button" onClick={onExport}>Export evidence report</button>
      </section>
      <div className="matrix-wrap">
        <table className="evidence-matrix">
          <thead>
            <tr>
              <th>Study</th>
              {fields.map((field) => <th key={field}>{field.replace(/([A-Z])/g, " $1")}</th>)}
            </tr>
          </thead>
          <tbody>
            {assessments.map(({ study }) => (
              <tr key={study.id}>
                <th>
                  <strong>{study.id}</strong>
                  <span>{study.title}</span>
                </th>
                {fields.map((field) => {
                  const item = study[field];
                  return (
                    <td key={field}>
                      <span className={`status-dot status-${item.status}`} />
                      <strong>{item.value ?? "Missing"}</strong>
                      <small>{item.unit ?? item.status}</small>
                      {item.evidence?.[0] && (
                        <em>p. {item.evidence[0].page} · {item.evidence[0].section}</em>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="legend">
        {["observed", "derived", "imputed", "missing", "conflicting"].map((status) => (
          <span key={status}><i className={`status-dot status-${status}`} />{status}</span>
        ))}
      </div>
    </div>
  );
}

function BenchmarkView() {
  const [result, setResult] = useState<ReturnType<typeof runSmokeBenchmark> | null>(null);
  return (
    <div className="benchmark-view">
      <section className="view-header">
        <div>
          <span className="eyebrow">NanoCompareBench</span>
          <h1>Deterministic 50-episode smoke benchmark</h1>
          <p>Tests mechanics and failure behavior only. It is not biological validation or evidence for a scientific claim.</p>
        </div>
        <button className="primary-button" onClick={() => setResult(runSmokeBenchmark())}>
          {result ? "Run again" : "Run benchmark"}
        </button>
      </section>
      <div className="benchmark-grid">
        <section className="benchmark-card protocol-card">
          <span className="eyebrow">Registered comparison</span>
          <h2>Semantic baseline vs mechanism-aware ranking</h2>
          <ol>
            <li>Freeze target, candidates, hidden fields, and seed</li>
            <li>Rank by text overlap without dose translation</li>
            <li>Apply hard gates, bounded transport, and abstention</li>
            <li>Score nDCG, unsafe assertions, actions, and cost</li>
          </ol>
          <div className="guardrail">Synthetic results cannot establish H1 through H4</div>
        </section>
        <section className="benchmark-card results-card">
          {result ? (
            <>
              <div className="run-status"><span />Completed with seed {result.seed}</div>
              <div className="metric-row">
                <span>Text baseline nDCG@10</span>
                <strong>{result.baselineNdcg10.toFixed(3)}</strong>
                <div><i style={{ width: `${result.baselineNdcg10 * 100}%` }} /></div>
              </div>
              <div className="metric-row mechanism">
                <span>Mechanism-aware nDCG@10</span>
                <strong>{result.mechanismNdcg10.toFixed(3)}</strong>
                <div><i style={{ width: `${result.mechanismNdcg10 * 100}%` }} /></div>
              </div>
              <div className="small-metrics">
                <div><span>Episodes</span><strong>{result.episodes}</strong></div>
                <div><span>Unsafe assertions</span><strong>{(result.unsafeAssertionRate * 100).toFixed(1)}%</strong></div>
                <div><span>Mean actions</span><strong>{result.meanActions.toFixed(2)}</strong></div>
                <div><span>Mean cost</span><strong>{result.meanCost.toFixed(2)}</strong></div>
              </div>
            </>
          ) : (
            <div className="empty-run">
              <span>50</span>
              <h3>Episodes ready</h3>
              <p>The run is local, deterministic, and makes no network calls.</p>
            </div>
          )}
        </section>
        <section className="benchmark-card strata-card">
          <span className="eyebrow">Failure strata</span>
          <div className="stratum"><span>Textual lookalike</span><b>hard material or cell gate</b></div>
          <div className="stratum"><span>Dose repair</span><b>geometry-aware translation</b></div>
          <div className="stratum"><span>Critical missingness</span><b>calibrated abstention</b></div>
          <div className="stratum"><span>Conflicting evidence</span><b>retain both values</b></div>
          <div className="stratum"><span>No valid candidate</span><b>open-set refusal</b></div>
        </section>
      </div>
    </div>
  );
}

function MethodsView() {
  return (
    <div className="methods-view">
      <section className="view-header">
        <div>
          <span className="eyebrow">Method card</span>
          <h1>Mechanism-aware comparison with explicit refusal</h1>
          <p>The deployed model is intentionally small, inspectable, and deterministic.</p>
        </div>
      </section>
      <div className="method-flow">
        {[
          ["01", "Retrieve", "Token baseline over frozen, legally redistributable fixtures"],
          ["02", "Gate", "Material, biological system, and endpoint incompatibilities cannot be repaired by text similarity"],
          ["03", "Translate", "Reduced-order settling and diffusion under a static uniform liquid column"],
          ["04", "Quantify", "Bounded intervals reflect diameter, effective density, and geometry variation"],
          ["05", "Acquire", "Next action maximizes expected decision-risk reduction per unit cost"],
          ["06", "Abstain", "Missing or conflicting critical evidence remains unresolved"],
        ].map(([index, title, description]) => (
          <article key={index}>
            <span>{index}</span>
            <h2>{title}</h2>
            <p>{description}</p>
          </article>
        ))}
      </div>
      <div className="method-notes">
        <section>
          <h2>Supported scope</h2>
          <ul>
            <li>Static in-vitro well geometry</li>
            <li>Spherical-agglomerate approximation</li>
            <li>Mass delivered to the cell-facing area</li>
            <li>Frozen synthetic benchmark fixtures</li>
          </ul>
        </section>
        <section>
          <h2>Mandatory refusal</h2>
          <ul>
            <li>Critical dosimetry inputs are missing or conflicting</li>
            <li>Material, cell system, or endpoint gates fail</li>
            <li>Geometry is nonphysical or outside model scope</li>
            <li>Clinical, regulatory, or environmental-risk use is requested</li>
          </ul>
        </section>
        <section>
          <h2>Publication boundary</h2>
          <ul>
            <li>Smoke results validate software mechanics only</li>
            <li>Expert labels are required for scientific evaluation</li>
            <li>Claims remain unsupported until preregistered experiments run</li>
            <li>All run artifacts retain seeds, versions, and raw predictions</li>
          </ul>
        </section>
      </div>
    </div>
  );
}

export default function Workbench() {
  const [view, setView] = useState<View>("compare");
  const [target, setTarget] = useState(DEFAULT_TARGET);
  const assessments = useMemo(() => rankStudies(target), [target]);
  const [selectedId, setSelectedId] = useState("NCB-001");
  const selected =
    assessments.find((item) => item.study.id === selectedId) ?? assessments[0];

  const exportReport = () => {
    const payload = createEvidenceReport(target, assessments);
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `dosemirror-evidence-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <button className="brand" onClick={() => setView("compare")} aria-label="Open comparison workbench">
          <span>DM</span>
          <div><strong>DoseMirror</strong><small>Comparable evidence workbench</small></div>
        </button>
        <nav aria-label="Primary navigation">
          {[
            ["compare", "Compare"],
            ["evidence", "Evidence"],
            ["benchmark", "Benchmark"],
            ["methods", "Methods"],
          ].map(([id, label]) => (
            <button key={id} className={view === id ? "active" : ""} onClick={() => setView(id as View)}>
              {label}
            </button>
          ))}
        </nav>
        <div className="header-actions">
          <span className="research-chip"><i />Research use only</span>
          <button className="export-button" onClick={exportReport}>Export</button>
        </div>
      </header>
      <div className="boundary">
        <strong>Scope boundary</strong>
        <span>No clinical, occupational, regulatory, or environmental-risk decisions</span>
      </div>
      {view === "compare" && (
        <CompareView
          target={target}
          setTarget={setTarget}
          assessments={assessments}
          selected={selected}
          setSelected={(assessment) => setSelectedId(assessment.study.id)}
        />
      )}
      {view === "evidence" && <EvidenceView assessments={assessments} onExport={exportReport} />}
      {view === "benchmark" && <BenchmarkView />}
      {view === "methods" && <MethodsView />}
      <footer>
        <span>DoseMirror v0.1.0</span>
        <span>Reduced-order model · deterministic fixtures · explicit abstention</span>
      </footer>
    </div>
  );
}

"use client";

import { useState } from "react";
import { calculateCoverage, calculateSupply, type CalculationMethod, type CoverageResult, type SupplyResult } from "@/lib/calculations";
import { medications, unitForMedication } from "@/lib/medications";

type ActiveTab = "coverage" | "supply";

export default function DoseCalculator() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("coverage");
  const [selectedCoverage, setSelectedCoverage] = useState<string[]>([]);
  const [selectedSupply, setSelectedSupply] = useState<string[]>([]);
  const [stock, setStock] = useState<Record<string, string>>({});
  const [targetPatients, setTargetPatients] = useState("");
  const [buffer, setBuffer] = useState("15");
  const [wastage, setWastage] = useState("5");
  const [safety, setSafety] = useState("1.0");
  const [buffer2, setBuffer2] = useState("15");
  const [wastage2, setWastage2] = useState("5");
  const [safety2, setSafety2] = useState("1.0");
  const [method, setMethod] = useState<CalculationMethod>("standard");
  const [method2, setMethod2] = useState<CalculationMethod>("standard");
  const [advanced, setAdvanced] = useState(true);
  const [advanced2, setAdvanced2] = useState(false);
  const [coverageResults, setCoverageResults] = useState<CoverageResult[]>([]);
  const [supplyResults, setSupplyResults] = useState<SupplyResult[]>([]);
  const [error, setError] = useState("");

  const format = (value: number) => value.toLocaleString("ar-SA");

  function toggleSelection(id: string, mode: ActiveTab) {
    if (mode === "coverage") {
      setSelectedCoverage((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
      return;
    }
    setSelectedSupply((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  function readPercent(value: string) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? Math.min(100, Math.max(0, parsed)) : 0;
  }

  function readSafety(value: string) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? Math.min(5, Math.max(1, parsed)) : 1;
  }

  function runCoverage() {
    setError("");
    if (selectedCoverage.length === 0) {
      setError("يرجى اختيار دواء واحد على الأقل");
      return;
    }

    const results = selectedCoverage.flatMap((id) => {
      const medication = medications.find((item) => item.id === id);
      const amount = Number(stock[id]);
      if (!medication || !Number.isFinite(amount) || amount <= 0) return [];
      return [calculateCoverage(medication, amount, readPercent(buffer), readPercent(wastage), readSafety(safety), method)];
    });

    if (results.length === 0) {
      setError("يرجى إدخال كمية المخزون للأدوية المختارة");
      return;
    }

    setCoverageResults(results);
    requestAnimationFrame(() => document.getElementById("coverage-results")?.scrollIntoView({ behavior: "smooth" }));
  }

  function runSupply() {
    setError("");
    const patients = Number(targetPatients);
    if (!Number.isFinite(patients) || patients <= 0) {
      setError("يرجى إدخال عدد صحيح من المرضى");
      return;
    }
    if (selectedSupply.length === 0) {
      setError("يرجى اختيار دواء واحد على الأقل");
      return;
    }

    const results = selectedSupply.flatMap((id) => {
      const medication = medications.find((item) => item.id === id);
      if (!medication) return [];
      return [calculateSupply(medication, patients, readPercent(buffer2), readPercent(wastage2), readSafety(safety2), method2)];
    });

    setSupplyResults(results);
    requestAnimationFrame(() => document.getElementById("supply-results")?.scrollIntoView({ behavior: "smooth" }));
  }

  function share(text: string, title: string) {
    if (navigator.share) {
      void navigator.share({ title, text, url: window.location.href });
      return;
    }
    void navigator.clipboard.writeText(text).then(() => alert("تم نسخ النتائج إلى الحافظة"));
  }

  function coverageShareText() {
    return coverageResults.map((result) => `${result.medication.name}: ${result.patientsCovered} مريض، معدل الاستفادة ${result.utilizationRate}%`).join("\n");
  }

  function supplyShareText() {
    return supplyResults.map((result) => `${result.medication.name}: ${result.totalSupplyNeeded} ${result.unit}، ${result.packsNeeded} عبوة`).join("\n");
  }

  function resetCoverage() {
    setSelectedCoverage([]);
    setStock({});
    setBuffer("15");
    setWastage("5");
    setSafety("1.0");
    setMethod("standard");
    setCoverageResults([]);
    setError("");
  }

  return (
    <main className="page-shell">
      <section className="hero-card">
        <div className="hero-copy">
          <p className="eyebrow">Dose Adequacy Calculator</p>
          <h1>حاسبة الاحتياج للأدوية</h1>
          <p>أداة سريعة لتقدير تغطية المرضى من المخزون الحالي أو حساب كمية المخزون المطلوبة حسب عدد المرضى.</p>
        </div>
        <div className="standard-card" aria-label="المعايير القياسية">
          <span>المعايير القياسية</span>
          <strong>70 كجم</strong>
          <strong>30 سنة</strong>
          <small>جرعات البالغين حسب البروتوكولات المعتمدة</small>
        </div>
      </section>

      <section className="calculator-card">
        <div className="tab-navigation" role="tablist" aria-label="طريقة الحساب">
          <button className={activeTab === "coverage" ? "active" : ""} onClick={() => setActiveTab("coverage")} type="button">بالمخزون</button>
          <button className={activeTab === "supply" ? "active" : ""} onClick={() => setActiveTab("supply")} type="button">بالمرضى</button>
        </div>

        {error ? <div className="error-message">{error}</div> : null}

        {activeTab === "coverage" ? (
          <div className="tab-panel">
            <div className="calculator-grid">
              <Panel title="بيانات المخزون الطبي">
                <NumberField label="نسبة الاحتياطي (%)" value={buffer} onChange={setBuffer} min={0} max={100} step="0.1" />
                <NumberField label="نسبة الفاقد (%)" value={wastage} onChange={setWastage} min={0} max={100} step="0.1" />
              </Panel>
              <Panel title="اختيار الأدوية وكميات المخزون">
                <MedicationList selected={selectedCoverage} onToggle={(id) => toggleSelection(id, "coverage")} stock={stock} onStockChange={(id, value) => setStock((current) => ({ ...current, [id]: value }))} showStock />
              </Panel>
            </div>

            <Advanced open={advanced} onToggle={() => setAdvanced((value) => !value)}>
              <NumberField label="عامل الأمان الإضافي" value={safety} onChange={setSafety} min={1} max={5} step="0.1" />
              <MethodField value={method} onChange={setMethod} conservativeLabel="محافظ (تقدير أقل)" optimisticLabel="متفائل (تقدير أعلى)" />
            </Advanced>

            <div className="action-row">
              <button className="calculate-btn" onClick={runCoverage} type="button">احسب تغطية المرضى</button>
              <button className="reset-btn" onClick={resetCoverage} type="button">إعادة تعيين</button>
            </div>

            {coverageResults.length > 0 ? <CoverageResults results={coverageResults} onPrint={() => window.print()} onShare={() => share(coverageShareText(), "نتائج حاسبة الاحتياج للأدوية")} /> : null}
          </div>
        ) : (
          <div className="tab-panel">
            <div className="calculator-grid">
              <Panel title="بيانات المرضى">
                <NumberField label="عدد المرضى المستهدفين" value={targetPatients} onChange={setTargetPatients} min={1} step="1" />
                <NumberField label="نسبة الاحتياطي (%)" value={buffer2} onChange={setBuffer2} min={0} max={100} step="0.1" />
                <NumberField label="نسبة الفاقد (%)" value={wastage2} onChange={setWastage2} min={0} max={100} step="0.1" />
              </Panel>
              <Panel title="اختيار الأدوية المطلوبة">
                <MedicationList selected={selectedSupply} onToggle={(id) => toggleSelection(id, "supply")} stock={{}} onStockChange={() => undefined} />
              </Panel>
            </div>

            <Advanced open={advanced2} onToggle={() => setAdvanced2((value) => !value)}>
              <NumberField label="عامل الأمان الإضافي" value={safety2} onChange={setSafety2} min={1} max={5} step="0.1" />
              <MethodField value={method2} onChange={setMethod2} conservativeLabel="محافظ (تقدير أعلى)" optimisticLabel="متفائل (تقدير أقل)" />
            </Advanced>

            <div className="action-row">
              <button className="calculate-btn" onClick={runSupply} type="button">احسب المخزون المطلوب</button>
            </div>

            {supplyResults.length > 0 ? <SupplyResults results={supplyResults} onPrint={() => window.print()} onShare={() => share(supplyShareText(), "نتائج حساب المخزون المطلوب")} /> : null}
          </div>
        )}
      </section>
    </main>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="section-panel"><h2>{title}</h2>{children}</section>;
}

function NumberField({ label, value, onChange, min, max, step }: { label: string; value: string; onChange: (value: string) => void; min?: number; max?: number; step?: string }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input type="number" value={value} min={min} max={max} step={step} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function MethodField({ value, onChange, conservativeLabel, optimisticLabel }: { value: CalculationMethod; onChange: (value: CalculationMethod) => void; conservativeLabel: string; optimisticLabel: string }) {
  return (
    <label className="field">
      <span>طريقة الحساب</span>
      <select value={value} onChange={(event) => onChange(event.target.value as CalculationMethod)}>
        <option value="conservative">{conservativeLabel}</option>
        <option value="standard">معياري</option>
        <option value="optimistic">{optimisticLabel}</option>
      </select>
    </label>
  );
}

function MedicationList({ selected, onToggle, stock, onStockChange, showStock = false }: { selected: string[]; onToggle: (id: string) => void; stock: Record<string, string>; onStockChange: (id: string, value: string) => void; showStock?: boolean }) {
  return (
    <div className="medication-selector">
      {medications.map((medication) => {
        const isSelected = selected.includes(medication.id);
        return (
          <article className={`medication-item ${isSelected ? "selected" : ""}`} key={medication.id}>
            <label className="medication-check">
              <input type="checkbox" checked={isSelected} onChange={() => onToggle(medication.id)} />
              <span>
                <strong>{medication.name}</strong>
                <small>{medication.category} | {medication.dosage} | {medication.frequency} | العبوة: {medication.packSize} {unitForMedication(medication)}</small>
              </span>
            </label>
            {showStock && isSelected ? (
              <input className="stock-input" type="number" min="0" step="1" placeholder={`كمية المخزون (${unitForMedication(medication)})`} value={stock[medication.id] ?? ""} onChange={(event) => onStockChange(medication.id, event.target.value)} />
            ) : null}
          </article>
        );
      })}
    </div>
  );
}

function Advanced({ open, onToggle, children }: { open: boolean; onToggle: () => void; children: React.ReactNode }) {
  return (
    <section className="advanced-options">
      <button className="advanced-title" onClick={onToggle} type="button">خيارات متقدمة <span>{open ? "−" : "+"}</span></button>
      {open ? <div className="advanced-grid">{children}</div> : null}
    </section>
  );
}

function CoverageResults({ results, onPrint, onShare }: { results: CoverageResult[]; onPrint: () => void; onShare: () => void }) {
  const totalPatients = results.reduce((sum, result) => sum + result.patientsCovered, 0);
  const totalSupply = results.reduce((sum, result) => sum + result.totalSupply, 0);
  const totalEffective = results.reduce((sum, result) => sum + result.effectiveSupply, 0);

  return (
    <section className="results-section" id="coverage-results">
      <h2>نتائج تغطية المرضى</h2>
      <div className="results-grid">
        {results.map((result) => <ResultCard key={result.medication.id} title={result.medication.name} items={[
          [`${result.unit} لكل مريض`, result.unitsPerPatient],
          ["إجمالي المخزون المتوفر", result.totalSupply.toLocaleString()],
          ["المخزون الفعال", result.effectiveSupply.toLocaleString()],
          ["عدد المرضى المغطين", `${result.patientsCovered.toLocaleString()} مريض`],
          ["معدل الاستفادة", `${result.utilizationRate}%`],
          ...(result.note ? [["ملاحظة", result.note]] as [string, string][] : []),
        ]} />)}
      </div>
      <Summary items={[["أنواع الأدوية", results.length], ["إجمالي المرضى المغطين", totalPatients.toLocaleString()], ["إجمالي المخزون", totalSupply.toLocaleString()], ["المخزون الفعال", totalEffective.toLocaleString()]]} />
      <ExportButtons onPrint={onPrint} onShare={onShare} />
    </section>
  );
}

function SupplyResults({ results, onPrint, onShare }: { results: SupplyResult[]; onPrint: () => void; onShare: () => void }) {
  const totalPacks = results.reduce((sum, result) => sum + result.packsNeeded, 0);
  const totalUnits = results.reduce((sum, result) => sum + result.actualTotalUnits, 0);

  return (
    <section className="results-section" id="supply-results">
      <h2>المخزون المطلوب للأدوية</h2>
      <div className="results-grid">
        {results.map((result) => <ResultCard key={result.medication.id} title={result.medication.name} items={[
          ["عدد المرضى المستهدفين", `${result.targetPatients.toLocaleString()} مريض`],
          [`${result.unit} لكل مريض`, result.unitsPerPatient],
          ["المخزون الأساسي المطلوب", `${result.baseSupply.toLocaleString()} ${result.unit}`],
          ["المخزون الكلي", `${result.totalSupplyNeeded.toLocaleString()} ${result.unit}`],
          ["حجم العبوة", `${result.packSize} ${result.unit}`],
          ["عدد العبوات المطلوبة", `${result.packsNeeded.toLocaleString()} عبوة`],
          ["الفائض", `${result.excess.toLocaleString()} ${result.unit}`],
        ]} />)}
      </div>
      <Summary items={[["أنواع الأدوية", results.length], ["إجمالي العبوات المطلوبة", totalPacks.toLocaleString()], ["إجمالي الوحدات", totalUnits.toLocaleString()]]} />
      <ExportButtons onPrint={onPrint} onShare={onShare} />
    </section>
  );
}

function ResultCard({ title, items }: { title: string; items: [string, string | number][] }) {
  return <article className="result-card"><h3>{title}</h3>{items.map(([label, value]) => <div className="result-item" key={label}><span>{label}</span><strong>{value}</strong></div>)}</article>;
}

function Summary({ items }: { items: [string, string | number][] }) {
  return <div className="summary-stats">{items.map(([label, value]) => <div className="summary-stat" key={label}><strong>{value}</strong><span>{label}</span></div>)}</div>;
}

function ExportButtons({ onPrint, onShare }: { onPrint: () => void; onShare: () => void }) {
  return <div className="export-buttons"><button onClick={() => alert("وظيفة تصدير PDF قيد التطوير\nسيتم إضافتها في التحديث القادم")} type="button">تصدير PDF</button><button onClick={() => alert("وظيفة تصدير Excel قيد التطوير\nسيتم إضافتها في التحديث القادم")} type="button">تصدير Excel</button><button onClick={onPrint} type="button">طباعة</button><button onClick={onShare} type="button">مشاركة</button></div>;
}

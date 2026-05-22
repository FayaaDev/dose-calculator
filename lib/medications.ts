export type MedicationType = "pills" | "injections" | "syrup";

export type FormulaKey =
  | "ARTEMETHER_LUMEFANTRINE"
  | "ARTEMETHER_HIGH_DOSE"
  | "ARTEMETHER_LOW_DOSE"
  | "PRIMAQUINE_ADULT"
  | "PRIMAQUINE_PEDIATRIC"
  | "MEFLOQUINE_PROPHYLAXIS"
  | "QUININE_ORAL"
  | "ARTESUNATE_INJECTION"
  | "QUININE_INJECTION"
  | "CHLOROQUINE_SYRUP";

export type Medication = {
  id: string;
  name: string;
  type: MedicationType;
  dosage: string;
  frequency: string;
  duration: number;
  packSize: number;
  category: string;
  formula: FormulaKey;
  weightBased: boolean;
  adultDose: number;
  pediatricDose: number;
};

export const medications: Medication[] = [
  {
    id: "coartem_20mg",
    name: "Coartem 20mg (Artemether + Lumefantrine)",
    type: "pills",
    dosage: "20mg",
    frequency: "مرتين يومياً",
    duration: 3,
    packSize: 24,
    category: "أدوية الملاريا - أقراص",
    formula: "ARTEMETHER_LUMEFANTRINE",
    weightBased: true,
    adultDose: 4,
    pediatricDose: 2,
  },
  {
    id: "artemether_80mg",
    name: "Artemether 80mg",
    type: "pills",
    dosage: "80mg",
    frequency: "مرة واحدة يومياً",
    duration: 3,
    packSize: 8,
    category: "أدوية الملاريا - أقراص",
    formula: "ARTEMETHER_HIGH_DOSE",
    weightBased: true,
    adultDose: 2,
    pediatricDose: 1,
  },
  {
    id: "artemether_20mg",
    name: "Artemether 20mg",
    type: "pills",
    dosage: "20mg",
    frequency: "مرتين يومياً",
    duration: 3,
    packSize: 12,
    category: "أدوية الملاريا - أقراص",
    formula: "ARTEMETHER_LOW_DOSE",
    weightBased: true,
    adultDose: 4,
    pediatricDose: 2,
  },
  {
    id: "primaquine_15mg",
    name: "Primaquine 15mg",
    type: "pills",
    dosage: "15mg",
    frequency: "مرة واحدة يومياً",
    duration: 14,
    packSize: 100,
    category: "أدوية الملاريا - أقراص",
    formula: "PRIMAQUINE_ADULT",
    weightBased: true,
    adultDose: 1,
    pediatricDose: 0.5,
  },
  {
    id: "primaquine_7_5mg",
    name: "Primaquine 7.5mg",
    type: "pills",
    dosage: "7.5mg",
    frequency: "مرة واحدة يومياً",
    duration: 14,
    packSize: 100,
    category: "أدوية الملاريا - أقراص",
    formula: "PRIMAQUINE_PEDIATRIC",
    weightBased: true,
    adultDose: 2,
    pediatricDose: 1,
  },
  {
    id: "mefloquine_250mg",
    name: "Mefloquine 250mg",
    type: "pills",
    dosage: "250mg",
    frequency: "جرعة واحدة أسبوعياً",
    duration: 7,
    packSize: 8,
    category: "أدوية الملاريا - أقراص",
    formula: "MEFLOQUINE_PROPHYLAXIS",
    weightBased: true,
    adultDose: 1,
    pediatricDose: 0.5,
  },
  {
    id: "quinine_sulphate_300mg",
    name: "Quinine Sulphate 300mg",
    type: "pills",
    dosage: "300mg",
    frequency: "ثلاث مرات يومياً",
    duration: 7,
    packSize: 100,
    category: "أدوية الملاريا - أقراص",
    formula: "QUININE_ORAL",
    weightBased: true,
    adultDose: 2,
    pediatricDose: 1,
  },
  {
    id: "artesunate_60mg",
    name: "Artesunate 60mg Injection",
    type: "injections",
    dosage: "60mg",
    frequency: "حسب الوزن - وريدي",
    duration: 3,
    packSize: 6,
    category: "أدوية الملاريا - حقن",
    formula: "ARTESUNATE_INJECTION",
    weightBased: true,
    adultDose: 1,
    pediatricDose: 0.5,
  },
  {
    id: "quinine_injection_300mg",
    name: "Quinine Injection 300mg",
    type: "injections",
    dosage: "300mg/ml",
    frequency: "كل 8 ساعات - وريدي",
    duration: 7,
    packSize: 5,
    category: "أدوية الملاريا - حقن",
    formula: "QUININE_INJECTION",
    weightBased: true,
    adultDose: 3,
    pediatricDose: 1.5,
  },
  {
    id: "chloroquine_syrup_50mg",
    name: "Chloroquine Syrup 50mg/5ml",
    type: "syrup",
    dosage: "50mg/5ml",
    frequency: "حسب الوزن",
    duration: 3,
    packSize: 1,
    category: "أدوية الملاريا - شراب",
    formula: "CHLOROQUINE_SYRUP",
    weightBased: true,
    adultDose: 25,
    pediatricDose: 10,
  },
];

export function unitForMedication(medication: Medication) {
  if (medication.type === "pills") return "قرص";
  if (medication.type === "syrup") return "مل";
  return medication.id === "artesunate_60mg" ? "فيال" : "أمبول";
}

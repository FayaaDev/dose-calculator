import type { Medication } from "./medications";
import { unitForMedication } from "./medications";

export type CalculationMethod = "conservative" | "standard" | "optimistic";

export type CoverageResult = {
  medication: Medication;
  unitsPerPatient: number;
  unit: string;
  totalSupply: number;
  effectiveSupply: number;
  patientsCovered: number;
  utilizationRate: string;
  note?: string;
};

export type SupplyResult = {
  medication: Medication;
  targetPatients: number;
  unitsPerPatient: number;
  unit: string;
  baseSupply: number;
  totalSupplyNeeded: number;
  packsNeeded: number;
  actualTotalUnits: number;
  excess: number;
  packSize: number;
};

function unitsPerPatient(medication: Medication) {
  if (medication.type === "pills") {
    if (medication.id === "coartem_20mg" || medication.id === "artemether_20mg") {
      return medication.adultDose * 2 * medication.duration;
    }
    if (medication.id === "quinine_sulphate_300mg") {
      return medication.adultDose * 3 * medication.duration;
    }
    if (medication.id === "mefloquine_250mg") {
      return medication.adultDose * 4;
    }
    return medication.adultDose * medication.duration;
  }

  if (medication.type === "injections") {
    if (medication.id === "artesunate_60mg") return medication.adultDose * 3;
    return medication.adultDose * medication.duration;
  }

  return medication.adultDose * 2 * medication.duration;
}

function adjustedSafetyFactor(value: number, method: CalculationMethod, mode: "coverage" | "supply") {
  if (method === "standard") return value;
  if (mode === "coverage") return method === "conservative" ? value * 1.2 : value * 0.8;
  return method === "conservative" ? value * 1.2 : value * 0.8;
}

export function calculateCoverage(
  medication: Medication,
  supplyAmount: number,
  bufferPercent: number,
  wastagePercent: number,
  safetyFactor: number,
  method: CalculationMethod,
): CoverageResult {
  const adjustedSafety = adjustedSafetyFactor(safetyFactor, method, "coverage");
  const perPatient = unitsPerPatient(medication);
  const effectiveSupply = supplyAmount / (1 + bufferPercent / 100) / (1 + wastagePercent / 100) / adjustedSafety;
  const patientsCovered = Math.floor(effectiveSupply / perPatient);

  return {
    medication,
    unitsPerPatient: perPatient,
    unit: unitForMedication(medication),
    totalSupply: supplyAmount,
    effectiveSupply: Math.floor(effectiveSupply),
    patientsCovered,
    utilizationRate: ((patientsCovered * perPatient) / supplyAmount * 100).toFixed(1),
    note: medication.id === "mefloquine_250mg" ? "تغطية شهر واحد للوقاية" : undefined,
  };
}

export function calculateSupply(
  medication: Medication,
  targetPatients: number,
  bufferPercent: number,
  wastagePercent: number,
  safetyFactor: number,
  method: CalculationMethod,
): SupplyResult {
  const adjustedSafety = adjustedSafetyFactor(safetyFactor, method, "supply");
  const perPatient = unitsPerPatient(medication);
  const baseSupply = targetPatients * perPatient;
  const totalSupplyNeeded = Math.ceil(baseSupply * (1 + bufferPercent / 100) * (1 + wastagePercent / 100) * adjustedSafety);
  const packsNeeded = Math.ceil(totalSupplyNeeded / medication.packSize);
  const actualTotalUnits = packsNeeded * medication.packSize;

  return {
    medication,
    targetPatients,
    unitsPerPatient: perPatient,
    unit: unitForMedication(medication),
    baseSupply,
    totalSupplyNeeded,
    packsNeeded,
    actualTotalUnits,
    excess: actualTotalUnits - baseSupply,
    packSize: medication.packSize,
  };
}

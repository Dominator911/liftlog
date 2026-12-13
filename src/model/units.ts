import type { Unit } from './types';

export const KG_PER_LB = 0.45359237;

export const toKg = (v: number, unit: Unit) => (unit === 'lb' ? v * KG_PER_LB : v);
export const fromKg = (kg: number, unit: Unit) => (unit === 'lb' ? kg / KG_PER_LB : kg);

export function formatNumber(n: number): string {
  return String(Math.round(n * 100) / 100);
}

export function formatWeight(kg: number, unit: Unit): string {
  return `${formatNumber(fromKg(kg, unit))} ${unit}`;
}

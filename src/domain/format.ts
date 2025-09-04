export function isZip(zip: string): boolean {
  return /^\d{5}$/.test(zip);
}

export function normalizeState(input: string): string {
  const validStates = [
    "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA",
    "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD",
    "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ",
    "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC",
    "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY", "DC"
  ];
  
  const upperInput = input.trim().toUpperCase();
  return validStates.includes(upperInput) ? upperInput : input;
}

export function lbToOz(lb: number): number {
  return lb * 16;
}

export function toPositiveNumber(s: string): number | null {
  const trimmed = s.trim();
  if (trimmed === '') return null;
  
  const num = parseFloat(trimmed);
  if (isNaN(num) || num <= 0) return null;
  
  return num;
}
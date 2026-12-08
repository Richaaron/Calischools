export interface ScaleBand {
  grade: string;
  min: number;
  max: number;
}

export const DEFAULT_SCALES: Record<string, ScaleBand[]> = {
  SECONDARY: [
    { grade: 'A1', min: 75, max: 100 },
    { grade: 'B2', min: 70, max: 74 },
    { grade: 'B3', min: 65, max: 69 },
    { grade: 'C4', min: 60, max: 64 },
    { grade: 'C5', min: 55, max: 59 },
    { grade: 'C6', min: 50, max: 54 },
    { grade: 'D7', min: 45, max: 49 },
    { grade: 'E8', min: 40, max: 44 },
    { grade: 'F9', min: 0, max: 39 },
  ],
  PRIMARY: [
    { grade: 'A', min: 70, max: 100 },
    { grade: 'B', min: 60, max: 69 },
    { grade: 'C', min: 50, max: 59 },
    { grade: 'D', min: 40, max: 49 },
    { grade: 'F', min: 0, max: 39 },
  ],
  NURSERY: [
    { grade: 'A', min: 80, max: 100 },
    { grade: 'B', min: 70, max: 79 },
    { grade: 'C', min: 60, max: 69 },
    { grade: 'D', min: 50, max: 59 },
    { grade: 'E', min: 0, max: 49 },
  ],
};

export function computeGrade(section: string | null | undefined, total: number | null | undefined): string {
  if (total === null || total === undefined || isNaN(total)) {
    return '';
  }
  const key = (section || 'SECONDARY').toUpperCase();
  const bands = DEFAULT_SCALES[key] ?? DEFAULT_SCALES['SECONDARY'];
  const band = bands.find((b) => total >= b.min && total <= b.max);
  return band ? band.grade : '';
}

export const SCHOOL_SECTIONS = ['NURSERY', 'PRIMARY', 'SECONDARY'];

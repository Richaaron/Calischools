export interface GradingScale {
  id: string;
  schoolSection: string;
  grade: string;
  minScore: number;
  maxScore: number;
  remark: string;
  orderIndex: number;
}

export interface GradingScaleInput {
  schoolSection: string;
  grade: string;
  minScore: number;
  maxScore: number;
  remark: string;
  orderIndex: number;
}

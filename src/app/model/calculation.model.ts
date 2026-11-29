export interface CalculationInput {
  name: string;
  label: string;
}

export interface CalculationPayload {
  name: string;
  description: string;
  parameters: CalculationInput[];
  formula: string;
  outputName: string;
}

export interface CalculationSummary {
  oid: string;
  group: string;
  name: string;
  description: string;
  calcVersion: number;
  validSince: string | null;
  validUntil: string | null;
  isDraft: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Calculation extends CalculationSummary, CalculationPayload {
  executionParameters: Array<{
    name: string;
    type: number;
    required: boolean;
    defaultValue: null;
  }>;
  resultsFields: string[];
}

export interface CalculationTableQuery {
  filter?: string;
  page: number;
  size: number;
  orderField?: string;
  inverse?: boolean;
  exactMatch?: boolean;
  isDraft?: boolean;
}

export interface CalculationPage {
  data: Calculation[];
  total: number;
}

export interface CalculationExecution {
  result: number;
  resultsJson: string;
  outputName: string;
}

export interface CalculationPreviewPayload extends CalculationPayload {
  values: Record<string, number>;
}

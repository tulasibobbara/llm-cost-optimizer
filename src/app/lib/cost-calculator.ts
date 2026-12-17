
export interface WorkloadCostInput {
  monthlyRequests: number;
  inputTokensPerRequest: number;
  outputTokensPerRequest: number;
  inputPricePerMillion: number;
  outputPricePerMillion: number;
}

export interface CostResult {
  monthlyInputTokens: number;
  monthlyOutputTokens: number;
  inputCost: number;
  outputCost: number;
  totalCost: number;
}

export function calculateMonthlyCost(
  workload: WorkloadCostInput
): CostResult {
  const values = Object.values(workload);

  if (
    values.some(
      (value) => !Number.isFinite(value) || value < 0
    )
  ) {
    throw new Error("All workload values must be non-negative numbers.");
  }

  const monthlyInputTokens =
    workload.monthlyRequests *
    workload.inputTokensPerRequest;

  const monthlyOutputTokens =
    workload.monthlyRequests *
    workload.outputTokensPerRequest;

  const inputCost =
    (monthlyInputTokens * workload.inputPricePerMillion) /
    1_000_000;

  const outputCost =
    (monthlyOutputTokens * workload.outputPricePerMillion) /
    1_000_000;

  const totalCost = inputCost + outputCost;

  return {
    monthlyInputTokens,
    monthlyOutputTokens,
    inputCost,
    outputCost,
    totalCost,
  };
}

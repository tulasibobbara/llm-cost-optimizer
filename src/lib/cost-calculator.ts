
export interface WorkloadCostInput {
  monthlyRequests: number;
  inputTokensPerRequest: number;
  outputTokensPerRequest: number;
  inputPricePerMillion: number;
  outputPricePerMillion: number;
  repeatedPrefixPercent?: number;
  cachedInputPricePerMillion?: number;
  batchEligiblePercent?: number;
batchDiscountPercent?: number;
}

export interface CostResult {
  monthlyInputTokens: number;
  monthlyOutputTokens: number;
  cachedInputTokens: number;
  inputCost: number;
  outputCost: number;
  cacheSavings: number;
  totalCost: number;
  batchSavings: number;
}


export function calculateMonthlyCost(
  workload: WorkloadCostInput
): CostResult {
  const requiredValues = [
    workload.monthlyRequests,
    workload.inputTokensPerRequest,
    workload.outputTokensPerRequest,
    workload.inputPricePerMillion,
    workload.outputPricePerMillion,
  ];

  if (
    requiredValues.some(
      (value) => !Number.isFinite(value) || value < 0
    )
  ) {
    throw new Error("All workload values must be non-negative numbers.");
  }

  const repeatedPrefixPercent = workload.repeatedPrefixPercent ?? 0;
  const batchEligiblePercent = workload.batchEligiblePercent ?? 0;
  const batchDiscountPercent = workload.batchDiscountPercent ?? 0;

  if (
    !Number.isFinite(repeatedPrefixPercent) ||
    repeatedPrefixPercent < 0 ||
    repeatedPrefixPercent > 100 ||
    !Number.isFinite(batchEligiblePercent) ||
    batchEligiblePercent < 0 ||
    batchEligiblePercent > 100 ||
    !Number.isFinite(batchDiscountPercent) ||
    batchDiscountPercent < 0 ||
    batchDiscountPercent > 100
  ) {
    throw new Error("Percentages must be between 0 and 100.");
  }

  const cachedPrice = workload.cachedInputPricePerMillion;

  if (
    cachedPrice !== undefined &&
    (!Number.isFinite(cachedPrice) || cachedPrice < 0)
  ) {
    throw new Error("Cached input price must be non-negative.");
  }

  const monthlyInputTokens =
    workload.monthlyRequests * workload.inputTokensPerRequest;

  const monthlyOutputTokens =
    workload.monthlyRequests * workload.outputTokensPerRequest;

  const cachedInputTokens =
    cachedPrice !== undefined
      ? monthlyInputTokens * (repeatedPrefixPercent / 100)
      : 0;

  const regularInputTokens =
    monthlyInputTokens - cachedInputTokens;

  const regularInputCost =
    (regularInputTokens * workload.inputPricePerMillion) / 1_000_000;

  const cachedInputCost =
    cachedPrice !== undefined
      ? (cachedInputTokens * cachedPrice) / 1_000_000
      : 0;

  const outputCost =
    (monthlyOutputTokens * workload.outputPricePerMillion) / 1_000_000;

  const inputCost = regularInputCost + cachedInputCost;

  const originalInputCost =
    (monthlyInputTokens * workload.inputPricePerMillion) / 1_000_000;

  const cacheSavings = originalInputCost - inputCost;

  // Apply batch discount only to eligible, uncached input and output costs.
  const batchSavings =
    (regularInputCost + outputCost) *
    (batchEligiblePercent / 100) *
    (batchDiscountPercent / 100);

  const totalCost = inputCost + outputCost - batchSavings;

  return {
    monthlyInputTokens,
    monthlyOutputTokens,
    cachedInputTokens,
    inputCost,
    outputCost,
    cacheSavings,
    batchSavings,
    totalCost,
  };
}

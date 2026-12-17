
export interface WorkloadCostInput {
  monthlyRequests: number;
  inputTokensPerRequest: number;
  outputTokensPerRequest: number;
  inputPricePerMillion: number;
  outputPricePerMillion: number;
  repeatedPrefixPercent?: number;
  cachedInputPricePerMillion?: number;
}

export interface CostResult {
  monthlyInputTokens: number;
  monthlyOutputTokens: number;
  cachedInputTokens: number;
  inputCost: number;
  outputCost: number;
  cacheSavings: number;
  totalCost: number;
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

  if (
    !Number.isFinite(repeatedPrefixPercent) ||
    repeatedPrefixPercent < 0 ||
    repeatedPrefixPercent > 100
  ) {
    throw new Error("Repeated prefix must be between 0 and 100.");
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

  // Only calculate caching savings when a cached price is available.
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

  const inputCost = regularInputCost + cachedInputCost;

  const outputCost =
    (monthlyOutputTokens * workload.outputPricePerMillion) / 1_000_000;

  const originalInputCost =
    (monthlyInputTokens * workload.inputPricePerMillion) / 1_000_000;

  const cacheSavings = originalInputCost - inputCost;

  const totalCost = inputCost + outputCost;

  return {
    monthlyInputTokens,
    monthlyOutputTokens,
    cachedInputTokens,
    inputCost,
    outputCost,
    cacheSavings,
    totalCost,
  };
}

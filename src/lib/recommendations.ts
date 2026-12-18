
import { MODEL_PRICING } from "./pricing-data";
import { calculateMonthlyCost } from "./cost-calculator";

export type RecommendationWorkload = {
  provider: string;
  model: string;
  requests: number;
  inputTokens: number;
  outputTokens: number;
  repeatedPrefix: number;
  canWait: number;
  inputPrice: number;
  outputPrice: number;
  quality: string;
};

export type ModelRecommendation = {
  provider: string;
  model: string;
  monthlyCost: number;
  monthlySavings: number;
  savingsPercent: number;
};

export function getModelRecommendations(
  workload: RecommendationWorkload
): ModelRecommendation[] {
 const currentPricing = MODEL_PRICING.find(
  (pricing) =>
    pricing.provider === workload.provider &&
    pricing.model === workload.model
);

const currentCost = calculateMonthlyCost({
  monthlyRequests: workload.requests,
  inputTokensPerRequest: workload.inputTokens,
  outputTokensPerRequest: workload.outputTokens,
  inputPricePerMillion: workload.inputPrice,
  outputPricePerMillion: workload.outputPrice,
  repeatedPrefixPercent: workload.repeatedPrefix,
  batchEligiblePercent: workload.canWait,
  batchDiscountPercent: currentPricing?.batchDiscountPercent ?? 0,
  ...(currentPricing?.cachedInputPrice !== undefined
    ? {
        cachedInputPricePerMillion:
          currentPricing.cachedInputPrice,
      }
    : {}),
}).totalCost;

  const recommendations = MODEL_PRICING
    .filter((pricing) => {
  const isDifferentModel =
    pricing.provider !== workload.provider ||
    pricing.model !== workload.model;

  const meetsQuality =
    workload.quality === "Must stay frontier"
      ? pricing.qualityTier === "frontier"
      : workload.quality === "Good enough"
        ? pricing.qualityTier !== "small"
        : true;

  return isDifferentModel && meetsQuality;
})
    .map((pricing) => {
      const result = calculateMonthlyCost({
        monthlyRequests: workload.requests,
        inputTokensPerRequest: workload.inputTokens,
        outputTokensPerRequest: workload.outputTokens,
        inputPricePerMillion: pricing.inputPrice,
        outputPricePerMillion: pricing.outputPrice,
        repeatedPrefixPercent: workload.repeatedPrefix,
        batchEligiblePercent: workload.canWait,
        batchDiscountPercent: pricing.batchDiscountPercent ?? 0,
        ...(pricing.cachedInputPrice !== undefined
          ? {
              cachedInputPricePerMillion:
                pricing.cachedInputPrice,
            }
          : {}),
      });

      const monthlySavings = currentCost - result.totalCost;

      return {
        provider: pricing.provider,
        model: pricing.model,
        monthlyCost: result.totalCost,
        monthlySavings,
        savingsPercent:
          currentCost > 0
            ? (monthlySavings / currentCost) * 100
            : 0,
      };
    })
    .filter((item) => item.monthlySavings > 0)
    .sort((a, b) => a.monthlyCost - b.monthlyCost);

  return recommendations.slice(0, 3);
}

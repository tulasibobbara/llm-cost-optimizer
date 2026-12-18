
import { describe, it, expect } from "vitest";
import { calculateMonthlyCost } from "./cost-calculator";

describe("calculateMonthlyCost", () => {
  const basicWorkload = {
    monthlyRequests: 1000,
    inputTokensPerRequest: 100,
    outputTokensPerRequest: 50,
    inputPricePerMillion: 2,
    outputPricePerMillion: 8,
  };

  it("calculates basic monthly cost correctly", () => {
    const result = calculateMonthlyCost(basicWorkload);

    expect(result.monthlyInputTokens).toBe(100000);
    expect(result.monthlyOutputTokens).toBe(50000);
    expect(result.totalCost).toBeCloseTo(0.6);
  });

  it("calculates caching savings correctly", () => {
    const result = calculateMonthlyCost({
      ...basicWorkload,
      repeatedPrefixPercent: 50,
      cachedInputPricePerMillion: 0.2,
    });

    expect(result.cacheSavings).toBeCloseTo(0.09);
expect(result.totalCost).toBeCloseTo(0.51);
  });

  it("calculates batch savings correctly", () => {
    const result = calculateMonthlyCost({
      ...basicWorkload,
      batchEligiblePercent: 50,
      batchDiscountPercent: 50,
    });

    expect(result.batchSavings).toBeCloseTo(0.15);
    expect(result.totalCost).toBeCloseTo(0.45);
  });

  it("combines caching and batch savings", () => {
    const result = calculateMonthlyCost({
      ...basicWorkload,
      repeatedPrefixPercent: 50,
      cachedInputPricePerMillion: 0.2,
      batchEligiblePercent: 50,
      batchDiscountPercent: 50,
    });

   expect(result.totalCost).toBeCloseTo(0.385);
  });

  it("rejects negative workload values", () => {
    expect(() =>
      calculateMonthlyCost({
        ...basicWorkload,
        monthlyRequests: -100,
      })
    ).toThrow();
  });

  it("rejects percentages above 100", () => {
    expect(() =>
      calculateMonthlyCost({
        ...basicWorkload,
        repeatedPrefixPercent: 150,
      })
    ).toThrow();
  });
});

import { describe, it, expect } from "vitest";
import { getModelRecommendations } from "./recommendations";
describe("getModelRecommendations", () => {
  const workload = {
    provider: "OpenAI",
    model: "GPT-5.4 mini",
    requests: 10000,
    inputTokens: 1000,
    outputTokens: 500,
    repeatedPrefix: 0,
    canWait: 0,
    inputPrice: 1.5,
    outputPrice: 9,
    quality: "Good enough",
  };

  it("returns at most three recommendations", () => {
    const result = getModelRecommendations(workload);

    expect(result.length).toBeLessThanOrEqual(3);
  });

  it("does not recommend the current model", () => {
    const result = getModelRecommendations(workload);

    expect(
      result.some(
        (item) =>
          item.provider === workload.provider &&
          item.model === workload.model
      )
    ).toBe(false);
  });

  it("returns recommendations ordered by monthly cost", () => {
    const result = getModelRecommendations(workload);

    for (let i = 1; i < result.length; i++) {
      expect(result[i].monthlyCost).toBeGreaterThanOrEqual(
        result[i - 1].monthlyCost
      );
    }
  });

  it("returns only recommendations with positive savings", () => {
    const result = getModelRecommendations(workload);

    result.forEach((item) => {
      expect(item.monthlySavings).toBeGreaterThan(0);
      expect(item.savingsPercent).toBeGreaterThan(0);
    });
  });

  it("does not recommend small models when frontier quality is required", () => {
    const result = getModelRecommendations({
      ...workload,
      quality: "Must stay frontier",
    });

    result.forEach((item) => {
      expect(item.model).not.toMatch(
        /Small|Flash|20B/i
      );
    });
  });
});


import { describe, it, expect } from "vitest";

import {
  calculateGeminiUsageCost,
  getGeminiPricing,
  calculateMaximumRequestCost,
} from "./ai-usage-cost";

describe("Gemini usage cost calculator", () => {
  it("calculates input and output token costs", () => {
    const cost = calculateGeminiUsageCost(
      {
        promptTokenCount: 100000,
        candidatesTokenCount: 50000,
      },
      {
        inputPricePerMillion: 0.5,
        outputPricePerMillion: 2,
      }
    );

    expect(cost).toBeCloseTo(0.15);
  });

  it("includes thinking tokens in output cost", () => {
    const cost = calculateGeminiUsageCost(
      {
        promptTokenCount: 100000,
        candidatesTokenCount: 50000,
        thoughtsTokenCount: 10000,
      },
      {
        inputPricePerMillion: 0.5,
        outputPricePerMillion: 2,
      }
    );

    expect(cost).toBeCloseTo(0.17);
  });

  it("returns zero when usage is zero", () => {
    const cost = calculateGeminiUsageCost(
      {
        promptTokenCount: 0,
        candidatesTokenCount: 0,
      },
      {
        inputPricePerMillion: 0.5,
        outputPricePerMillion: 2,
      }
    );

    expect(cost).toBe(0);
  });

  it("rejects negative token counts", () => {
    expect(() =>
      calculateGeminiUsageCost(
        {
          promptTokenCount: -100,
          candidatesTokenCount: 50,
        },
        {
          inputPricePerMillion: 0.5,
          outputPricePerMillion: 2,
        }
      )
    ).toThrow("Invalid Gemini usage or pricing values.");
  });

  it("uses December 2026 pricing before January 1, 2027", () => {
    const pricing = getGeminiPricing(
      new Date("2026-12-20T12:00:00Z")
    );

    expect(pricing.inputPricePerMillion).toBe(0.75);
    expect(pricing.outputPricePerMillion).toBe(3.75);
  });

  it("uses updated pricing from January 1, 2027", () => {
    const pricing = getGeminiPricing(
      new Date("2027-01-01T00:00:00Z")
    );

    expect(pricing.inputPricePerMillion).toBe(1.5);
    expect(pricing.outputPricePerMillion).toBe(7.5);
  });

  it("calculates maximum request cost", () => {
    const cost = calculateMaximumRequestCost(
      2000,
      1000,
      {
        inputPricePerMillion: 0.75,
        outputPricePerMillion: 3.75,
      }
    );

    expect(cost).toBeCloseTo(0.00525);
  });

  it("rejects invalid maximum request limits", () => {
    expect(() =>
      calculateMaximumRequestCost(
        -100,
        1000,
        {
          inputPricePerMillion: 0.75,
          outputPricePerMillion: 3.75,
        }
      )
    ).toThrow("Invalid maximum request limits.");
  });
});

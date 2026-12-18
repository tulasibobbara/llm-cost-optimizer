
import { describe, it, expect } from "vitest";
import { parseWorkloadDescription } from "./intake-parser";

describe("parseWorkloadDescription", () => {
  it("extracts normal workload values", () => {
    const result = parseWorkloadDescription(
      "My chatbot handles 50000 requests per month, with 1000 input tokens and 300 output tokens."
    );

    expect(result.requests).toBe(50000);
    expect(result.inputTokens).toBe(1000);
    expect(result.outputTokens).toBe(300);
  });

  it("supports shorthand numbers", () => {
    const result = parseWorkloadDescription(
      "My chatbot handles 50k API calls per month, with 1k prompt tokens and 300 completion tokens."
    );

    expect(result.requests).toBe(50000);
    expect(result.inputTokens).toBe(1000);
    expect(result.outputTokens).toBe(300);
  });

  it("detects cheapest quality requirement", () => {
    const result = parseWorkloadDescription(
      "5000 requests per month, 100 input tokens and 50 output tokens. I need the cheapest model."
    );

    expect(result.quality).toBe("Cheapest that works");
  });

  it("uses good enough as the default quality", () => {
    const result = parseWorkloadDescription(
      "1000 requests per month, 500 input tokens and 200 output tokens."
    );

    expect(result.quality).toBe("Good enough");
  });

  it("returns zero when values are missing", () => {
    const result = parseWorkloadDescription(
      "I have an AI chatbot."
    );

    expect(result.requests).toBe(0);
    expect(result.inputTokens).toBe(0);
    expect(result.outputTokens).toBe(0);
  });

  it("detects frontier quality requirement", () => {
    const result = parseWorkloadDescription(
      "5000 requests per month, 100 input tokens and 50 output tokens. I need frontier quality."
    );

    expect(result.quality).toBe("Must stay frontier");
  });

  it("supports requests written as monthly requests", () => {
    const result = parseWorkloadDescription(
      "50,000 requests monthly, 1000 input tokens and 300 output tokens."
    );

    expect(result.requests).toBe(50000);
  });

  it("supports input tokens before the number", () => {
    const result = parseWorkloadDescription(
      "5000 requests per month, input tokens: 1000 and 300 output tokens."
    );

    expect(result.inputTokens).toBe(1000);
  });

  it("supports output tokens before the number", () => {
    const result = parseWorkloadDescription(
      "5000 requests per month, 1000 input tokens and output tokens: 300."
    );

    expect(result.outputTokens).toBe(300);
  });

  it("supports comma-separated numbers", () => {
    const result = parseWorkloadDescription(
      "50,000 requests per month, 1,000 input tokens and 2,500 output tokens."
    );

    expect(result.requests).toBe(50000);
    expect(result.inputTokens).toBe(1000);
    expect(result.outputTokens).toBe(2500);
  });

});

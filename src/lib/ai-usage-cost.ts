
export type GeminiUsage = {
  promptTokenCount: number;
  candidatesTokenCount: number;
  thoughtsTokenCount?: number;
};

export type GeminiPricing = {
  inputPricePerMillion: number;
  outputPricePerMillion: number;
};

export function getGeminiPricing(
  date: Date = new Date()
): GeminiPricing {
  const januaryFirst2027 = new Date("2027-01-01T00:00:00Z");

  if (date.getTime() < januaryFirst2027.getTime()) {
    return {
      inputPricePerMillion: 0.75,
      outputPricePerMillion: 3.75,
    };
  }

  return {
    inputPricePerMillion: 1.5,
    outputPricePerMillion: 7.5,
  };
}

export function calculateGeminiUsageCost(
  usage: GeminiUsage,
  pricing: GeminiPricing
): number {
  const inputTokens = usage.promptTokenCount;

  const outputTokens =
    usage.candidatesTokenCount +
    (usage.thoughtsTokenCount ?? 0);

  const values = [
    inputTokens,
    outputTokens,
    pricing.inputPricePerMillion,
    pricing.outputPricePerMillion,
  ];

  if (
    values.some(
      (value) => !Number.isFinite(value) || value < 0
    )
  ) {
    throw new Error(
      "Invalid Gemini usage or pricing values."
    );
  }

  const inputCost =
    (inputTokens / 1_000_000) *
    pricing.inputPricePerMillion;

  const outputCost =
    (outputTokens / 1_000_000) *
    pricing.outputPricePerMillion;

  return inputCost + outputCost;
}


export function calculateMaximumRequestCost(
  maxInputTokens: number,
  maxOutputTokens: number,
  pricing: GeminiPricing
): number {
  const tokenValues = [
    maxInputTokens,
    maxOutputTokens,
  ];

  const priceValues = [
    pricing.inputPricePerMillion,
    pricing.outputPricePerMillion,
  ];

  if (
    tokenValues.some(
      (value) =>
        !Number.isSafeInteger(value) || value < 0
    ) ||
    priceValues.some(
      (value) =>
        !Number.isFinite(value) || value < 0
    ) ||
    maxInputTokens <= 0 ||
    maxOutputTokens <= 0
  ) {
    throw new Error("Invalid maximum request limits.");
  }

  const inputCost =
    (maxInputTokens / 1_000_000) *
    pricing.inputPricePerMillion;

  const outputCost =
    (maxOutputTokens / 1_000_000) *
    pricing.outputPricePerMillion;

  return (
    Math.ceil((inputCost + outputCost) * 100000000) /
    100000000
  );
}

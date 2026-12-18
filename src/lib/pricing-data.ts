
export type ModelPricing = {
  provider: string;
  model: string;
  inputPrice: number;
  outputPrice: number;
  qualityTier: "frontier" | "mid" | "small";
  cachedInputPrice?: number;
  batchDiscountPercent?: number;
  source: string;
  lastVerified: string;
  note?: string;
};

export const MODEL_PRICING: ModelPricing[] = [
  // OpenAI
  {
    provider: "OpenAI",
    model: "gpt-5.4-mini",
    inputPrice: 1.50,
    outputPrice: 9.00,
    qualityTier: "mid",
    cachedInputPrice: 0.15,
    batchDiscountPercent: 50,
    source: "https://developers.openai.com/api/docs/pricing",
    lastVerified: "2026-12-18",
    note: "Standard prices. Batch API receives a 50% discount.",
  },

  // Anthropic
  {
    provider: "Anthropic",
    model: "claude-sonnet-5-5",
    inputPrice: 2.00,
    outputPrice: 10.00,
    qualityTier: "frontier",
    cachedInputPrice: 0.10,
    batchDiscountPercent: 50,
    source: "https://platform.claude.com/docs/en/about-claude/pricing",
    lastVerified: "2026-12-18",
  },
  {
    provider: "Anthropic",
    model: "claude-opus-5-5",
    inputPrice: 4.00,
    outputPrice: 20.00,
    qualityTier: "frontier",
    cachedInputPrice: 0.20,
    batchDiscountPercent: 50,
    source: "https://platform.claude.com/docs/en/about-claude/pricing",
    lastVerified: "2026-12-18",
  },

  // Google Gemini
  {
    provider: "Google Gemini",
    model: "gemini-4-neon",
    inputPrice: 3.00,
    outputPrice: 15.00,
    qualityTier: "frontier",
    cachedInputPrice: 0.15,
    source: "https://ai.google.dev/gemini-api/docs/pricing",
    lastVerified: "2026-12-18",
    note: "Implicit context caching. Actual savings depend on cache hits.",
  },

  // Mistral
  {
    provider: "Mistral",
    model: "mistral-small-2603",
    inputPrice: 0.15,
    outputPrice: 0.60,
    qualityTier: "small",
    source: "https://docs.mistral.ai/inference/pricing",
    lastVerified: "2026-12-18",
    note: "No cached-input discount included in this estimate.",
  },
  {
    provider: "Mistral",
    model: "mistral-large-4-0",
    inputPrice: 0.70,
    outputPrice: 2.10,
    qualityTier: "frontier",
    cachedInputPrice: 0.07,
    source: "https://docs.mistral.ai/inference/pricing",
    lastVerified: "2026-12-18",
  },

  // DeepSeek - off-peak rates
  {
    provider: "DeepSeek",
    model: "deepseek-flash",
    inputPrice: 0.15,
    outputPrice: 0.60,
    qualityTier: "small",
    cachedInputPrice: 0.003,
    source: "https://api-docs.deepseek.com/quick_start/pricing/",
    lastVerified: "2026-12-18",
    note: "Off-peak rates only. Peak rates are double. Estimates assume off-peak usage.",
  },
  {
    provider: "DeepSeek",
    model: "deepseek-v4-pro",
    inputPrice: 0.66,
    outputPrice: 1.98,
    qualityTier: "frontier",
    cachedInputPrice: 0.022,
    source: "https://api-docs.deepseek.com/quick_start/pricing/",
    lastVerified: "2026-12-18",
    note: "Off-peak rates only. Peak rates are double. Estimates assume off-peak usage.",
  },

  // Groq
  {
    provider: "Groq",
    model: "openai/gpt-oss-20b",
    inputPrice: 0.17,
    outputPrice: 0.36,
    qualityTier: "small",
    cachedInputPrice: 0.09,
    source: "https://console.groq.com/docs/model/openai/gpt-oss-20b",
    lastVerified: "2026-12-18",
  },
  {
    provider: "Groq",
    model: "openai/gpt-oss-120b",
    inputPrice: 0.33,
    outputPrice: 0.71,
    qualityTier: "mid",
    cachedInputPrice: 0.17,
    source: "https://console.groq.com/docs/model/openai/gpt-oss-120b",
    lastVerified: "2026-12-18",
  },
];


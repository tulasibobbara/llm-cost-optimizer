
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
    model: "GPT-5.4 mini",
    inputPrice: 1.50,
    outputPrice: 9.00,
    qualityTier: "mid",
    cachedInputPrice: 0.15,
    batchDiscountPercent: 50,
    source: "https://developers.openai.com/api/docs/pricing",
    lastVerified: "2026-12-17",
  },

  // Anthropic
  {
    provider: "Anthropic",
    model: "Claude Sonnet 5.5",
    inputPrice: 2.00,
    outputPrice: 10.00,
    qualityTier: "frontier",
    cachedInputPrice: 0.10,
    source: "https://platform.claude.com/docs/en/about-claude/pricing",
    lastVerified: "2026-12-17",
  },
  {
    provider: "Anthropic",
    model: "Claude Opus 5.5",
    inputPrice: 4.00,
    outputPrice: 20.00,
    qualityTier: "frontier",
    cachedInputPrice: 0.20,
    source: "https://platform.claude.com/docs/en/about-claude/pricing",
    lastVerified: "2026-12-17",
  },

  // Google Gemini
  {
    provider: "Google Gemini",
    model: "Gemini 4 Neon",
    inputPrice: 3.00,
    outputPrice: 15.00,
    qualityTier: "frontier",
    cachedInputPrice: 0.15,
    source: "https://ai.google.dev/gemini-api/docs/pricing",
    lastVerified: "2026-12-17",
  },
  {
    provider: "Google Gemini",
    model: "Gemini 4 Carbon",
    inputPrice: 4.00,
    outputPrice: 20.00,
    qualityTier: "frontier",
    cachedInputPrice: 0.20,
    source: "https://ai.google.dev/gemini-api/docs/pricing",
    lastVerified: "2026-12-17",
  },

  // Mistral
  {
    provider: "Mistral",
    model: "Mistral Small 4",
    inputPrice: 0.15,
    outputPrice: 0.60,
    qualityTier: "small",
    cachedInputPrice: 0.015,
    source: "https://docs.mistral.ai/inference/pricing",
    lastVerified: "2026-12-17",
  },
  {
    provider: "Mistral",
    model: "Mistral Large 4",
    inputPrice: 0.70,
    outputPrice: 2.10,
    qualityTier: "frontier",
    cachedInputPrice: 0.07,
    source: "https://docs.mistral.ai/inference/pricing",
    lastVerified: "2026-12-17",
  },

  // DeepSeek - off-peak prices
  {
    provider: "DeepSeek",
    model: "DeepSeek V4.1 Flash",
    inputPrice: 0.15,
    outputPrice: 0.60,
    qualityTier: "small",
    cachedInputPrice: 0.003,
    source: "https://api-docs.deepseek.com/quick_start/pricing/",
    lastVerified: "2026-12-17",
    note: "Off-peak rates. Peak rates are double.",
  },
  {
    provider: "DeepSeek",
    model: "DeepSeek V4 Pro",
    inputPrice: 0.66,
    outputPrice: 1.98,
    qualityTier: "frontier",
    cachedInputPrice: 0.022,
    source: "https://api-docs.deepseek.com/quick_start/pricing/",
    lastVerified: "2026-12-17",
    note: "Off-peak rates. Peak rates are double.",
  },

  // Groq
  {
    provider: "Groq",
    model: "GPT-OSS 20B",
    inputPrice: 0.17,
    outputPrice: 0.36,
    qualityTier: "small",
    source: "https://console.groq.com/docs/models",
    lastVerified: "2026-12-17",
  },
  {
    provider: "Groq",
    model: "GPT-OSS 120B",
    inputPrice: 0.33,
    outputPrice: 0.71,
    qualityTier: "mid",
    source: "https://console.groq.com/docs/models",
    lastVerified: "2026-12-17",
  },

  // Together AI
  {
    provider: "Together AI",
    model: "Qwen3.8 Flash",
    inputPrice: 0.15,
    outputPrice: 0.47,
    qualityTier: "small",
    source: "https://www.together.ai/pricing",
    lastVerified: "2026-12-17",
  },
  {
    provider: "Together AI",
    model: "Kimi K3.1 Pro",
    inputPrice: 2.00,
    outputPrice: 10.00,
    qualityTier: "frontier",
    cachedInputPrice: 0.20,
    source: "https://www.together.ai/pricing",
    lastVerified: "2026-12-17",
  },
];

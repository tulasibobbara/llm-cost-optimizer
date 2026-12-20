
import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";

import { supabaseAdmin } from "@/lib/supabase-admin";
import { MODEL_PRICING } from "@/lib/pricing-data";
import { calculateMonthlyCost } from "@/lib/cost-calculator";
import { getModelRecommendations } from "@/lib/recommendations";
import { checkRateLimit } from "@/lib/rate-limit";

type Workload = {
  name: string;
  provider: string;
  model: string;
  requests: number;
  inputTokens: number;
  outputTokens: number;
  repeatedPrefix: number;
  canWait: number;
  quality: string;
};

export async function POST(request: Request) {
  try {
    // 1. Rate limiting
    const identifier =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";

    const rateLimit = await checkRateLimit(`reports:${identifier}`);

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Too many reports. Please try again later." },
        { status: 429 }
      );
    }

    // 2. Read request data
    const body = await request.json();

    if (
      !body ||
      !Array.isArray(body.workloads) ||
      body.workloads.length === 0 ||
      body.workloads.length > 20
    ) {
      return NextResponse.json(
        { error: "Invalid report workload data." },
        { status: 400 }
      );
    }

    // 3. Calculate reports using server-side pricing
    const reportWorkloads = body.workloads.map(
      (item: Workload, index: number) => {
        if (
          !item ||
          typeof item.name !== "string" ||
          item.name.length > 100 ||
          typeof item.provider !== "string" ||
          typeof item.model !== "string" ||
          typeof item.quality !== "string"
        ) {
          throw new Error("Invalid workload details.");
        }

        const numericValues = [
          item.requests,
          item.inputTokens,
          item.outputTokens,
          item.repeatedPrefix,
          item.canWait,
        ];

        if (
          numericValues.some(
            (value) => !Number.isSafeInteger(value) || value < 0
          ) ||
          item.requests <= 0 ||
          item.repeatedPrefix > 100 ||
          item.canWait > 100
        ) {
          throw new Error("Invalid workload numbers.");
        }

        const pricing = MODEL_PRICING.find(
          (entry) =>
            entry.provider === item.provider &&
            entry.model === item.model
        );

        if (!pricing) {
          throw new Error("Unsupported provider or model.");
        }

        const cost = calculateMonthlyCost({
          monthlyRequests: item.requests,
          inputTokensPerRequest: item.inputTokens,
          outputTokensPerRequest: item.outputTokens,
          inputPricePerMillion: pricing.inputPrice,
          outputPricePerMillion: pricing.outputPrice,
          repeatedPrefixPercent: item.repeatedPrefix,
          batchEligiblePercent: item.canWait,
          batchDiscountPercent: pricing.batchDiscountPercent ?? 0,
          ...(pricing.cachedInputPrice !== undefined
            ? {
                cachedInputPricePerMillion: pricing.cachedInputPrice,
              }
            : {}),
        });

        const recommendations = getModelRecommendations({
          provider: item.provider,
          model: item.model,
          requests: item.requests,
          inputTokens: item.inputTokens,
          outputTokens: item.outputTokens,
          repeatedPrefix: item.repeatedPrefix,
          canWait: item.canWait,
          inputPrice: pricing.inputPrice,
          outputPrice: pricing.outputPrice,
          quality: item.quality,
        });

        return {
          // Keep personal workload names out of public reports.
          name: `Workload ${index + 1}`,
          provider: item.provider,
          model: item.model,
          monthlyRequests: item.requests,
          monthlyInputTokens: cost.monthlyInputTokens,
          monthlyOutputTokens: cost.monthlyOutputTokens,
          monthlyCost: cost.totalCost,
          inputCost: cost.inputCost,
          outputCost: cost.outputCost,
          cacheSavings: cost.cacheSavings,
          batchSavings: cost.batchSavings,
          annualCost: cost.totalCost * 12,
          recommendations,
          pricingSnapshot: {
            inputPrice: pricing.inputPrice,
            outputPrice: pricing.outputPrice,
            cachedInputPrice: pricing.cachedInputPrice ?? null,
            batchDiscountPercent:
              pricing.batchDiscountPercent ?? 0,
            source: pricing.source,
            lastVerified: pricing.lastVerified,
          },
        };
      }
    );

    // 4. Generate unique report ID
    const reportId = randomUUID();

    // 5. Save report in Supabase
    const { error } = await supabaseAdmin
      .from("shared_reports")
      .insert({
        id: reportId,
        report_data: {
          version: 1,
          createdAt: new Date().toISOString(),
          workloads: reportWorkloads,
        },
      });

    if (error) {
      console.error("Report storage error:", error);

      return NextResponse.json(
        { error: "Unable to save the report." },
        { status: 500 }
      );
    }

    // 6. Return shareable URL
    return NextResponse.json(
      {
        reportId,
        shareUrl: `/reports/${reportId}`,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Report creation error:", error);

    return NextResponse.json(
      { error: "Invalid workload data or report creation failed." },
      { status: 400 }
    );
  }
}

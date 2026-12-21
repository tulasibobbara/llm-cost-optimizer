import { supabaseAdmin } from "@/lib/supabase-admin";
export const instant = false;

import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;

 
return {
  title: "LLM Cost Optimization Report | TokenWise",
  description:
    "View a shared TokenWise report with estimated LLM spending, cost breakdowns, and model optimization recommendations.",

  openGraph: {
    title: "LLM Cost Optimization Report | TokenWise",
    description:
      "Explore LLM costs and discover potential AI model savings with TokenWise.",
    type: "article",
    url: `/reports/${id}`,
    siteName: "TokenWise",
    images: [
  {
    url: `/reports/${id}/opengraph-image`,
    width: 1200,
    height: 630,
    alt: "TokenWise LLM Cost Optimization Report",
  },
],
  },

  twitter: {
    card: "summary_large_image",
    title: "LLM Cost Optimization Report | TokenWise",
    description:
      "Explore LLM costs and discover potential AI model savings.",
    images: [`/reports/${id}/opengraph-image`],
  },
};

}

type Recommendation = {
  provider: string;
  model: string;
  monthlyCost: number;
  monthlySavings: number;
  savingsPercent: number;
};

type ReportWorkload = {
  name: string;
  provider: string;
  model: string;
  monthlyRequests: number;
  monthlyInputTokens: number;
  monthlyOutputTokens: number;
  monthlyCost: number;
  inputCost: number;
  outputCost: number;
  cacheSavings: number;
  batchSavings: number;
  annualCost: number;
  recommendations: Recommendation[];
};

type ReportData = {
  version: number;
  createdAt: string;
  workloads: ReportWorkload[];
};

async function getReport(id: string): Promise<ReportData | null> {
  const { data, error } = await supabaseAdmin
    .from("shared_reports")
    .select("id, report_data, created_at")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Shared report database error:", error);
    throw error;
  }

  if (!data) {
    return null;
  }

  return data.report_data as ReportData;
}


export default async function SharedReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)
  ) {
    return <main><h1>Invalid report link</h1></main>;
  }

  let report: ReportData | null = null;

  try {
    report = await getReport(id);
    console.log(
  "Shared report workload count:",
  report?.workloads?.length
);
  } catch {
    report = null;
  }

  if (!report || !Array.isArray(report.workloads)) {
    return (
      <main className="report-page">
        <h1>Report not found</h1>
        <p>This shared report may not exist.</p>
        <a href="/">Return to TokenWise</a>
      </main>
    );
  }

  const totalMonthlyCost = report.workloads.reduce(
    (sum, item) => sum + item.monthlyCost,
    0
  );

  const totalAnnualCost = totalMonthlyCost * 12;

  return (
    <main className="report-page">
      <header>
        <p className="eyebrow">TOKENWISE</p>
        <h1>LLM Cost Optimization Report</h1>
        <p>Shared optimization analysis</p>
        <p>
          Created: {new Date(report.createdAt).toLocaleDateString()}
        </p>
      </header>

      <section className="report-summary">
        <h2>Estimated Monthly Spend</h2>
        <h1>${totalMonthlyCost.toFixed(2)}</h1>
        <p>Estimated annual spend: ${totalAnnualCost.toFixed(2)}</p>
      </section>

      {report.workloads.map((workload, index) => (
        <section className="report-workload" key={index}>
          <h2>{workload.name}</h2>

          <p>
            Current model: {workload.provider} / {workload.model}
          </p>

          <p>
            Monthly requests: {workload.monthlyRequests.toLocaleString()}
          </p>

          <p>
            Monthly input tokens: {workload.monthlyInputTokens.toLocaleString()}
          </p>

          <p>
            Monthly output tokens: {workload.monthlyOutputTokens.toLocaleString()}
          </p>

          <h3>Estimated monthly cost</h3>
          <p>${workload.monthlyCost.toFixed(4)}</p>

          <p>Input cost: ${workload.inputCost.toFixed(4)}</p>
          <p>Output cost: ${workload.outputCost.toFixed(4)}</p>
          <p>Prompt caching savings: ${workload.cacheSavings.toFixed(4)}</p>
          <p>Batch processing savings: ${workload.batchSavings.toFixed(4)}</p>

          <h3>Cheaper model recommendations</h3>

          {workload.recommendations.length === 0 ? (
            <p>No cheaper alternatives found.</p>
          ) : (
            workload.recommendations.map((item) => (
              <article key={`${item.provider}-${item.model}`}>
                <strong>{item.provider} / {item.model}</strong>
                <p>Monthly cost: ${item.monthlyCost.toFixed(4)}</p>
                <p>
                  Estimated savings: ${item.monthlySavings.toFixed(4)}
                  {" "}({item.savingsPercent.toFixed(1)}%)
                </p>
              </article>
            ))
          )}
        </section>
      ))}

      <footer>
        <p>TokenWise · LLM Cost Optimizer</p>
        <a href="/">Explore TokenWise</a>
      </footer>
    </main>
  );
}

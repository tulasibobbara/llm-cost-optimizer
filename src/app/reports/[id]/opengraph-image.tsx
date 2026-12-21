
import { ImageResponse } from "next/og";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const alt = "TokenWise LLM Cost Optimization Report";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const { data, error } = await supabaseAdmin
    .from("shared_reports")
    .select("report_data")
    .eq("id", id)
    .maybeSingle();

  const workloads = error ? [] : data?.report_data?.workloads ?? [];

  const totalSavings = workloads.reduce(
    (sum: number, workload: any) => {
      const bestSavings = Math.max(
        0,
        ...(workload.recommendations ?? []).map(
          (item: any) => Number(item.monthlySavings) || 0
        )
      );

      return sum + bestSavings;
    },
    0
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "75px",
          background: "#191a30",
          color: "white",
          fontFamily: "Arial",
        }}
      >
        <div style={{ display: "flex", fontSize: 30, color: "#b6a3ff" }}>
          TOKENWISE
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 58,
            fontWeight: 700,
            marginTop: 35,
          }}
        >
          LLM Cost Optimization
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 27,
            color: "#d1cde2",
            marginTop: 20,
          }}
        >
          Estimated monthly savings
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 85,
            fontWeight: 700,
            color: "#a58aff",
            marginTop: 15,
          }}
        >
          ${totalSavings.toFixed(2)}
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 23,
            color: "#d1cde2",
            marginTop: 35,
          }}
        >
          Optimize your AI spending with TokenWise
        </div>
      </div>
    ),
    size
  );
}

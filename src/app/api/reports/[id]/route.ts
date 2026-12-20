
import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Accept only valid UUID report IDs.
    if (
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)
    ) {
      return NextResponse.json(
        { error: "Invalid report ID." },
        { status: 400 }
      );
    }

    const { data, error } = await supabaseAdmin
      .from("shared_reports")
      .select("id, report_data, created_at")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      console.error("Report retrieval error:", error);
      return NextResponse.json(
        { error: "Unable to retrieve report." },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "Report not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      id: data.id,
      createdAt: data.created_at,
      report: data.report_data,
    });
  } catch (error) {
    console.error("Public report error:", error);

    return NextResponse.json(
      { error: "Unable to load report." },
      { status: 500 }
    );
  }
}

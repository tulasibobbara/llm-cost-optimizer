
import "server-only";

import { randomUUID } from "node:crypto";
import { supabaseAdmin } from "@/lib/supabase-admin";

const DAILY_BUDGET_USD = 5.00;

export type BudgetReservation = {
  reservationId: string;
  reservedAmount: number;
};

export async function reserveDailyBudget(
  estimatedMaximumCost: number
): Promise<BudgetReservation> {
  if (
    !Number.isFinite(estimatedMaximumCost) ||
    estimatedMaximumCost <= 0 ||
    estimatedMaximumCost > DAILY_BUDGET_USD
  ) {
    throw new Error("Invalid estimated AI request cost.");
  }

  // Round upward to avoid reserving less due to floating-point precision.
  const safeReservationAmount =
    Math.ceil(estimatedMaximumCost * 100000000) / 100000000;

  const reservationId = randomUUID();

  const { data, error } = await supabaseAdmin.rpc(
    "reserve_daily_ai_budget",
    {
      p_reservation_id: reservationId,
      p_amount: safeReservationAmount,
    }
  );

  if (error) {
    console.error("Budget reservation error:", error);
    throw new Error("Unable to check the daily AI budget.");
  }

  if (data !== true) {
    throw new Error(
      "Daily AI budget limit reached. Please try again later."
    );
  }

  return {
    reservationId,
    reservedAmount: safeReservationAmount,
  };
}

export async function settleDailyBudget(
  reservationId: string,
  actualCost: number
): Promise<void> {
  if (!Number.isFinite(actualCost) || actualCost < 0) {
    throw new Error("Invalid actual AI usage cost.");
  }

  const { data, error } = await supabaseAdmin.rpc(
    "settle_daily_ai_budget",
    {
      p_reservation_id: reservationId,
      p_actual_amount: actualCost,
    }
  );

  if (error) {
    console.error("Budget settlement error:", error);
    throw new Error("Unable to record actual AI usage.");
  }

  if (data !== true) {
    throw new Error(
      "Unable to settle the budget reservation. Manual reconciliation may be required."
    );
  }
}

export async function releaseDailyBudget(
  reservationId: string
): Promise<void> {
  const { data, error } = await supabaseAdmin.rpc(
    "release_daily_ai_budget",
    {
      p_reservation_id: reservationId,
    }
  );

  if (error) {
    console.error("Budget release error:", error);
    throw new Error("Unable to release the budget reservation.");
  }

  if (data !== true) {
    throw new Error("Unable to release the budget reservation.");
  }
}

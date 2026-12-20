
"use client";

import { useState } from "react";
import type { ParsedWorkload } from "@/lib/intake-parser";

export default function IntakeForm({
  onAddWorkload,
}: {
  onAddWorkload: (workload: ParsedWorkload) => void;
}) {
  const [description, setDescription] = useState("");
  const [result, setResult] = useState<ParsedWorkload | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    if (!description.trim()) {
      setError("Please describe your AI workload.");
      setResult(null);
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ description }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to analyze workload."
        );
      }

      const parsed = data.workload as ParsedWorkload;

      if (
        !parsed ||
        !parsed.name ||
        !Number.isFinite(parsed.requests) ||
        !Number.isFinite(parsed.inputTokens) ||
        !Number.isFinite(parsed.outputTokens) ||
        parsed.requests <= 0 ||
        parsed.inputTokens <= 0 ||
        parsed.outputTokens <= 0
      ) {
        throw new Error(
          "Some details are missing. Please include monthly requests, input tokens and output tokens."
        );
      }

      setResult(parsed);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="intake-section">
      <h2>Describe Your AI Workload</h2>

      <p>
        Describe your AI application in plain English.
        TokenWise AI will extract the workload details.
      </p>

      <textarea
        value={description}
        onChange={(e) => {
          setDescription(e.target.value);
          setResult(null);
          setError("");
        }}
        placeholder="Example: My chatbot handles 50000 requests per month, with 1000 input tokens and 300 output tokens. I want the cheapest model."
        rows={5}
        maxLength={2000}
      />

      <p>{description.length}/2000 characters</p>

      <button
        type="button"
        disabled={!description.trim() || loading}
        onClick={handleAnalyze}
      >
        {loading ? "Analyzing with AI..." : "Analyze My Workload"}
      </button>

      {error && (
        <p className="intake-error" role="alert">
          {error}
        </p>
      )}

      {result && (
        <div className="intake-result">
          <h3>Review Extracted Details</h3>

          <p>Workload: {result.name}</p>
          <p>Monthly requests: {result.requests.toLocaleString()}</p>
          <p>Input tokens/request: {result.inputTokens.toLocaleString()}</p>
          <p>Output tokens/request: {result.outputTokens.toLocaleString()}</p>
          <p>Quality requirement: {result.quality}</p>

          <p>
            Please review these extracted values before
            adding them to your workload configuration.
          </p>

          <button
            type="button"
            onClick={() => {
              onAddWorkload(result);
              setResult(null);
              setDescription("");
            }}
          >
            Add to Workloads
          </button>
        </div>
      )}
    </section>
  );
}


"use client";

import { useState } from "react";
import {
  parseWorkloadDescription,
  type ParsedWorkload,
} from "@/lib/intake-parser";

export default function IntakeForm({
  onAddWorkload,
}: {
  onAddWorkload: (workload: ParsedWorkload) => void;
}) {
  const [description, setDescription] = useState("");
  const [result, setResult] = useState<ParsedWorkload | null>(null);
  const [error, setError] = useState("");

  const handleAnalyze = () => {
    if (!description.trim()) {
      setError("Please describe your AI workload.");
      setResult(null);
      return;
    }

    const parsed = parseWorkloadDescription(description);

    if (
      parsed.requests === 0 ||
      parsed.inputTokens === 0 ||
      parsed.outputTokens === 0
    ) {
      setError(
        "Some details are missing. Please include monthly requests, input tokens and output tokens."
      );
      setResult(null);
      return;
    }

    setError("");
    setResult(parsed);
  };

  return (
    <section className="intake-section">
      <h2>Describe Your AI Workload</h2>

      <p>
        Describe your AI application in plain English.
        TokenWise will extract the workload details.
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
        disabled={!description.trim()}
        onClick={handleAnalyze}
      >
        Analyze My Workload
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

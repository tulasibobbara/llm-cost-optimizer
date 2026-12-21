
"use client";

import { useEffect, useState } from "react";
import { MODEL_PRICING } from "@/lib/pricing-data";
import { calculateMonthlyCost } from "@/lib/cost-calculator";
import { getModelRecommendations } from "@/lib/recommendations";
import IntakeForm from "@/components/IntakeForm";
import type { ParsedWorkload } from "@/lib/intake-parser";
import SavingsAlertForm from "./SavingsAlertForm";

type Workload = {
  id: number;
  name: string;
  provider: string;
  model: string;
  requests: number;
  inputTokens: number;
  outputTokens: number;
  taskType: string;
  quality: string;
  repeatedPrefix: number;
  canWait: number;
  inputPrice: number;
  outputPrice: number;
};

const defaultPricing = MODEL_PRICING.find(
  (item) => item.provider === "OpenAI"
);

const createWorkload = (id: number): Workload => ({
  id,
  name: `Workload ${id}`,
  provider: "OpenAI",
  model: defaultPricing?.model ?? "",
  requests: 10000,
  inputTokens: 1000,
  outputTokens: 500,
  taskType: "Chat",
  quality: "Good enough",
  repeatedPrefix: 0,
  canWait: 0,
  inputPrice: defaultPricing?.inputPrice ?? 0,
  outputPrice: defaultPricing?.outputPrice ?? 0,
});
const providers = [
  "OpenAI",
  "Anthropic",
  "Google Gemini",
  "Mistral",
  "DeepSeek",
  "Groq",
  "Together AI",
];

const tasks = [
  "Chat",
  "Classification / Extraction",
  "Summarisation",
  "Code generation",
  "RAG / Q&A",
  "Agentic / Multi-step",
];

export default function Home() {
  const [workloads, setWorkloads] = useState<Workload[]>([
    createWorkload(1),
  ]);
  const [shareLink, setShareLink] = useState("");
const [shareLoading, setShareLoading] = useState(false);
const [shareError, setShareError] = useState("");
  const [loaded, setLoaded] = useState(false);
  function handleAddIntakeWorkload(parsed: ParsedWorkload) {
  setWorkloads((current) => {
    const nextId =
      current.length > 0
        ? Math.max(...current.map((workload) => workload.id)) + 1
        : 1;

    const newWorkload = {
      ...createWorkload(nextId),
      name: parsed.name,
      requests: parsed.requests,
      inputTokens: parsed.inputTokens,
      outputTokens: parsed.outputTokens,
      quality: parsed.quality,
    };

    return [...current, newWorkload];
  });
}
  function getModelsForProvider(provider: string) {
  return MODEL_PRICING.filter(
    (item) => item.provider === provider
  );
}

function updateModel(id: number, modelName: string) {
  const selectedModel = MODEL_PRICING.find(
    (item) => item.model === modelName
  );

  if (!selectedModel) return;

  setWorkloads((current) =>
    current.map((workload) =>
      workload.id === id
        ? {
            ...workload,
            model: selectedModel.model,
            inputPrice: selectedModel.inputPrice,
            outputPrice: selectedModel.outputPrice,
          }
        : workload
    )
  );
}

function updateProvider(id: number, provider: string) {
  const firstModel = MODEL_PRICING.find(
    (item) => item.provider === provider
  );

  setWorkloads((current) =>
    current.map((workload) =>
      workload.id === id
        ? {
            ...workload,
            provider,
            model: firstModel?.model ?? "",
            inputPrice: firstModel?.inputPrice ?? 0,
            outputPrice: firstModel?.outputPrice ?? 0,
          }
        : workload
    )
  );
}

  // Load saved workloads when the page opens.
  useEffect(() => {
    const saved = localStorage.getItem("tokenwise-workloads");

    if (saved) {
      try {
        setWorkloads(JSON.parse(saved) as Workload[]);
      } catch {
        console.error("Could not load saved workloads.");
      }
    }

    setLoaded(true);
  }, []);

  // Save workloads whenever they change.
  useEffect(() => {
    if (loaded) {
      localStorage.setItem(
        "tokenwise-workloads",
        JSON.stringify(workloads)
      );
    }
  }, [workloads, loaded]);

  function updateWorkload(
    id: number,
    field: keyof Workload,
    value: string | number
  ) {
    setWorkloads((current) =>
      current.map((workload) =>
        workload.id === id
          ? { ...workload, [field]: value }
          : workload
      )
    );
  }

  function addWorkload() {
    const nextId =
      Math.max(0, ...workloads.map((workload) => workload.id)) + 1;

    setWorkloads((current) => [
      ...current,
      createWorkload(nextId),
    ]);
  }
async function handleGenerateShareLink() {
  if (workloads.length === 0) {
    setShareError("Add at least one workload before sharing.");
    return;
  }

  setShareLoading(true);
  setShareError("");
  setShareLink("");

  try {
    const response = await fetch("/api/reports", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ workloads }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Unable to generate share link.");
    }

    const fullShareLink =
      `${window.location.origin}${data.shareUrl}`;

    setShareLink(fullShareLink);

    try {
      await navigator.clipboard.writeText(fullShareLink);
    } catch {
      console.log("Automatic copying unavailable. Copy the link manually.");
    }
  } catch (error) {
    console.error("Share link error:", error);

    setShareError(
      error instanceof Error
        ? error.message
        : "Unable to generate share link."
    );
  } finally {
    setShareLoading(false);
  }
}
  function removeWorkload(id: number) {
    setWorkloads((current) =>
      current.filter((workload) => workload.id !== id)
    );
  }

 
const totalRequests = workloads.reduce(
  (total, workload) => total + Number(workload.requests || 0),
  0
);

const getWorkloadCost = (workload: Workload) => {
  const pricing = MODEL_PRICING.find(
    (item) =>
      item.provider === workload.provider &&
      item.model === workload.model
  );

  return calculateMonthlyCost({
    batchEligiblePercent: Number(workload.canWait || 0),
batchDiscountPercent: pricing?.batchDiscountPercent ?? 0,
    monthlyRequests: Number(workload.requests || 0),
    inputTokensPerRequest: Number(workload.inputTokens || 0),
    outputTokensPerRequest: Number(workload.outputTokens || 0),
    inputPricePerMillion: Number(workload.inputPrice || 0),
    outputPricePerMillion: Number(workload.outputPrice || 0),
    repeatedPrefixPercent: Number(workload.repeatedPrefix || 0),
    ...(pricing?.cachedInputPrice !== undefined
      ? { cachedInputPricePerMillion: pricing.cachedInputPrice }
      : {}),
  });
};
const getWorkloadRecommendations = (workload: Workload) => {
  return getModelRecommendations({
    provider: workload.provider,
    model: workload.model,
    quality: workload.quality,
    requests: Number(workload.requests || 0),
    inputTokens: Number(workload.inputTokens || 0),
    outputTokens: Number(workload.outputTokens || 0),
    repeatedPrefix: Number(workload.repeatedPrefix || 0),
    canWait: Number(workload.canWait || 0),
    inputPrice: Number(workload.inputPrice || 0),
    outputPrice: Number(workload.outputPrice || 0),
  });
};
const totalMonthlyCost = workloads.reduce(
  (total, workload) =>
    total + getWorkloadCost(workload).totalCost,
  0
);

const totalCacheSavings = workloads.reduce(
  (total, workload) =>
    total + getWorkloadCost(workload).cacheSavings,
  0
);
const totalBatchSavings = workloads.reduce(
  (total, workload) =>
    total + getWorkloadCost(workload).batchSavings,
  0
);




  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">T</div>
          <span>TokenWise</span>
        </div>

        <p className="nav-heading">WORKSPACE</p>

        <nav className="navigation">
          <a className="nav-link active" href="#dashboard">
            <span>▦</span> Dashboard
          </a>
          <a className="nav-link" href="#workloads">
            <span>◈</span> Workloads
          </a>
          <a className="nav-link" href="#optimization">
            <span>⌁</span> Optimization
          </a>
          <a className="nav-link" href="#reports">
            <span>▤</span> Reports
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">✦</div>
            <strong>Optimize smarter</strong>
            <p>Understand your AI spending and find opportunities to save.</p>
          </div>
          <div className="profile">
            <div className="avatar">TW</div>
            <div>
              <strong>My Workspace</strong>
              <p>Free workspace</p>
            </div>
          </div>
        </div>
      </aside>
     <IntakeForm onAddWorkload={handleAddIntakeWorkload} />

      <section className="main-area" id="dashboard">
        <header className="topbar">
          <div>
            <p className="breadcrumb">Workspace / Dashboard</p>
            <h1>LLM Cost Optimizer</h1>
          </div>
          <div className="topbar-right">
            <span className="status-dot" />
            <span>Workspace active</span>
            <div className="top-avatar">T</div>
          </div>
        </header>

        <div className="content">
          <section className="welcome-section">
            <div>
              <p className="eyebrow">YOUR AI SPENDING, SIMPLIFIED</p>
              <h2>Let's understand your AI workload.</h2>
              <p>
                Add your current LLM usage to discover smarter,
                more cost-effective options.
              </p>
            </div>
            <div className="welcome-art">✦</div>
          </section>

          <section className="stats-grid">
            <article className="stat-card">
              <p>Total workloads</p>
              <h3>{workloads.length}</h3>
              <span>Configured workloads</span>
            </article>
            <article className="stat-card">
              <p>Monthly requests</p>
              <h3>{totalRequests.toLocaleString("en-IN")}</h3>
              <span>Across all workloads</span>
            </article>
            <article className="stat-card">
              <p>Providers</p>
              <h3>
                {new Set(workloads.map((item) => item.provider)).size}
              </h3>
              <span>Unique providers selected</span>
            </article>

            <article className="stat-card">
  <p>Estimated monthly cost</p>
  <h3>${totalMonthlyCost.toFixed(2)}</h3>
  <span>Based on entered token prices</span>
</article>

<article className="stat-card">
  <p>Potential caching savings</p>
  <h3>${totalCacheSavings.toFixed(2)}</h3>
  <span>Estimated monthly savings</span>
</article>
<article className="stat-card">
  <p>Potential batch savings</p>
  <h3>${totalBatchSavings.toFixed(2)}</h3>
  <span>Estimated monthly savings</span>
</article>
          </section>

          <section className="workload-section" id="workloads">
            <div className="section-heading">
              <div>
                <p className="eyebrow">STEP 01</p>
                <h2>Your workloads</h2>
                <p>
                  Tell us how your application currently uses language
                  models.
                </p>
              </div>
              <button className="add-button" onClick={addWorkload}>
                + Add workload
              </button>
            </div>

            {workloads.map((workload, index) => (
              <article className="workload-card" key={workload.id}>
                <div className="workload-card-heading">
                  <div className="workload-title">
                    <span className="workload-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h3>{workload.name}</h3>
                      <p>Configure your model usage</p>
                    </div>
                  </div>
                  {workloads.length > 1 && (
                    <button
                      className="remove-button"
                      onClick={() => removeWorkload(workload.id)}
                    >
                      Remove
                    </button>
                  )}
                </div>

                <div className="form-grid">
                  <label className="field full-field">
                    Workload name
                    <input
                      value={workload.name}
                      onChange={(e) =>
                        updateWorkload(workload.id, "name", e.target.value)
                      }
                      placeholder="e.g. Customer support chatbot"
                    />
                  </label>

                  <label className="field">
                    Current provider
                    <select
                      value={workload.provider}
                      onChange={(e) =>
  updateProvider(workload.id, e.target.value)
}
                      
                    >
                      {providers.map((provider) => (
                        <option key={provider}>{provider}</option>
                      ))}
                    </select>
                  </label>

                  <label className="field">
                    
  Current model
  <select
    value={workload.model}
    onChange={(e) =>
      updateModel(workload.id, e.target.value)
    }
  >
    {getModelsForProvider(workload.provider).map((item) => (
      <option key={item.model} value={item.model}>
        {item.model}
      </option>
    ))}

    {!getModelsForProvider(workload.provider).some(
      (item) => item.model === workload.model
    ) && workload.model && (
      <option value={workload.model}>
        {workload.model} (not in pricing database)
      </option>
    )}
  </select>
</label>
                  <label className="field">
  Input price (USD per 1M tokens)
  <input
    type="number"
    min="0"
    step="any"
    value={workload.inputPrice ?? 0}
    onChange={(e) =>
      updateWorkload(
        workload.id,
        "inputPrice",
        Number(e.target.value)
      )
    }
  />
</label>

<label className="field">
  Output price (USD per 1M tokens)
  <input
    type="number"
    min="0"
    step="any"
    value={workload.outputPrice ?? 0}
    onChange={(e) =>
      updateWorkload(
        workload.id,
        "outputPrice",
        Number(e.target.value)
      )
    }
  />
</label>
                  <label className="field">
                    Requests per month
                    <input
                      type="number"
                      min="0"
                      value={workload.requests}
                      onChange={(e) =>
                        updateWorkload(
                          workload.id,
                          "requests",
                          Number(e.target.value)
                        )
                      }
                    />
                  </label>

                  <label className="field">
                    Average input tokens per request
                    <input
                      type="number"
                      min="0"
                      value={workload.inputTokens}
                      onChange={(e) =>
                        updateWorkload(
                          workload.id,
                          "inputTokens",
                          Number(e.target.value)
                        )
                      }
                    />
                  </label>

                  <label className="field">
                    Average output tokens per request
                    <input
                      type="number"
                      min="0"
                      value={workload.outputTokens}
                      onChange={(e) =>
                        updateWorkload(
                          workload.id,
                          "outputTokens",
                          Number(e.target.value)
                        )
                      }
                    />
                  </label>

                  <label className="field">
                    Task type
                    <select
                      value={workload.taskType}
                      onChange={(e) =>
                        updateWorkload(
                          workload.id,
                          "taskType",
                          e.target.value
                        )
                      }
                    >
                      {tasks.map((task) => (
                        <option key={task}>{task}</option>
                      ))}
                    </select>
                  </label>

                  <label className="field">
                    Quality requirement
                    <select
                      value={workload.quality}
                      onChange={(e) =>
                        updateWorkload(
                          workload.id,
                          "quality",
                          e.target.value
                        )
                      }
                    >
                      <option>Must stay frontier</option>
                      <option>Good enough</option>
                      <option>Cheapest that works</option>
                    </select>
                  </label>

                  <label className="field">
                    Repeated prompt prefix (%)
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={workload.repeatedPrefix}
                      onChange={(e) =>
                        updateWorkload(
                          workload.id,
                          "repeatedPrefix",
                          Math.min(100, Math.max(0, Number(e.target.value)))
                        )
                      }
                    />
                    <span className="field-hint">
                      Share of input tokens repeated across requests.
                    </span>
                  </label>

                  <label className="field">
                    Requests that can wait 24 hours (%)
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={workload.canWait}
                      onChange={(e) =>
                        updateWorkload(
                          workload.id,
                          "canWait",
                          Math.min(100, Math.max(0, Number(e.target.value)))
                        )
                      }
                    />
                    <span className="field-hint">
                      Share eligible for slower batch processing.
                    </span>
                  </label>
                </div>

<div className="cost-breakdown">
  <h3>Monthly Cost Breakdown</h3>

  <div className="cost-row">
    <span>Input token cost</span>
    <strong>
      ${getWorkloadCost(workload).inputCost.toFixed(4)}
    </strong>
  </div>

  <div className="cost-row">
    <span>Output token cost</span>
    <strong>
      ${getWorkloadCost(workload).outputCost.toFixed(4)}
    </strong>
  </div>

  <div className="cost-row savings-row">
    <span>Prompt caching savings</span>
    <strong>
      -${getWorkloadCost(workload).cacheSavings.toFixed(4)}
    </strong>
  </div>

  <div className="cost-row savings-row">
    <span>Batch processing savings</span>
    <strong>
      -${getWorkloadCost(workload).batchSavings.toFixed(4)}
    </strong>
  </div>

  <div className="cost-row total-cost-row">
    <span>Final estimated monthly cost</span>
    <strong>
      ${getWorkloadCost(workload).totalCost.toFixed(4)}
    </strong>
  </div>
</div>

                <div className="recommendations-section">
  <h3>💡 Cheaper Model Recommendations</h3>

  {getWorkloadRecommendations(workload).length === 0 ? (
    <p>No cheaper alternatives found for this workload.</p>
  ) : (
    getWorkloadRecommendations(workload).map((recommendation) => (
      <div
        key={`${recommendation.provider}-${recommendation.model}`}
        className="recommendation-item"
      >
        <div>
          <strong>{recommendation.model}</strong>
          <p>{recommendation.provider}</p>
        </div>

        <div>
          <strong>
            ${recommendation.monthlyCost.toFixed(4)}/month
          </strong>
          <p>
            Save ${recommendation.monthlySavings.toFixed(4)} (
            {recommendation.savingsPercent.toFixed(1)}%)
          </p>
        </div>
      </div>
    ))
  )}
</div>
              </article>
            ))}

            <div className="save-notice">
              <span>✓</span>
              Your workloads are automatically saved in this browser.
            </div>

           
<div className="next-step-card" id="optimization">
  <div>
    <p className="eyebrow">NEXT STEP</p>
    <h3>Ready to optimize your AI costs?</h3>
    <p>
      Your workloads are saved. Analyze your spending
      and discover opportunities to reduce LLM costs.
    </p>
  </div>

  <button
    className="primary-button"
    onClick={() => {
      document.getElementById("optimization-results")
        ?.scrollIntoView({ behavior: "smooth" });
    }}
  >
    Explore Optimization →
  </button>
</div>


          </section>

          {/* OPTIMIZATION RESULTS */}
          <section
            className="workload-section"
            id="optimization-results"
          >
            <div className="section-heading">
              <div>
                <p className="eyebrow">STEP 02</p>
                <h2>Optimization Results</h2>
                <p>
                  Compare your current model costs with cheaper
                  alternatives that match your quality requirements.
                </p>
              </div>
            </div>

            {workloads.length === 0 ? (
              <p>Add a workload to see optimization results.</p>
            ) : (
              workloads.map((workload, index) => {
                const currentCost = getWorkloadCost(workload);
                const recommendations =
                  getWorkloadRecommendations(workload);

                const bestRecommendation = recommendations[0];

                return (
                  <article
                    className="workload-card"
                    key={workload.id}
                  >
                    <div className="workload-card-heading">
                      <div>
                        <h3>
                          {index + 1}. {workload.name}
                        </h3>
                        <p>
                          Current model: {workload.model}
                        </p>
                      </div>
                    </div>

                    <div className="cost-breakdown">
                      <div className="cost-row">
                        <span>Current monthly cost</span>
                        <strong>
                          ${currentCost.totalCost.toFixed(4)}
                        </strong>
                      </div>

                      {bestRecommendation ? (
                        <>
                          <div className="cost-row">
                            <span>Recommended model</span>
                            <strong>
                              {bestRecommendation.model}
                            </strong>
                          </div>

                          <div className="cost-row">
                            <span>Recommended provider</span>
                            <strong>
                              {bestRecommendation.provider}
                            </strong>
                          </div>

                          <div className="cost-row">
                            <span>Estimated optimized cost</span>
                            <strong>
                              ${bestRecommendation.monthlyCost.toFixed(4)}
                            </strong>
                          </div>

                          <div className="cost-row savings-row">
                            <span>Potential monthly savings</span>
                            <strong>
                              ${bestRecommendation.monthlySavings.toFixed(4)}
                            </strong>
                          </div>

                          <div className="cost-row savings-row">
                            <span>Estimated savings percentage</span>
                            <strong>
                              {bestRecommendation.savingsPercent.toFixed(1)}%
                            </strong>
                          </div>
                        </>
                      ) : (
                        <p>
                          No cheaper alternatives were found for
                          this workload under the selected quality
                          requirement.
                        </p>
                      )}
                    </div>

                    <div className="recommendations-section">
                      <h3>Other recommended alternatives</h3>

                      {recommendations.length === 0 ? (
                        <p>No additional recommendations available.</p>
                      ) : (
                        recommendations.map((item) => (
                          <div
                            className="recommendation-item"
                            key={`${item.provider}-${item.model}`}
                          >
                            <div>
                              <strong>{item.model}</strong>
                              <p>{item.provider}</p>
                            </div>
                            <div>
                              <strong>
                                ${item.monthlyCost.toFixed(4)}/month
                              </strong>
                              <p>
                                Save ${item.monthlySavings.toFixed(4)}
                              </p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </article>
                );
              })
            )}
          </section>

                  <section className="workload-section" id="reports">
  <div className="section-heading">
    <div>
      <p className="eyebrow">SHARE YOUR RESULTS</p>
      <h2>Shareable Report</h2>
      <p>
        Generate a public link to share your workload cost summary.
      </p>
    </div>

    <button
      className="add-button"
      onClick={handleGenerateShareLink}
      disabled={shareLoading || workloads.length === 0}
    >
      {shareLoading ? "Generating..." : "Generate Share Link"}
    </button>
  </div>

  {shareError && (
    <p role="alert">{shareError}</p>
  )}

 
{shareLink && (
  <div className="share-link-box">
    <p><strong>Your report is ready!</strong></p>

    <p>
      This is a saved snapshot of your current workloads.
      Share this exact link so others can view the same results.
    </p>

    <input
      type="text"
      readOnly
      value={shareLink}
      onFocus={(event) => event.currentTarget.select()}
    />

    <button
      type="button"
      className="add-button"
      onClick={() => {
        navigator.clipboard.writeText(shareLink).catch(() => {
          setShareError(
            "Copy failed. Please select and copy the link manually."
          );
        });
      }}
    >
      Copy Link
    </button>
  </div>
)}
</section>
   
<SavingsAlertForm />
          <footer className="footer">
            TokenWise · LLM Cost Optimizer · Built with care.
          </footer>
        </div>
      </section>
    </main>
  );
}

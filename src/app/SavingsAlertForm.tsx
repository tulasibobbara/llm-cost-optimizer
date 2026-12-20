
"use client";

import { useState } from "react";

export default function SavingsAlertForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubscribe() {
    setMessage("");

    if (!email.trim()) {
      setMessage("Please enter your email address.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();
      setMessage(data.message || data.error);

      if (response.ok) {
        setEmail("");
      }
    } catch {
      setMessage("Unable to subscribe. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="next-step-card">
      <div>
        <p className="eyebrow">SAVINGS ALERTS</p>
        <h3>Stay updated on AI cost savings</h3>
        <p>
          Get notified when we introduce new ways to reduce
          your LLM expenses.
        </p>

        <input
          type="email"
          placeholder="Enter your email address"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          maxLength={254}
        />

        <button onClick={handleSubscribe} disabled={loading}>
          {loading ? "Subscribing..." : "Notify me"}
        </button>

        {message && <p role="status">{message}</p>}
      </div>
    </div>
  );
}

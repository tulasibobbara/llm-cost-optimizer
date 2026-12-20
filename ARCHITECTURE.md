
# TokenWise – Architecture

## 1. Project Overview

TokenWise is a web-based LLM Cost Optimizer that helps users estimate monthly AI model expenses, compare model options, and identify potential cost-saving opportunities.

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS, custom CSS |
| Backend | Next.js API Routes |
| Database | Supabase (PostgreSQL) |
| AI Integration | Google Gemini API |
| Email | Resend |
| Testing | Vitest |
| Deployment Target | Vercel |

## 3. High-Level Architecture

```text
User
 |
 v
Next.js Frontend
 |
 +--> Workload Dashboard
 |
 +--> Natural Language Intake
 |       |
 |       v
 |    /api/analyze
 |       |
 |       v
 |    Rate Limiter
 |       |
 |       v
 |    Daily Budget Reservation
 |       |
 |       v
 |    Gemini API
 |
 +--> Cost Calculator
 |
 +--> Model Recommendations
 |
 +--> Share Report
 |       |
 |       v
 |    /api/reports
 |       |
 |       v
 |    Supabase
 |
 +--> Savings Alert Form
         |
         v
      /api/subscribe
         |
         +--> Supabase
         |
         +--> Resend Email
```

## 4. Main Modules

### Frontend
- Collects workload information.
- Supports multiple AI providers and model selections.
- Displays estimated costs and recommendations.
- Stores dashboard workloads in browser local storage.
- Provides natural-language workload intake.
- Displays and shares generated reports.

### Cost Calculation
- Calculates monthly input and output token usage.
- Estimates monthly model costs.
- Calculates potential caching and batch savings.
- Generates model recommendations using pricing and quality tiers.

### AI Intake API
- Accepts natural-language workload descriptions.
- Uses Google Gemini to extract structured workload details.
- Validates extracted values before returning them.
- Applies request-size limits, rate limiting, and daily budget reservations.

### Reports API
- Validates workload information.
- Calculates report data on the server.
- Uses server-side pricing data.
- Removes personal workload names from public reports.
- Stores report snapshots in Supabase.
- Generates shareable report IDs.

### Subscription API
- Validates email addresses.
- Prevents duplicate subscriptions.
- Stores subscriber information in Supabase.
- Sends confirmation emails using Resend.

## 5. Database Design

### api_rate_limits
Stores hashed client identifiers and request counts for rate limiting.

### daily_ai_usage
Tracks reserved and actual AI API usage against the configured daily application budget.

### ai_budget_reservations
Tracks individual AI budget reservations and their settlement or release status.

### savings_alert_subscribers
Stores email addresses submitted through the savings alert form.

### shared_reports
Stores generated report snapshots as JSONB data.

## 6. Security Measures

- Server-side storage of API credentials.
- Environment variables for secrets.
- Database-backed rate limiting.
- Request body size limits.
- Input validation.
- Daily application-level AI budget reservations.
- Supabase Row Level Security and restricted service-role access.
- Public reports replace user-provided workload names with generic labels.

## 7. Data Flow

1. Users enter workload details manually or through natural-language intake.
2. The application validates workload information.
3. The cost calculator estimates current spending.
4. The recommendation engine identifies potential optimization options.
5. Users can save and share a report.
6. Report data is calculated and stored server-side.
7. Users can optionally subscribe to savings alerts.

## 8. Limitations

- Pricing information must be periodically checked against official provider documentation.
- Cost estimates depend on the accuracy of user-provided workload assumptions.
- Savings are estimates, not guaranteed outcomes.
- The current application-level AI budget does not replace provider billing limits.
- Production email delivery requires a verified sending domain.
- Rate limiting requires correctly configured deployment client-IP handling.

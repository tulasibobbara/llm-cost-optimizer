# TokenWise – LLM Cost Optimizer

**Analyze, compare, and optimize Large Language Model (LLM) costs.**

TokenWise is a web application that helps developers and businesses estimate their LLM API expenses, compare alternative AI models, and identify potential cost savings.

**Live Demo:** https://llm-cost-optimizer-pied-nu.vercel.app/

**GitHub:** https://github.com/tulasibobbara/llm-cost-optimizer

## Features

- **LLM Cost Calculator:** Estimate monthly and annual API expenses based on token usage and request volume.
- **Multi-Provider Comparison:** Compare models across OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, Groq, and Together AI.
- **AI-Powered Workload Intake:** Use Gemini AI to extract workload information from natural-language descriptions.
- **Optimization Recommendations:** Discover alternative models and estimated savings.
- **Interactive Dashboard:** Add, edit, remove, and manage workloads.
- **Data Persistence:** Save workload information using browser local storage.
- **Shareable Reports:** Generate public links to share cost analysis and optimization recommendations.
- **Savings Alert Subscription:** Save email subscriptions for potential savings notifications.
- **API Protection:** Request validation, rate limiting, and request-size limits.
- **AI Usage Budget Protection:** Track estimated Gemini API usage against an application-level daily budget.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS, CSS |
| Backend | Next.js API Routes |
| Database | Supabase |
| AI Integration | Google Gemini API |
| Email | Resend |
| Testing | Vitest |
| Deployment | Vercel |
| Version Control | Git, GitHub |

## Architecture

TokenWise follows a full-stack architecture:

1. Users enter workload details through the dashboard or AI intake.
2. The frontend sends requests to Next.js API routes when backend processing is required.
3. The backend validates input and processes workload information.
4. The cost calculator estimates monthly and annual expenses.
5. The recommendation engine compares alternative models.
6. Supabase stores shared reports and subscription information.
7. The frontend displays optimization results and potential savings.

## Getting Started

### Prerequisites

- Node.js
- npm
- Git
- Supabase account
- Google AI Studio API key
- Resend account (for email integration)

### Installation

Clone the repository:

```bash
git clone https://github.com/tulasibobbara/llm-cost-optimizer.git
```

Navigate to the project directory:

```bash
cd llm-cost-optimizer
```

Install dependencies:

```bash
npm install
```

### Environment Variables

Create a `.env.local` file in the project root.

Add your own credentials:

```env
GEMINI_API_KEY=your_gemini_api_key
RESEND_API_KEY=your_resend_api_key

SUPABASE_URL=your_supabase_project_url
SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
SUPABASE_SECRET_KEY=your_supabase_secret_key
```

**Important:** Never commit `.env.local` or expose secret API keys in frontend code.

Configure the required Supabase tables, database functions, and permissions before using backend features.

### Run the Development Server

```bash
npm run dev
```

Open:

http://localhost:3000

## Testing

Run the automated tests:

```bash
npm test
```

Run the production build:

```bash
npm run build
```

## Deployment

TokenWise is deployed using Vercel.

Production URL:

https://llm-cost-optimizer-pied-nu.vercel.app/

Environment variables must also be configured in the Vercel project settings.

## Screenshots & Demo

### Dashboard
![TokenWise Dashboard](public/screenshots/dashboard.png)

### Optimization Results
![Optimization Results](public/screenshots/optimization.png)

### Shared Report
![Shared Report](public/screenshots/shared-report.png)

### Demo Video

[Watch the TokenWise Demo]https://drive.google.com/file/d/1fBIxtgnsogDdvJkYyWT_IiaGGdkCrz5x/view?usp=sharing

## Important Notes

- Cost calculations are estimates based on the pricing data configured in the application. They are not guaranteed provider invoices or live billing quotes.
- Optimization recommendations should be evaluated for model quality, latency, and suitability before switching models.
- The daily AI budget is an application-level usage control, not a guaranteed provider-side billing limit.
- Email confirmation currently uses Resend's testing sender and has sending restrictions.

## Future Improvements

- Live model pricing synchronization.
- More AI model providers and models.
- Advanced workload analytics.
- Scheduled savings alerts.
- User authentication and personalized dashboards.
- More detailed optimization reports.

## Author

**Tulasi Bobbara**

B.Tech – Computer Science and Engineering (Artificial Intelligence and Machine Learning)

GitHub: https://github.com/tulasibobbara

---
*Built as a full-stack project to explore AI infrastructure cost optimization, API integrations, backend development, and cloud deployment.*

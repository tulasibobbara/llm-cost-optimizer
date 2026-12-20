
# TokenWise – Project Retrospective

## 1. Project Overview

TokenWise was developed as an LLM Cost Optimizer prototype to help users estimate AI workload expenses and explore potential cost-saving opportunities.

## 2. What Went Well

- Built a responsive workload dashboard.
- Implemented workload persistence.
- Integrated Google Gemini for natural-language workload extraction.
- Developed a reusable cost calculation module.
- Implemented model recommendations.
- Integrated Supabase for persistent storage.
- Added database-backed rate limiting.
- Implemented application-level AI budget reservations.
- Integrated Resend email confirmation.
- Created shareable reports.
- Added automated tests and production build verification.

## 3. Challenges

- Understanding Next.js App Router and API routes.
- Handling TypeScript errors during implementation.
- Integrating external APIs and database functions.
- Managing AI API usage and cost limits.
- Debugging production build errors.
- Handling request validation and security.

## 4. Lessons Learned

- Validate user input on the server.
- Keep API credentials out of frontend code.
- Use database transactions for shared rate-limit state.
- Separate cost calculations from UI components.
- Test individual modules before integrating them.
- Document limitations honestly.

## 5. Improvements for the Future

- Verify and update provider pricing regularly.
- Improve recommendation accuracy through benchmarking.
- Add production monitoring.
- Configure a verified email-sending domain.
- Improve deployment security and trusted client-IP handling.
- Expand automated integration and end-to-end tests.

## 6. Final Reflection

Building TokenWise provided practical experience with full-stack development, API integration, database design, AI integration, testing, and application security.



# TokenWise – Test Documentation

## 1. Testing Framework

- Vitest
- TypeScript
- Next.js production build

## 2. Automated Test Coverage

| Module | Test Cases |
|---|---|
| Intake Parser | 10 |
| Cost Calculator | 6 |
| Model Recommendations | 5 |
| Rate Limiter | 5 |
| Gemini Usage Cost | 8 |
| **Total** | **34** |

## 3. Intake Parser Tests

- Extract workload names.
- Parse monthly request counts.
- Parse input and output token counts.
- Handle different number formats.
- Validate quality requirements.
- Reject invalid or incomplete values.

## 4. Cost Calculator Tests

- Calculate input token costs.
- Calculate output token costs.
- Calculate total monthly cost.
- Calculate cache savings.
- Calculate batch savings.
- Avoid applying batch discounts to already discounted cached input.

## 5. Recommendation Tests

- Compare model pricing.
- Identify lower-cost model options.
- Apply quality-tier requirements.
- Handle unsupported or unavailable recommendations.
- Calculate potential savings.

## 6. Rate Limiter Tests

- Allow requests within the configured limit.
- Block requests after the configured limit.
- Track different identifiers independently.
- Reject missing identifiers.
- Fail safely when the database operation fails.

## 7. Gemini Usage Cost Tests

- Calculate input and output usage costs.
- Include thinking tokens in output usage.
- Handle zero token usage.
- Reject negative usage values.
- Verify December 2026 pricing.
- Verify January 2027 pricing.
- Calculate maximum request cost.
- Reject invalid maximum request limits.

## 8. Manual Testing

The following application flows were manually checked:

- Dashboard workload creation and removal.
- Provider and model selection.
- Workload persistence after refreshing the browser.
- Natural-language workload extraction.
- Adding extracted workloads to the dashboard.
- Savings alert subscription.
- Duplicate email handling.
- Confirmation email delivery.
- Shareable report generation.
- Opening shared reports in an incognito browser.
- API request-size validation.
- Production build.

## 9. Running Tests

Run all automated tests:

```bash
npm test
```

Run the production build:

```bash
npm run build
```

## 10. Test Results

The automated test suite and production build completed successfully during development.

Note: The test counts and manual checks above reflect the development results recorded for this project. Run the tests again before submission.

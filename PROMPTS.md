
# TokenWise – AI Prompts Documentation

## 1. Purpose

TokenWise uses Google Gemini to convert plain-English workload descriptions into structured information that users can review before adding it to the dashboard.

## 2. Workload Extraction Prompt

The application asks Gemini to:

- Identify the workload name.
- Extract monthly request volume.
- Estimate input tokens per request.
- Estimate output tokens per request.
- Identify the user's quality requirement.
- Return structured JSON.
- Avoid inventing missing workload information.

## 3. Expected Output Structure

```json
{
  "name": "Customer support chatbot",
  "requests": 50000,
  "inputTokens": 1000,
  "outputTokens": 300,
  "quality": "Cheapest that works"
}
```

This is an illustrative example of the expected structure.

## 4. Validation

The backend validates the AI-generated response before returning it.

Validation includes:
- Required fields.
- Valid numeric values.
- Positive monthly request count.
- Non-negative token counts.
- Supported quality options.
- Reasonable input limits.

## 5. Fallback Strategy

If AI extraction fails or returns invalid information, users can manually enter workload details through the dashboard.

## 6. Security Considerations

- API keys remain on the server.
- User input is subject to request-size limits.
- Rate limiting restricts repeated requests.
- Daily application-level budget reservations help control AI usage.
- AI-generated values are reviewed by the user before being added.

## 7. Limitations

AI extraction may misunderstand ambiguous descriptions. Extracted values are suggestions and should be reviewed before use.


# TokenWise – Model Quality Tiers

## 1. Overview

TokenWise groups language models into three broad quality tiers to help users understand the trade-off between model capability and estimated cost.

These tiers are application-level classifications, not official provider rankings.

## 2. Quality Tiers

### Frontier Tier

Designed for workloads that require stronger reasoning, complex problem-solving, and higher-quality responses.

Typical use cases:
- Complex reasoning
- Advanced coding
- Multi-step agent workflows
- Complex analysis

### Mid Tier

Designed for workloads that need a balance between response quality, speed, and cost.

Typical use cases:
- Customer support
- Summarization
- Retrieval-augmented generation
- General question answering

### Small Tier

Designed for simpler workloads where lower cost and faster responses are important.

Typical use cases:
- Classification
- Information extraction
- Simple text processing
- Basic chatbot interactions

## 3. Recommendation Strategy

TokenWise considers:
- Current provider and model.
- Estimated input and output token usage.
- Monthly request volume.
- User-selected quality requirement.
- Available model pricing.
- Potential caching and batch processing opportunities.

Recommendations should respect the user's quality requirement rather than selecting a model based on price alone.

## 4. Important Considerations

- A lower-priced model is not automatically suitable for every task.
- Model capabilities can change over time.
- Provider pricing and availability should be verified against official documentation.
- Users should benchmark recommended models with representative workloads before production adoption.
- Quality tiers are approximate categories and do not replace task-specific evaluations.

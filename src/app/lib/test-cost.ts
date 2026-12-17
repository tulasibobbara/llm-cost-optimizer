
import { calculateMonthlyCost } from "./cost-calculator";

const result = calculateMonthlyCost({
  monthlyRequests: 1000,
  inputTokensPerRequest: 100,
  outputTokensPerRequest: 50,
  inputPricePerMillion: 2,
  outputPricePerMillion: 8,
});

console.log("Monthly Input Tokens:", result.monthlyInputTokens);
console.log("Monthly Output Tokens:", result.monthlyOutputTokens);
console.log("Input Cost: $", result.inputCost);
console.log("Output Cost: $", result.outputCost);
console.log("Total Monthly Cost: $", result.totalCost);

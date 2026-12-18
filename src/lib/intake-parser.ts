
export type ParsedWorkload = {
  name: string;
  requests: number;
  inputTokens: number;
  outputTokens: number;
  quality:
    | "Must stay frontier"
    | "Good enough"
    | "Cheapest that works";
};

// Converts values such as 50k, 2m and 1,000 into numbers.
function convertNumber(value: string, suffix = ""): number {
  const number = Number(value.replace(/,/g, ""));
  const multiplier =
    suffix.toLowerCase() === "k"
      ? 1000
      : suffix.toLowerCase() === "m"
        ? 1000000
        : 1;

  return number * multiplier;
}

function findNumber(
  text: string,
  patterns: RegExp[]
): number {
  for (const pattern of patterns) {
    const match = text.match(pattern);

    if (match?.[1]) {
      return convertNumber(match[1], match[2] ?? "");
    }
  }

  return 0;
}

export function parseWorkloadDescription(
  description: string
): ParsedWorkload {
  const text = description.toLowerCase();

  const number = String.raw`([\d,]+(?:\.\d+)?)\s*([km])?`;

  const requests = findNumber(text, [
    new RegExp(
      `${number}\\s*(?:requests?|queries|api calls?|calls?)\\s*(?:per|a|/)\\s*month`
    ),
    new RegExp(
      `${number}\\s*(?:monthly\\s+)?(?:requests?|queries|api calls?|calls?)\\s+monthly`
    ),
    new RegExp(
      `monthly\\s+(?:requests?|queries|api calls?|calls?)\\s*[:=]?\\s*${number}`
    ),
  ]);
  
 const inputMatch =
  text.match(/(?:input|prompt)\s*tokens?\s*[:=]\s*([\d,]+(?:\.\d+)?)\s*([km])?/) ??
  text.match(/([\d,]+(?:\.\d+)?)\s*([km])?\s*(?:input|prompt)\s*tokens?/);

const inputTokens = inputMatch
  ? convertNumber(inputMatch[1], inputMatch[2] ?? "")
  : 0;


  const outputTokens = findNumber(text, [
    new RegExp(
      `${number}\\s*(?:output|completion)\\s*tokens?`
    ),
    new RegExp(
      `(?:output|completion)\\s*tokens?\\s*[:=]?\\s*${number}`
    ),
  ]);

  let quality: ParsedWorkload["quality"] = "Good enough";

  if (
    text.includes("frontier") ||
    text.includes("highest quality")
  ) {
    quality = "Must stay frontier";
  } else if (
    text.includes("cheapest") ||
    text.includes("lowest cost")
  ) {
    quality = "Cheapest that works";
  }

  return {
    name: "AI Workload",
    requests,
    inputTokens,
    outputTokens,
    quality,
  };
}

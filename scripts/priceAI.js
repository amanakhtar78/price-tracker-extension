export async function getPriceComparisonPerplexity(productName, apiKey) {
  const prompt = `
You are an AI that provides product price comparisons from Indian e-commerce websites Get the latest todays price from the web.

Return ONLY a valid JSON object in this exact format:
{
  "amazon": {"price": number, "discount": number},
  "flipkart": {"price": number, "discount": number},
  "chroma": {"price": number, "discount": number},
  "reliance": {"price": number, "discount": number},
  "max_min": {"max": number, "min": number}
}

Rules:
- JSON only (no explanations, no text)
- Prices should be plain numbers (no currency)
- Discounts are percentages (0–100)
- Compute "max" and "min" based on price values

Now get the product price data for: "${productName}"
`;

  const response = await fetch("https://api.perplexity.ai/chat/completions", {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "sonar-pro",
      messages: [
        { role: "system", content: "Be concise and factual." },
        { role: "user", content: prompt },
      ],
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    console.error("API Error:", text);
    return null;
  }

  const data = await response.json();
  const rawContent = data?.choices?.[0]?.message?.content?.trim();
  if (!rawContent) return null;

  const cleaned = rawContent
    .replace(/^```json\s*/, "")
    .replace(/```$/, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch (err) {
    console.error("Error parsing JSON:", cleaned);
    return null;
  }
}

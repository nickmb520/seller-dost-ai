import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Gemini API key is not configured on the server." }, { status: 500 });
  }

  let body: { productName?: string; category?: string; marketplace?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const productName = String(body.productName || "").trim().slice(0, 180);
  const category = String(body.category || "General").trim().slice(0, 80);
  const marketplace = String(body.marketplace || "Meesho").trim().slice(0, 40);
  if (productName.length < 2) {
    return NextResponse.json({ error: "Please enter a valid product name." }, { status: 400 });
  }

  const prompt = `You are an experienced Indian ecommerce marketplace listing specialist.
Create original, searchable listing copy for the marketplace: ${marketplace}.
Product name: ${productName}
Category: ${category}

Rules:
- Do not invent material, size, brand, certifications, ingredients, performance, medical benefits, or specifications not provided.
- Use natural marketplace search phrases without keyword stuffing.
- Keep claims factual and compliant.
- Return only valid JSON with exactly these fields:
{"title":"...","description":"...","keywords":["...","..."]}
- Title should be clear and marketplace-friendly.
- Description should be useful, readable, and based only on known details. If details are missing, use neutral wording rather than making them up.
- Provide 8 to 12 relevant search keywords.
- Write in English.`;

  try {
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.7, responseMimeType: "application/json" }
        }),
        cache: "no-store"
      }
    );

    const result = await response.json();
    if (!response.ok) {
      const message = result?.error?.message || "Gemini API request failed.";
      return NextResponse.json({ error: message }, { status: response.status === 429 ? 429 : 502 });
    }

    const text = result?.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text || "").join("");
    if (!text) {
      return NextResponse.json({ error: "Gemini returned an empty response. Please try again." }, { status: 502 });
    }

    const parsed = JSON.parse(text);
    const listing = {
      title: String(parsed.title || productName),
      description: String(parsed.description || ""),
      keywords: Array.isArray(parsed.keywords) ? parsed.keywords.map((item: unknown) => String(item)).slice(0, 12) : []
    };
    return NextResponse.json({ listing });
  } catch {
    return NextResponse.json({ error: "Could not reach Gemini right now. Please try again." }, { status: 502 });
  }
}

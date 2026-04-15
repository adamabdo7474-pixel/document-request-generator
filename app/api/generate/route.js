export async function POST(request) {
  const { clientType, incomeSources, situations } = await request.json();

  const prompt = `You are an expert tax accountant creating a document request checklist for a client. The goal is to make every item crystal clear to a non-accountant — a regular person who doesn't know tax jargon.

Client type: ${clientType}
${incomeSources?.length ? `Income sources: ${incomeSources.join(", ")}` : ""}
${situations?.length ? `Special situations: ${situations.join(", ")}` : ""}

Generate a comprehensive document checklist. For EACH document, provide:
1. "name" — the official form name (e.g., "W-2 — Wage and Tax Statement")
2. "description" — a plain-language explanation a non-accountant would understand. Explain what it is, where to find it, and who sends it to them. Be specific and helpful, not generic.
3. "tip" — (optional) a practical tip, common mistake, or deadline reminder. Only include if genuinely useful.

Group documents into categories. Return ONLY valid JSON, no markdown, no backticks:
{
  "categories": [
    {
      "title": "Category Name",
      "items": [
        {
          "name": "Form Name",
          "description": "Plain language description...",
          "tip": "Optional helpful tip..."
        }
      ]
    }
  ],
  "summary": "A one-sentence summary of how many documents are needed and what the client should prioritize first"
}

Be thorough. Include everything they'd realistically need. For the descriptions, write like you're explaining to a smart friend who knows nothing about taxes. Avoid jargon — if you must use a technical term, immediately explain it in parentheses.`;

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 4000,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error("Anthropic API error:", err);
      return Response.json(
        { error: "Failed to generate checklist" },
        { status: 500 }
      );
    }

    const data = await response.json();
    const text = data.content
      .map((b) => (b.type === "text" ? b.text : ""))
      .join("");
    const clean = text.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(clean);

    return Response.json(parsed);
  } catch (err) {
    console.error("Generation error:", err);
    return Response.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}

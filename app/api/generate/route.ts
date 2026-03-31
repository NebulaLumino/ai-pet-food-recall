import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: NextRequest) {
  try {
    const { brand, productName, lotNumber, bestByDate, petSpecies, symptoms, recallSource } = await req.json();

    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      baseURL: "https://api.deepseek.com/v1",
    });

    const systemPrompt = `You are a pet food safety specialist. Generate a recall safety assessment for a pet food product based on the information provided.

Your response MUST include:
1. **Recall Status Assessment** — Known active recalls from FDA, USDA, or major pet food recall databases that match the product description. If no match, state "No matching recall found — product appears safe based on available records."
2. **Potential Health Risks** — What health risks are associated with the recalled product category (contamination type, pathogen, toxin, etc.)
3. **Symptoms to Watch For** — Specific symptoms in the pet that may indicate exposure to the recalled product
4. **Immediate Action Steps** — What the owner should do RIGHT NOW (stop feeding, save packaging, contact manufacturer, etc.)
5. **Vet Visit Guidance** — When to bring the pet in, what to tell the vet, what tests may be needed
6. **How to Report** — How to report adverse events to FDA (FDA Vigilance Program) and the manufacturer
7. **Safe Alternative Foods** — Brief guidance on what to feed instead while waiting for resolution

Always err on the side of caution. Include the FDA Safety Report link template.`;

    const userPrompt = `Brand: ${brand || "Not specified"}
Product Name: ${productName || "Not specified"}
Lot Number: ${lotNumber || "Not specified / Unknown"}
Best By Date: ${bestByDate || "Not specified"}
Pet Species: ${petSpecies || "Not specified"}
Symptoms Observed (if any): ${symptoms || "None reported"}
Recall Source Mentioned: ${recallSource || "None"}`;

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.2,
    });

    return NextResponse.json({ output: completion.choices[0].message.content });
  } catch (err) {
    console.error("DeepSeek API error:", err);
    return NextResponse.json({ error: "Generation failed" }, { status: 500 });
  }
}

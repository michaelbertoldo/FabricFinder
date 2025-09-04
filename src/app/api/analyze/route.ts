import OpenAI from "openai";
import { NextRequest } from "next/server";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

type AnalyzeBody = {
  imageDataUrl: string;
};

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as AnalyzeBody;
    const { imageDataUrl } = body;
    if (!imageDataUrl) {
      return new Response(JSON.stringify({ error: "Missing imageDataUrl" }), {
        status: 400,
        headers: { "content-type": "application/json" },
      });
    }

    const prompt = `You are an expert in traditional and contemporary textile and fabric patterns around the world. Given an image of a fabric, analyze the likely country or region of origin, the culture(s) associated, the motif names if identifiable, the techniques involved (e.g., weaving, batik, ikat, embroidery), and the cultural meanings or symbolism behind the design. Provide historical context, usage contexts (ceremonial, daily wear, status, etc.), and pointers to further reading. Be upfront about uncertainty levels and offer similar possibilities if not certain.`;

    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: prompt },
        {
          role: "user",
          content: [
            { type: "text", text: "Analyze this fabric pattern from the photo." },
            { type: "image_url", image_url: { url: imageDataUrl } },
          ],
        },
      ],
      temperature: 0.4,
    });

    const text = response.choices?.[0]?.message?.content ?? "No analysis returned.";
    return new Response(JSON.stringify({ result: text }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: "Failed to analyze" }), {
      status: 500,
      headers: { "content-type": "application/json" },
    });
  }
}



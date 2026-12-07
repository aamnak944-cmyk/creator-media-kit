import { NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";

export async function POST(request: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          success: false,
          error: "GEMINI_API_KEY is missing. Add it to your .env.local file and restart the server.",
        },
        { status: 500 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("screenshot") as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "Please select a YouTube Studio Audience screenshot first." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const base64Image = Buffer.from(arrayBuffer).toString("base64");

    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          inlineData: {
            mimeType: file.type || "image/png",
            data: base64Image,
          },
        },
        `Analyze this YouTube Studio Audience Analytics screenshot and extract the audience demographics.
         Rules:
         - Extract exact percentages as numbers without the '%' sign (e.g., 48.5 or 48).
         - Populate ageBreakdown (e.g., 18-24, 25-34), topGeographies (countries), and genderSplit from the visible charts.
         - If a specific chart is cropped out of the screenshot, return an empty array [] for that field rather than guessing.
         - Summarize device breakdown in primaryDevice if visible, otherwise return "Synced via YouTube Studio".`,
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            ageBreakdown: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  label: { type: Type.STRING },
                  percentage: { type: Type.NUMBER },
                },
                required: ["label", "percentage"],
              },
            },
            topGeographies: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  label: { type: Type.STRING },
                  percentage: { type: Type.NUMBER },
                },
                required: ["label", "percentage"],
              },
            },
            genderSplit: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  label: { type: Type.STRING },
                  percentage: { type: Type.NUMBER },
                },
                required: ["label", "percentage"],
              },
            },
            primaryDevice: {
              type: Type.STRING,
            },
          },
          required: ["ageBreakdown", "topGeographies", "genderSplit", "primaryDevice"],
        },
      },
    });

    const extracted = JSON.parse(response.text || "{}");
    return NextResponse.json({ success: true, demographics: extracted });
  } catch (error) {
    console.error("[extract-demographics] Error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Gemini could not read that image. Make sure it's a clear YouTube Studio screenshot.",
      },
      { status: 500 }
    );
  }
}
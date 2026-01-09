
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResults } from "../types";

export const analyzeVideoFrames = async (
  frames: string[], 
  fileName: string
): Promise<AnalysisResults> => {
  // Use the API key directly from process.env.API_KEY as per guidelines
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const model = "gemini-3-pro-preview";

  const imageParts = frames.map(frame => ({
    inlineData: {
      data: frame.split(',')[1],
      mimeType: "image/jpeg",
    },
  }));

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        ...imageParts,
        {
          text: `You are a high-level Viral Content Strategist. Analyze these 4 frames from a video called "${fileName}".
          
          TASK: 
          1. Use Google Search to find CURRENT viral trends (this week) that relate to this video's style.
          2. Perform a deep "thinking" analysis on why this specific content would or wouldn't succeed in today's landscape.
          3. Identify exactly 4 "Key Moments" in this video based on these frames. 
             - Moment 1 should be the 'Hook' (at 0.05).
             - Moment 2 should be a 'Pacing' shift (at ~0.3).
             - Moment 3 should be an 'Engagement Peak' (at ~0.6).
             - Moment 4 should be the 'Closure/CTA' (at ~0.9).
          4. Provide actionable, professional feedback.

          CRITICAL: Write all your feedback in SIMPLE, clear language. 

          Return a JSON object following the responseSchema.`
        }
      ]
    },
    config: {
      thinkingConfig: { thinkingBudget: 32768 },
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          overallScore: { type: Type.NUMBER },
          factors: {
            type: Type.OBJECT,
            properties: {
              engagement: { type: Type.NUMBER },
              creativity: { type: Type.NUMBER },
              emotion: { type: Type.NUMBER },
              editing: { type: Type.NUMBER },
              retention: { type: Type.NUMBER },
            },
            required: ["engagement", "creativity", "emotion", "editing", "retention"],
          },
          feedback: {
            type: Type.OBJECT,
            properties: {
              hook: { type: Type.STRING },
              pacing: { type: Type.STRING },
              thumbnail: { type: Type.STRING },
              lighting: { type: Type.STRING },
              sound: { type: Type.STRING },
            },
            required: ["hook", "pacing", "thumbnail", "lighting", "sound"],
          },
          moments: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                time: { type: Type.NUMBER, description: "Float between 0 and 1" },
                label: { type: Type.STRING },
                type: { type: Type.STRING, enum: ["hook", "pacing", "audio", "visual", "peak"] },
                description: { type: Type.STRING }
              },
              required: ["time", "label", "type", "description"]
            }
          },
          viralCategory: { type: Type.STRING },
          suggestedHashtags: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING } 
          },
          thumbnailSuggestions: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["overallScore", "factors", "feedback", "moments", "viralCategory", "suggestedHashtags", "thumbnailSuggestions"],
      }
    }
  });

  const rawJson = response.text || "";
  const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
  const sources = groundingChunks?.map((chunk: any) => ({
    title: chunk.web?.title || "Trend Resource",
    uri: chunk.web?.uri || "#"
  })).filter((s: any) => s.uri !== "#");

  try {
    const parsed = JSON.parse(rawJson) as AnalysisResults;
    return { ...parsed, groundingSources: sources };
  } catch (e) {
    console.error("Failed to parse AI response:", rawJson);
    throw new Error("Invalid analysis format received from AI.");
  }
};

export const askStrategist = async (
  message: string,
  history: { role: 'user' | 'model', parts: { text: string }[] }[]
) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const model = "gemini-3-pro-preview";

  const response = await ai.models.generateContent({
    model,
    contents: [...history, { role: 'user', parts: [{ text: message }] }],
    config: {
      thinkingConfig: { thinkingBudget: 32768 },
      tools: [{ googleSearch: {} }],
      systemInstruction: "You are the ViralVibe Strategist. Provide extremely deep, professional content roadmaps. Use thinking mode to process complex creator growth strategies."
    }
  });

  const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
  const sources = groundingChunks?.map((chunk: any) => ({
    title: chunk.web?.title,
    uri: chunk.web?.uri
  })).filter((s: any) => s.uri);

  return {
    text: response.text,
    sources
  };
};

export const getQuickTip = async (stats: { total: number, avgScore: number, topCat: string }) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  // Using Flash-Lite for fast, low-latency UI tips
  const model = 'gemini-flash-lite-latest';

  const response = await ai.models.generateContent({
    model,
    contents: `Based on my creator stats: ${stats.total} analyses, ${stats.avgScore}% avg score, and ${stats.topCat} niche. Give me one ultra-fast, 15-word viral tip.`,
    config: {
      temperature: 0.7,
    }
  });

  return response.text;
};

import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getPlanetInsights = async (planetName: string): Promise<string> => {
  try {
    const model = 'gemini-2.5-flash';
    const prompt = `Provide 3 fascinating, scientific, and concise facts about the planet ${planetName}. Format the response as a simple markdown list without headers. Keep it under 100 words total.`;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });

    return response.text || "Unable to fetch planetary data at this time.";
  } catch (error) {
    console.error("Error fetching Gemini data:", error);
    return "Communications with the deep space network (Gemini API) are currently disrupted.";
  }
};

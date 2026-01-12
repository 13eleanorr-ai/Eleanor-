
import { GoogleGenAI } from "@google/genai";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateFashionImage = async (prompt: string, base64Image?: string) => {
  const ai = getAI();
  const model = 'gemini-2.5-flash-image';
  
  const contents: any = {
    parts: [{ text: prompt }]
  };

  if (base64Image) {
    contents.parts.unshift({
      inlineData: {
        data: base64Image.split(',')[1] || base64Image,
        mimeType: 'image/png'
      }
    });
  }

  const response = await ai.models.generateContent({
    model,
    contents,
    config: {
      imageConfig: {
        aspectRatio: "3:4"
      }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  
  throw new Error("No image generated");
};

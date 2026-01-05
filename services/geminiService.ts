
import { GoogleGenAI, Type } from "@google/genai";

// Initialize with a named parameter using the environment variable directly
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const negotiatePrice = async (distance: number, basePrice: number, userOffer: number, chatHistory: any[]) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    // Simplified contents to a string prompt as it is text-only
    contents: `You are a fair moto-taxi price negotiator for the app 'MotoFast' in Mozambique. 
        Context: Ride distance is ${distance.toFixed(2)} km. 
        Standard system price: ${basePrice} MT. 
        User is offering: ${userOffer} MT.
        Chat history: ${JSON.stringify(chatHistory)}
        Rule: Be polite, use Mozambican slang occasionally (like 'maningue nice', 'boss'). 
        Never go below ${basePrice * 0.8} MT. 
        If user offer is too low, explain why and offer a counter-price.
        If user offer is fair, accept it.
        Respond in Portuguese. Format as JSON with "message" and "acceptedPrice" (null if not accepted yet).`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          message: { type: Type.STRING },
          acceptedPrice: { type: Type.NUMBER }
        }
      }
    }
  });

  // Extracting text output from GenerateContentResponse via the .text property
  return JSON.parse(response.text || '{}');
};

export const getRouteSafetyTip = async (origin: string, destination: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Give a quick safety tip (one sentence) for a motorcycle ride from ${origin} to ${destination} in a typical Mozambican city context for the app 'MotoFast'. Focus on traffic or weather. Respond in Portuguese.`
  });
  // Extracting text output from GenerateContentResponse via the .text property
  return response.text;
};

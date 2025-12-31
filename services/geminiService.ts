import { GoogleGenAI, Type } from "@google/genai";
import { RouteData } from '../types';

const getClient = () => {
  // Check for API Key
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("Missing API_KEY. Please set your Google AI Studio key.");
  }
  return new GoogleGenAI({ apiKey });
};

export const generateRoute = async (start: string, end: string): Promise<RouteData> => {
  try {
    const ai = getClient();
    
    const prompt = `
      You are a professional cycling route planner.
      Plan a route from "${start}" to "${end}".
      
      CRITICAL: You MUST provide realistic Latitude and Longitude coordinates for the start and end of EACH segment.
      These coordinates will be used to render Google Street View, so they must be accurate to the real-world road.
      
      Requirements:
      1. Break the route into 6-10 segments based on terrain changes.
      2. Provide realistic elevation profiles.
      3. Total distance should be realistic for a bike ride between these points.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            startLocation: { type: Type.STRING },
            endLocation: { type: Type.STRING },
            totalDistance: { type: Type.NUMBER },
            totalElevationGain: { type: Type.NUMBER },
            description: { type: Type.STRING },
            segments: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  distanceStart: { type: Type.NUMBER },
                  distanceEnd: { type: Type.NUMBER },
                  grade: { type: Type.NUMBER },
                  description: { type: Type.STRING },
                  elevationStart: { type: Type.NUMBER },
                  elevationEnd: { type: Type.NUMBER },
                  startCoord: {
                    type: Type.OBJECT,
                    properties: { lat: { type: Type.NUMBER }, lng: { type: Type.NUMBER } }
                  },
                  endCoord: {
                    type: Type.OBJECT,
                    properties: { lat: { type: Type.NUMBER }, lng: { type: Type.NUMBER } }
                  }
                }
              }
            }
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as RouteData;
    }
    throw new Error("Empty response from AI");

  } catch (error) {
    console.error("Gemini Route Generation Error:", error);
    throw error;
  }
};
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

// Helper to convert File to Base64
const fileToPart = async (file: File): Promise<{ inlineData: { data: string; mimeType: string } }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        const base64Data = reader.result.split(',')[1];
        resolve({
          inlineData: {
            data: base64Data,
            mimeType: file.type,
          },
        });
      } else {
        reject(new Error("Failed to read file"));
      }
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

/**
 * Checks if the user has selected an API key via the AI Studio overlay.
 */
export const hasSelectedApiKey = async (): Promise<boolean> => {
  if (window.aistudio && window.aistudio.hasSelectedApiKey) {
    return await window.aistudio.hasSelectedApiKey();
  }
  return false;
};

/**
 * Opens the AI Studio overlay to select an API key.
 */
export const openSelectKey = async (): Promise<void> => {
  if (window.aistudio && window.aistudio.openSelectKey) {
    await window.aistudio.openSelectKey();
  }
};

/**
 * Step 1: Analyze the problem (text + optional image) to generate a "Visual Prompt"
 * and an explanation. Uses a high-reasoning model.
 */
export const analyzeProblem = async (text: string, imageFile: File | null): Promise<AnalysisResult> => {
  // Always create a new instance to ensure we capture the selected API key
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const model = "gemini-3-pro-preview"; // Use Pro for complex reasoning

  const parts: any[] = [];
  
  if (imageFile) {
    const imagePart = await fileToPart(imageFile);
    parts.push(imagePart);
  }
  
  if (text) {
    parts.push({ text });
  }

  if (parts.length === 0) {
    throw new Error("No input provided");
  }

  const systemPrompt = `
    You are an expert educational visualizer and tutor. Your goal is to help learners understand complex problems in Math, Science, Physics, or Linguistics by creating accurate visual descriptions.
    
    1. Analyze the user's input (text and/or image).
    2. Extract the core concept and the specific details needed for a visualization.
    3. Generate a 'visualPrompt' optimized for an AI image generator (specifically Gemini 3 Pro Image). This prompt should describe a clean, educational diagram or illustration. Mention styles like "schematic", "photorealistic", "cross-section", or "geometric diagram" where appropriate. Keep it precise.
    4. Provide a 'explanation': A concise, simple explanation of the problem for the learner.
    5. Identify the 'topic' (e.g., Geometry, Thermodynamics, Syntax Trees).
  `;

  const response = await ai.models.generateContent({
    model,
    contents: {
      role: 'user',
      parts: parts
    },
    config: {
      systemInstruction: systemPrompt,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          explanation: { type: Type.STRING, description: "A simple explanation of the problem." },
          visualPrompt: { type: Type.STRING, description: "A detailed prompt for the image generation model." },
          topic: { type: Type.STRING, description: "The general subject or topic." }
        },
        required: ["explanation", "visualPrompt", "topic"]
      }
    }
  });

  if (!response.text) {
    throw new Error("Failed to analyze problem.");
  }

  return JSON.parse(response.text) as AnalysisResult;
};

/**
 * Step 2: Generate the visualization image using the extracted prompt.
 */
export const generateVisualization = async (prompt: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Use the high-quality image model as requested
  const model = "gemini-3-pro-image-preview";

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [{ text: prompt }]
    },
    config: {
      imageConfig: {
        aspectRatio: "16:9", // Good for most educational diagrams
        imageSize: "2K",     // High quality
      }
    }
  });

  // Extract image
  // The response structure for image generation usually puts the image in inlineData
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }

  throw new Error("No image generated.");
};

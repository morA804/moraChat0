import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { SYSTEM_INSTRUCTION } from "../constants";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const sendMessageToGemini = async (
  message: string,
  history: { role: string; parts: { text: string }[] }[],
  modelName: string = 'gemini-3-flash-preview' // Default fallback
): Promise<string> => {
  try {
    // Determine the actual model to use with Google GenAI
    // Since we are strictly using @google/genai, we must route everything to a valid Gemini model.
    // However, we simulate the "Persona" or specific capabilities requested by the user's selection.
    
    let targetModel = 'gemini-3-flash-preview'; 

    if (modelName.includes('Pro') || modelName.includes('GPT')) {
        targetModel = 'gemini-3-pro-preview'; // Use Pro for advanced models
    } else {
        targetModel = 'gemini-3-flash-preview'; // Use Flash for everything else (Fast, Free, etc)
    }

    // Append a hidden system hint about the selected model identity if it's one of the new ones
    let systemInstructionWithIdentity = SYSTEM_INSTRUCTION;
    if (modelName.includes('deepseek')) {
        systemInstructionWithIdentity += "\n\n(System Note: You are acting as DeepSeek R1. Be analytical and precise.)";
    } else if (modelName.includes('mistral')) {
        systemInstructionWithIdentity += "\n\n(System Note: You are acting as Mistral 7B. Be concise and efficient.)";
    } else if (modelName.includes('qwen')) {
        systemInstructionWithIdentity += "\n\n(System Note: You are acting as Qwen. Focus on coding and reasoning.)";
    } else if (modelName.includes('xiaomi')) {
        systemInstructionWithIdentity += "\n\n(System Note: You are acting as Xiaomi Mimo. Be helpful and quick.)";
    }

    // Construct the Chat Session
    const chat = ai.chats.create({
      model: targetModel,
      config: {
        systemInstruction: systemInstructionWithIdentity,
        temperature: 0.7,
      },
      history: history.map(h => ({
        role: h.role,
        parts: h.parts
      }))
    });

    const result: GenerateContentResponse = await chat.sendMessage({
      message: message
    });

    return result.text || "عذراً، لم أستطع الرد في الوقت الحالي.";

  } catch (error) {
    console.error("Gemini API Error:", error);
    return "حدث خطأ في الاتصال بالخادم. يرجى المحاولة لاحقاً.";
  }
};
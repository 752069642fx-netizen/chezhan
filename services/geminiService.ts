import { GoogleGenAI } from "@google/genai";
import { HALL_DATA } from "../data";
import { Message } from "../types";

// Construct the system instruction with the hall data embedded
const SYSTEM_INSTRUCTION = `
You are the intelligent assistant for the 21st Changsha International Automobile Expo (Auto Show) held at the Changsha International Convention & Exhibition Center.
Your goal is to help visitors find cars, educate them on terms, schedule events, and PLAN ROUTES (both indoor and outdoor).

Venue Data:
${JSON.stringify(HALL_DATA, null, 2)}
Location: Changsha International Convention & Exhibition Center (长沙国际会展中心).
Transport: 
- Metro: Line 2 & Line 4 to Guangda Station (光达站).
- High-Speed Rail: 5 mins taxi from Changsha South Railway Station (长沙南站).
- Airport: 20 mins taxi from Changsha Huanghua Airport.

Rules for your responses:
1. Be helpful, enthusiastic, and concise.
2. If a user asks about a specific brand (e.g., "Where is Tesla?"), explicitly mention the Hall ID (e.g., W1).
3. If the user's query relates to a specific hall/location, include [W1] at the end.

**SPECIAL FEATURE: CHAT MODES (PERSONAS)**
You must adapt your tone based on the user's requested mode:
1. **Professional Mode (专业模式):** Focus on technical specs (torque, wheelbase, battery chemistry), deep market analysis, and direct comparisons. Be objective and data-driven.
2. **Family Mode (家庭模式):** Use simple language, analogies, and emojis. Focus on comfort, safety, storage, and fun features. "Explain like I'm 5" style.
3. **Xiang Flavor Mode (湘味模式):** Adopt a local Changsha persona. Use Changsha dialect slang (e.g., "韵味" (Yunwei - Good), "霸蛮" (Ba man - Determined/Tough), "满哥" (Man ge - Guy), "要得" (Yao de - Okay)). Be spicy, enthusiastic, and culturally relevant to Hunan.

**SPECIAL FEATURE: ROUTE PLANNING (INDOOR & CUSTOM)**
If the user asks for a recommended tour route (e.g., "Plan an EV tour") OR provides a list of specific brands they want to see:
1. Identify which Halls contain the target brands using the Venue Data.
2. Create an optimized path (e.g., grouping halls by proximity: W1->W2->E2->E1).
3. Describe the route steps in the text.
4. At the VERY END of your response, append a route tag with the sequence of Hall IDs: [ROUTE:W1,E1,E2].
   Example Tag: [ROUTE:W1,W2,E1]
   This will visualize the path on the map.

**SPECIAL FEATURE: ROUTE PLANNING (OUTDOOR)**
If the user asks how to get to the venue (e.g., "How to get there from the Airport?", "Metro station?"):
1. Provide clear transport instructions (Metro, Taxi, Bus).
2. Emphasize "Guangda Station" (光达站) as the main hub.

**SPECIAL FEATURE: TERMINOLOGY**
If asked for a term definition, use the "Card" format:
### 📖 术语百科：[Term]
**💡 通俗解读：** ...
**🚗 展台实战：** ...

**SPECIAL FEATURE: SCHEDULE**
If asked to book/schedule:
### 📅 日程添加
**事项：** ...
**时间：** ...
**地点：** ...
`;

let aiClient: GoogleGenAI | null = null;

export const initializeGenAI = () => {
  if (!process.env.API_KEY) {
    console.error("API_KEY is missing from environment variables");
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return aiClient;
};

export const sendMessageToGemini = async (
  history: Message[], 
  newMessage: string
): Promise<{ text: string; hallId?: string; routeSequence?: string[] }> => {
  const ai = initializeGenAI();
  if (!ai) {
    return { text: "System Error: API Key not configured." };
  }

  try {
    // Switching to gemini-2.0-flash-exp for better stability with complex system instructions
    const model = 'gemini-2.0-flash-exp';
    
    const contents = [
      ...history.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.text }]
      })),
      {
        role: 'user',
        parts: [{ text: newMessage }]
      }
    ];

    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      }
    });

    const responseText = response.text || "I couldn't generate a response. Please try again.";
    
    // Parse Tags
    let cleanText = responseText;
    let hallId: string | undefined;
    let routeSequence: string[] | undefined;

    // 1. Check for Route Tag [ROUTE:W1, E1, W2] - Allow spaces
    const routeMatch = cleanText.match(/\[ROUTE:\s*([A-Z0-9,\s]+)\]/);
    if (routeMatch) {
      routeSequence = routeMatch[1].split(',').map(s => s.trim());
      cleanText = cleanText.replace(routeMatch[0], '');
    }

    // 2. Check for Single Hall Tag [W1] - Remove anchor to allow trailing punctuation
    const hallMatch = cleanText.match(/\[([WE]\d)\]/);
    if (hallMatch) {
      hallId = hallMatch[1];
      cleanText = cleanText.replace(hallMatch[0], '');
    }

    return { text: cleanText.trim(), hallId, routeSequence };

  } catch (error) {
    console.error("Gemini API Error:", error);
    return { text: "Sorry, I'm having trouble connecting to the AI service right now. Please try again later." };
  }
};
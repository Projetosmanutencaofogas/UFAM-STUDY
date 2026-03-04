import { GoogleGenAI } from "@google/genai";
import { ScheduleItem } from "../types";

const getAiInstance = () => {
  const userKey = localStorage.getItem('ufam_gemini_api_key');
  const apiKey = userKey || process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("API Key não configurada");
  return new GoogleGenAI({ apiKey });
};

export const translateLegalese = async (text: string): Promise<string> => {
  try {
    const ai = getAiInstance();
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Traduza o seguinte termo ou texto jurídico ("juridiquês") para uma linguagem simples, direta e fácil de entender para um iniciante em concursos públicos (Técnico-Administrativo da UFAM). Seja breve.\n\nTexto: "${text}"`,
    });
    return response.text || "Não foi possível traduzir.";
  } catch (error) {
    console.error("Error translating legalese:", error);
    return "Erro ao conectar com a IA. Verifique sua chave de API nas configurações.";
  }
};

export const generateQuizQuestion = async (topic: string): Promise<any> => {
  try {
    const ai = getAiInstance();
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Gere uma questão de múltipla escolha (nível Técnico-Administrativo em Educação) sobre o tema: "${topic}".
      Retorne APENAS um JSON válido com o seguinte formato, sem formatação markdown ou blocos de código:
      {
        "question": "Texto da pergunta",
        "options": ["A) ...", "B) ...", "C) ...", "D) ...", "E) ..."],
        "correctAnswerIndex": 0,
        "explanation": "Explicação curta do porquê a resposta está correta."
      }`,
    });
    
    let jsonStr = response.text || "{}";
    jsonStr = jsonStr.replace(/```json/g, "").replace(/```/g, "").trim();
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error("Error generating quiz:", error);
    return null;
  }
};

export const getScheduleAdvice = async (message: string, currentSchedule: ScheduleItem[]): Promise<string> => {
  try {
    const ai = getAiInstance();
    const scheduleContext = currentSchedule.map(s => `${s.start}-${s.end}: ${s.title} (${s.desc})`).join('\n');
    
    const prompt = `
Você é um assistente de estudos focado no concurso de Técnico-Administrativo em Educação da UFAM.
O usuário tem a seguinte rotina base:
${scheduleContext}

Instrução de Inteligência:
"A IA deve usar este cronograma para sugerir matérias específicas em cada horário. Se o usuário informar um imprevisto familiar ou atraso, o sistema deve recalcular as metas priorizando Português e Legislação, que têm maior peso."

Mensagem do usuário: "${message}"

Responda de forma direta, empática e encorajadora. Sugira como ele deve adaptar o cronograma de hoje com base no imprevisto, sempre priorizando Português e Legislação.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    
    return response.text || "Não foi possível gerar um conselho no momento.";
  } catch (error) {
    console.error("Error getting schedule advice:", error);
    return "Erro ao conectar com a IA. Verifique sua chave de API nas configurações.";
  }
};

import { GoogleGenAI } from "@google/genai";
import { TicketRecord } from "../types";

// NOTE: In a real production environment, this key should be proxied through a backend
// or the user should input their own key if it's a client-side tool.
// For this demo, we assume process.env.API_KEY is available or we fail gracefully.

const API_KEY = process.env.API_KEY || '';

export const analyzeRecords = async (records: TicketRecord[]): Promise<string> => {
  if (!API_KEY) {
    return "API Key mancante. Impossibile eseguire l'analisi AI.";
  }

  try {
    const ai = new GoogleGenAI({ apiKey: API_KEY });
    
    // Prepare a summarized version of data to send to Gemini to avoid token limits on huge datasets
    const dataSummary = records.map(r => ({
      cellula: r.cellula,
      provenienza: r.provenienza,
      esito: r.esito || 'Non definito',
      data: r.createdAt
    }));

    const prompt = `
      Analizza i seguenti dati di ticket di supporto clienti (WeCare).
      Fornisci un breve report in formato Markdown che includa:
      1. Totale ticket analizzati.
      2. Distribuzione per "Cellula" (in percentuale).
      3. Tasso di esiti OK vs KO (escludi quelli non definiti).
      4. Qualsiasi anomalia o trend evidente (es. una cellula specifica ha molti KO).
      
      Dati JSON:
      ${JSON.stringify(dataSummary)}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Nessuna risposta generata.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Errore durante l'analisi dei dati. Verifica la connessione o la chiave API.";
  }
};

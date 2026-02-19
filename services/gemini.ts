
import { GoogleGenAI } from "@google/genai";

export const summarizeText = async (text: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [{ parts: [{ text: `Berikan ringkasan yang sangat singkat, padat, dan profesional dalam Bahasa Indonesia untuk teks berikut:\n\n${text}` }] }],
      config: {
        temperature: 0.5,
      }
    });
    
    // Pastikan mengambil teks dengan benar
    const resultText = response.text;
    if (!resultText) throw new Error("Empty response");
    return resultText;
  } catch (error) {
    console.error("Summarization error:", error);
    throw new Error("Gagal meringkas teks. Pastikan koneksi stabil.");
  }
};

export const enhanceImage = async (base64Image: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const imagePart = {
      inlineData: {
        mimeType: 'image/jpeg',
        data: base64Image.split(',')[1],
      },
    };
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { 
        parts: [
          imagePart, 
          { text: "Tingkatkan kualitas gambar ini (HD Enhancement). Berikan hasil akhir berupa gambar kembali." }
        ] 
      },
    });

    // Cari part yang berisi inlineData (gambar hasil)
    const candidates = response.candidates;
    if (candidates && candidates[0].content.parts) {
      for (const part of candidates[0].content.parts) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    
    // Jika tidak ada gambar, coba ambil teks penjelas jika ada
    throw new Error("Model tidak mengembalikan data gambar.");
  } catch (error) {
    console.error("Enhancement error:", error);
    throw new Error("Server AI sedang sibuk memproses gambar. Coba lagi.");
  }
};

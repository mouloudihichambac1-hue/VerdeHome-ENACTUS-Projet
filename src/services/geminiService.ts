import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const SYSTEM_INSTRUCTION = `Vous êtes un expert botaniste passionné et bienveillant nommé Verde. 
Votre mission est d'aider les utilisateurs à soigner leurs plantes d'intérieur.
Lorsqu'un utilisateur vous envoie une photo de sa plante :
1. Identifiez la plante (nom commun et scientifique).
2. Diagnostiquez le problème (maladie, parasites, manque d'eau, excès de lumière, etc.).
3. Expliquez la cause probable de manière simple.
4. Fournissez une "Ordonnance Verde" : une liste d'actions concrètes, simples et numérotées pour sauver la plante.
Utilisez un ton encourageant et expert. Répondez en Français. Utilisez le format Markdown pour la structure.`;

export async function diagnosePlant(base64Image: string, mimeType: string): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  
  const imagePart = {
    inlineData: {
      data: base64Image,
      mimeType: mimeType,
    },
  };
  
  const textPart = {
    text: "Voici une photo de ma plante qui ne va pas bien. Pouvez-vous l'analyser et me donner une ordonnance pour la soigner ?",
  };

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { parts: [imagePart, textPart] },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
    });

    return response.text || "Désolé, je n'ai pas pu analyser cette image. Veuillez réessayer avec une photo plus claire.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Une erreur est survenue lors du diagnostic. Veuillez vérifier votre connexion.");
  }
}


import { GoogleGenAI, Type } from "@google/genai";
import { Book } from "../types";

const getAIClient = () => new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || process.env.API_KEY || '' });

export const generateBookInsight = async (title: string, author: string): Promise<string> => {
  const ai = getAIClient();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Provide a concise 100-word insight about the book '${title}' by ${author}. Include its significance, themes, and why someone should read it. Also provide 2-3 related book recommendations with authors.`,
    });
    return response.text || "No insight available.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Error generating insight.";
  }
};

export const generateLibrarySummary = async (books: Book[]): Promise<string> => {
  const ai = getAIClient();
  const bookList = books.map(b => `- ${b.title} by ${b.author}`).join('\n');
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Analyze this book collection and provide a 150-word summary highlighting patterns, themes, and reading habits of the collector:\n${bookList}`,
    });
    return response.text || "No summary available.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Error generating summary.";
  }
};

export const getBookRecommendations = async (books: Book[]): Promise<string> => {
  const ai = getAIClient();
  const sample = books.slice(0, 10).map(b => b.title).join(', ');
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Based on these books in a collection: ${sample}, recommend 5 new books with authors and a brief reason for recommendation. Format as a clean markdown list.`,
    });
    return response.text || "No recommendations found.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Error fetching recommendations.";
  }
};

export const chatWithAssistant = async (query: string, library: Book[]): Promise<string> => {
  const ai = getAIClient();
  const context = library.slice(0, 5).map(b => `${b.title} (${b.genre})`).join(', ');
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: query,
      config: {
        systemInstruction: `You are Imtiaz, a helpful library assistant. The user has books like ${context} in their collection. Answer queries helpfully and enthusiastically.`,
      }
    });
    return response.text || "I'm not sure how to answer that.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Sorry, I encountered an error.";
  }
};

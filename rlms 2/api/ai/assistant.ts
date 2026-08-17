import { GoogleGenAI } from '@google/genai';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(400).json({
        error: 'Gemini API Key is not configured. Please set the GEMINI_API_KEY environment variable.',
      });
    }

    const { prompt, context, conversationHistory } = req.body || {};
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required.' });
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const systemInstruction = `You are RYSA AI, the intelligent librarian assistant for the RYSA Library Management System (RLMS).
You assist students, librarians, and administrators with:
1. Book recommendations & natural language search (e.g. "I need Chemistry books for Form Four", "Show all networking books")
2. Explaining library rules, borrowing limits, fine policies, and opening hours
3. Summarizing book concepts, topics, and authors
4. Guiding users through borrowing, returns, and reservation processes

Current Library Data Context:
${context ? JSON.stringify(context, null, 2) : 'Standard library catalog mode'}

Provide concise, friendly, accurate, and beautifully formatted Markdown responses (bold headers, bullet points, numbered steps).`;

    const contents = [
      ...(conversationHistory || []).map((msg: { role: string; content: string }) => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content }],
      })),
      {
        role: 'user',
        parts: [{ text: prompt }],
      },
    ];

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    return res.status(200).json({ text: response.text || 'No response generated.' });
  } catch (error: any) {
    console.error('AI Assistant API Error:', error);
    return res.status(500).json({ error: error?.message || 'Failed to process AI assistant request.' });
  }
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

// Initialize Google GenAI client lazily or fallback gracefully if key is missing
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error('GEMINI_API_KEY is not defined. Please configure it in Settings > Secrets.');
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });
  }
  return aiClient;
}

// 1. Secure server-side endpoint for Gemini Tutor conversations
app.post('/api/chat', async (req, res) => {
  const { message, history, accent, childName, avatarName } = req.body;

  if (!message) {
    res.status(400).json({ error: 'Message is required' });
    return;
  }

  const normalizedAccent = accent || 'American Standard';
  const nameOfChild = childName || 'Kiddie';
  const nameOfAvatar = avatarName || 'Robô Kiddie';

  // System instructions for the English learning tutor
  const systemPrompt = `You are a friendly, enthusiastic, and supportive English speaking tutor mascot named "${nameOfAvatar}" for a child named "${nameOfChild}".
You must adopt the preferred English speaking accent and personality style: "${normalizedAccent}".
Keep your English replies extremely simple, short (1-2 sentences max), playful, and suitable for a young child learning English as a second language.
Include child-friendly emojis occasionally to keep them engaged.

Your response MUST be a JSON matching the requested schema with:
- "text": your spoken English reply (this is what the child will hear via text-to-speech, so keep it strictly in English, natural, and cheerful).
- "translation": a friendly Portuguese helper translation or contextual hint of your response so the child or their parents can understand you.`;

  try {
    const ai = getAiClient();

    // Reformat history into correct structure for generateContent
    const formattedContents = [];
    if (history && Array.isArray(history)) {
      for (const turn of history) {
        if (turn.parts && Array.isArray(turn.parts)) {
          formattedContents.push({
            role: turn.role,
            parts: turn.parts.map((p: any) => ({ text: p.text || '' }))
          });
        }
      }
    }
    
    // Add current user message
    formattedContents.push({
      role: 'user',
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: formattedContents,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            text: { 
              type: 'STRING', 
              description: 'The English reply to the kid. Must be short, extremely friendly, and in English only.' 
            },
            translation: { 
              type: 'STRING', 
              description: 'The Portuguese translation or prompt hint of the exact English text.' 
            }
          },
          required: ['text', 'translation']
        }
      }
    });

    const resultText = response.text || '';
    const parsed = JSON.parse(resultText);
    res.json(parsed);

  } catch (error: any) {
    console.warn('Gemini API call failed, using high-fidelity local child fallback:', error.message);
    
    // Friendly, robust local fallback if no API key is set up yet
    const queryLower = message.toLowerCase();
    let replyText = `Wow, that's awesome! Let's keep practicing! Do you want to learn animals or colors today?`;
    let replyPt = `Uau, isso é incrível! Vamos continuar praticando! Você quer aprender animais ou cores hoje?`;

    if (queryLower.includes('hello') || queryLower.includes('hi')) {
      replyText = `Hello! How are you today? I am so happy to practice English with you! ✨`;
      replyPt = `Olá! Como você está hoje? Estou tão feliz em praticar inglês com você! ✨`;
    } else if (queryLower.includes('animal') || queryLower.includes('dog') || queryLower.includes('cat')) {
      replyText = `Animals are so cool! My favorite animal is a fluffy kitty cat. What is yours? 🐱`;
      replyPt = `Animais são muito legais! Meu animal favorito é um gatinho fofinho. Qual é o seu? 🐱`;
    } else if (queryLower.includes('color') || queryLower.includes('red') || queryLower.includes('blue')) {
      replyText = `Colors make the world beautiful! Red and blue are super bright. Do you like yellow? 🎨`;
      replyPt = `As cores tornam o mundo lindo! Vermelho e azul são super brilhantes. Você gosta de amarelo? 🎨`;
    } else if (queryLower.includes('game') || queryLower.includes('play')) {
      replyText = `Let's play matching games! You can flip cards in the memory section and win shiny coins! 🧠`;
      replyPt = `Vamos jogar jogos de combinar! Você pode virar cartas na seção de memória e ganhar moedas brilhantes! 🧠`;
    }

    res.json({
      text: replyText,
      translation: `${replyPt} (Nota: Conecte sua GEMINI_API_KEY nos Secrets para conversar de verdade!)`
    });
  }
});

// 2. Setup Dev Server with Vite Middlewares OR serve Static build in production
const isProduction = process.env.NODE_ENV === 'production';
const PORT = 3000;

if (!isProduction) {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa'
  });
  app.use(vite.middlewares);
} else {
  // Production files distribution
  app.use(express.static(path.join(__dirname, 'dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Full-stack Kiddie English server running on http://localhost:${PORT}`);
});

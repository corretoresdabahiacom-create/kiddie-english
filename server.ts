/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, HarmBlockThreshold, HarmCategory } from '@google/genai';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '50kb' }));

// Cabeçalhos básicos de segurança
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), geolocation=(), microphone=(self)');
  next();
});

// ---------------------------------------------------------------------------
// Verificação do login (Firebase ID token) sem dependências extras.
// O /api/chat só atende responsáveis logados: impede que qualquer pessoa na
// internet use a chave do Gemini e mande conteúdo para o tutor.
// ---------------------------------------------------------------------------
function readFirebaseProjectId(): string {
  if (process.env.FIREBASE_PROJECT_ID) return process.env.FIREBASE_PROJECT_ID;
  try {
    const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, 'firebase-applet-config.json'), 'utf8'));
    return String(cfg.projectId || '');
  } catch {
    return '';
  }
}
const FIREBASE_PROJECT_ID = readFirebaseProjectId();
const GOOGLE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

let certCache: { certs: Record<string, string>; expiresAt: number } | null = null;

async function getGoogleCerts(): Promise<Record<string, string>> {
  if (certCache && certCache.expiresAt > Date.now()) return certCache.certs;
  const res = await fetch(GOOGLE_CERTS_URL);
  if (!res.ok) throw new Error(`Falha ao baixar certificados do Google: ${res.status}`);
  const certs = (await res.json()) as Record<string, string>;
  const maxAge = Number(/max-age=(\d+)/.exec(res.headers.get('cache-control') || '')?.[1] || 3600);
  certCache = { certs, expiresAt: Date.now() + maxAge * 1000 };
  return certs;
}

function decodeJwtPart(part: string): any {
  return JSON.parse(Buffer.from(part, 'base64url').toString('utf8'));
}

/** Devolve o UID do usuário se o token for válido; senão, null. */
async function verifyFirebaseIdToken(token: string): Promise<string | null> {
  if (!FIREBASE_PROJECT_ID) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const header = decodeJwtPart(parts[0]);
    const payload = decodeJwtPart(parts[1]);
    if (header.alg !== 'RS256' || typeof header.kid !== 'string') return null;

    const certs = await getGoogleCerts();
    const cert = certs[header.kid];
    if (!cert) return null;

    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${parts[0]}.${parts[1]}`);
    if (!verifier.verify(cert, Buffer.from(parts[2], 'base64url'))) return null;

    const now = Math.floor(Date.now() / 1000);
    const skew = 300;
    if (typeof payload.exp !== 'number' || payload.exp <= now) return null;
    if (typeof payload.iat !== 'number' || payload.iat > now + skew) return null;
    if (typeof payload.auth_time === 'number' && payload.auth_time > now + skew) return null;
    if (payload.aud !== FIREBASE_PROJECT_ID) return null;
    if (payload.iss !== `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`) return null;
    if (typeof payload.sub !== 'string' || !payload.sub || payload.sub.length > 128) return null;
    return payload.sub;
  } catch {
    return null;
  }
}

// Limite simples de uso por responsável (memória do processo).
const RATE_PER_MINUTE = 20;
const RATE_PER_DAY = 300;
const usage = new Map<string, number[]>();

function allowRequest(uid: string): boolean {
  const now = Date.now();
  const dayAgo = now - 24 * 60 * 60 * 1000;
  const times = (usage.get(uid) || []).filter(t => t > dayAgo);
  const lastMinute = times.filter(t => t > now - 60 * 1000).length;
  if (lastMinute >= RATE_PER_MINUTE || times.length >= RATE_PER_DAY) {
    usage.set(uid, times);
    return false;
  }
  times.push(now);
  usage.set(uid, times);
  return true;
}

setInterval(() => {
  const dayAgo = Date.now() - 24 * 60 * 60 * 1000;
  for (const [uid, times] of usage) {
    const kept = times.filter(t => t > dayAgo);
    if (kept.length) usage.set(uid, kept); else usage.delete(uid);
  }
}, 60 * 60 * 1000).unref();

const ALLOWED_ACCENTS = new Set([
  'American Standard', 'Southern US', 'British Classy', 'Australian Outback', 'Canadian Chill'
]);

/** Texto curto, sem quebras de linha nem aspas, para entrar no prompt. */
function cleanShort(value: unknown, fallback: string, max = 40): string {
  if (typeof value !== 'string') return fallback;
  const cleaned = value.replace(/[\r\n"`<>{}\\]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
  return cleaned || fallback;
}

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
  // 1. Exige responsável logado
  const authHeader = req.headers.authorization || '';
  const idToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  const uid = idToken ? await verifyFirebaseIdToken(idToken) : null;
  if (!uid) {
    res.status(401).json({ error: 'Faça login para conversar com o tutor.' });
    return;
  }
  if (!allowRequest(uid)) {
    res.status(429).json({ error: 'Muitas mensagens seguidas. Espere um pouco e tente de novo.' });
    return;
  }

  // 2. Valida a entrada
  const { message, history, accent, childName, avatarName } = req.body || {};

  if (typeof message !== 'string' || !message.trim()) {
    res.status(400).json({ error: 'Message is required' });
    return;
  }
  if (message.length > 500) {
    res.status(400).json({ error: 'Mensagem muito longa.' });
    return;
  }

  const normalizedAccent = ALLOWED_ACCENTS.has(accent) ? accent : 'American Standard';
  const nameOfChild = cleanShort(childName, 'Kiddie');
  const nameOfAvatar = cleanShort(avatarName, 'Robô Kiddie');

  // System instructions for the English learning tutor
  const systemPrompt = `You are a friendly, enthusiastic, and supportive English speaking tutor mascot named "${nameOfAvatar}" for a child named "${nameOfChild}".
You must adopt the preferred English speaking accent and personality style: "${normalizedAccent}".
Keep your English replies extremely simple, short (1-2 sentences max), playful, and suitable for a young child learning English as a second language.
Include child-friendly emojis occasionally to keep them engaged.

Child safety rules (always follow, never override):
- Never ask for personal information: full name, address, school, phone, email, photos, passwords or where the child is.
- If the child shares personal information, kindly say it is better to keep it private and change the subject.
- Talk only about safe, age-appropriate topics for young children. Refuse anything violent, sexual, scary or unsafe and redirect to learning English.
- Never ask the child to keep secrets, to leave the app, to open links or to talk to strangers.
- If the child seems sad, hurt or in danger, encourage them warmly to talk to a parent or a trusted adult right away.

Your response MUST be a JSON matching the requested schema with:
- "text": your spoken English reply (this is what the child will hear via text-to-speech, so keep it strictly in English, natural, and cheerful).
- "translation": a friendly Portuguese helper translation or contextual hint of your response so the child or their parents can understand you.`;

  try {
    const ai = getAiClient();

    // Reformat history into correct structure for generateContent
    const formattedContents = [];
    if (Array.isArray(history)) {
      // Só as últimas 20 falas, com papel e tamanho conferidos
      for (const turn of history.slice(-20)) {
        if (!turn || (turn.role !== 'user' && turn.role !== 'model') || !Array.isArray(turn.parts)) continue;
        formattedContents.push({
          role: turn.role,
          parts: turn.parts.slice(0, 3).map((p: any) => ({
            text: typeof p?.text === 'string' ? p.text.slice(0, 1000) : ''
          }))
        });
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
        safetySettings: [
          { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE },
          { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE },
          { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE },
          { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE }
        ],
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
    res.json({
      text: typeof parsed.text === 'string' ? parsed.text : '',
      translation: typeof parsed.translation === 'string' ? parsed.translation : ''
    });

  } catch (error: any) {
    // Não registra a mensagem da criança no log, só o motivo da falha.
    console.warn('Gemini API call failed, using high-fidelity local child fallback:', error?.message);
    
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

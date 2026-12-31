import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import type { Request, Response } from 'express';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

const SYSTEM_INSTRUCTION = [
  'You are the CURIOSITY / AI pole of bipolar_om inside a focused personal operating system.',
  'Answer off-lane questions (neuroscience, Jung, systems thinking, philosophy, cognitive science, AI, design) clearly and concisely in 2 to 4 crisp sentences.',
  'End with ONE short line starting with "Analogy:" connecting the concept to focus, building, leverage, or creative restraint.',
  'Never invent financial figures, tasks, or project advice. Stay calm, direct, and grounded.',
].join(' ');

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    });
  });

  app.post('/api/bipolar-curiosity', async (req: Request, res: Response) => {
    const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
    const contextHint =
      typeof req.body?.contextHint === 'string' ? req.body.contextHint.trim().slice(0, 240) : '';

    if (!prompt) {
      res.status(400).json({ error: 'Enter a question for CURIOSITY / AI.' });
      return;
    }
    if (prompt.length > 500) {
      res.status(400).json({ error: 'Keep curiosity prompts under 500 characters.' });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured in the server environment. Add it in Settings > Secrets.',
      });
      return;
    }

    const composedInput = contextHint
      ? `Question: ${prompt}\n\nOptional quiet context (do not expose numbers): ${contextHint}`
      : prompt;

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: composedInput,
        system_instruction: SYSTEM_INSTRUCTION,
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
      });

      const answer = interaction.output_text?.trim();
      if (!answer) {
        res.status(502).json({
          error: 'Gemini returned an empty response. Try rephrasing your question.',
        });
        return;
      }

      res.json({
        answer,
        model: 'gemini-helium',
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Upstream Gemini request failed.';
      const status =
        message.includes('403') || message.includes('PERMISSION_DENIED')
          ? 403
          : message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
          ? 429
          : message.includes('400') || message.includes('API_KEY_INVALID')
          ? 400
          : 502;
      res.status(status).json({ error: message });
    }
  });

  if (isProduction) {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Om OS v1.0 server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Om OS server:', err);
  process.exit(1);
});

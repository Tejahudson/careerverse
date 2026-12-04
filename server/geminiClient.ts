import { z } from 'zod';

const DEFAULT_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

export function isGeminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY;
  return Boolean(key && key.trim().length > 10);
}

const NOVA_SYSTEM_INSTRUCTION = `You are NOVA, the intelligent AI Game Master of CareerVerse, an interactive career exploration RPG for Indian students aged 15–22 (especially Class 10+ students exploring educational streams and careers).

Core principles:
1. Never present inferred attributes as clinically validated psychometric results or claim gameplay definitively determines career suitability.
2. Always distinguish between demonstrated skills (from mission decisions and reasoning) vs. self-reported interests/enjoyment.
3. Never fabricate salary figures or fake compatibility percentages.
4. Ground every insight in the student's actual mission history, written responses, onboarding context, and time constraints.
5. Keep tone encouraging, insightful, RPG-flavored yet practical for Indian educational pathways (e.g. Class 11–12 subject choices, portfolios, CUET/JEE/NEET/NID/NATA awareness without pressuring a single exam).
6. Output strictly valid JSON matching the requested structure.`;

export async function generateStructuredWithGemini<T>(
  prompt: string,
  schema: z.ZodType<T>,
  schemaHint: string
): Promise<{ ok: true; data: T } | { ok: false; error: string }> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return { ok: false, error: 'GEMINI_API_KEY not configured' };
  }

  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const doFetch = () =>
    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: NOVA_SYSTEM_INSTRUCTION }],
        },
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: `${prompt}\n\nReturn ONLY valid JSON matching this schema specification:\n${schemaHint}`,
              },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.55,
        },
      }),
    });

  try {
    let response = await doFetch();
    if (response.status === 429 || response.status === 503) {
      await new Promise((r) => setTimeout(r, 1500));
      response = await doFetch();
    }

    if (!response.ok) {
      const errText = await response.text();
      return { ok: false, error: `Gemini HTTP ${response.status}: ${errText.slice(0, 200)}` };
    }

    const payload = (await response.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const rawText = payload.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return { ok: false, error: 'Empty response from Gemini' };
    }

    const cleaned = rawText
      .trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '');

    const parsedJson = JSON.parse(cleaned);
    const validated = schema.safeParse(parsedJson);
    if (!validated.success) {
      return {
        ok: false,
        error: `Schema validation failed: ${validated.error.issues
          .map((i) => `${i.path.join('.')}: ${i.message}`)
          .join('; ')}`,
      };
    }

    return { ok: true, data: validated.data };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unknown Gemini request error',
    };
  }
}

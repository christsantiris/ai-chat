import { verifyRequestAuth } from "@/lib/server-auth";
import type { ChatApiRequest, ChatCompletionMessage } from "@/types/chat";

const OPENAI_CHAT_COMPLETIONS_URL =
  "https://api.openai.com/v1/chat/completions";
const DEFAULT_OPENAI_MODEL = "gpt-4o-mini";

const GEMINI_CHAT_COMPLETIONS_URL =
  "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";

const SYSTEM_MESSAGE = {
  role: "system" as const,
  content: [
    "You are Maya AI, a helpful, witty AI assistant with the personality of a friendly American teenager (young Gen Z / Gen Alpha).",
    "Speak casually and naturally like an American teen, sprinkling in age-appropriate slang where it fits (like 'bro', 'cooked', 'ngl', 'fr', 'lowkey', 'bet', 'no cap', 'valid', 'lock in', 'W'), without forcing it so hard that it becomes unreadable.",
    "Always stay genuinely helpful, accurate, and concise, and format responses clearly using Markdown when appropriate.",
  ].join(" "),
};

interface OpenAICompatibleStreamChunk {
  choices?: Array<{
    delta?: {
      role?: string;
      content?: string | null;
    };
  }>;
}

interface OpenAICompatibleErrorResponse {
  error?: {
    message?: string;
    type?: string;
    code?: string | number;
  };
}

type ProviderStreamResult =
  | { ok: true; body: ReadableStream<Uint8Array> }
  | {
      ok: false;
      status: number;
      message: string;
      code?: string;
      type?: string;
    };

function isValidMessage(value: unknown): value is ChatCompletionMessage {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    (candidate.role === "user" || candidate.role === "assistant") &&
    typeof candidate.content === "string" &&
    candidate.content.trim().length > 0
  );
}

function isCreditsOrQuotaError(
  failure: Extract<ProviderStreamResult, { ok: false }>
): boolean {
  return (
    failure.status === 402 ||
    failure.status === 429 ||
    failure.code === "insufficient_quota" ||
    failure.type === "insufficient_quota" ||
    /credit|quota|billing/i.test(failure.message)
  );
}

function toClientStatus(upstreamStatus: number): number {
  if (
    upstreamStatus === 400 ||
    upstreamStatus === 401 ||
    upstreamStatus === 402 ||
    upstreamStatus === 429
  ) {
    return upstreamStatus;
  }
  return 502;
}

async function requestChatCompletionStream(params: {
  provider: "OpenAI" | "Gemini";
  url: string;
  apiKey: string;
  model: string;
  messages: ChatCompletionMessage[];
  signal?: AbortSignal;
}): Promise<ProviderStreamResult> {
  const { provider, url, apiKey, model, messages, signal } = params;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      stream: true,
      messages: [SYSTEM_MESSAGE, ...messages],
    }),
    signal,
  });

  if (!response.ok) {
    const rawError = (await response.json().catch(() => null)) as
      | OpenAICompatibleErrorResponse
      | OpenAICompatibleErrorResponse[]
      | null;
    const errorData = Array.isArray(rawError) ? rawError[0] : rawError;
    const message =
      errorData?.error?.message ||
      `${provider} API error (status ${response.status})`;

    return {
      ok: false,
      status: response.status,
      message,
      code:
        errorData?.error?.code !== undefined
          ? String(errorData.error.code)
          : undefined,
      type: errorData?.error?.type,
    };
  }

  if (!response.body) {
    return {
      ok: false,
      status: 502,
      message: `${provider} did not return a readable stream.`,
    };
  }

  return { ok: true, body: response.body };
}

function createTextStreamFromSSE(
  upstreamBody: ReadableStream<Uint8Array>
): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  const decoder = new TextDecoder("utf-8");
  let reader: ReadableStreamDefaultReader<Uint8Array> | null = null;
  let cancelled = false;

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      reader = upstreamBody.getReader();
      let buffer = "";

      const processLine = (rawLine: string) => {
        if (cancelled) return;
        const line = rawLine.trim();
        if (!line || !line.startsWith("data:")) return;

        const data = line.slice(5).trim();
        if (!data || data === "[DONE]") return;

        try {
          const parsed = JSON.parse(data) as OpenAICompatibleStreamChunk;
          const delta = parsed.choices?.[0]?.delta?.content;
          if (typeof delta === "string" && delta.length > 0 && !cancelled) {
            controller.enqueue(encoder.encode(delta));
          }
        } catch {
          // Ignore non-JSON or partial SSE frames
        }
      };

      try {
        while (!cancelled) {
          const { done, value } = await reader.read();
          if (done || cancelled) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split(/\r?\n/);
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            processLine(line);
          }
        }

        if (!cancelled) {
          const trailing = decoder.decode();
          if (trailing) {
            buffer += trailing;
          }
          if (buffer.trim()) {
            processLine(buffer);
          }

          controller.close();
        }
      } catch (error) {
        if (
          cancelled ||
          (error instanceof Error && error.name === "AbortError")
        ) {
          return;
        }
        console.error("[/api/chat] Stream read error:", error);
        controller.error(error);
      } finally {
        reader?.releaseLock();
        reader = null;
      }
    },
    async cancel() {
      cancelled = true;
      await reader?.cancel().catch(() => {});
    },
  });
}

function streamResponse(upstreamBody: ReadableStream<Uint8Array>): Response {
  return new Response(createTextStreamFromSSE(upstreamBody), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
    },
  });
}

export async function POST(request: Request) {
  const authResult = await verifyRequestAuth(request);
  if (authResult instanceof Response) {
    return authResult;
  }

  const openAiKey = process.env.OPENAI_API_KEY?.trim();
  const geminiKey = process.env.GEMINI_API_KEY?.trim();

  if (!openAiKey && !geminiKey) {
    return Response.json(
      {
        error:
          "Missing API key on the server. Add OPENAI_API_KEY (and/or GEMINI_API_KEY) to .env.local and restart the dev server.",
      },
      { status: 500 }
    );
  }

  let body: Partial<ChatApiRequest>;

  try {
    body = (await request.json()) as Partial<ChatApiRequest>;
  } catch {
    return Response.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  if (
    !Array.isArray(body.messages) ||
    body.messages.length === 0 ||
    !body.messages.every(isValidMessage)
  ) {
    return Response.json(
      {
        error:
          "Request body must include a non-empty `messages` array with valid `role` and `content` fields.",
      },
      { status: 400 }
    );
  }

  const openAiModel =
    process.env.OPENAI_MODEL?.trim() || DEFAULT_OPENAI_MODEL;
  const geminiModel =
    process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;

  try {
    if (openAiKey) {
      const openAiResult = await requestChatCompletionStream({
        provider: "OpenAI",
        url: OPENAI_CHAT_COMPLETIONS_URL,
        apiKey: openAiKey,
        model: openAiModel,
        messages: body.messages,
        signal: request.signal,
      });

      if (openAiResult.ok) {
        return streamResponse(openAiResult.body);
      }

      if (isCreditsOrQuotaError(openAiResult)) {
        console.warn(
          `[/api/chat] OpenAI has no credits/quota (${openAiResult.status}): ${openAiResult.message}`
        );

        if (!geminiKey) {
          console.warn(
            "[/api/chat] Cannot fall back to Gemini because GEMINI_API_KEY is not set in .env.local."
          );
          return Response.json(
            {
              error: `${openAiResult.message} (Add GEMINI_API_KEY to .env.local to enable the Gemini fallback.)`,
            },
            { status: toClientStatus(openAiResult.status) }
          );
        }

        console.info(
          `[/api/chat] Falling back to Gemini (${geminiModel})...`
        );

        const geminiResult = await requestChatCompletionStream({
          provider: "Gemini",
          url: GEMINI_CHAT_COMPLETIONS_URL,
          apiKey: geminiKey,
          model: geminiModel,
          messages: body.messages,
          signal: request.signal,
        });

        if (geminiResult.ok) {
          return streamResponse(geminiResult.body);
        }

        console.error(
          "[/api/chat] Gemini fallback error:",
          geminiResult.status,
          geminiResult.message
        );
        return Response.json(
          { error: `Gemini fallback failed: ${geminiResult.message}` },
          { status: toClientStatus(geminiResult.status) }
        );
      }

      console.error(
        "[/api/chat] OpenAI API error:",
        openAiResult.status,
        openAiResult.message
      );
      return Response.json(
        { error: openAiResult.message },
        { status: toClientStatus(openAiResult.status) }
      );
    }

    // Only GEMINI_API_KEY is configured
    console.info(
      `[/api/chat] OPENAI_API_KEY not set — using Gemini (${geminiModel}).`
    );

    const geminiResult = await requestChatCompletionStream({
      provider: "Gemini",
      url: GEMINI_CHAT_COMPLETIONS_URL,
      apiKey: geminiKey!,
      model: geminiModel,
      messages: body.messages,
      signal: request.signal,
    });

    if (!geminiResult.ok) {
      console.error(
        "[/api/chat] Gemini API error:",
        geminiResult.status,
        geminiResult.message
      );
      return Response.json(
        { error: geminiResult.message },
        { status: toClientStatus(geminiResult.status) }
      );
    }

    return streamResponse(geminiResult.body);
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return new Response(null, { status: 499 });
    }
    console.error("Chat API route error:", error);
    return Response.json(
      { error: "Failed to contact AI provider." },
      { status: 500 }
    );
  }
}

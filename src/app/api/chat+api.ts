import type {
  ChatApiRequest,
  ChatApiResponse,
  ChatCompletionMessage,
} from "@/types/chat";

const OPENAI_CHAT_COMPLETIONS_URL =
  "https://api.openai.com/v1/chat/completions";
const DEFAULT_OPENAI_MODEL = "gpt-4o-mini";

const GEMINI_CHAT_COMPLETIONS_URL =
  "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";

const SYSTEM_MESSAGE = {
  role: "system" as const,
  content:
    "You are Maya AI, a helpful and concise AI assistant. Format responses clearly using Markdown when appropriate.",
};

interface OpenAICompatibleResponse {
  choices?: Array<{
    message?: {
      role?: string;
      content?: string | null;
    };
  }>;
}

interface OpenAICompatibleErrorResponse {
  error?: {
    message?: string;
    type?: string;
    code?: string;
  };
}

type ProviderResult =
  | { ok: true; content: string }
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
  failure: Extract<ProviderResult, { ok: false }>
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

async function requestChatCompletion(params: {
  provider: "OpenAI" | "Gemini";
  url: string;
  apiKey: string;
  model: string;
  messages: ChatCompletionMessage[];
}): Promise<ProviderResult> {
  const { provider, url, apiKey, model, messages } = params;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [SYSTEM_MESSAGE, ...messages],
    }),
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

  const data = (await response.json()) as OpenAICompatibleResponse;
  const content = data.choices?.[0]?.message?.content?.trim();

  if (!content) {
    return {
      ok: false,
      status: 502,
      message: `${provider} returned an empty response.`,
    };
  }

  return { ok: true, content };
}

export async function POST(request: Request) {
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
      const openAiResult = await requestChatCompletion({
        provider: "OpenAI",
        url: OPENAI_CHAT_COMPLETIONS_URL,
        apiKey: openAiKey,
        model: openAiModel,
        messages: body.messages,
      });

      if (openAiResult.ok) {
        const payload: ChatApiResponse = {
          message: {
            role: "assistant",
            content: openAiResult.content,
          },
        };
        return Response.json(payload, { status: 200 });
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

        const geminiResult = await requestChatCompletion({
          provider: "Gemini",
          url: GEMINI_CHAT_COMPLETIONS_URL,
          apiKey: geminiKey,
          model: geminiModel,
          messages: body.messages,
        });

        if (geminiResult.ok) {
          const payload: ChatApiResponse = {
            message: {
              role: "assistant",
              content: geminiResult.content,
            },
          };
          return Response.json(payload, { status: 200 });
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

    const geminiResult = await requestChatCompletion({
      provider: "Gemini",
      url: GEMINI_CHAT_COMPLETIONS_URL,
      apiKey: geminiKey!,
      model: geminiModel,
      messages: body.messages,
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

    const payload: ChatApiResponse = {
      message: {
        role: "assistant",
        content: geminiResult.content,
      },
    };

    return Response.json(payload, { status: 200 });
  } catch (error) {
    console.error("Chat API route error:", error);
    return Response.json(
      { error: "Failed to contact AI provider." },
      { status: 500 }
    );
  }
}

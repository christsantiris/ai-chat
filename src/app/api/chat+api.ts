import type {
  ChatApiRequest,
  ChatApiResponse,
  ChatCompletionMessage,
} from "@/types/chat";

const OPENAI_CHAT_COMPLETIONS_URL =
  "https://api.openai.com/v1/chat/completions";
const DEFAULT_OPENAI_MODEL = "gpt-4o-mini";

const SYSTEM_MESSAGE = {
  role: "system" as const,
  content:
    "You are ChatAI, a helpful and concise AI assistant. Format responses clearly using Markdown when appropriate.",
};

interface OpenAIChatCompletionResponse {
  choices?: Array<{
    message?: {
      role?: string;
      content?: string | null;
    };
  }>;
}

interface OpenAIErrorResponse {
  error?: {
    message?: string;
    type?: string;
    code?: string;
  };
}

function isValidMessage(value: unknown): value is ChatCompletionMessage {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    (candidate.role === "user" || candidate.role === "assistant") &&
    typeof candidate.content === "string" &&
    candidate.content.trim().length > 0
  );
}

export async function POST(request: Request) {
  const apiKey = process.env.OPENAI_API_KEY?.trim();

  if (!apiKey) {
    return Response.json(
      {
        error:
          "Missing OPENAI_API_KEY on the server. Add OPENAI_API_KEY to .env.local and restart the dev server.",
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

  const model = process.env.OPENAI_MODEL?.trim() || DEFAULT_OPENAI_MODEL;

  try {
    const openAiResponse = await fetch(OPENAI_CHAT_COMPLETIONS_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [SYSTEM_MESSAGE, ...body.messages],
      }),
    });

    if (!openAiResponse.ok) {
      const errorData = (await openAiResponse
        .json()
        .catch(() => null)) as OpenAIErrorResponse | null;
      const upstreamMessage =
        errorData?.error?.message ||
        `OpenAI API error (status ${openAiResponse.status})`;

      console.error("OpenAI API error:", openAiResponse.status, upstreamMessage);

      const status =
        openAiResponse.status === 400 ||
        openAiResponse.status === 401 ||
        openAiResponse.status === 429
          ? openAiResponse.status
          : 502;

      return Response.json({ error: upstreamMessage }, { status });
    }

    const data = (await openAiResponse.json()) as OpenAIChatCompletionResponse;
    const content = data.choices?.[0]?.message?.content?.trim();

    if (!content) {
      return Response.json(
        { error: "OpenAI returned an empty response." },
        { status: 502 }
      );
    }

    const payload: ChatApiResponse = {
      message: {
        role: "assistant",
        content,
      },
    };

    return Response.json(payload, { status: 200 });
  } catch (error) {
    console.error("Chat API route error:", error);
    return Response.json(
      { error: "Failed to contact OpenAI API." },
      { status: 500 }
    );
  }
}

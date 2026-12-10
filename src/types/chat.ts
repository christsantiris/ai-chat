export type MessageRole = "user" | "assistant";

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  createdAt: string;
}

export interface Chat {
  id: string;
  name: string;
  createdAt: string;
  messages: Message[];
}

export interface ChatCompletionMessage {
  role: MessageRole;
  content: string;
}

export interface ChatApiRequest {
  messages: ChatCompletionMessage[];
}

export interface ChatApiResponse {
  message: ChatCompletionMessage;
}

import * as Crypto from "expo-crypto";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { kvStorage } from "@/lib/kv-storage";
import type { Chat, Message, MessageRole } from "@/types/chat";

function deriveChatName(firstMessage: string): string {
  const normalized = firstMessage.replace(/\s+/g, " ").trim();
  if (!normalized) return "New Chat";
  return normalized.length > 48 ? `${normalized.slice(0, 48)}…` : normalized;
}

interface ChatStoreState {
  chats: Chat[];
  createChat: (firstMessageContent: string) => { chat: Chat; message: Message };
  addMessage: (chatId: string, role: MessageRole, content: string) => Message;
  updateMessageContent: (
    chatId: string,
    messageId: string,
    content: string
  ) => void;
  appendMessageContent: (
    chatId: string,
    messageId: string,
    delta: string
  ) => void;
  removeMessage: (chatId: string, messageId: string) => void;
  deleteChat: (chatId: string) => void;
}

export const useChatStore = create<ChatStoreState>()(
  persist(
    (set) => ({
      chats: [],

      createChat: (firstMessageContent) => {
        const now = new Date().toISOString();
        const message: Message = {
          id: Crypto.randomUUID(),
          role: "user",
          content: firstMessageContent,
          createdAt: now,
        };
        const chat: Chat = {
          id: Crypto.randomUUID(),
          name: deriveChatName(firstMessageContent),
          createdAt: now,
          messages: [message],
        };

        set((state) => ({
          chats: [chat, ...state.chats],
        }));

        return { chat, message };
      },

      addMessage: (chatId, role, content) => {
        const message: Message = {
          id: Crypto.randomUUID(),
          role,
          content,
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          chats: state.chats.map((chat) =>
            chat.id === chatId
              ? { ...chat, messages: [...chat.messages, message] }
              : chat
          ),
        }));

        return message;
      },

      updateMessageContent: (chatId, messageId, content) => {
        set((state) => ({
          chats: state.chats.map((chat) =>
            chat.id === chatId
              ? {
                  ...chat,
                  messages: chat.messages.map((msg) =>
                    msg.id === messageId ? { ...msg, content } : msg
                  ),
                }
              : chat
          ),
        }));
      },

      appendMessageContent: (chatId, messageId, delta) => {
        set((state) => ({
          chats: state.chats.map((chat) =>
            chat.id === chatId
              ? {
                  ...chat,
                  messages: chat.messages.map((msg) =>
                    msg.id === messageId
                      ? { ...msg, content: msg.content + delta }
                      : msg
                  ),
                }
              : chat
          ),
        }));
      },

      removeMessage: (chatId, messageId) => {
        set((state) => ({
          chats: state.chats.map((chat) =>
            chat.id === chatId
              ? {
                  ...chat,
                  messages: chat.messages.filter((msg) => msg.id !== messageId),
                }
              : chat
          ),
        }));
      },

      deleteChat: (chatId) => {
        set((state) => ({
          chats: state.chats.filter((chat) => chat.id !== chatId),
        }));
      },
    }),
    {
      name: "chat-storage",
      storage: createJSONStorage(() => kvStorage),
    }
  )
);

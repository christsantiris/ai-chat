import { useAuth } from "@clerk/expo";
import { fetch } from "expo/fetch";
import { router, useLocalSearchParams, useNavigation } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { MessageInput } from "@/components/chat/message-input";
import { MessageList } from "@/components/chat/message-list";
import { apiUrl } from "@/lib/api";
import { useChatStore } from "@/store/chat-store";
import type { ChatApiRequest, ChatCompletionMessage } from "@/types/chat";

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const navigation = useNavigation();
  const { getToken } = useAuth();

  const chat = useChatStore((state) =>
    id && id !== "new" ? state.chats.find((c) => c.id === id) : undefined
  );
  const createChat = useChatStore((state) => state.createChat);
  const addMessage = useChatStore((state) => state.addMessage);

  const [streamingChatId, setStreamingChatId] = useState<string | null>(null);
  const [waitingChatId, setWaitingChatId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isStreaming = Boolean(chat && streamingChatId === chat.id);
  const isWaitingForFirstChunk = Boolean(chat && waitingChatId === chat.id);

  useEffect(() => {
    navigation.setOptions({
      title: chat?.name ?? "New Chat",
    });
  }, [navigation, chat?.name]);

  useEffect(() => {
    setErrorMessage(null);
  }, [id]);

  const handleSend = async (content: string) => {
    if (isStreaming) return;

    setErrorMessage(null);

    let targetChatId: string;
    let requestMessages: ChatCompletionMessage[];

    if (!chat) {
      const { chat: newChat } = createChat(content);
      targetChatId = newChat.id;
      requestMessages = newChat.messages.map((message) => ({
        role: message.role,
        content: message.content,
      }));
      router.replace({
        pathname: "/chat/[id]",
        params: { id: newChat.id },
      });
    } else {
      const userMessage = addMessage(chat.id, "user", content);
      targetChatId = chat.id;
      requestMessages = [...chat.messages, userMessage].map((message) => ({
        role: message.role,
        content: message.content,
      }));
    }

    setStreamingChatId(targetChatId);
    setWaitingChatId(targetChatId);

    try {
      const token = await getToken();
      if (!token) {
        throw new Error("You must be signed in to send a message.");
      }

      const payload: ChatApiRequest = { messages: requestMessages };
      const response = await fetch(apiUrl("/api/chat"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorBody = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(
          errorBody?.error || `Request failed with status ${response.status}`
        );
      }

      let assistantMessageId: string | null = null;

      const appendChunk = (chunkText: string) => {
        if (!chunkText) return;

        if (!assistantMessageId) {
          const assistantMessage = useChatStore
            .getState()
            .addMessage(targetChatId, "assistant", chunkText);
          assistantMessageId = assistantMessage.id;
          setWaitingChatId((current) =>
            current === targetChatId ? null : current
          );
          return;
        }

        useChatStore
          .getState()
          .appendMessageContent(targetChatId, assistantMessageId, chunkText);
      };

      if (response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder("utf-8");

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            if (value) {
              appendChunk(decoder.decode(value, { stream: true }));
            }
          }

          const trailing = decoder.decode();
          if (trailing) {
            appendChunk(trailing);
          }
        } finally {
          reader.releaseLock();
        }
      } else {
        const fullText = await response.text();
        if (fullText) {
          appendChunk(fullText);
        }
      }

      if (!assistantMessageId) {
        throw new Error("API returned an empty assistant message.");
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong while contacting /api/chat.";
      setErrorMessage(message);
    } finally {
      setStreamingChatId((current) =>
        current === targetChatId ? null : current
      );
      setWaitingChatId((current) =>
        current === targetChatId ? null : current
      );
    }
  };

  return (
    <View style={styles.container}>
      <MessageList
        messages={chat?.messages ?? []}
        isLoading={isWaitingForFirstChunk}
      />
      {errorMessage ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{errorMessage}</Text>
          <Pressable
            onPress={() => setErrorMessage(null)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Dismiss error"
          >
            <Text style={styles.errorDismiss}>Dismiss</Text>
          </Pressable>
        </View>
      ) : null}
      <MessageInput onSend={handleSend} disabled={isStreaming} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  errorBanner: {
    width: "100%",
    maxWidth: 736,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginHorizontal: 16,
    marginBottom: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: "#fef2f2",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#fecaca",
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    color: "#991b1b",
  },
  errorDismiss: {
    fontSize: 13,
    fontWeight: "600",
    color: "#991b1b",
  },
});

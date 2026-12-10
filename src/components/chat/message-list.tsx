import { useEffect, useRef } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { MessageListItem } from "@/components/chat/message-list-item";
import type { Message } from "@/types/chat";

export interface MessageListProps {
  messages: Message[];
  isLoading?: boolean;
  streamingMessageId?: string | null;
  onRegenerate?: () => void;
}

export function MessageList({
  messages,
  isLoading = false,
  streamingMessageId = null,
  onRegenerate,
}: MessageListProps) {
  const listRef = useRef<FlatList<Message>>(null);
  const lastMessageContent = messages[messages.length - 1]?.content;

  useEffect(() => {
    if (messages.length > 0) {
      const timeout = setTimeout(() => {
        listRef.current?.scrollToEnd({ animated: true });
      }, 50);
      return () => clearTimeout(timeout);
    }
  }, [messages.length, lastMessageContent, isLoading]);

  if (messages.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>How can I help you today?</Text>
        <Text style={styles.emptySubtitle}>
          Send a message below to start a new conversation.
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      ref={listRef}
      data={messages}
      keyExtractor={(item) => item.id}
      renderItem={({ item, index }) => (
        <MessageListItem
          message={item}
          isStreaming={
            streamingMessageId !== null && item.id === streamingMessageId
          }
          isLastAssistant={
            item.role === "assistant" &&
            index === messages.length - 1 &&
            !isLoading &&
            streamingMessageId === null
          }
          onRegenerate={onRegenerate}
        />
      )}
      ListFooterComponent={
        isLoading ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator size="small" color="#6b7280" />
            <Text style={styles.loadingText}>Thinking...</Text>
          </View>
        ) : undefined
      }
      style={styles.list}
      contentContainerStyle={styles.contentContainer}
      keyboardDismissMode="interactive"
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
    width: "100%",
  },
  contentContainer: {
    width: "100%",
    maxWidth: 768,
    alignSelf: "center",
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 20,
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 10,
  },
  loadingText: {
    fontSize: 15,
    color: "#6b7280",
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#111827",
    textAlign: "center",
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    color: "#6b7280",
    textAlign: "center",
  },
});

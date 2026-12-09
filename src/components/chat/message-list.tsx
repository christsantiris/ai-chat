import { useEffect, useRef } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";

import { MessageListItem } from "@/components/chat/message-list-item";
import type { Message } from "@/types/chat";

export const DUMMY_MESSAGES: Message[] = [
  {
    id: "dummy-1",
    role: "user",
    content: "Hey! What can you help me build today?",
    createdAt: "2026-12-09T12:00:00.000Z",
  },
  {
    id: "dummy-2",
    role: "assistant",
    content:
      "I can help you brainstorm ideas, write and debug code, summarize notes, or draft messages. Ask me anything to get started!",
    createdAt: "2026-12-09T12:00:02.000Z",
  },
  {
    id: "dummy-3",
    role: "user",
    content: "Give me 3 quick tips for writing clean React Native components.",
    createdAt: "2026-12-09T12:01:00.000Z",
  },
  {
    id: "dummy-4",
    role: "assistant",
    content:
      "1. Keep screens thin and move reusable UI into focused components.\n2. Use typed props and keep local state close to where it's needed.\n3. Test keyboard handling and layout on both iOS and Web early.",
    createdAt: "2026-12-09T12:01:03.000Z",
  },
];

export interface MessageListProps {
  messages?: Message[];
}

export function MessageList({ messages = DUMMY_MESSAGES }: MessageListProps) {
  const listRef = useRef<FlatList<Message>>(null);

  useEffect(() => {
    if (messages.length > 0) {
      const timeout = setTimeout(() => {
        listRef.current?.scrollToEnd({ animated: true });
      }, 50);
      return () => clearTimeout(timeout);
    }
  }, [messages.length, messages[messages.length - 1]?.content]);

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
      renderItem={({ item }) => <MessageListItem message={item} />}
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

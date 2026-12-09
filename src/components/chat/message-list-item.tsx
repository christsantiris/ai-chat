import { StyleSheet, Text, View } from "react-native";

import type { Message } from "@/types/chat";

export interface MessageListItemProps {
  message: Message;
}

export function MessageListItem({ message }: MessageListItemProps) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <View style={styles.userRow}>
        <View style={styles.userBubble}>
          <Text style={styles.userText}>{message.content}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.assistantRow}>
      <Text style={styles.assistantText}>{message.content}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  userRow: {
    width: "100%",
    alignItems: "flex-end",
    marginVertical: 6,
  },
  userBubble: {
    maxWidth: "82%",
    backgroundColor: "#f3f4f6",
    borderRadius: 20,
    borderBottomRightRadius: 6,
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  userText: {
    fontSize: 16,
    lineHeight: 23,
    color: "#111827",
  },
  assistantRow: {
    width: "100%",
    marginVertical: 8,
    paddingVertical: 2,
  },
  assistantText: {
    fontSize: 16,
    lineHeight: 24,
    color: "#111827",
  },
});

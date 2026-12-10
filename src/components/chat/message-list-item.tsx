import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { MarkdownContent } from "@/components/chat/markdown-content";
import type { Message } from "@/types/chat";

export interface MessageListItemProps {
  message: Message;
  isStreaming?: boolean;
  isLastAssistant?: boolean;
  onRegenerate?: () => void;
}

export function MessageListItem({
  message,
  isStreaming = false,
  isLastAssistant = false,
  onRegenerate,
}: MessageListItemProps) {
  const isUser = message.role === "user";
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  if (isUser) {
    return (
      <View style={styles.userRow}>
        <View style={styles.userBubble}>
          <Text style={styles.userText}>{message.content}</Text>
        </View>
      </View>
    );
  }

  const handleCopy = async () => {
    try {
      await Clipboard.setStringAsync(message.content);
      setCopied(true);
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = setTimeout(() => {
        setCopied(false);
      }, 1600);
    } catch (error) {
      console.warn("Failed to copy message:", error);
    }
  };

  const showActions = !isStreaming && message.content.trim().length > 0;

  return (
    <View style={styles.assistantRow}>
      <MarkdownContent content={message.content} />
      {showActions ? (
        <View style={styles.actionsRow}>
          <Pressable
            onPress={handleCopy}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel={copied ? "Copied message" : "Copy message"}
            style={({ pressed }) => [
              styles.actionButton,
              pressed && styles.actionButtonPressed,
            ]}
          >
            <Ionicons
              name={copied ? "checkmark" : "copy-outline"}
              size={14}
              color={copied ? "#16a34a" : "#6b7280"}
            />
            <Text style={[styles.actionLabel, copied && styles.copiedLabel]}>
              {copied ? "Copied" : "Copy"}
            </Text>
          </Pressable>

          {isLastAssistant && onRegenerate ? (
            <Pressable
              onPress={onRegenerate}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel="Regenerate response"
              style={({ pressed }) => [
                styles.actionButton,
                pressed && styles.actionButtonPressed,
              ]}
            >
              <Ionicons name="refresh-outline" size={14} color="#6b7280" />
              <Text style={styles.actionLabel}>Regenerate</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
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
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 4,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 6,
    borderRadius: 6,
  },
  actionButtonPressed: {
    backgroundColor: "#f3f4f6",
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: "500",
    color: "#6b7280",
  },
  copiedLabel: {
    color: "#16a34a",
  },
});

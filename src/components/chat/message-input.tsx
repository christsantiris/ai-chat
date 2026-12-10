import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  TextInputKeyPressEvent,
  View,
} from "react-native";
import { KeyboardStickyView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export interface MessageInputProps {
  onSend?: (message: string) => void;
  onStop?: () => void;
  isStreaming?: boolean;
  disabled?: boolean;
}

export function MessageInput({
  onSend,
  onStop,
  isStreaming = false,
  disabled = false,
}: MessageInputProps) {
  const [text, setText] = useState("");
  const insets = useSafeAreaInsets();

  const trimmed = text.trim();
  const canSend = trimmed.length > 0 && !disabled && !isStreaming;

  const handleSend = () => {
    if (!canSend) return;
    onSend?.(trimmed);
    setText("");
  };

  const handleKeyPress = (event: TextInputKeyPressEvent) => {
    if (Platform.OS !== "web") return;
    const nativeEvent = event.nativeEvent as typeof event.nativeEvent & {
      shiftKey?: boolean;
    };
    if (nativeEvent.key === "Enter" && !nativeEvent.shiftKey) {
      event.preventDefault?.();
      handleSend();
    }
  };

  return (
    <KeyboardStickyView
      offset={{ closed: 0, opened: insets.bottom }}
      style={[
        styles.wrapper,
        { paddingBottom: Math.max(insets.bottom, 12) },
      ]}
    >
      <View style={styles.inner}>
        <View style={styles.inputBox}>
          <TextInput
            value={text}
            onChangeText={setText}
            onKeyPress={handleKeyPress}
            placeholder="Message Maya AI..."
            placeholderTextColor="#9ca3af"
            multiline
            maxLength={4000}
            editable={!disabled}
            style={styles.input}
            returnKeyType="default"
          />
          {isStreaming ? (
            <Pressable
              onPress={onStop}
              accessibilityRole="button"
              accessibilityLabel="Stop generating"
              style={({ pressed }) => [
                styles.sendButton,
                pressed && styles.sendButtonPressed,
              ]}
            >
              <Ionicons name="stop" size={14} color="#ffffff" />
            </Pressable>
          ) : (
            <Pressable
              onPress={handleSend}
              disabled={!canSend}
              accessibilityRole="button"
              accessibilityLabel="Send message"
              style={({ pressed }) => [
                styles.sendButton,
                !canSend && styles.sendButtonDisabled,
                pressed && canSend && styles.sendButtonPressed,
              ]}
            >
              <Ionicons
                name="arrow-up"
                size={18}
                color={canSend ? "#ffffff" : "#9ca3af"}
              />
            </Pressable>
          )}
        </View>
      </View>
    </KeyboardStickyView>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    backgroundColor: "#ffffff",
    paddingTop: 8,
    paddingHorizontal: 16,
  },
  inner: {
    width: "100%",
    maxWidth: 768,
    alignSelf: "center",
  },
  inputBox: {
    flexDirection: "row",
    alignItems: "flex-end",
    backgroundColor: "#f3f4f6",
    borderRadius: 24,
    paddingLeft: 16,
    paddingRight: 8,
    paddingVertical: 8,
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 16,
    lineHeight: 22,
    color: "#111827",
    maxHeight: 140,
    paddingTop: Platform.OS === "ios" ? 4 : 2,
    paddingBottom: Platform.OS === "ios" ? 4 : 2,
  },
  sendButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#111827",
    alignItems: "center",
    justifyContent: "center",
  },
  sendButtonDisabled: {
    backgroundColor: "#e5e7eb",
  },
  sendButtonPressed: {
    opacity: 0.8,
  },
});

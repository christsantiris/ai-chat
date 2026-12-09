import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { MessageInput } from "@/components/chat/message-input";
import { DUMMY_MESSAGES, MessageList } from "@/components/chat/message-list";
import type { Message } from "@/types/chat";

export default function ChatScreen() {
  const [messages, setMessages] = useState<Message[]>(DUMMY_MESSAGES);

  const handleSend = (content: string) => {
    const newMessage: Message = {
      id: `local-${Date.now()}`,
      role: "user",
      content,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, newMessage]);
  };

  return (
    <View style={styles.container}>
      <MessageList messages={messages} />
      <MessageInput onSend={handleSend} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
});

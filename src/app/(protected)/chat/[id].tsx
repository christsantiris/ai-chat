import { router, useLocalSearchParams, useNavigation } from "expo-router";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";

import { MessageInput } from "@/components/chat/message-input";
import { MessageList } from "@/components/chat/message-list";
import { useChatStore } from "@/store/chat-store";

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const navigation = useNavigation();

  const chat = useChatStore((state) =>
    id && id !== "new" ? state.chats.find((c) => c.id === id) : undefined
  );
  const createChat = useChatStore((state) => state.createChat);
  const addMessage = useChatStore((state) => state.addMessage);

  useEffect(() => {
    navigation.setOptions({
      title: chat?.name ?? "New Chat",
    });
  }, [navigation, chat?.name]);

  const handleSend = (content: string) => {
    if (!chat) {
      const { chat: newChat } = createChat(content);
      router.replace({
        pathname: "/chat/[id]",
        params: { id: newChat.id },
      });
      return;
    }

    addMessage(chat.id, "user", content);
  };

  return (
    <View style={styles.container}>
      <MessageList messages={chat?.messages ?? []} />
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

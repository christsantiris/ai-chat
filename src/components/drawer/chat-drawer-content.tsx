import { Ionicons } from "@expo/vector-icons";
import { router, useGlobalSearchParams } from "expo-router";
import {
  DrawerContentComponentProps,
  DrawerContentScrollView,
} from "expo-router/drawer";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ClerkUserButton } from "@/components/auth/clerk-user-button";
import { useChatStore } from "@/store/chat-store";

export function ChatDrawerContent(props: DrawerContentComponentProps) {
  const insets = useSafeAreaInsets();
  const { id: activeChatId } = useGlobalSearchParams<{ id?: string }>();

  const chats = useChatStore((state) => state.chats);
  const deleteChat = useChatStore((state) => state.deleteChat);

  const handleNewChat = () => {
    props.navigation.closeDrawer();
    router.navigate("/chat/new");
  };

  const handleSelectChat = (chatId: string) => {
    props.navigation.closeDrawer();
    router.navigate({
      pathname: "/chat/[id]",
      params: { id: chatId },
    });
  };

  const handleDeleteChat = (chatId: string) => {
    deleteChat(chatId);
    if (activeChatId === chatId) {
      router.replace("/chat/new");
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.brand}>Maya AI</Text>
        <View style={styles.profileButton}>
          <ClerkUserButton />
        </View>
      </View>

      <DrawerContentScrollView
        {...props}
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 16) },
        ]}
      >
        <Pressable
          onPress={handleNewChat}
          style={({ pressed }) => [
            styles.newChatButton,
            activeChatId === "new" && styles.newChatButtonActive,
            pressed && styles.itemPressed,
          ]}
        >
          <Ionicons name="create-outline" size={18} color="#111827" />
          <Text style={styles.newChatLabel}>New chat</Text>
        </Pressable>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Chats</Text>
        </View>

        {chats.length === 0 ? (
          <Text style={styles.emptyText}>No chats yet</Text>
        ) : (
          <View style={styles.chatList}>
            {chats.map((chat) => {
              const isActive = activeChatId === chat.id;
              return (
                <View
                  key={chat.id}
                  style={[
                    styles.chatRow,
                    isActive && styles.chatRowActive,
                  ]}
                >
                  <Pressable
                    onPress={() => handleSelectChat(chat.id)}
                    style={({ pressed }) => [
                      styles.chatPressArea,
                      pressed && styles.itemPressed,
                    ]}
                  >
                    <Ionicons
                      name="chatbubble-outline"
                      size={16}
                      color={isActive ? "#111827" : "#6b7280"}
                    />
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.chatTitle,
                        isActive && styles.chatTitleActive,
                      ]}
                    >
                      {chat.name}
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => handleDeleteChat(chat.id)}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel={`Delete chat ${chat.name}`}
                    style={({ pressed }) => [
                      styles.deleteButton,
                      pressed && styles.itemPressed,
                    ]}
                  >
                    <Ionicons name="trash-outline" size={15} color="#9ca3af" />
                  </Pressable>
                </View>
              );
            })}
          </View>
        )}
      </DrawerContentScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9fafb",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#e5e7eb",
  },
  brand: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
    letterSpacing: -0.3,
  },
  profileButton: {
    alignItems: "center",
    justifyContent: "center",
  },
  scrollContent: {
    paddingTop: 12,
    paddingHorizontal: 12,
  },
  newChatButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 10,
    backgroundColor: "#ffffff",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#e5e7eb",
  },
  newChatButtonActive: {
    borderColor: "#d1d5db",
    backgroundColor: "#f3f4f6",
  },
  newChatLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111827",
  },
  sectionHeader: {
    marginTop: 20,
    marginBottom: 8,
    paddingHorizontal: 6,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.6,
    color: "#6b7280",
  },
  emptyText: {
    fontSize: 14,
    color: "#9ca3af",
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  chatList: {
    gap: 4,
  },
  chatRow: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    paddingRight: 6,
  },
  chatRowActive: {
    backgroundColor: "#e5e7eb",
  },
  chatPressArea: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  chatTitle: {
    flex: 1,
    fontSize: 14,
    color: "#374151",
  },
  chatTitleActive: {
    fontWeight: "600",
    color: "#111827",
  },
  deleteButton: {
    padding: 6,
    borderRadius: 6,
  },
  itemPressed: {
    opacity: 0.7,
  },
});

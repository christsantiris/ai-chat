import { router } from "expo-router";
import {
  DrawerContentComponentProps,
  DrawerContentScrollView,
  DrawerItem,
} from "expo-router/drawer";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ClerkUserButton } from "@/components/auth/clerk-user-button";

export function ChatDrawerContent(props: DrawerContentComponentProps) {
  const insets = useSafeAreaInsets();

  const handleNewChat = () => {
    props.navigation.closeDrawer();
    router.navigate("/chat/new");
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.brand}>ChatAI</Text>
        <View style={styles.profileButton}>
          <ClerkUserButton />
        </View>
      </View>

      <DrawerContentScrollView
        {...props}
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={styles.scrollContent}
      >
        <DrawerItem
          label="New chat"
          onPress={handleNewChat}
          labelStyle={styles.newChatLabel}
          style={styles.newChatItem}
        />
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
    paddingTop: 8,
  },
  newChatItem: {
    borderRadius: 10,
    backgroundColor: "#ffffff",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#e5e7eb",
    marginHorizontal: 12,
  },
  newChatLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111827",
  },
});

import { Drawer } from "expo-router/drawer";

import { ChatDrawerContent } from "@/components/drawer/chat-drawer-content";

export default function ChatDrawerLayout() {
  return (
    <Drawer
      drawerContent={(props) => <ChatDrawerContent {...props} />}
      screenOptions={{
        headerShadowVisible: false,
        headerStyle: {
          backgroundColor: "#ffffff",
        },
        headerTitleStyle: {
          fontWeight: "600",
          color: "#111827",
        },
        headerTintColor: "#111827",
        drawerStyle: {
          backgroundColor: "#f9fafb",
          width: 280,
        },
      }}
    >
      <Drawer.Screen
        name="[id]"
        options={{
          title: "Maya AI",
        }}
      />
    </Drawer>
  );
}

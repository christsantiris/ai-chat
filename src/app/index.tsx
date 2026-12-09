import { useAuth, useUser } from "@clerk/expo";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { ClerkAuthView } from "@/components/auth/clerk-auth-view";
import { ClerkUserButton } from "@/components/auth/clerk-user-button";

export default function Index() {
  const { isLoaded, isSignedIn } = useAuth({ treatPendingAsSignedOut: false });
  const { user } = useUser();
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  useEffect(() => {
    if (isSignedIn) {
      setIsAuthOpen(false);
    }
  }, [isSignedIn]);

  if (!isLoaded) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {isSignedIn ? (
        <View style={styles.card}>
          <ClerkUserButton />
          <Text style={styles.title}>Signed in</Text>
          <Text style={styles.subtitle}>
            {user?.primaryEmailAddress?.emailAddress ?? "Welcome to ChatAI"}
          </Text>
        </View>
      ) : (
        <View style={styles.card}>
          <Text style={styles.title}>ChatAI</Text>
          <Text style={styles.subtitle}>Sign in to start chatting</Text>
          <Pressable
            style={styles.button}
            onPress={() => setIsAuthOpen(true)}
          >
            <Text style={styles.buttonText}>Sign in</Text>
          </Pressable>
        </View>
      )}

      <Modal
        animationType="slide"
        visible={isAuthOpen}
        presentationStyle="pageSheet"
        onRequestClose={() => setIsAuthOpen(false)}
      >
        <ClerkAuthView onDismiss={() => setIsAuthOpen(false)} />
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#ffffff",
  },
  card: {
    alignItems: "center",
    gap: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#111827",
  },
  subtitle: {
    fontSize: 15,
    color: "#6b7280",
  },
  button: {
    marginTop: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: "#111827",
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
});

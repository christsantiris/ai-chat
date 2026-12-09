import { SignIn } from "@clerk/expo/web";
import { Pressable, StyleSheet, Text, View } from "react-native";

export interface ClerkAuthViewProps {
  isDismissible?: boolean;
  onDismiss?: () => void;
}

export function ClerkAuthView({
  isDismissible = true,
  onDismiss,
}: ClerkAuthViewProps) {
  return (
    <View style={styles.container}>
      {isDismissible && onDismiss ? (
        <Pressable style={styles.closeButton} onPress={onDismiss}>
          <Text style={styles.closeText}>Close</Text>
        </Pressable>
      ) : null}
      <SignIn routing="hash" />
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
  closeButton: {
    position: "absolute",
    top: 20,
    right: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#f3f4f6",
  },
  closeText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },
});

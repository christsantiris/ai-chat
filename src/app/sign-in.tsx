import { StyleSheet, View } from "react-native";

import { ClerkAuthView } from "@/components/auth/clerk-auth-view";

export default function SignInScreen() {
  return (
    <View style={styles.container}>
      <ClerkAuthView isDismissible={false} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
});

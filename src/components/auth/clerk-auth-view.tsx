import { AuthView } from "@clerk/expo/native-components";

export interface ClerkAuthViewProps {
  isDismissible?: boolean;
  onDismiss?: () => void;
}

export function ClerkAuthView({
  isDismissible = true,
  onDismiss,
}: ClerkAuthViewProps) {
  return <AuthView isDismissible={isDismissible} onDismiss={onDismiss} />;
}

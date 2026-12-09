import { useAuthViewState } from "@clerk/expo/native-components";

export function useAuthGuard() {
  const { isLoaded, isAuthFlowComplete } = useAuthViewState();
  return {
    isLoaded,
    isAuthenticated: isAuthFlowComplete,
  };
}

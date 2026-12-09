import { useAuth } from "@clerk/expo";

export function useAuthGuard() {
  const { isLoaded, isSignedIn } = useAuth();
  return {
    isLoaded,
    isAuthenticated: Boolean(isLoaded && isSignedIn),
  };
}

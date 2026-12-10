import Constants from "expo-constants";

export function apiUrl(path: string): string {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return `${process.env.EXPO_PUBLIC_API_URL}${path}`;
  }

  if (typeof window !== "undefined" && window.location?.origin) {
    return `${window.location.origin}${path}`;
  }

  const hostUri =
    Constants.expoConfig?.hostUri ?? Constants.expoGoConfig?.debuggerHost;

  if (hostUri) {
    const host = hostUri.split("/")[0];
    return `http://${host}${path}`;
  }

  return path;
}

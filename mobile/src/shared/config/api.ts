import { Platform } from 'react-native';
import Constants from 'expo-constants';

function getDevHost(): string {
  // 1) Явно задан в .env (EXPO_PUBLIC_API_HOST)
  const envHost =
    typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_API_HOST;
  if (envHost && String(envHost).trim() !== '') {
    return String(envHost).trim();
  }
  // 2) Хост Metro (тот же, с которого грузится приложение в Expo Go на телефоне)
  const hostUri =
    (Constants.expoConfig as { hostUri?: string } | undefined)?.hostUri ??
    (Constants as { manifest?: { debuggerHost?: string } }).manifest?.debuggerHost;
  if (hostUri) {
    const host = hostUri.split(':')[0]?.trim();
    if (host) return host;
  }
  // 3) Эмулятор Android / симулятор iOS
  return Platform.OS === 'android' ? '10.0.2.2' : 'localhost';
}

const DEV_HOST = getDevHost();
export const API_URL = __DEV__
  ? `http://${DEV_HOST}:3000`
  : 'https://your-api.com';

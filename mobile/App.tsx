import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProviders } from './src/app/providers/AppProviders';
import { RootNavigator } from './src/app/router/RootNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProviders>
        <RootNavigator />
        <StatusBar style="light" />
      </AppProviders>
    </SafeAreaProvider>
  );
}

import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { C } from '../constants/eco-theme';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: C.vino },
          headerTintColor: C.blanco,
          headerTitleStyle: { fontWeight: '700' },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="nuevo-reporte" options={{ title: 'Nuevo reporte' }} />
        <Stack.Screen name="mis-reportes" options={{ title: 'Mis reportes' }} />
        <Stack.Screen name="reporte/[id]" options={{ title: 'Detalle del reporte' }} />
      </Stack>
    </SafeAreaProvider>
  );
}

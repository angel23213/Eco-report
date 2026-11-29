import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { C } from '../constants/eco-theme';
import { AuthProvider } from '../context/AuthContext';
import AutoSync from '../components/AutoSync';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <AutoSync />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: C.vino },
            headerTintColor: C.blanco,
            headerTitleStyle: { fontWeight: '700' },
          }}
        >
          <Stack.Screen name="login-staff" options={{ title: 'Iniciar sesión' }} />
          <Stack.Screen name="registro" options={{ title: 'Crear cuenta' }} />
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="nuevo-reporte" options={{ title: 'Nuevo reporte' }} />
          <Stack.Screen name="mis-reportes" options={{ title: 'Mis reportes' }} />
          <Stack.Screen name="reporte/[id]" options={{ title: 'Detalle del reporte' }} />
          <Stack.Screen name="validar-reportes" options={{ title: 'Validar reportes' }} />
          <Stack.Screen name="admin" options={{ title: 'Administración' }} />
        </Stack>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
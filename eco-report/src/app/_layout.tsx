import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { View, ActivityIndicator, Text } from 'react-native';
import { initDatabase } from '../services/database';

export default function RootLayout() {
  const [isDbReady, setIsDbReady] = useState(false);
  
  useEffect(() => {
    initDatabase()
      .then(() => {
        console.log('✅ Base de datos SQLite cargada correctamente');
        setIsDbReady(true);
      })
      .catch((error) => console.error('🔴 Error al inicializar SQLite:', error));
  }, []);

  if (!isDbReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={{ marginTop: 10 }}>Inicializando almacenamiento local...</Text>
      </View>
    );
  }

  return <Stack />;
}

import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, SafeAreaView, ScrollView, Image, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

const COLORS = {
  wine: '#7A1C37',
  bg: '#F7F5F2',
  card: '#FFFFFF',
  text: '#1F2937',
  muted: '#6B7280',
  border: '#E5E7EB',
  danger: '#B91C1C',
};

export default function DetalleScreen() {
  const router = useRouter();

  const handleEliminar = () => {
    Alert.alert('Eliminar registro', '¿Deseas eliminar este reporte de la vista?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => router.back() },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Detalle del reporte</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.card}>
          <Image
            source={{ uri: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=60' }}
            style={styles.photo}
          />
          <Text style={styles.category}>Alumbrado público dañado o fuera de servicio</Text>
          <Text style={styles.meta}>Fecha: 30/11/2026 · Estado: Pendiente de envío</Text>
          <Text style={styles.desc}>
            Luminaria apagada en tramo peatonal, lo que reduce la visibilidad durante la noche.
          </Text>

          <View style={styles.divider} />
          <Text style={styles.subLabel}>Ubicación registrada</Text>
          <Text style={styles.meta}>Lat: 19.980328 · Lng: -98.683605</Text>
          <Text style={styles.meta}>Referencia: Frente al parque principal, esquina norte.</Text>
        </View>

        <TouchableOpacity style={styles.btnSecondary} onPress={() => router.push('/reportar')}>
          <Text style={styles.btnSecondaryText}>Editar reporte</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.btnDanger} onPress={handleEliminar}>
          <Text style={styles.btnDangerText}>Eliminar registro</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.wine },
  header: {
    backgroundColor: COLORS.wine,
    paddingHorizontal: 18,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
  container: { backgroundColor: COLORS.bg, padding: 16, paddingBottom: 32 },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  photo: { width: '100%', height: 190, borderRadius: 12, marginBottom: 14 },
  category: { fontSize: 17, fontWeight: '700', color: COLORS.text },
  meta: { fontSize: 13, color: COLORS.muted, marginTop: 4 },
  desc: { fontSize: 14, color: COLORS.text, marginTop: 10, lineHeight: 20 },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 14 },
  subLabel: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  btnSecondary: {
    backgroundColor: COLORS.card,
    borderWidth: 1.5,
    borderColor: COLORS.wine,
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  btnSecondaryText: { color: COLORS.wine, fontWeight: '700', fontSize: 14 },
  btnDanger: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnDangerText: { color: COLORS.danger, fontWeight: '700', fontSize: 14 },
});
import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  Image,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

interface ReporteItem {
  id: string;
  categoria: string;
  fecha: string;
  estado: 'Pendiente de envío' | 'Sincronizado';
  foto: string;
}

const INICIALES: ReporteItem[] = [
  {
    id: '1',
    categoria: 'Alumbrado público',
    fecha: '30/11/2026',
    estado: 'Pendiente de envío',
    foto: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=400&q=60',
  },
  {
    id: '2',
    categoria: 'Baches y daños en calles',
    fecha: '28/11/2026',
    estado: 'Sincronizado',
    foto: 'https://images.unsplash.com/photo-1584467541268-b040f83be3fd?auto=format&fit=crop&w=400&q=60',
  },
];

const COLORS = {
  wine: '#7A1C37',
  bg: '#F7F5F2',
  card: '#FFFFFF',
  text: '#1F2937',
  muted: '#6B7280',
  border: '#E5E7EB',
  pendingBg: '#FCE7EE',
  syncedBg: '#DCFCE7',
  syncedText: '#166534',
};

export default function HistorialScreen() {
  const router = useRouter();
  const [items, setItems] = useState<ReporteItem[]>(INICIALES);

  const pendientes = items.filter((r) => r.estado === 'Pendiente de envío').length;

  const handleSincronizar = () => {
    setItems((prev) => prev.map((r) => ({ ...r, estado: 'Sincronizado' })));
    Alert.alert('Sincronización', 'Se marcaron los reportes pendientes como sincronizados.');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Mis reportes</Text>
        <TouchableOpacity onPress={() => setItems(items.length ? [] : INICIALES)}>
          <Text style={styles.toggleEmpty}>{items.length ? 'Vaciar' : 'Restaurar'}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.body}>
        <Text style={styles.summary}>
          {items.length} guardado(s) · {pendientes} pendiente(s)
        </Text>

        <View style={styles.syncCard}>
          <TouchableOpacity style={styles.btnPrimary} onPress={handleSincronizar}>
            <Text style={styles.btnPrimaryText}>Sincronizar pendientes</Text>
          </TouchableOpacity>
          <Text style={styles.syncHint}>El envío requiere conexión y servidor disponible.</Text>
        </View>

        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 24 }}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Ionicons name="folder-open-outline" size={40} color={COLORS.muted} />
              <Text style={styles.emptyTitle}>No hay reportes registrados</Text>
              <Text style={styles.emptyDesc}>
                Crea un nuevo reporte desde la pantalla anterior para verlo aquí.
              </Text>
            </View>
          }
          renderItem={({ item }) => {
            const isPending = item.estado === 'Pendiente de envío';
            return (
              <TouchableOpacity style={styles.itemCard} onPress={() => router.push('/detalle')}>
                <Image source={{ uri: item.foto }} style={styles.thumb} />
                <View style={styles.itemInfo}>
                  <Text style={styles.itemTitle}>{item.categoria}</Text>
                  <Text style={styles.itemDate}>{item.fecha}</Text>
                  <View style={[styles.badge, { backgroundColor: isPending ? COLORS.pendingBg : COLORS.syncedBg }]}>
                    <Text style={[styles.badgeText, { color: isPending ? COLORS.wine : COLORS.syncedText }]}>
                      {item.estado}
                    </Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={20} color={COLORS.wine} />
              </TouchableOpacity>
            );
          }}
        />
      </View>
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
  toggleEmpty: { color: '#F3D5DE', fontSize: 12, fontWeight: '600' },
  body: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  summary: { fontSize: 13, color: COLORS.muted, marginBottom: 12 },
  syncCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  btnPrimary: {
    backgroundColor: COLORS.wine,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnPrimaryText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  syncHint: { fontSize: 12, color: COLORS.muted, textAlign: 'center', marginTop: 8 },
  itemCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  thumb: { width: 64, height: 64, borderRadius: 10, marginRight: 12 },
  itemInfo: { flex: 1 },
  itemTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  itemDate: { fontSize: 12, color: COLORS.muted, marginVertical: 3 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  badgeText: { fontSize: 11, fontWeight: '600' },
  emptyBox: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginTop: 10 },
  emptyDesc: { fontSize: 13, color: COLORS.muted, textAlign: 'center', marginTop: 4 },
});
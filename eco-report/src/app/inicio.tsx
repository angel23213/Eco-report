import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, SafeAreaView, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

const COLORS = {
  wine: '#7A1C37',
  gold: '#BC955C',
  bg: '#F7F5F2',
  card: '#FFFFFF',
  text: '#1F2937',
  muted: '#6B7280',
  border: '#E5E7EB',
  pillBg: '#FCE7EE',
};

export default function InicioScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.topBar}>
          <View>
            <Text style={styles.topTitle}>ECO REPORTE</Text>
            <Text style={styles.topSub}>COMUNITARIO</Text>
          </View>
          <TouchableOpacity onPress={() => router.push('/')} style={styles.iconBtn}>
            <Ionicons name="log-out-outline" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <View style={styles.headerBlock}>
          <View style={styles.goldRule} />
          <Text style={styles.welcomeTitle}>Cuidemos nuestros{'\n'}espacios públicos.</Text>
          <Text style={styles.welcomeSub}>
            Registra daños en infraestructura pública y revisa su estado.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Participación ciudadana</Text>
          <Text style={styles.sectionDesc}>Elige una acción para continuar.</Text>

          <TouchableOpacity style={styles.btnPrimary} onPress={() => router.push('/reportar')}>
            <Ionicons name="add-circle-outline" size={18} color="#FFFFFF" />
            <Text style={styles.btnPrimaryText}>Nuevo reporte</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.btnSecondary} onPress={() => router.push('/historial')}>
            <Ionicons name="list-outline" size={18} color={COLORS.wine} />
            <Text style={styles.btnSecondaryText}>Mis reportes</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>2</Text>
            <Text style={styles.statLabel}>Guardados</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>1</Text>
            <Text style={styles.statLabel}>Pendientes</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.card} onPress={() => router.push('/detalle')}>
          <Text style={styles.lastLabel}>Último reporte</Text>
          <Text style={styles.lastCategory}>Alumbrado público dañado o fuera de servicio</Text>
          <View style={styles.statusPill}>
            <Text style={styles.statusText}>Pendiente de envío</Text>
          </View>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.wine },
  container: { flexGrow: 1, backgroundColor: COLORS.bg, paddingBottom: 24 },
  topBar: {
    backgroundColor: COLORS.wine,
    paddingHorizontal: 20,
    paddingTop: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  topTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: '700', letterSpacing: 1.2 },
  topSub: { color: '#F3D5DE', fontSize: 10, letterSpacing: 2 },
  iconBtn: { padding: 6 },
  headerBlock: {
    backgroundColor: COLORS.wine,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 24,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
  },
  goldRule: {
    width: 40,
    height: 3,
    backgroundColor: COLORS.gold,
    marginBottom: 10,
    borderRadius: 2,
  },
  welcomeTitle: { color: '#FFFFFF', fontSize: 24, fontWeight: '700', lineHeight: 30 },
  welcomeSub: { color: '#F5E6EA', fontSize: 13, marginTop: 6 },
  card: {
    backgroundColor: COLORS.card,
    marginHorizontal: 16,
    marginTop: 14,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  sectionDesc: { fontSize: 13, color: COLORS.muted, marginTop: 4, marginBottom: 16 },
  btnPrimary: {
    backgroundColor: COLORS.wine,
    height: 46,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 10,
  },
  btnPrimaryText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  btnSecondary: {
    backgroundColor: COLORS.card,
    borderWidth: 1.5,
    borderColor: COLORS.wine,
    height: 46,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  btnSecondaryText: { color: COLORS.wine, fontWeight: '700', fontSize: 14 },
  statsRow: { flexDirection: 'row', gap: 12, marginHorizontal: 16, marginTop: 14 },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statNum: { fontSize: 22, fontWeight: '700', color: COLORS.text },
  statLabel: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
  lastLabel: { fontSize: 12, color: COLORS.muted, fontWeight: '600' },
  lastCategory: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginTop: 4, marginBottom: 10 },
  statusPill: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.pillBg,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusText: { color: COLORS.wine, fontSize: 12, fontWeight: '600' },
});
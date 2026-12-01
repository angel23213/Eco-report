import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

const COLORS = {
  wine: '#7A1C37',
  wineLight: '#962847',
  gold: '#BC955C',
  bg: '#F7F5F2',
  card: '#FFFFFF',
  text: '#1F2937',
  muted: '#6B7280',
  border: '#E5E7EB',
  error: '#B91C1C',
};

export default function AccesoScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleContinuarCorreo = () => {
    const limpio = email.trim();
    if (!limpio) {
      setErrorMsg('Ingresa un correo electrónico o usa el acceso rápido ciudadano.');
      return;
    }
    if (!limpio.includes('@') || !limpio.includes('.')) {
      setErrorMsg('Escribe un correo electrónico válido (ejemplo: nombre@correo.com).');
      return;
    }
    setErrorMsg('');
    router.push('/inicio');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.scroll} bounces={false}>
          <View style={styles.header}>
            <View style={styles.brandRow}>
              <View style={styles.badgeIcon}>
                <MaterialCommunityIcons name="leaf" size={20} color="#FFFFFF" />
              </View>
              <View>
                <Text style={styles.brandTitle}>ECO REPORTE</Text>
                <Text style={styles.brandSub}>COMUNITARIO</Text>
              </View>
            </View>

            <View style={styles.goldRule} />

            <Text style={styles.heroTitle}>Cuidemos nuestros{'\n'}espacios públicos.</Text>
            <Text style={styles.heroSubtitle}>
              Reporta daños en infraestructura urbana y consulta el seguimiento de tus registros.
            </Text>
          </View>

          <View style={styles.body}>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Acceso ciudadano</Text>
              <Text style={styles.cardDesc}>
                Ingresa con tu correo o continúa de forma directa sin contraseña.
              </Text>

              <Text style={styles.label}>Correo electrónico</Text>
              <TextInput
                style={[styles.input, errorMsg ? styles.inputError : null]}
                placeholder="nombre@correo.com"
                placeholderTextColor="#9CA3AF"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={(txt) => {
                  setEmail(txt);
                  if (errorMsg) setErrorMsg('');
                }}
              />

              {errorMsg ? (
                <View style={styles.errorBox}>
                  <Ionicons name="alert-circle" size={16} color={COLORS.error} />
                  <Text style={styles.errorText}>{errorMsg}</Text>
                </View>
              ) : null}

              <TouchableOpacity style={styles.btnPrimary} onPress={handleContinuarCorreo}>
                <Text style={styles.btnPrimaryText}>Continuar con correo</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.btnSecondary}
                onPress={() => router.push('/inicio')}
              >
                <Text style={styles.btnSecondaryText}>Acceso rápido ciudadano</Text>
              </TouchableOpacity>

              <View style={styles.privacyRow}>
                <Ionicons name="lock-closed-outline" size={14} color={COLORS.muted} />
                <Text style={styles.privacyText}>
                  No se almacenan datos personales sensibles en esta versión.
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { flex: 1, backgroundColor: COLORS.wine },
  scroll: { flexGrow: 1, backgroundColor: COLORS.bg },
  header: {
    backgroundColor: COLORS.wine,
    paddingHorizontal: 22,
    paddingTop: 24,
    paddingBottom: 34,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  badgeIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: COLORS.wineLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: '700', letterSpacing: 1.2 },
  brandSub: { color: '#F3D5DE', fontSize: 10, fontWeight: '600', letterSpacing: 2 },
  goldRule: {
    width: 44,
    height: 3,
    backgroundColor: COLORS.gold,
    borderRadius: 2,
    marginVertical: 16,
  },
  heroTitle: { color: '#FFFFFF', fontSize: 26, fontWeight: '700', lineHeight: 32, marginBottom: 8 },
  heroSubtitle: { color: '#F5E6EA', fontSize: 14, lineHeight: 20 },
  body: { padding: 18, marginTop: -12 },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardTitle: { color: COLORS.text, fontSize: 19, fontWeight: '700', marginBottom: 4 },
  cardDesc: { color: COLORS.muted, fontSize: 13, marginBottom: 18 },
  label: { color: COLORS.text, fontSize: 13, fontWeight: '600', marginBottom: 6 },
  input: {
    backgroundColor: '#FAFAFA',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 46,
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 12,
  },
  inputError: { borderColor: COLORS.error },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FEF2F2',
    padding: 10,
    borderRadius: 10,
    marginBottom: 14,
  },
  errorText: { color: COLORS.error, fontSize: 12, flex: 1 },
  btnPrimary: {
    backgroundColor: COLORS.wine,
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  btnPrimaryText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  btnSecondary: {
    backgroundColor: COLORS.card,
    borderWidth: 1.5,
    borderColor: COLORS.wine,
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  btnSecondaryText: { color: COLORS.wine, fontSize: 14, fontWeight: '700' },
  privacyRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  privacyText: { color: COLORS.muted, fontSize: 11 },
});
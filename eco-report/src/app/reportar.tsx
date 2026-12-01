import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Image,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

const CATALOGO_DANOS = [
  'Baches y daños en calles o carreteras',
  'Alumbrado público dañado o fuera de servicio',
  'Banquetas o guarniciones dañadas',
  'Alcantarillas abiertas, rejillas dañadas o drenajes tapados',
  'Señalización vial pública dañada',
];

const FOTO_MUESTRA =
  'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=60';

const COLORS = {
  wine: '#7A1C37',
  bg: '#F7F5F2',
  card: '#FFFFFF',
  text: '#1F2937',
  muted: '#6B7280',
  border: '#D1D5DB',
  softBorder: '#E5E7EB',
  error: '#B91C1C',
};

export default function ReportarScreen() {
  const router = useRouter();
  const [tipoDano, setTipoDano] = useState(CATALOGO_DANOS[0]);
  const [descripcion, setDescripcion] = useState('');
  const [fotoUri, setFotoUri] = useState<string | null>(null);
  const [coords, setCoords] = useState({ lat: '19.980328', lng: '-98.683605' });
  const [referencia, setReferencia] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleGuardar = () => {
    if (!descripcion.trim() || !referencia.trim()) {
      setErrorMsg('Completa la descripción del daño y la referencia escrita del lugar.');
      return;
    }
    setErrorMsg('');
    Alert.alert(
      'Reporte guardado',
      'El registro quedó almacenado localmente (pendiente de sincronización).',
      [{ text: 'Ver mis reportes', onPress: () => router.push('/historial') }]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nuevo reporte</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.card}>
          <Text style={styles.label}>Tipo de daño *</Text>
          {CATALOGO_DANOS.map((item) => {
            const activo = tipoDano === item;
            return (
              <TouchableOpacity
                key={item}
                style={[styles.optionBtn, activo && styles.optionBtnActive]}
                onPress={() => setTipoDano(item)}
              >
                <Text style={[styles.optionText, activo && styles.optionTextActive]}>{item}</Text>
              </TouchableOpacity>
            );
          })}

          <Text style={[styles.label, { marginTop: 14 }]}>Descripción *</Text>
          <TextInput
            style={styles.textArea}
            placeholder="Describe brevemente el daño"
            placeholderTextColor="#9CA3AF"
            multiline
            numberOfLines={3}
            value={descripcion}
            onChangeText={setDescripcion}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Fotografía del daño *</Text>

          {fotoUri ? (
            <View style={styles.previewBox}>
              <Image source={{ uri: fotoUri }} style={styles.previewImg} />
              <TouchableOpacity style={styles.clearBtn} onPress={() => setFotoUri(null)}>
                <Text style={styles.clearText}>Quitar vista previa</Text>
              </TouchableOpacity>
            </View>
          ) : null}

          <TouchableOpacity style={styles.btnPrimary} onPress={() => setFotoUri(FOTO_MUESTRA)}>
            <Ionicons name="camera-outline" size={18} color="#FFFFFF" />
            <Text style={styles.btnPrimaryText}>Tomar fotografía</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.btnSecondary} onPress={() => setFotoUri(FOTO_MUESTRA)}>
            <Ionicons name="images-outline" size={18} color={COLORS.wine} />
            <Text style={styles.btnSecondaryText}>Elegir de galería</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Ubicación actual *</Text>
          <Text style={styles.coordText}>Latitud: {coords.lat}</Text>
          <Text style={styles.coordText}>Longitud: {coords.lng}</Text>

          <TouchableOpacity
            style={styles.btnSecondary}
            onPress={() => setCoords({ lat: '19.981140', lng: '-98.682910' })}
          >
            <Text style={styles.btnSecondaryText}>Actualizar ubicación</Text>
          </TouchableOpacity>

          <Text style={[styles.label, { marginTop: 14 }]}>Referencia escrita del lugar *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej. Frente a la escuela, esquina con Av. Principal"
            placeholderTextColor="#9CA3AF"
            value={referencia}
            onChangeText={setReferencia}
          />
          <Text style={styles.hint}>
            Si niegas el permiso GPS, puedes continuar usando tu referencia escrita.
          </Text>
        </View>

        {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

        <TouchableOpacity style={styles.btnPrimary} onPress={handleGuardar}>
          <Text style={styles.btnPrimaryText}>Guardar reporte</Text>
        </TouchableOpacity>
        <Text style={styles.footerNote}>
          El reporte se guarda en este dispositivo y queda pendiente de envío.
        </Text>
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
    borderColor: COLORS.softBorder,
  },
  label: { fontSize: 14, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  optionBtn: {
    borderWidth: 1,
    borderColor: COLORS.softBorder,
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
    backgroundColor: '#FAFAFA',
  },
  optionBtnActive: { borderColor: COLORS.wine, backgroundColor: '#FCE7EE' },
  optionText: { fontSize: 13, color: COLORS.text },
  optionTextActive: { color: COLORS.wine, fontWeight: '700' },
  textArea: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 12,
    minHeight: 80,
    textAlignVertical: 'top',
    color: COLORS.text,
    backgroundColor: '#FAFAFA',
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
    color: COLORS.text,
    backgroundColor: '#FAFAFA',
  },
  previewBox: { marginBottom: 12 },
  previewImg: { width: '100%', height: 150, borderRadius: 12 },
  clearBtn: { marginTop: 6, alignSelf: 'flex-end' },
  clearText: { color: COLORS.wine, fontSize: 12, fontWeight: '600' },
  coordText: { fontSize: 13, color: COLORS.text, marginBottom: 4 },
  hint: { fontSize: 12, color: COLORS.muted, marginTop: 6 },
  errorText: { color: COLORS.error, fontSize: 13, fontWeight: '600', marginBottom: 10, textAlign: 'center' },
  btnPrimary: {
    backgroundColor: COLORS.wine,
    height: 46,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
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
    marginTop: 10,
  },
  btnSecondaryText: { color: COLORS.wine, fontWeight: '700', fontSize: 14 },
  footerNote: { fontSize: 12, color: COLORS.muted, textAlign: 'center', marginTop: 8 },
});
import React, { useEffect, useState } from 'react';
import { router } from 'expo-router';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { Boton, Etiqueta, Tarjeta } from '../components/eco-ui';
import { C } from '../constants/eco-theme';
import { guardarReporteLocal, obtenerReportePorId } from '../services/database';
import { obtenerCatalogoConRespaldo } from '../services/catalogoService';
import { sincronizarReportesPendientes } from '../services/syncService';
import { useAuth } from '../context/AuthContext';
import { conservarFoto } from '../services/fotoService';
import { CategoriaLocal } from '../types/db';

type Coordenadas = { latitud: number; longitud: number; precision: number | null };

async function posicionActual(): Promise<Coordenadas> {
  const serviciosActivos = await Location.hasServicesEnabledAsync();
  if (!serviciosActivos) {
    throw new Error('Activa la ubicación del teléfono e intenta nuevamente.');
  }
  const permiso = await Location.requestForegroundPermissionsAsync();
  if (!permiso.granted) {
    throw new Error('Autoriza el acceso a la ubicación para registrar el reporte.');
  }
  const ubicacion = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.High,
  });
  return {
    latitud: ubicacion.coords.latitude,
    longitud: ubicacion.coords.longitude,
    precision: ubicacion.coords.accuracy,
  };
}

export default function NuevoReporte() {
  const { usuario, estaAutenticado, cargando } = useAuth();
  const [categorias, setCategorias] = useState<CategoriaLocal[]>([]);
  const [categoriaId, setCategoriaId] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [fotoUri, setFotoUri] = useState<string | null>(null);
  const [coords, setCoords] = useState<Coordenadas | null>(null);
  const [cargandoUbicacion, setCargandoUbicacion] = useState(false);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    obtenerCatalogoConRespaldo()
      .then(setCategorias)
      .catch(() => Alert.alert('Error', 'No se pudo cargar el catálogo de daños.'));
    // Solicitar GPS únicamente durante una sesión iniciada.
    if (estaAutenticado) void actualizarUbicacion();
  }, [estaAutenticado]);

  const actualizarUbicacion = async () => {
    setCargandoUbicacion(true);
    try {
      setCoords(await posicionActual());
    } catch (e) {
      setCoords(null);
      Alert.alert('Ubicación', e instanceof Error ? e.message : 'No se pudo obtener la ubicación.');
    } finally {
      setCargandoUbicacion(false);
    }
  };

  const tomarFoto = async () => {
    try {
      const permiso = await ImagePicker.requestCameraPermissionsAsync();
      if (!permiso.granted) {
        Alert.alert('Cámara', 'Autoriza el uso de la cámara en los ajustes del teléfono.');
        return;
      }
      const resultado = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.7,
      });
      if (!resultado.canceled && resultado.assets[0]) {
        setFotoUri(resultado.assets[0].uri);
      }
    } catch {
      Alert.alert('Cámara', 'No fue posible abrir la cámara.');
    }
  };

  const elegirFoto = async () => {
    try {
      const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permiso.granted) {
        Alert.alert('Galería', 'Autoriza el acceso a tus fotografías.');
        return;
      }
      const resultado = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.7,
      });
      if (!resultado.canceled && resultado.assets[0]) {
        setFotoUri(resultado.assets[0].uri);
      }
    } catch {
      Alert.alert('Galería', 'No fue posible seleccionar una fotografía.');
    }
  };

  const guardar = async () => {
    if (guardando) return;
    if (!estaAutenticado || !usuario?.id) {
      return Alert.alert('Inicia sesión', 'Debes iniciar sesión para crear reportes.', [
        { text: 'Ir al inicio de sesión', onPress: () => router.replace('/login-staff') },
      ]);
    }
    const cat = categorias.find((c) => c.id === categoriaId);
    if (!cat) return Alert.alert('Falta información', 'Selecciona el tipo de daño.');
    if (!fotoUri) return Alert.alert('Falta información', 'Agrega una fotografía del daño.');

    setGuardando(true);
    try {
      // Se obtiene la ubicación otra vez al guardar: no se usa una ubicación antigua.
      const actual = await posicionActual();
      setCoords(actual);
      const fotoGuardada = await conservarFoto(fotoUri);
      const local = await guardarReporteLocal({
        usuario_id: usuario.id,
        tipo_dano_id: cat.id,
        tipo_dano_nombre: cat.nombre,
        descripcion: descripcion.trim(),
        foto_uri: fotoGuardada,
        latitud: actual.latitud,
        longitud: actual.longitud,
      });
      // Online: envío inmediato. Offline o servidor caído: queda en SQLite.
      let resultado = await sincronizarReportesPendientes(usuario.id);
      let sigueLocal = await obtenerReportePorId(local.id, usuario.id);
      // Si el autosync había terminado justo antes de crear este reporte,
      // lanzar una segunda pasada para que el nuevo también salga inmediatamente.
      if (sigueLocal && resultado.exito) {
        resultado = await sincronizarReportesPendientes(usuario.id);
        sigueLocal = await obtenerReportePorId(local.id, usuario.id);
      }
      const mensaje = sigueLocal
        ? `El reporte quedó pendiente y se enviará automáticamente cuando vuelva la conexión. ${resultado.error ?? ''}`
        : 'Reporte enviado al servidor correctamente.';
      Alert.alert(sigueLocal ? 'Guardado sin sincronizar' : 'Reporte enviado', mensaje.trim(), [
        { text: 'Ver reportes', onPress: () => router.replace('/mis-reportes') },
      ]);
    } catch (e) {
      Alert.alert(
        'No se pudo guardar',
        e instanceof Error ? e.message : 'Revisa los permisos y vuelve a intentarlo.'
      );
    } finally {
      setGuardando(false);
    }
  };

  if (!cargando && !estaAutenticado) {
    return (
      <View style={[styles.pagina, { padding: 24, justifyContent: 'center' }]}>
        <Text style={styles.titulo}>Inicia sesión para reportar</Text>
        <Boton texto="Iniciar sesión" onPress={() => router.replace('/login-staff')} />
      </View>
    );
  }

  return (
    <View style={styles.pagina}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
        <Text style={styles.titulo}>Registrar daño</Text>
        <Text style={styles.descripcionInicial}>Completa la información del espacio público afectado.</Text>

        <Tarjeta>
          <Etiqueta>Tipo de daño *</Etiqueta>
          {categorias.map((cat) => (
            <Pressable
              key={cat.id}
              onPress={() => setCategoriaId(cat.id)}
              style={[styles.categoria, categoriaId === cat.id && styles.categoriaActiva]}
              accessibilityRole="radio"
              accessibilityState={{ selected: categoriaId === cat.id }}
            >
              <View style={[styles.radio, categoriaId === cat.id && styles.radioActivo]} />
              <Text style={[styles.categoriaTexto, categoriaId === cat.id && styles.textoActivo]}>
                {cat.nombre}
              </Text>
            </Pressable>
          ))}

          <View style={styles.espacio} />
          <Etiqueta>Descripción</Etiqueta>
          <TextInput
            style={styles.inputMultilinea}
            value={descripcion}
            onChangeText={setDescripcion}
            multiline
            maxLength={500}
            placeholder="Describe brevemente el daño"
            placeholderTextColor="#9D9499"
            textAlignVertical="top"
          />
        </Tarjeta>

        <Tarjeta>
          <Etiqueta>Fotografía del daño *</Etiqueta>
          {fotoUri && <Image source={{ uri: fotoUri }} style={styles.foto} resizeMode="cover" />}
          <Boton texto="Tomar fotografía" onPress={tomarFoto} />
          <Boton texto="Elegir de galería" secundario onPress={elegirFoto} />
        </Tarjeta>

        <Tarjeta>
          <Etiqueta>Ubicación actual *</Etiqueta>
          {cargandoUbicacion ? (
            <View style={styles.filaCargando}>
              <ActivityIndicator color={C.vino} />
              <Text style={styles.informacion}> Obteniendo coordenadas...</Text>
            </View>
          ) : coords ? (
            <View>
              <Text style={styles.coordenadas}>Latitud: {coords.latitud.toFixed(6)}</Text>
              <Text style={styles.coordenadas}>Longitud: {coords.longitud.toFixed(6)}</Text>
              <Text style={styles.informacion}>
                {coords.precision == null ? 'Precisión no disponible' : `Precisión aproximada: ${Math.round(coords.precision)} m`}
              </Text>
            </View>
          ) : (
            <Text style={styles.informacion}>No se ha obtenido la ubicación.</Text>
          )}
          <View style={styles.espacio} />
          <Boton
            texto="Actualizar ubicación"
            secundario
            onPress={actualizarUbicacion}
            disabled={cargandoUbicacion || guardando}
          />
          <Text style={styles.aviso}>Se actualizará automáticamente al guardar el reporte.</Text>
        </Tarjeta>

        <Boton texto={guardando ? 'Guardando...' : 'Guardar reporte'} onPress={guardar} disabled={guardando || cargandoUbicacion} />
        <Text style={styles.pie}>Con conexión se envía automáticamente. Sin conexión se guarda temporalmente en este dispositivo.</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  pagina: { flex: 1, backgroundColor: C.fondo },
  contenido: { padding: 18, paddingBottom: 40 },
  titulo: { fontSize: 24, color: C.texto, fontWeight: '800', marginBottom: 8 },
  descripcionInicial: { color: C.gris, fontSize: 13, lineHeight: 20, marginBottom: 18 },
  categoria: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: C.borde, borderRadius: 10, padding: 13, marginTop: 9 },
  categoriaActiva: { borderColor: C.vino, backgroundColor: C.vinoSuave },
  categoriaTexto: { color: C.texto, fontSize: 13, flex: 1 },
  textoActivo: { color: C.vino, fontWeight: '700' },
  radio: { height: 16, width: 16, borderRadius: 8, borderWidth: 2, borderColor: '#AEA2A8', marginRight: 12 },
  radioActivo: { borderColor: C.vino, backgroundColor: C.vino },
  espacio: { height: 16 },
  inputMultilinea: { minHeight: 105, borderWidth: 1, borderColor: C.borde, borderRadius: 10, padding: 14, color: C.texto, fontSize: 14 },
  foto: { height: 205, width: '100%', borderRadius: 10, marginBottom: 15 },
  filaCargando: { flexDirection: 'row', alignItems: 'center' },
  informacion: { color: C.gris, fontSize: 12, marginTop: 6 },
  coordenadas: { color: C.texto, fontSize: 14, marginTop: 6, fontWeight: '600' },
  aviso: { fontSize: 11, color: C.gris, marginTop: 8 },
  pie: { textAlign: 'center', fontSize: 11, color: C.gris, marginTop: 10, lineHeight: 17 },
});

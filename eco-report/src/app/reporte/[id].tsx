import React, { useCallback, useState } from 'react';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Image, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Boton, Etiqueta, Tarjeta } from '../../components/eco-ui';
import { C } from '../../constants/eco-theme';
import { useAuth } from '../../context/AuthContext';
import { obtenerReportePorId } from '../../services/database';
import { obtenerDetalleServidor, nombreCategoria, urlFotoServidor, ReporteServidor } from '../../services/reportService';
import { ReporteLocal } from '../../types/db';

export default function DetalleReporte() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { usuario, estaAutenticado } = useAuth();
  const [local, setLocal] = useState<ReporteLocal | null>(null);
  const [remoto, setRemoto] = useState<ReporteServidor | null>(null);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);
  const [imagenError, setImagenError] = useState(false);

  useFocusEffect(useCallback(() => {
    let activo = true;
    const cargar = async () => {
      setCargando(true);
      setImagenError(false);
      if (!estaAutenticado || !usuario?.id || typeof id !== 'string') {
        if (activo) { setError('Debes iniciar sesión.'); setCargando(false); }
        return;
      }
      try {
        const pendiente = await obtenerReportePorId(id, usuario.id);
        if (pendiente) {
          if (activo) { setLocal(pendiente); setRemoto(null); setError(''); }
        } else {
          const nube = await obtenerDetalleServidor(id);
          if (activo) { setRemoto(nube); setLocal(null); setError(''); }
        }
      } catch (e) {
        if (activo) setError(e instanceof Error ? e.message : 'No se pudo obtener el detalle.');
      } finally {
        if (activo) setCargando(false);
      }
    };
    void cargar();
    return () => { activo = false; };
  }, [id, usuario?.id, estaAutenticado]));

  if (!estaAutenticado) return <View style={styles.pagina}><Boton texto="Iniciar sesión" onPress={() => router.replace('/login-staff')} /></View>;
  if (cargando) return <View style={styles.pagina}><Text style={styles.aviso}>Cargando reporte...</Text></View>;
  if (error) return <View style={styles.pagina}><Text style={styles.aviso}>{error}</Text></View>;
  if (!local && !remoto) return <View style={styles.pagina}><Text style={styles.aviso}>No se encontró el reporte.</Text></View>;

  const categoria = local?.tipo_dano_nombre ?? (remoto ? nombreCategoria(remoto) : '');
  const fotoUri = local?.foto_uri ?? urlFotoServidor(remoto?.imagen_url);
  const fecha = local?.fecha_hora ?? remoto?.fecha_creacion ?? '';
  const descripcion = local?.descripcion ?? remoto?.descripcion ?? '';
  const latitud = local?.latitud ?? remoto?.ubicacion?.coordinates?.[1];
  const longitud = local?.longitud ?? remoto?.ubicacion?.coordinates?.[0];

  const abrirMapa = () => {
    if (latitud == null || longitud == null) return;
    const coords = `${latitud},${longitud}`;
    void Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(coords)}`);
  };

  return (
    <View style={styles.pagina}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.contenido}>
        {fotoUri && !imagenError ? (
          <Image source={{ uri: fotoUri }} style={styles.foto} resizeMode="cover" onError={() => setImagenError(true)} />
        ) : (
          <Text style={styles.aviso}>Fotografía no disponible en este servidor.</Text>
        )}
        <Tarjeta>
          <Text style={styles.titulo}>{categoria}</Text>
          <Text style={styles.valor}>{local ? 'Pendiente de envío' : `Estado: ${remoto?.estado_validacion ?? 'pendiente'}`}</Text>
          <View style={styles.seccion}>
            <Etiqueta>Descripción</Etiqueta>
            <Text style={styles.valor}>{descripcion || 'Sin descripción'}</Text>
          </View>
          <View style={styles.seccion}>
            <Etiqueta>Fecha</Etiqueta>
            <Text style={styles.valor}>{new Date(fecha).toLocaleString('es-MX')}</Text>
          </View>
        </Tarjeta>
        <Tarjeta>
          <Etiqueta>Coordenadas registradas</Etiqueta>
          <Text style={styles.valor}>Latitud: {Number(latitud).toFixed(6)}</Text>
          <Text style={styles.valor}>Longitud: {Number(longitud).toFixed(6)}</Text>
          <View style={{ marginTop: 14 }}>
            <Boton texto="Ver ubicación en el mapa" secundario onPress={abrirMapa} />
          </View>
        </Tarjeta>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  pagina: { flex: 1, backgroundColor: C.fondo },
  contenido: { padding: 18, paddingBottom: 35 },
  aviso: { padding: 25, color: C.gris },
  foto: { width: '100%', height: 245, borderRadius: 14, marginBottom: 16 },
  titulo: { color: C.texto, fontSize: 22, fontWeight: '800', marginBottom: 14 },
  seccion: { marginTop: 20 },
  valor: { color: C.texto, fontSize: 14, lineHeight: 23 },
});

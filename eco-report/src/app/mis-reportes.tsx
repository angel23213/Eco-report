import React, { useCallback, useState } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { Alert, Image, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { StatusBar } from 'expo-status-bar';
import { Boton, Tarjeta } from '../components/eco-ui';
import { C } from '../constants/eco-theme';
import { useAuth } from '../context/AuthContext';
import { obtenerTodosLosReportesLocales, limpiarReportesAntiguos } from '../services/database';
import { sincronizarReportesPendientes } from '../services/syncService';
import { obtenerMisReportesServidor, ReporteServidor, nombreCategoria, urlFotoServidor } from '../services/reportService';
import { ReporteLocal } from '../types/db';

type Item = {
  id: string;
  titulo: string;
  fecha: string;
  imagen: string | null;
  estado: string;
  local: boolean;
};

export default function MisReportes() {
  const { usuario, estaAutenticado } = useAuth();
  const usuarioId = estaAutenticado ? usuario?.id : undefined;
  const [reportesLocal, setReportesLocal] = useState<ReporteLocal[]>([]);
  const [reportesNube, setReportesNube] = useState<ReporteServidor[]>([]);
  const [actualizando, setActualizando] = useState(false);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    if (!usuarioId) {
      setReportesLocal([]);
      setReportesNube([]);
      return;
    }
    const locales = await obtenerTodosLosReportesLocales(usuarioId);
    setReportesLocal(locales);
    try {
      const remotos = await obtenerMisReportesServidor();
      setReportesNube(remotos);
      setError('');
    } catch {
      setError('No se pudo consultar la nube. Se muestran los reportes pendientes locales.');
      setReportesNube([]);
    }
  }, [usuarioId]);

  const actualizar = useCallback(async () => {
    if (!usuarioId) return;
    setActualizando(true);
    try {
      await sincronizarReportesPendientes(usuarioId);
      await cargar();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo actualizar el historial.');
    } finally {
      setActualizando(false);
    }
  }, [usuarioId, cargar]);

  useFocusEffect(useCallback(() => {
    if (!usuarioId) return;
    void actualizar();
    // La pantalla se actualiza también cuando se recupera la conexión.
    const desconectar = NetInfo.addEventListener((red) => {
      if (red.isConnected && red.isInternetReachable !== false) void actualizar();
    });
    return desconectar;
  }, [usuarioId, actualizar]));

  if (!usuarioId) {
    return (
      <View style={[styles.pagina, { padding: 24, justifyContent: 'center' }]}>
        <Text style={styles.titulo}>Inicia sesión</Text>
        <Text style={styles.subtitulo}>Cada cuenta tiene su propio historial de reportes.</Text>
        <Boton texto="Iniciar sesión" onPress={() => router.replace('/login-staff')} />
      </View>
    );
  }

  const items: Item[] = [
    ...reportesLocal.map((r) => ({
      id: r.id, titulo: r.tipo_dano_nombre, fecha: r.fecha_hora,
      imagen: r.foto_uri, estado: 'Pendiente de envío', local: true,
    })),
    ...reportesNube.map((r) => ({
      id: r._id, titulo: nombreCategoria(r), fecha: r.fecha_creacion,
      imagen: urlFotoServidor(r.imagen_url),
      estado: r.estado_validacion === 'validado' ? 'Validado' : r.estado_validacion === 'rechazado' ? 'Rechazado' : 'En revisión',
      local: false,
    })),
  ].sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());

  const confirmarLimpieza = () => {
    Alert.alert(
      'Eliminar reportes antiguos',
      'Se eliminarán del dispositivo los registros antiguos sin propietario y los restos ya sincronizados. Los pendientes de tu cuenta no se borrarán. Esta acción no elimina registros de MongoDB.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar antiguos', style: 'destructive',
          onPress: () => {
            void limpiarReportesAntiguos().then((numero) => {
              Alert.alert('Limpieza completa', `${numero} registro(s) locales antiguos eliminados.`);
              void cargar();
            }).catch((e) => Alert.alert('Error', e instanceof Error ? e.message : 'No se pudo limpiar.'));
          },
        },
      ]
    );
  };

  return (
    <View style={styles.pagina}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={styles.contenido}
        refreshControl={<RefreshControl refreshing={actualizando} onRefresh={() => void actualizar()} />}
      >
        <Text style={styles.titulo}>Mis reportes</Text>
        <Text style={styles.subtitulo}>{reportesNube.length} en servidor · {reportesLocal.length} pendiente(s)</Text>
        <Tarjeta>
          <Text style={styles.ayuda}>El envío es automático al guardar, al recuperar Internet y al volver a la aplicación.</Text>
          <Boton texto={actualizando ? 'Actualizando...' : 'Actualizar historial'} onPress={() => void actualizar()} disabled={actualizando} secundario />
        </Tarjeta>
        {!!error && <Text style={styles.error}>{error}</Text>}
        {items.length === 0 ? (
          <Tarjeta>
            <Text style={styles.vacio}>No hay reportes en esta cuenta.</Text>
            <Boton texto="Crear reporte" onPress={() => router.push('/nuevo-reporte')} />
          </Tarjeta>
        ) : items.map((rep) => (
          <Pressable
            key={(rep.local ? 'local-' : 'nube-') + rep.id}
            onPress={() => router.push({ pathname: '/reporte/[id]', params: { id: rep.id } })}
            accessibilityRole="button"
          >
            <Tarjeta style={styles.item}>
              {rep.imagen ? <Image source={{ uri: rep.imagen }} style={styles.miniatura} /> : <View style={styles.miniatura} />}
              <View style={styles.textos}>
                <Text style={styles.categoria} numberOfLines={2}>{rep.titulo}</Text>
                <Text style={styles.fecha}>{new Date(rep.fecha).toLocaleDateString('es-MX')}</Text>
                <Text style={[styles.estado, rep.local ? styles.pendiente : styles.enNube]}>{rep.estado}</Text>
              </View>
              <Text style={styles.flecha}>›</Text>
            </Tarjeta>
          </Pressable>
        ))}
        {__DEV__ && (
          <Pressable onPress={confirmarLimpieza} style={{ marginTop: 20, padding: 12 }}>
            <Text style={[styles.ayuda, { textDecorationLine: 'underline' }]}>Limpiar registros locales antiguos (solo desarrollo)</Text>
          </Pressable>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  pagina: { flex: 1, backgroundColor: C.fondo },
  contenido: { padding: 18, paddingBottom: 35 },
  titulo: { color: C.texto, fontWeight: '800', fontSize: 24, marginBottom: 6 },
  subtitulo: { color: C.gris, fontSize: 13, marginBottom: 18 },
  ayuda: { textAlign: 'center', color: C.gris, fontSize: 12, marginBottom: 8 },
  vacio: { color: C.gris, fontSize: 14, textAlign: 'center', marginBottom: 12 },
  error: { color: C.rojo, marginBottom: 12 },
  item: { flexDirection: 'row', alignItems: 'center', padding: 13, gap: 12 },
  miniatura: { width: 79, height: 79, borderRadius: 9, backgroundColor: C.fondo },
  textos: { flex: 1 },
  categoria: { fontSize: 14, color: C.texto, fontWeight: '700' },
  fecha: { fontSize: 11, color: C.gris, marginTop: 4 },
  estado: { marginTop: 9, alignSelf: 'flex-start', padding: 6, overflow: 'hidden', borderRadius: 6, fontWeight: '700', fontSize: 12 },
  pendiente: { color: C.vino, backgroundColor: C.vinoSuave },
  enNube: { color: '#17643f', backgroundColor: '#E2F3EA' },
  flecha: { color: C.vino, fontSize: 24 },
});

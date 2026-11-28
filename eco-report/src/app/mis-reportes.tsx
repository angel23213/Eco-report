import React, { useCallback, useState } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Boton, Estado, Tarjeta } from '../components/eco-ui';
import { C } from '../constants/eco-theme';
import { obtenerTodosLosReportesLocales } from '../services/database';
import { sincronizarReportesPendientes } from '../services/syncService';
import { ReporteLocal } from '../types/db';

export default function MisReportes() {
  const [reportes, setReportes] = useState<ReporteLocal[]>([]);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    try {
      setReportes(await obtenerTodosLosReportesLocales());
      setError('');
    } catch {
      setError('No se pudieron consultar los reportes guardados.');
    }
  }, []);

  useFocusEffect(useCallback(() => {
    void cargar();
  }, [cargar]));

  const sincronizar = async () => {
    if (enviando) return;
    setEnviando(true);
    try {
      const resultado = await sincronizarReportesPendientes();
      await cargar();
      Alert.alert(
        resultado.exito ? 'Sincronización' : 'Envío pendiente',
        resultado.exito
          ? resultado.cantidad > 0
            ? `${resultado.cantidad} reporte(s) enviado(s) correctamente.`
            : 'No hay reportes pendientes de envío.'
          : `${resultado.cantidad} enviado(s). ${resultado.error ?? 'Quedaron reportes pendientes.'}`
      );
    } catch (e) {
      Alert.alert('Sincronización', e instanceof Error ? e.message : 'No fue posible sincronizar.');
    } finally {
      setEnviando(false);
    }
  };

  const pendientes = reportes.filter(r => r.estado_sincronizacion === 'pendiente').length;

  return (
    <View style={styles.pagina}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.contenido}>
        <Text style={styles.titulo}>Mis reportes</Text>
        <Text style={styles.subtitulo}>{reportes.length} guardado(s) · {pendientes} pendiente(s)</Text>

        <Tarjeta>
          <Boton texto={enviando ? 'Enviando...' : 'Sincronizar pendientes'} onPress={sincronizar} disabled={enviando || pendientes === 0} />
          <Text style={styles.ayuda}>El envío requiere que el servidor esté disponible.</Text>
        </Tarjeta>

        {!!error && <Text style={styles.error}>{error}</Text>}
        {reportes.length === 0 ? (
          <Tarjeta>
            <Text style={styles.vacio}>Todavía no hay reportes.</Text>
            <Boton texto="Crear reporte" onPress={() => router.push('/nuevo-reporte')} />
          </Tarjeta>
        ) : (
          reportes.map((reporte) => (
            <Pressable
              key={reporte.id}
              accessibilityRole="button"
              onPress={() => router.push({ pathname: '/reporte/[id]', params: { id: reporte.id } })}
            >
              <Tarjeta style={styles.item}>
                <Image source={{ uri: reporte.foto_uri }} style={styles.miniatura} />
                <View style={styles.textos}>
                  <Text style={styles.categoria} numberOfLines={2}>{reporte.tipo_dano_nombre}</Text>
                  <Text style={styles.fecha}>{new Date(reporte.fecha_hora).toLocaleDateString('es-MX')}</Text>
                  <View style={styles.estado}><Estado sincronizado={reporte.estado_sincronizacion === 'sincronizado'} /></View>
                </View>
                <Text style={styles.flecha}>›</Text>
              </Tarjeta>
            </Pressable>
          ))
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
  ayuda: { textAlign: 'center', color: C.gris, fontSize: 11, marginTop: 7 },
  vacio: { color: C.gris, fontSize: 14, textAlign: 'center', marginBottom: 12 },
  error: { color: C.rojo, marginBottom: 12 },
  item: { flexDirection: 'row', alignItems: 'center', padding: 13, gap: 12 },
  miniatura: { width: 79, height: 79, borderRadius: 9, backgroundColor: C.fondo },
  textos: { flex: 1 },
  categoria: { fontSize: 14, color: C.texto, fontWeight: '700' },
  fecha: { fontSize: 11, color: C.gris, marginTop: 4 },
  estado: { marginTop: 9 },
  flecha: { color: C.vino, fontSize: 24 },
});

import React, { useCallback, useState } from 'react';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Image, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Boton, Estado, Etiqueta, Tarjeta } from '../../components/eco-ui';
import { C } from '../../constants/eco-theme';
import { obtenerReportePorId } from '../../services/database';
import { ReporteLocal } from '../../types/db';

export default function DetalleReporte() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [reporte, setReporte] = useState<ReporteLocal | null>(null);
  const [cargando, setCargando] = useState(true);

  useFocusEffect(useCallback(() => {
    let activo = true;
    (async () => {
      try {
        const dato = await obtenerReportePorId(typeof id === 'string' ? id : '');
        if (activo) setReporte(dato);
      } finally {
        if (activo) setCargando(false);
      }
    })();
    return () => { activo = false; };
  }, [id]));

  if (cargando) return <View style={styles.pagina}><Text style={styles.aviso}>Cargando reporte...</Text></View>;
  if (!reporte) return <View style={styles.pagina}><Text style={styles.aviso}>No se encontró el reporte.</Text></View>;

  const abrirMapa = () => {
    const coordenadas = `${reporte.latitud},${reporte.longitud}`;
    void Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(coordenadas)}`);
  };

  return (
    <View style={styles.pagina}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.contenido}>
        <Image source={{ uri: reporte.foto_uri }} style={styles.foto} resizeMode="cover" />
        <Tarjeta>
          <Text style={styles.titulo}>{reporte.tipo_dano_nombre}</Text>
          <Estado sincronizado={reporte.estado_sincronizacion === 'sincronizado'} />
          <View style={styles.seccion}>
            <Etiqueta>Descripción</Etiqueta>
            <Text style={styles.valor}>{reporte.descripcion || 'Sin descripción'}</Text>
          </View>
          <View style={styles.seccion}>
            <Etiqueta>Fecha</Etiqueta>
            <Text style={styles.valor}>{new Date(reporte.fecha_hora).toLocaleString('es-MX')}</Text>
          </View>
        </Tarjeta>

        <Tarjeta>
          <Etiqueta>Coordenadas registradas</Etiqueta>
          <Text style={styles.valor}>Latitud: {reporte.latitud.toFixed(6)}</Text>
          <Text style={styles.valor}>Longitud: {reporte.longitud.toFixed(6)}</Text>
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

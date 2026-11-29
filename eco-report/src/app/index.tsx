import React, { useCallback, useState } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Boton, Estado, Tarjeta } from '../components/eco-ui';
import SidebarDrawer from '../components/SidebarDrawer';
import { C } from '../constants/eco-theme';
import { initDatabase, obtenerTodosLosReportesLocales } from '../services/database';
import { ReporteLocal } from '../types/db';
import { useAuth } from '../context/AuthContext';
import { obtenerMisReportesServidor, nombreCategoria, ReporteServidor } from '../services/reportService';

export default function Inicio() {
  const { usuario, estaAutenticado } = useAuth();
  const usuarioId = estaAutenticado ? usuario?.id : undefined;
  const [reportesNube, setReportesNube] = useState<ReporteServidor[]>([]);
  const [reportes, setReportes] = useState<ReporteLocal[]>([]);
  const [error, setError] = useState('');
  const [menuAbierto, setMenuAbierto] = useState(false);

  useFocusEffect(useCallback(() => {
    let activo = true;
    (async () => {
      try {
        await initDatabase();
        if (!usuarioId) {
          if (activo) { setReportes([]); setReportesNube([]); setError(''); }
          return;
        }
        const datos = await obtenerTodosLosReportesLocales(usuarioId);
        if (activo) { setReportes(datos); setError(''); }
        try {
          const nube = await obtenerMisReportesServidor();
          if (activo) setReportesNube(nube);
        } catch {
          if (activo) setReportesNube([]); // Sin conexión, conservamos pendientes.
        }
      } catch {
        if (activo) setError('No se pudo cargar el almacenamiento local.');
      }
    })();
    return () => { activo = false; };
  }, [usuarioId]));

  const pendientes = reportes.length;
  const irA = (ruta: '/nuevo-reporte' | '/mis-reportes') => {
    router.push(estaAutenticado ? ruta : '/login-staff');
  };

  return (
    <SafeAreaView style={styles.area} edges={['top']}>
      <StatusBar style="light" />
      <ScrollView style={styles.fondo} contentContainerStyle={styles.cuerpo}>
        <View style={styles.encabezado}>
          <View style={styles.barraSuperior}>
            <Pressable
              onPress={() => setMenuAbierto(true)}
              style={({ pressed }) => [styles.botonMenu, pressed && styles.presionado]}
              accessibilityLabel="Abrir menú lateral"
            >
              <Text style={styles.iconoMenu}>☰</Text>
              <Text style={styles.textoMenu}>Menú</Text>
            </Pressable>
          </View>

          <Text style={styles.marca}>ECO REPORTE</Text>
          <Text style={styles.submarca}>COMUNITARIO</Text>
          <View style={styles.acento} />
          <Text style={styles.titulo}>Cuidemos nuestros espacios públicos.</Text>
          <Text style={styles.subtitulo}>Registra daños en tu comunidad y consulta tus reportes.</Text>
        </View>

        <View style={styles.contenido}>
          <Tarjeta>
            <Text style={styles.seccion}>Participación ciudadana</Text>
            <Text style={styles.descripcion}>Elige una opción para continuar.</Text>
            <Boton texto="Nuevo reporte" onPress={() => irA('/nuevo-reporte')} />
            <Boton texto="Mis reportes" secundario onPress={() => irA('/mis-reportes')} />
          </Tarjeta>

          <View style={styles.resumen}>
            <Tarjeta style={styles.resumenItem}>
              <Text style={styles.cifra}>{reportesNube.length}</Text>
              <Text style={styles.resumenTexto}>En servidor</Text>
            </Tarjeta>
            <Tarjeta style={styles.resumenItem}>
              <Text style={styles.cifra}>{pendientes}</Text>
              <Text style={styles.resumenTexto}>Pendientes</Text>
            </Tarjeta>
          </View>

          {(reportes.length > 0 || reportesNube.length > 0) && (
            <Tarjeta>
              <Text style={styles.seccion}>Último reporte</Text>
              <Text style={styles.ultimoTitulo}>{reportes.length > 0 ? reportes[0].tipo_dano_nombre : nombreCategoria(reportesNube[0])}</Text>
              <View style={{ marginTop: 12 }}>
                <Estado sincronizado={reportes.length === 0} />
              </View>
            </Tarjeta>
          )}
          {!!error && <Text style={styles.error}>{error}</Text>}
          <Text style={styles.pie}>Eco Reporte Comunitario</Text>
        </View>
      </ScrollView>

      <SidebarDrawer visible={menuAbierto} onClose={() => setMenuAbierto(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  area: { flex: 1, backgroundColor: C.vino },
  fondo: { flex: 1, backgroundColor: C.fondo },
  cuerpo: { flexGrow: 1 },
  encabezado: {
    backgroundColor: C.vino,
    paddingHorizontal: 26,
    paddingTop: 16,
    paddingBottom: 78,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  barraSuperior: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    marginBottom: 16,
  },
  botonMenu: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: C.vinoOscuro,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#7A3E52',
  },
  iconoMenu: {
    color: C.blanco,
    fontSize: 16,
    fontWeight: '700',
  },
  textoMenu: {
    color: C.blanco,
    fontSize: 13,
    fontWeight: '700',
  },
  presionado: {
    opacity: 0.8,
  },
  marca: { color: C.blanco, letterSpacing: 2, fontWeight: '800', fontSize: 17 },
  submarca: { color: '#E9D9DE', letterSpacing: 3, fontSize: 10, marginTop: 5 },
  acento: { width: 60, height: 3, backgroundColor: C.dorado, marginVertical: 28 },
  titulo: { color: C.blanco, fontSize: 28, fontWeight: '700', lineHeight: 36 },
  subtitulo: { color: '#F1DBE1', fontSize: 14, lineHeight: 21, marginTop: 12 },
  contenido: { marginTop: -42, paddingHorizontal: 18, paddingBottom: 26 },
  seccion: { color: C.texto, fontSize: 19, fontWeight: '700', marginBottom: 7 },
  descripcion: { color: C.gris, fontSize: 13, marginBottom: 16 },
  resumen: { flexDirection: 'row', gap: 12 },
  resumenItem: { flex: 1 },
  cifra: { color: C.vino, fontSize: 29, fontWeight: '800' },
  resumenTexto: { color: C.gris, fontSize: 12, marginTop: 4 },
  ultimoTitulo: { color: C.texto, fontSize: 15, marginTop: 6 },
  error: { color: C.rojo, textAlign: 'center' },
  pie: { color: C.gris, fontSize: 11, textAlign: 'center', marginTop: 10 },
});
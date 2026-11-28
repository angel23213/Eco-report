import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { API_BASE_URL } from '../config/api';
import { C } from '../constants/eco-theme';
import { Spacing } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { authFetch } from '../services/authService';

type EstadoValidacion = 'pendiente' | 'validado' | 'rechazado';

interface ReporteItem {
  _id?: string;
  id?: string;
  titulo?: string;
  tipo_dano_nombre?: string;
  descripcion?: string;
  ubicacion?:
    | string
    | {
        direccion?: string;
        lat?: number;
        lng?: number;
        coordinates?: [number, number];
      };
  estado?: string;
  estado_validacion?: EstadoValidacion | string;
  tipo_dano?: string | { _id?: string; nombre?: string };
  categoria?: string | { nombre?: string };
  imagen_url?: string;
  imagen?: string;
  fotoUri?: string;
  foto_url?: string;
  fecha_creacion?: string;
  createdAt?: string;
}

function normalizarEstado(rep: ReporteItem): EstadoValidacion {
  const raw = String(rep.estado_validacion || rep.estado || 'pendiente')
    .trim()
    .toLowerCase();
  if (raw === 'validado' || raw === 'validada') return 'validado';
  if (raw === 'rechazado' || raw === 'rechazada') return 'rechazado';
  return 'pendiente';
}

function obtenerCategoria(rep: ReporteItem): string {
  const fuente = rep.tipo_dano ?? rep.categoria;
  if (!fuente) return 'General';
  if (typeof fuente === 'string') return fuente;
  return fuente.nombre || 'General';
}

function resolverUrlImagen(rep: ReporteItem): string | null {
  const candidata = rep.imagen_url || rep.foto_url || rep.imagen || rep.fotoUri;
  if (!candidata || typeof candidata !== 'string') return null;
  const limpia = candidata.trim();
  if (!limpia) return null;
  if (
    limpia.startsWith('http://') ||
    limpia.startsWith('https://') ||
    limpia.startsWith('file://') ||
    limpia.startsWith('content://')
  ) {
    return limpia;
  }
  const base = API_BASE_URL.replace(/\/+$/, '');
  const path = limpia.startsWith('/') ? limpia : `/${limpia}`;
  return `${base}${path}`;
}

function formatearUbicacion(ub: ReporteItem['ubicacion']): string | null {
  if (!ub) return null;
  if (typeof ub === 'string') return ub;
  if (ub.direccion) return ub.direccion;
  if (Array.isArray(ub.coordinates) && ub.coordinates.length >= 2) {
    const [lng, lat] = ub.coordinates;
    return `Lat: ${Number(lat).toFixed(5)}, Lng: ${Number(lng).toFixed(5)}`;
  }
  if (typeof ub.lat === 'number' && typeof ub.lng === 'number') {
    return `Lat: ${ub.lat.toFixed(5)}, Lng: ${ub.lng.toFixed(5)}`;
  }
  return null;
}

export default function ValidarReportesScreen() {
  const { esGestor, esAdmin, estaAutenticado } = useAuth();
  const puedeValidar = estaAutenticado && (esGestor || esAdmin);

  const [reportes, setReportes] = useState<ReporteItem[]>([]);
  const [filtroEstado, setFiltroEstado] = useState<EstadoValidacion>('pendiente');
  const [reporteEnRevision, setReporteEnRevision] = useState<ReporteItem | null>(null);

  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [enviandoDecision, setEnviandoDecision] = useState(false);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const cargarReportes = useCallback(async () => {
    setErrorMsg(null);
    try {
      const res = await authFetch('/api/reports');
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.message || 'No se pudieron cargar los reportes');
      }
      const lista = Array.isArray(data)
        ? data
        : data?.data || data?.reportes || [];
      setReportes(Array.isArray(lista) ? lista : []);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Error al cargar reportes');
    } finally {
      setCargando(false);
      setRefrescando(false);
    }
  }, []);

  useEffect(() => {
    if (puedeValidar) {
      cargarReportes();
    } else {
      setCargando(false);
    }
  }, [puedeValidar, cargarReportes]);

  const reportesFiltrados = useMemo(() => {
    return reportes.filter((rep) => normalizarEstado(rep) === filtroEstado);
  }, [reportes, filtroEstado]);

  const decidirReporte = async (
    reporte: ReporteItem,
    nuevoEstado: 'validado' | 'rechazado'
  ) => {
    const reporteId = reporte._id || reporte.id;
    if (!reporteId) {
      setErrorMsg('El reporte no tiene un identificador válido.');
      return;
    }

    setMensaje(null);
    setErrorMsg(null);
    setEnviandoDecision(true);

    try {
      const res = await authFetch(`/api/reports/${reporteId}/validate`, {
        method: 'PATCH',
        body: JSON.stringify({ estado_validacion: nuevoEstado }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || data?.success === false) {
        throw new Error(data?.message || 'No se pudo actualizar el reporte');
      }

      const actualizadoBackend: Partial<ReporteItem> =
        data?.data && typeof data.data === 'object' ? data.data : {};

      setReportes((prev) =>
        prev.map((item) => {
          const itemId = item._id || item.id;
          if (itemId !== reporteId) return item;
          return {
            ...item,
            ...actualizadoBackend,
            estado_validacion: nuevoEstado,
          };
        })
      );

      setReporteEnRevision(null);
      setMensaje(
        data?.message ||
          `Reporte marcado como ${nuevoEstado === 'validado' ? 'Validado' : 'Rechazado'}.`
      );
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Error al validar reporte');
    } finally {
      setEnviandoDecision(false);
    }
  };

  const salirSinCambiarEstado = () => {
    if (enviandoDecision) return;
    setReporteEnRevision(null);
  };

  if (!puedeValidar) {
    return (
      <View style={styles.centerBox}>
        <Text style={styles.restrictedTitle}>Acceso restringido</Text>
        <Text style={styles.restrictedText}>
          Esta sección está disponible únicamente para cuentas con rol Gestor o Administrador.
        </Text>
      </View>
    );
  }

  const filtros: { key: EstadoValidacion; label: string }[] = [
    { key: 'pendiente', label: 'Pendientes' },
    { key: 'validado', label: 'Válidos' },
    { key: 'rechazado', label: 'Rechazados' },
  ];

  const revisionImgUrl = reporteEnRevision
    ? resolverUrlImagen(reporteEnRevision)
    : null;
  const revisionUbicacion = reporteEnRevision
    ? formatearUbicacion(reporteEnRevision.ubicacion)
    : null;
  const revisionCategoria = reporteEnRevision
    ? obtenerCategoria(reporteEnRevision)
    : 'General';
  const revisionFecha = reporteEnRevision
    ? reporteEnRevision.fecha_creacion || reporteEnRevision.createdAt
    : undefined;

  return (
    <>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.container}
        refreshControl={
          <RefreshControl
            refreshing={refrescando}
            onRefresh={() => {
              setRefrescando(true);
              cargarReportes();
            }}
            tintColor={C.vino}
          />
        }
      >
        <Text style={styles.title}>Validación de reportes</Text>
        <Text style={styles.subtitle}>
          Filtra por estado y revisa cada reporte antes de validar o rechazar.
        </Text>

        <View style={styles.filterRow}>
          {filtros.map((f) => {
            const activo = filtroEstado === f.key;
            return (
              <Pressable
                key={f.key}
                onPress={() => setFiltroEstado(f.key)}
                style={({ pressed }) => [
                  styles.filterBtn,
                  activo && styles.filterBtnActive,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.filterBtnText,
                    activo && styles.filterBtnTextActive,
                  ]}
                >
                  {f.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {mensaje ? (
          <View style={styles.successBanner}>
            <Text style={styles.successText}>{mensaje}</Text>
          </View>
        ) : null}

        {errorMsg ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        ) : null}

        {cargando ? (
          <ActivityIndicator color={C.vino} style={styles.loader} />
        ) : reportesFiltrados.length === 0 ? (
          <View style={styles.card}>
            <Text style={styles.emptyText}>
              No hay reportes en estado "{filtroEstado}".
            </Text>
          </View>
        ) : (
          reportesFiltrados.map((rep, index) => {
            const id = rep._id || rep.id || String(index);
            const estadoActual = normalizarEstado(rep);
            const categoriaTexto = obtenerCategoria(rep);
            const tituloReporte =
              rep.titulo || rep.tipo_dano_nombre || categoriaTexto;

            return (
              <View key={id} style={styles.card}>
                <View style={styles.cardTop}>
                  <Text style={styles.categoryBadge}>{categoriaTexto}</Text>
                  <Text style={styles.statusBadge}>{estadoActual}</Text>
                </View>

                <Text style={styles.cardTitle}>{tituloReporte}</Text>
                {rep.descripcion ? (
                  <Text style={styles.cardDesc} numberOfLines={3}>
                    {rep.descripcion}
                  </Text>
                ) : null}

                <View style={styles.actionsRow}>
                  <Pressable
                    onPress={() => {
                      setErrorMsg(null);
                      setReporteEnRevision(rep);
                    }}
                    style={({ pressed }) => [
                      styles.reviewBtn,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.reviewBtnText}>Revisar</Text>
                  </Pressable>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      <Modal
        visible={Boolean(reporteEnRevision)}
        animationType="slide"
        onRequestClose={salirSinCambiarEstado}
      >
        <SafeAreaView style={styles.modalArea} edges={['top', 'bottom']}>
          <View style={styles.modalHeader}>
            <Pressable
              onPress={salirSinCambiarEstado}
              style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
              accessibilityLabel="Salir sin cambiar estado"
            >
              <Text style={styles.backArrow}>←</Text>
              <Text style={styles.backText}>Volver</Text>
            </Pressable>
            <Text style={styles.modalHeaderTitle}>Detalle del reporte</Text>
            <View style={{ width: 64 }} />
          </View>

          <ScrollView
            style={styles.flex}
            contentContainerStyle={styles.modalContent}
          >
            {reporteEnRevision ? (
              <>
                <View style={styles.detailCard}>
                  <View style={styles.cardTop}>
                    <Text style={styles.categoryBadge}>{revisionCategoria}</Text>
                    <Text style={styles.statusBadge}>
                      {normalizarEstado(reporteEnRevision)}
                    </Text>
                  </View>

                  <Text style={styles.detailTitle}>
                    {reporteEnRevision.titulo ||
                      reporteEnRevision.tipo_dano_nombre ||
                      revisionCategoria}
                  </Text>

                  {reporteEnRevision.descripcion ? (
                    <View style={styles.fieldBlock}>
                      <Text style={styles.fieldLabel}>Descripción</Text>
                      <Text style={styles.fieldValue}>
                        {reporteEnRevision.descripcion}
                      </Text>
                    </View>
                  ) : null}

                  {revisionUbicacion ? (
                    <View style={styles.fieldBlock}>
                      <Text style={styles.fieldLabel}>Ubicación</Text>
                      <Text style={styles.fieldValue}>{revisionUbicacion}</Text>
                    </View>
                  ) : null}

                  {revisionFecha ? (
                    <View style={styles.fieldBlock}>
                      <Text style={styles.fieldLabel}>Fecha de registro</Text>
                      <Text style={styles.fieldValue}>
                        {new Date(revisionFecha).toLocaleString()}
                      </Text>
                    </View>
                  ) : null}

                  <View style={styles.fieldBlock}>
                    <Text style={styles.fieldLabel}>Evidencia fotográfica</Text>
                    {revisionImgUrl ? (
                      <Image
                        source={{ uri: revisionImgUrl }}
                        style={styles.detailImage}
                        resizeMode="cover"
                      />
                    ) : (
                      <Text style={styles.mutedText}>
                        Este reporte no tiene imagen adjunta.
                      </Text>
                    )}
                  </View>
                </View>

                {errorMsg ? (
                  <View style={styles.errorBanner}>
                    <Text style={styles.errorText}>{errorMsg}</Text>
                  </View>
                ) : null}

                <View style={styles.decisionRow}>
                  <Pressable
                    disabled={enviandoDecision}
                    onPress={() =>
                      decidirReporte(reporteEnRevision, 'validado')
                    }
                    style={({ pressed }) => [
                      styles.decisionBtn,
                      styles.validarBtn,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.whiteText}>
                      {enviandoDecision ? 'Guardando...' : 'Validar'}
                    </Text>
                  </Pressable>

                  <Pressable
                    disabled={enviandoDecision}
                    onPress={() =>
                      decidirReporte(reporteEnRevision, 'rechazado')
                    }
                    style={({ pressed }) => [
                      styles.decisionBtn,
                      styles.rechazarBtn,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.rejectText}>
                      {enviandoDecision ? 'Guardando...' : 'Rechazar'}
                    </Text>
                  </Pressable>
                </View>
              </>
            ) : null}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: C.fondo },
  container: { padding: Spacing.three, gap: Spacing.three },
  centerBox: {
    flex: 1,
    backgroundColor: C.fondo,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.four,
    gap: Spacing.two,
  },
  restrictedTitle: { fontSize: 18, fontWeight: '800', color: C.texto },
  restrictedText: { fontSize: 14, color: C.gris, textAlign: 'center' },
  title: { fontSize: 22, fontWeight: '800', color: C.texto },
  subtitle: { fontSize: 14, color: C.gris },
  filterRow: { flexDirection: 'row', gap: Spacing.two },
  filterBtn: {
    flex: 1,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.two,
    borderRadius: Spacing.two + Spacing.half,
    borderWidth: 1,
    borderColor: C.borde,
    backgroundColor: C.blanco,
    alignItems: 'center',
  },
  filterBtnActive: {
    backgroundColor: C.vino,
    borderColor: C.vino,
  },
  filterBtnText: { fontSize: 13, fontWeight: '700', color: C.texto },
  filterBtnTextActive: { color: C.blanco },
  loader: { marginTop: Spacing.four },
  card: {
    backgroundColor: C.blanco,
    borderRadius: Spacing.three,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: C.borde,
    gap: Spacing.two,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryBadge: {
    backgroundColor: C.vinoSuave,
    color: C.vino,
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
    borderRadius: Spacing.two,
  },
  statusBadge: { fontSize: 12, fontWeight: '700', color: C.gris },
  cardTitle: { fontSize: 16, fontWeight: '700', color: C.texto },
  cardDesc: { fontSize: 14, color: C.gris, lineHeight: 20 },
  emptyText: { fontSize: 14, color: C.gris, textAlign: 'center' },
  mutedText: { fontSize: 13, color: C.gris },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: Spacing.one,
  },
  reviewBtn: {
    backgroundColor: C.vino,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.four,
    borderRadius: Spacing.two,
  },
  reviewBtnText: { color: C.blanco, fontSize: 13, fontWeight: '700' },
  modalArea: { flex: 1, backgroundColor: C.fondo },
  modalHeader: {
    backgroundColor: C.vino,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two + Spacing.half,
  },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, width: 64 },
  backArrow: { color: C.blanco, fontSize: 20, fontWeight: '700' },
  backText: { color: C.blanco, fontSize: 14, fontWeight: '700' },
  modalHeaderTitle: { color: C.blanco, fontSize: 16, fontWeight: '700' },
  modalContent: { padding: Spacing.three, gap: Spacing.three },
  detailCard: {
    backgroundColor: C.blanco,
    borderRadius: Spacing.three,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: C.borde,
    gap: Spacing.two + Spacing.half,
  },
  detailTitle: { fontSize: 20, fontWeight: '800', color: C.texto },
  fieldBlock: { gap: Spacing.half },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: C.gris,
    textTransform: 'uppercase',
  },
  fieldValue: { fontSize: 14, color: C.texto, lineHeight: 20 },
  detailImage: {
    width: '100%',
    height: 230,
    borderRadius: Spacing.two + Spacing.half,
    backgroundColor: C.fondo,
    marginTop: Spacing.half,
  },
  decisionRow: { flexDirection: 'row', gap: Spacing.two + Spacing.half },
  decisionBtn: {
    flex: 1,
    paddingVertical: Spacing.three,
    borderRadius: Spacing.two + Spacing.half,
    alignItems: 'center',
    justifyContent: 'center',
  },
  validarBtn: { backgroundColor: C.verde },
  rechazarBtn: {
    backgroundColor: C.vinoSuave,
    borderWidth: 1,
    borderColor: C.rojo,
  },
  whiteText: { color: C.blanco, fontSize: 14, fontWeight: '700' },
  rejectText: { color: C.rojo, fontSize: 14, fontWeight: '700' },
  successBanner: {
    backgroundColor: C.blanco,
    borderWidth: 1,
    borderColor: C.verde,
    padding: Spacing.three,
    borderRadius: Spacing.two + Spacing.half,
  },
  successText: { color: C.verde, fontSize: 13, fontWeight: '700' },
  errorBanner: {
    backgroundColor: C.vinoSuave,
    borderWidth: 1,
    borderColor: C.rojo,
    padding: Spacing.three,
    borderRadius: Spacing.two + Spacing.half,
  },
  errorText: { color: C.rojo, fontSize: 13, fontWeight: '700' },
  pressed: { opacity: 0.85 },
});
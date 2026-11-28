import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { C } from '../constants/eco-theme';
import { Spacing } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { authFetch, type RolUsuario } from '../services/authService';

interface GestorItem {
  _id?: string;
  id?: string;
  nombre: string;
  correo: string;
  rol: RolUsuario;
}

interface CategoriaItem {
  _id?: string;
  id?: string;
  nombre: string;
  descripcion?: string;
}

export default function AdminScreen() {
  const { esAdmin, estaAutenticado } = useAuth();
  const autorizado = estaAutenticado && esAdmin;

  const [gestores, setGestores] = useState<GestorItem[]>([]);
  const [categorias, setCategorias] = useState<CategoriaItem[]>([]);
  const [correoNuevoGestor, setCorreoNuevoGestor] = useState('');
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  // Categorías: crear / editar / sembrar
  const [editandoCatId, setEditandoCatId] = useState<string | null>(null);
  const [nombreCat, setNombreCat] = useState('');
  const [descCat, setDescCat] = useState('');

  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const cargarDatosAdmin = useCallback(async () => {
    setErrorMsg(null);
    try {
      const [resGestores, resCats] = await Promise.all([
        authFetch('/api/users/gestores'),
        authFetch('/api/categories'),
      ]);

      const dataGestores = await resGestores.json().catch(() => ({}));
      const dataCats = await resCats.json().catch(() => ({}));

      if (resGestores.ok) {
        const listaG = Array.isArray(dataGestores)
          ? dataGestores
          : dataGestores?.gestores || dataGestores?.data || [];
        setGestores(listaG);
      } else {
        setErrorMsg(dataGestores?.message || 'No se pudieron cargar los gestores');
      }

      if (resCats.ok) {
        const listaC = Array.isArray(dataCats)
          ? dataCats
          : dataCats?.categorias || dataCats?.data || [];
        setCategorias(listaC);
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Error al cargar datos de administración');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    if (autorizado) {
      cargarDatosAdmin();
    } else {
      setCargando(false);
    }
  }, [autorizado, cargarDatosAdmin]);

  const agregarGestor = async () => {
    setFeedback(null);
    setErrorMsg(null);

    const correoLimpio = correoNuevoGestor.trim().toLowerCase();
    if (!correoLimpio) {
      setErrorMsg('Escribe el correo de la cuenta que deseas asignar como Gestor.');
      return;
    }

    setGuardando(true);
    try {
      const res = await authFetch('/api/users/gestores', {
        method: 'POST',
        body: JSON.stringify({ correo: correoLimpio }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data?.message || 'No existe una cuenta con ese correo');
      }

      const nuevo: GestorItem | undefined = data?.gestor;
      if (nuevo) {
        setGestores((prev) => {
          const idNuevo = nuevo._id || nuevo.id;
          const sinDuplicado = prev.filter((g) => (g._id || g.id) !== idNuevo);
          return [...sinDuplicado, nuevo];
        });
      } else {
        await cargarDatosAdmin();
      }

      setCorreoNuevoGestor('');
      setFeedback(data?.message || 'Gestor agregado correctamente.');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'No existe una cuenta con ese correo');
    } finally {
      setGuardando(false);
    }
  };

  const ejecutarCambioACiudadano = async (gestor: GestorItem) => {
    const id = gestor._id || gestor.id;
    if (!id) return;

    setFeedback(null);
    setErrorMsg(null);
    setGuardando(true);
    try {
      const res = await authFetch(`/api/users/gestores/${id}/ciudadano`, {
        method: 'PATCH',
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data?.message || 'No se pudo cambiar el rol a Ciudadano');
      }

      setGestores((prev) => prev.filter((g) => (g._id || g.id) !== id));
      setFeedback(`${gestor.nombre} volvió al rol Ciudadano.`);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Error al actualizar el rol');
    } finally {
      setGuardando(false);
    }
  };

  const confirmarCambiarACiudadano = (gestor: GestorItem) => {
    Alert.alert(
      'Cambiar a Ciudadano',
      `¿Deseas quitarle el rol de Gestor a ${gestor.nombre} (${gestor.correo})? Pasará a Ciudadano.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sí, cambiar',
          style: 'destructive',
          onPress: () => ejecutarCambioACiudadano(gestor),
        },
      ]
    );
  };

  const guardarCategoria = async () => {
    setFeedback(null);
    setErrorMsg(null);
    if (!nombreCat.trim()) {
      setErrorMsg('Escribe el nombre de la categoría.');
      return;
    }

    setGuardando(true);
    try {
      const esEdicion = Boolean(editandoCatId);
      const endpoint = esEdicion ? `/api/categories/${editandoCatId}` : '/api/categories';
      const method = esEdicion ? 'PUT' : 'POST';

      const res = await authFetch(endpoint, {
        method,
        body: JSON.stringify({
          nombre: nombreCat.trim(),
          descripcion: descCat.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.message || 'No se pudo guardar la categoría');
      }

      const guardada: CategoriaItem = data?.categoria ||
        data || {
          id: editandoCatId || String(Date.now()),
          nombre: nombreCat.trim(),
          descripcion: descCat.trim(),
        };

      if (esEdicion) {
        setCategorias((prev) =>
          prev.map((c) => ((c._id || c.id) === editandoCatId ? { ...c, ...guardada } : c))
        );
        setFeedback('Categoría actualizada.');
      } else {
        setCategorias((prev) => [...prev, guardada]);
        setFeedback('Categoría creada.');
      }

      setEditandoCatId(null);
      setNombreCat('');
      setDescCat('');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Error al guardar categoría');
    } finally {
      setGuardando(false);
    }
  };

  const sembrarCategorias = async () => {
    setFeedback(null);
    setErrorMsg(null);
    setGuardando(true);
    try {
      const res = await authFetch('/api/categories/seed', { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.message || 'No se pudieron sembrar las categorías');
      }
      setFeedback(data?.message || 'Categorías sembradas correctamente.');
      await cargarDatosAdmin();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Error al sembrar categorías');
    } finally {
      setGuardando(false);
    }
  };

  const iniciarEdicionCategoria = (cat: CategoriaItem) => {
    setEditandoCatId(cat._id || cat.id || null);
    setNombreCat(cat.nombre);
    setDescCat(cat.descripcion || '');
  };

  if (!autorizado) {
    return (
      <View style={styles.centerBox}>
        <Text style={styles.restrictedTitle}>Solo para Administradores</Text>
        <Text style={styles.restrictedText}>
          Inicia sesión con una cuenta de Administrador para gestionar gestores y categorías.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.container}>
      <Text style={styles.title}>Panel de Administración</Text>
      <Text style={styles.subtitle}>Administra tus gestores y categorías.</Text>

      {feedback ? (
        <View style={styles.successBox}>
          <Text style={styles.successText}>{feedback}</Text>
        </View>
      ) : null}

      {errorMsg ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{errorMsg}</Text>
        </View>
      ) : null}

      {cargando ? (
        <ActivityIndicator color={C.vino} style={styles.loader} />
      ) : (
        <>
          {/* GESTORES */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Gestores activos</Text>

            <View style={styles.addGestorBox}>
              <TextInput
                style={styles.input}
                placeholder="Correo de usuario registrado (ej. gestor@correo.com)"
                placeholderTextColor={C.gris}
                keyboardType="email-address"
                autoCapitalize="none"
                value={correoNuevoGestor}
                onChangeText={setCorreoNuevoGestor}
                editable={!guardando}
              />
              <Pressable
                disabled={guardando}
                onPress={agregarGestor}
                style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
              >
                <Text style={styles.primaryBtnText}>Agregar gestor</Text>
              </Pressable>
            </View>

            {gestores.length === 0 ? (
              <Text style={styles.mutedText}>No hay gestores asignados actualmente.</Text>
            ) : (
              gestores.map((g, idx) => {
                const gid = g._id || g.id || String(idx);
                return (
                  <View key={gid} style={styles.gestorRow}>
                    <View style={styles.userInfo}>
                      <Text style={styles.userName}>{g.nombre}</Text>
                      <Text style={styles.userEmail}>{g.correo}</Text>
                    </View>
                    <Pressable
                      disabled={guardando}
                      onPress={() => confirmarCambiarACiudadano(g)}
                      style={({ pressed }) => [styles.demoteBtn, pressed && styles.pressed]}
                    >
                      <Text style={styles.demoteBtnText}>Pasar a Ciudadano</Text>
                    </Pressable>
                  </View>
                );
              })
            )}
          </View>

          {/* CATEGORÍAS */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>
              {editandoCatId ? 'Modificar categoría' : 'Nueva categoría'}
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Nombre de categoría (ej. Residuos)"
              placeholderTextColor={C.gris}
              value={nombreCat}
              onChangeText={setNombreCat}
              editable={!guardando}
            />

            <TextInput
              style={styles.input}
              placeholder="Descripción breve (opcional)"
              placeholderTextColor={C.gris}
              value={descCat}
              onChangeText={setDescCat}
              editable={!guardando}
            />

            <View style={styles.formButtons}>
              <Pressable
                disabled={guardando}
                onPress={guardarCategoria}
                style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
              >
                <Text style={styles.primaryBtnText}>
                  {editandoCatId ? 'Guardar cambios' : 'Crear categoría'}
                </Text>
              </Pressable>

              <Pressable
                disabled={guardando}
                onPress={sembrarCategorias}
                style={({ pressed }) => [styles.seedBtn, pressed && styles.pressed]}
              >
                <Text style={styles.seedBtnText}>Sembrar</Text>
              </Pressable>

              {editandoCatId && (
                <Pressable
                  disabled={guardando}
                  onPress={() => {
                    setEditandoCatId(null);
                    setNombreCat('');
                    setDescCat('');
                  }}
                  style={styles.cancelBtn}
                >
                  <Text style={styles.cancelBtnText}>Cancelar</Text>
                </Pressable>
              )}
            </View>

            <View style={styles.catList}>
              {categorias.map((cat, idx) => {
                const cid = cat._id || cat.id || String(idx);
                return (
                  <View key={cid} style={styles.catItem}>
                    <View style={styles.userInfo}>
                      <Text style={styles.catName}>{cat.nombre}</Text>
                      {cat.descripcion ? (
                        <Text style={styles.catDesc}>{cat.descripcion}</Text>
                      ) : null}
                    </View>
                    <Pressable
                      onPress={() => iniciarEdicionCategoria(cat)}
                      style={styles.editBtn}
                    >
                      <Text style={styles.editBtnText}>Editar</Text>
                    </Pressable>
                  </View>
                );
              })}
            </View>
          </View>
        </>
      )}
    </ScrollView>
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
  loader: { marginTop: Spacing.four },
  sectionCard: {
    backgroundColor: C.blanco,
    borderRadius: Spacing.three,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: C.borde,
    gap: Spacing.two + Spacing.half,
  },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: C.texto },
  addGestorBox: { gap: Spacing.two },
  mutedText: { fontSize: 13, color: C.gris },
  gestorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.two,
    borderTopWidth: 1,
    borderTopColor: C.borde,
    gap: Spacing.two,
  },
  userInfo: { flex: 1, gap: Spacing.half },
  userName: { fontSize: 14, fontWeight: '700', color: C.texto },
  userEmail: { fontSize: 12, color: C.gris },
  demoteBtn: {
    paddingVertical: Spacing.one + Spacing.half,
    paddingHorizontal: Spacing.two + Spacing.half,
    borderRadius: Spacing.two,
    borderWidth: 1,
    borderColor: C.rojo,
    backgroundColor: C.vinoSuave,
  },
  demoteBtnText: { color: C.rojo, fontSize: 12, fontWeight: '700' },
  input: {
    borderWidth: 1,
    borderColor: C.borde,
    borderRadius: Spacing.two + Spacing.half,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two + Spacing.half,
    fontSize: 14,
    color: C.texto,
    backgroundColor: C.fondo,
  },
  formButtons: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two, alignItems: 'center' },
  primaryBtn: {
    backgroundColor: C.vino,
    paddingVertical: Spacing.two + Spacing.half,
    paddingHorizontal: Spacing.three + Spacing.one,
    borderRadius: Spacing.two + Spacing.half,
    alignSelf: 'flex-start',
  },
  primaryBtnText: { color: C.blanco, fontSize: 14, fontWeight: '700' },
  seedBtn: {
    backgroundColor: C.vinoSuave,
    borderWidth: 1,
    borderColor: C.vino,
    paddingVertical: Spacing.two + Spacing.half,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.two + Spacing.half,
  },
  seedBtnText: { color: C.vino, fontSize: 13, fontWeight: '700' },
  cancelBtn: {
    paddingVertical: Spacing.two + Spacing.half,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.two + Spacing.half,
    borderWidth: 1,
    borderColor: C.borde,
  },
  cancelBtnText: { color: C.gris, fontSize: 13, fontWeight: '700' },
  catList: { marginTop: Spacing.two, gap: Spacing.two },
  catItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.two + Spacing.half,
    borderRadius: Spacing.two,
    backgroundColor: C.fondo,
    borderWidth: 1,
    borderColor: C.borde,
    gap: Spacing.two,
  },
  catName: { fontSize: 14, fontWeight: '700', color: C.texto },
  catDesc: { fontSize: 12, color: C.gris },
  editBtn: {
    paddingVertical: Spacing.one + Spacing.half,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.two,
    backgroundColor: C.vinoSuave,
    borderWidth: 1,
    borderColor: C.vino,
  },
  editBtnText: { color: C.vino, fontSize: 12, fontWeight: '700' },
  successBox: {
    backgroundColor: C.blanco,
    borderWidth: 1,
    borderColor: C.verde,
    padding: Spacing.three,
    borderRadius: Spacing.two + Spacing.half,
  },
  successText: { color: C.verde, fontSize: 13, fontWeight: '700' },
  errorBox: {
    backgroundColor: C.vinoSuave,
    borderWidth: 1,
    borderColor: C.rojo,
    padding: Spacing.three,
    borderRadius: Spacing.two + Spacing.half,
  },
  errorText: { color: C.rojo, fontSize: 13, fontWeight: '700' },
  pressed: { opacity: 0.85 },
});
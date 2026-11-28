import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { C } from '../constants/eco-theme';
import { Spacing } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import type { RolUsuario } from '../services/authService';

const REGISTER_ROUTE = '/registro' as Href;
const HOME_ROUTE = '/' as Href;
const MIS_REPORTES_ROUTE = '/mis-reportes' as Href;

function getRouteForRole(rol: RolUsuario): Href {
  switch (rol) {
    case 'Administrador':
      return HOME_ROUTE;
    case 'Gestor':
      return HOME_ROUTE;
    case 'Ciudadano':
    default:
      return MIS_REPORTES_ROUTE;
  }
}

export default function LoginStaffScreen() {
  const router = useRouter();
  const { usuario, rol, estaAutenticado, iniciarSesion, cerrarSesion } = useAuth();

  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [ocultarPassword, setOcultarPassword] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogin = async () => {
    setErrorMsg(null);

    if (!correo.trim() || !password) {
      setErrorMsg('Ingresa tu correo y contraseña.');
      return;
    }

    setEnviando(true);
    try {
      const usuarioAutenticado = await iniciarSesion(correo, password);
      router.replace(getRouteForRole(usuarioAutenticado.rol));
    } catch (err: unknown) {
      const mensaje =
        err instanceof Error ? err.message : 'Credenciales inválidas o error de conexión.';
      setErrorMsg(mensaje);
    } finally {
      setEnviando(false);
    }
  };

  const handleLogout = async () => {
    setErrorMsg(null);
    setEnviando(true);
    try {
      await cerrarSesion();
      setPassword('');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <Text style={styles.badge}>ECO REPORTE COMUNITARIO</Text>
          <Text style={styles.title}>Iniciar sesión</Text>
          <Text style={styles.subtitle}>
            Accede con tu cuenta. También puedes enviar reportes
            ciudadanos sin necesidad de iniciar sesión.
          </Text>

          {estaAutenticado && usuario ? (
            <View style={styles.sessionBox}>
              <Text style={styles.sessionLabel}>Sesión activa</Text>
              <Text style={styles.sessionName}>{usuario.nombre}</Text>
              <Text style={styles.sessionMeta}>
                {usuario.correo} · Rol: <Text style={styles.bold}>{rol}</Text>
              </Text>

              <Pressable
                style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
                onPress={() => router.replace(getRouteForRole(usuario.rol))}
                disabled={enviando}
              >
                <Text style={styles.primaryBtnText}>Ir a mi panel</Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [styles.dangerOutlineBtn, pressed && styles.pressed]}
                onPress={handleLogout}
                disabled={enviando}
              >
                <Text style={styles.dangerOutlineText}>Cerrar sesión</Text>
              </Pressable>
            </View>
          ) : (
            <>
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Correo electrónico</Text>
                <TextInput
                  style={styles.input}
                  placeholder="correo@ecoreporte.com"
                  placeholderTextColor={C.gris}
                  value={correo}
                  onChangeText={setCorreo}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="email-address"
                  editable={!enviando}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Contraseña</Text>
                <View style={styles.passwordRow}>
                  <TextInput
                    style={[styles.input, styles.passwordInput]}
                    placeholder="••••••••"
                    placeholderTextColor={C.gris}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={ocultarPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    editable={!enviando}
                  />
                  <Pressable
                    style={styles.toggleBtn}
                    onPress={() => setOcultarPassword((prev) => !prev)}
                    disabled={enviando}
                  >
                    <Text style={styles.toggleBtnText}>
                      {ocultarPassword ? 'Mostrar' : 'Ocultar'}
                    </Text>
                  </Pressable>
                </View>
              </View>

              {errorMsg ? (
                <View style={styles.errorBox}>
                  <Text style={styles.errorText}>{errorMsg}</Text>
                </View>
              ) : null}

              <Pressable
                style={({ pressed }) => [
                  styles.primaryBtn,
                  enviando && styles.disabledBtn,
                  pressed && !enviando && styles.pressed,
                ]}
                onPress={handleLogin}
                disabled={enviando}
              >
                {enviando ? (
                  <ActivityIndicator color={C.blanco} />
                ) : (
                  <Text style={styles.primaryBtnText}>Iniciar sesión</Text>
                )}
              </Pressable>

              <Pressable
                style={({ pressed }) => [styles.registerBtn, pressed && styles.pressed]}
                onPress={() => router.push(REGISTER_ROUTE)}
                disabled={enviando}
              >
                <Text style={styles.registerBtnText}>¿Eres ciudadano nuevo? Crear cuenta</Text>
              </Pressable>
            </>
          )}

          <Pressable
            style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed]}
            onPress={() => router.replace(HOME_ROUTE)}
            disabled={enviando}
          >
            <Text style={styles.secondaryBtnText}>Continuar sin cuenta (reporte ciudadano)</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: C.fondo,
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: Spacing.three + Spacing.one,
  },
  card: {
    backgroundColor: C.blanco,
    borderRadius: Spacing.three,
    padding: Spacing.three + Spacing.two,
    borderWidth: 1,
    borderColor: C.borde,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: C.vinoSuave,
    color: C.vino,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    paddingHorizontal: Spacing.two + Spacing.half,
    paddingVertical: Spacing.one,
    borderRadius: 999,
    marginBottom: Spacing.two + Spacing.half,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: C.texto,
    marginBottom: Spacing.one + Spacing.half,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: C.gris,
    marginBottom: Spacing.three + Spacing.one,
  },
  fieldGroup: {
    marginBottom: Spacing.three,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: C.texto,
    marginBottom: Spacing.one + Spacing.half,
  },
  input: {
    borderWidth: 1,
    borderColor: C.borde,
    borderRadius: Spacing.two + Spacing.half,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three - Spacing.half,
    fontSize: 15,
    color: C.texto,
    backgroundColor: C.fondo,
  },
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  passwordInput: {
    flex: 1,
  },
  toggleBtn: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three - Spacing.half,
    borderRadius: Spacing.two + Spacing.half,
    borderWidth: 1,
    borderColor: C.borde,
    backgroundColor: C.vinoSuave,
  },
  toggleBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: C.vino,
  },
  errorBox: {
    backgroundColor: C.vinoSuave,
    borderWidth: 1,
    borderColor: C.rojo,
    borderRadius: Spacing.two + Spacing.half,
    padding: Spacing.three - Spacing.one,
    marginBottom: Spacing.three,
  },
  errorText: {
    color: C.rojo,
    fontSize: 13,
    fontWeight: '600',
  },
  primaryBtn: {
    backgroundColor: C.vino,
    borderRadius: Spacing.two + Spacing.half,
    paddingVertical: Spacing.three + Spacing.half,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.one,
  },
  primaryBtnText: {
    color: C.blanco,
    fontSize: 15,
    fontWeight: '700',
  },
  registerBtn: {
    marginTop: Spacing.three,
    paddingVertical: Spacing.two + Spacing.half,
    borderRadius: Spacing.two + Spacing.half,
    borderWidth: 1,
    borderColor: C.vino,
    backgroundColor: C.vinoSuave,
    alignItems: 'center',
  },
  registerBtnText: {
    color: C.vino,
    fontSize: 14,
    fontWeight: '700',
  },
  secondaryBtn: {
    marginTop: Spacing.two + Spacing.half,
    paddingVertical: Spacing.three - Spacing.one,
    alignItems: 'center',
  },
  secondaryBtnText: {
    color: C.gris,
    fontSize: 13,
    fontWeight: '700',
  },
  sessionBox: {
    backgroundColor: C.fondo,
    borderRadius: Spacing.two + Spacing.one,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: C.borde,
    gap: Spacing.two,
    marginBottom: Spacing.one + Spacing.half,
  },
  sessionLabel: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    color: C.verde,
  },
  sessionName: {
    fontSize: 17,
    fontWeight: '800',
    color: C.texto,
  },
  sessionMeta: {
    fontSize: 13,
    color: C.gris,
    marginBottom: Spacing.one + Spacing.half,
  },
  bold: {
    fontWeight: '700',
    color: C.texto,
  },
  dangerOutlineBtn: {
    borderWidth: 1,
    borderColor: C.rojo,
    borderRadius: Spacing.two + Spacing.half,
    paddingVertical: Spacing.two + Spacing.half,
    alignItems: 'center',
    marginTop: Spacing.one,
  },
  dangerOutlineText: {
    color: C.rojo,
    fontSize: 14,
    fontWeight: '700',
  },
  disabledBtn: {
    opacity: 0.7,
  },
  pressed: {
    opacity: 0.85,
  },
});
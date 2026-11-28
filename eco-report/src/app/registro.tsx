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
import { useRouter } from 'expo-router';
import { C } from '../constants/eco-theme';
import { Spacing } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { registerUser } from '../services/authService';

export default function RegistroScreen() {
  const router = useRouter();
  const { refrescarUsuario } = useAuth();

  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [confirmarPassword, setConfirmarPassword] = useState('');
  const [ocultarPassword, setOcultarPassword] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [exitoMsg, setExitoMsg] = useState<string | null>(null);

  const handleRegister = async () => {
    setErrorMsg(null);
    setExitoMsg(null);

    if (!nombre.trim() || !correo.trim() || !password) {
      setErrorMsg('Completa tu nombre, correo y contraseña.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    if (password !== confirmarPassword) {
      setErrorMsg('Las contraseñas no coinciden.');
      return;
    }

    setEnviando(true);
    try {
      const res = await registerUser({ nombre, correo, password });

      if (res?.token && res?.usuario) {
        await refrescarUsuario();
        router.replace('/');
        return;
      }

      setExitoMsg('Cuenta creada correctamente. Ya puedes iniciar sesión.');
      setTimeout(() => {
        router.replace('/login-staff');
      }, 1000);
    } catch (err: unknown) {
      const mensaje =
        err instanceof Error ? err.message : 'No se pudo registrar la cuenta.';
      setErrorMsg(mensaje);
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
          <Text style={styles.title}>Crear cuenta ciudadana</Text>
          <Text style={styles.subtitle}>
            Regístrate para dar seguimiento a tus reportes comunitarios.
          </Text>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Nombre completo</Text>
            <TextInput
              style={styles.input}
              placeholder="Ej. Ana López"
              placeholderTextColor={C.gris}
              value={nombre}
              onChangeText={setNombre}
              autoCapitalize="words"
              editable={!enviando}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Correo electrónico</Text>
            <TextInput
              style={styles.input}
              placeholder="correo@ejemplo.com"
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
                placeholder="Mínimo 6 caracteres"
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

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Confirmar contraseña</Text>
            <TextInput
              style={styles.input}
              placeholder="Repite tu contraseña"
              placeholderTextColor={C.gris}
              value={confirmarPassword}
              onChangeText={setConfirmarPassword}
              secureTextEntry={ocultarPassword}
              autoCapitalize="none"
              autoCorrect={false}
              editable={!enviando}
            />
          </View>

          {errorMsg ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{errorMsg}</Text>
            </View>
          ) : null}

          {exitoMsg ? (
            <View style={styles.successBox}>
              <Text style={styles.successText}>{exitoMsg}</Text>
            </View>
          ) : null}

          <Pressable
            style={({ pressed }) => [
              styles.primaryBtn,
              enviando && styles.disabledBtn,
              pressed && !enviando && styles.pressed,
            ]}
            onPress={handleRegister}
            disabled={enviando}
          >
            {enviando ? (
              <ActivityIndicator color={C.blanco} />
            ) : (
              <Text style={styles.primaryBtnText}>Registrarse</Text>
            )}
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed]}
            onPress={() => router.replace('/login-staff')}
            disabled={enviando}
          >
            <Text style={styles.secondaryBtnText}>¿Ya tienes cuenta? Inicia sesión</Text>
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
  successBox: {
    backgroundColor: C.fondo,
    borderWidth: 1,
    borderColor: C.verde,
    borderRadius: Spacing.two + Spacing.half,
    padding: Spacing.three - Spacing.one,
    marginBottom: Spacing.three,
  },
  successText: {
    color: C.verde,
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
  secondaryBtn: {
    marginTop: Spacing.three + Spacing.half,
    paddingVertical: Spacing.three - Spacing.one,
    alignItems: 'center',
  },
  secondaryBtnText: {
    color: C.vino,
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
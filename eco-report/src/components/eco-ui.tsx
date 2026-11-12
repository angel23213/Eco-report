import React from 'react';
import {
  Pressable,
  PressableProps,
  StyleSheet,
  Text,
  View,
  ViewProps,
} from 'react-native';
import { C } from '../constants/eco-theme';

export function Boton({
  texto,
  onPress,
  secundario = false,
  disabled = false,
}: {
  texto: string;
  onPress: PressableProps['onPress'];
  secundario?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.boton,
        secundario && styles.secundario,
        (disabled || pressed) && styles.opaco,
      ]}
    >
      <Text style={[styles.botonTexto, secundario && styles.secundarioTexto]}>
        {texto}
      </Text>
    </Pressable>
  );
}

export function Tarjeta({ children, style }: ViewProps) {
  return <View style={[styles.tarjeta, style]}>{children}</View>;
}

export function Etiqueta({ children }: { children: React.ReactNode }) {
  return <Text style={styles.etiqueta}>{children}</Text>;
}

export function Estado({ sincronizado }: { sincronizado: boolean }) {
  return (
    <View style={[styles.estado, sincronizado && styles.estadoCorrecto]}>
      <Text style={[styles.estadoTexto, sincronizado && styles.estadoCorrectoTexto]}>
        {sincronizado ? 'Sincronizado' : 'Pendiente de envío'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  boton: {
    paddingVertical: 15,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
    backgroundColor: C.vino,
    minHeight: 52,
    marginVertical: 5,
  },
  botonTexto: { fontSize: 15, fontWeight: '700', color: C.blanco },
  secundario: { backgroundColor: C.blanco, borderColor: C.vino, borderWidth: 1 },
  secundarioTexto: { color: C.vino },
  opaco: { opacity: 0.55 },
  tarjeta: {
    padding: 19,
    backgroundColor: C.blanco,
    borderColor: C.borde,
    borderWidth: 1,
    borderRadius: 16,
    marginBottom: 14,
  },
  etiqueta: { color: C.texto, fontWeight: '700', fontSize: 13, marginBottom: 9 },
  estado: {
    alignSelf: 'flex-start',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 20,
    backgroundColor: C.vinoSuave,
  },
  estadoTexto: { color: C.vino, fontSize: 11, fontWeight: '700' },
  estadoCorrecto: { backgroundColor: '#E8F5EE' },
  estadoCorrectoTexto: { color: C.verde },
});

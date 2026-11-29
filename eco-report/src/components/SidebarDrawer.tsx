import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { C } from '../constants/eco-theme';
import { Spacing } from '../constants/theme';
import { useAuth } from '../context/AuthContext';

interface SidebarDrawerProps {
  visible: boolean;
  onClose: () => void;
}

const ROUTES = {
  home: '/' as Href,
  nuevoReporte: '/nuevo-reporte' as Href,
  misReportes: '/mis-reportes' as Href,
  validarReportes: '/validar-reportes' as Href,
  admin: '/admin' as Href,
  login: '/login-staff' as Href,
  registro: '/registro' as Href,
};

export default function SidebarDrawer({ visible, onClose }: SidebarDrawerProps) {
  const router = useRouter();
  const { usuario, rol, estaAutenticado, esAdmin, esGestor, cerrarSesion } = useAuth();

  const navigateTo = (href: Href) => {
    onClose();
    router.push(href);
  };

  const handleLogout = async () => {
    await cerrarSesion();
    onClose();
    router.replace(ROUTES.home);
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.drawer}>
          <View style={styles.header}>
            <Text style={styles.brand}>ECO REPORTE</Text>
            <Text style={styles.subtitle}>Comunitario</Text>
            {estaAutenticado && usuario ? (
              <View style={styles.userPill}>
                <Text style={styles.userName} numberOfLines={1}>
                  {usuario.nombre}
                </Text>
                <Text style={styles.userRole}>{rol}</Text>
              </View>
            ) : (
              <Text style={styles.guestText}>Modo invitado: inicia sesión para crear reportes</Text>
            )}
          </View>

          <ScrollView style={styles.menuList} contentContainerStyle={styles.menuContent}>
            <Text style={styles.sectionTitle}>Reportes</Text>

            <Pressable style={styles.menuItem} onPress={() => navigateTo(ROUTES.home)}>
              <Text style={styles.menuText}>Inicio</Text>
            </Pressable>

            <Pressable style={styles.menuItem} onPress={() => navigateTo(ROUTES.nuevoReporte)}>
              <Text style={styles.menuText}>Nuevo reporte</Text>
            </Pressable>

            <Pressable style={styles.menuItem} onPress={() => navigateTo(ROUTES.misReportes)}>
              <Text style={styles.menuText}>Mis reportes</Text>
            </Pressable>

            {(esGestor || esAdmin) && (
              <>
                <Text style={styles.sectionTitle}>Gestión</Text>
                <Pressable
                  style={[styles.menuItem, styles.highlightItem]}
                  onPress={() => navigateTo(ROUTES.validarReportes)}
                >
                  <Text style={styles.highlightText}>Validar reportes</Text>
                </Pressable>
              </>
            )}

            {esAdmin && (
              <>
                <Text style={styles.sectionTitle}>Administración</Text>
                <Pressable
                  style={[styles.menuItem, styles.highlightItem]}
                  onPress={() => navigateTo(ROUTES.admin)}
                >
                  <Text style={styles.highlightText}>Roles y categorías</Text>
                </Pressable>
              </>
            )}
          </ScrollView>

          <View style={styles.footer}>
            {estaAutenticado ? (
              <Pressable
                style={({ pressed }) => [styles.logoutBtn, pressed && styles.pressed]}
                onPress={handleLogout}
              >
                <Text style={styles.logoutBtnText}>Cerrar sesión</Text>
              </Pressable>
            ) : (
              <View style={styles.footerAuthGroup}>
                <Pressable
                  style={({ pressed }) => [styles.loginBtn, pressed && styles.pressed]}
                  onPress={() => navigateTo(ROUTES.login)}
                >
                  <Text style={styles.loginBtnText}>Iniciar sesión</Text>
                </Pressable>
                <Pressable
                  style={({ pressed }) => [styles.registerLink, pressed && styles.pressed]}
                  onPress={() => navigateTo(ROUTES.registro)}
                >
                  <Text style={styles.registerLinkText}>Crear cuenta</Text>
                </Pressable>
              </View>
            )}
          </View>
        </View>

        <Pressable style={styles.backdrop} onPress={onClose} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: 'row',
  },
  drawer: {
    width: '78%',
    maxWidth: 310,
    backgroundColor: C.blanco,
    borderRightWidth: 1,
    borderRightColor: C.borde,
    justifyContent: 'space-between',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(40, 37, 42, 0.45)',
  },
  header: {
    backgroundColor: C.vino,
    paddingTop: Spacing.five,
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.three + Spacing.one,
    gap: Spacing.one,
  },
  brand: {
    color: C.dorado,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
  },
  subtitle: {
    color: C.blanco,
    fontSize: 20,
    fontWeight: '800',
  },
  guestText: {
    color: C.vinoSuave,
    fontSize: 12,
    marginTop: Spacing.one,
  },
  userPill: {
    marginTop: Spacing.two,
    backgroundColor: C.vinoOscuro,
    borderRadius: Spacing.two,
    padding: Spacing.two,
    gap: Spacing.half,
  },
  userName: {
    color: C.blanco,
    fontSize: 14,
    fontWeight: '700',
  },
  userRole: {
    color: C.dorado,
    fontSize: 12,
    fontWeight: '700',
  },
  menuList: {
    flex: 1,
  },
  menuContent: {
    padding: Spacing.three,
    gap: Spacing.two,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    color: C.gris,
    marginTop: Spacing.two,
    marginBottom: Spacing.half,
  },
  menuItem: {
    paddingVertical: Spacing.two + Spacing.half,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.two + Spacing.half,
    backgroundColor: C.fondo,
    borderWidth: 1,
    borderColor: C.borde,
  },
  menuText: {
    color: C.texto,
    fontSize: 14,
    fontWeight: '600',
  },
  highlightItem: {
    backgroundColor: C.vinoSuave,
    borderColor: C.vino,
  },
  highlightText: {
    color: C.vino,
    fontSize: 14,
    fontWeight: '700',
  },
  footer: {
    padding: Spacing.three,
    borderTopWidth: 1,
    borderTopColor: C.borde,
    backgroundColor: C.fondo,
  },
  footerAuthGroup: {
    alignItems: 'flex-start',
    gap: Spacing.two,
  },
  loginBtn: {
    backgroundColor: C.vino,
    paddingVertical: Spacing.two + Spacing.half,
    paddingHorizontal: Spacing.four,
    borderRadius: Spacing.two + Spacing.half,
    alignSelf: 'flex-start',
  },
  loginBtnText: {
    color: C.blanco,
    fontSize: 14,
    fontWeight: '700',
  },
  registerLink: {
    paddingVertical: Spacing.one,
  },
  registerLinkText: {
    color: C.vino,
    fontSize: 13,
    fontWeight: '700',
  },
  logoutBtn: {
    borderWidth: 1,
    borderColor: C.rojo,
    paddingVertical: Spacing.two + Spacing.half,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.two + Spacing.half,
    alignSelf: 'flex-start',
  },
  logoutBtnText: {
    color: C.rojo,
    fontSize: 13,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.82,
  },
});
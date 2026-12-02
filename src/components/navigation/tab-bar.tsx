import { Ionicons } from '@expo/vector-icons';
import type { BottomTabBarButtonProps, BottomTabNavigationOptions } from 'expo-router/js-tabs';
import { PlatformPressable } from 'expo-router/react-navigation';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PressableScale } from '@/src/components/ui/pressable-scale';
import { FloatingMaterial } from '@/src/components/ui/screen-overlays';
import { CONTENT_MAX_WIDTH, TABLET_BREAKPOINT } from '@/src/hooks/use-responsive-style';
import { fontStyle, useTheme, useThemeColors } from '@/src/hooks/use-theme';

// El menú principal es la barra de pestañas de la LIBRERÍA (expo-router), con
// los ajustes ya probados en teléfonos. No se reescribe: se configura.
//
//   const tabBar = useTabBar();
//   <Tabs screenOptions={tabBar}>
//
// Dos formas, según `tabBar.variant` del tema:
//
//   floating  Cápsula separada de las orillas, translúcida; el contenido pasa
//             por detrás.
//   docked    Barra pegada al fondo, de orilla a orilla.
//
// Cada pestaña da su `title` y su `tabBarIcon`. El ícono activo va en el
// acento y el resto en apoyo; la etiqueta activa, en tinta (el acento no
// siempre se lee como texto):
//
//   tabBarIcon: ({ focused, color }) => (
//     <Ionicons color={focused ? colors.primary : (color as string)} name="home" size={TAB_ICON_SIZE} />
//   )

export const TAB_ICON_SIZE = 24;

// Centra el bloque ícono + etiqueta, que la librería ancla ARRIBA. Lo que
// quiera centrarse respecto a la barra COMPLETA (el botón central) debe
// cancelarlo.
const FLOATING_PADDING_TOP = 2;

// Fondo translúcido de la barra flotante: el material de lo que flota, con el
// borde que la despega del contenido. Sin sombra.
function FloatingTabBarBackground() {
  const theme = useTheme();
  const colors = useThemeColors();

  return (
    <View
      style={[
        styles.background,
        { borderColor: colors.border, borderRadius: theme.tabBar.radius, borderWidth: theme.border.width },
      ]}>
      {theme.tabBar.material === 'solid' ? (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.surface, borderRadius: theme.tabBar.radius }]} />
      ) : (
        <FloatingMaterial color={colors.surface} />
      )}
    </View>
  );
}

// Botón de cada pestaña SIN la onda de Android: el de la librería trae una
// onda sin borde que se sale del botón y, en las pestañas de las orillas,
// rebasa la barra flotante (un velo oscuro en los bordes). iOS no tiene onda.
//
// Con `activePill` el ícono y la etiqueta van dentro de una píldora, centrada a lo alto de la
// barra; la de la pestaña activa lleva el tinte del acento. Todas llevan la misma píldora
// (transparente las demás) para que ninguna brinque. La librería dice cuál es la activa con
// `aria-selected`, no con `accessibilityState`.
function TabBarButton(props: BottomTabBarButtonProps) {
  const theme = useTheme();
  const colors = useThemeColors();

  if (!theme.tabBar.activePill) {
    return <PlatformPressable {...props} pressColor="transparent" />;
  }

  const selected = !!(props['aria-selected'] ?? props.accessibilityState?.selected);

  return (
    <PlatformPressable {...props} pressColor="transparent" style={[props.style, styles.pillButton]}>
      <View
        style={[
          styles.pill,
          { borderRadius: theme.tabBar.activeRadius ?? theme.tabBar.radius },
          selected ? { backgroundColor: colors.primarySoft } : null,
        ]}>
        {props.children}
      </View>
    </PlatformPressable>
  );
}

export function useTabBar(): BottomTabNavigationOptions {
  const theme = useTheme();
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { tabBar } = theme;
  const isTablet = width >= TABLET_BREAKPOINT;
  const labelType = theme.type.tab;

  const common: BottomTabNavigationOptions = {
    headerShown: false,
    // Sin transición entre pestañas: lo que se usa decenas de veces al día no
    // se anima.
    animation: 'none',
    tabBarActiveTintColor: colors.text,
    tabBarInactiveTintColor: colors.textMuted,
    tabBarLabelPosition: 'below-icon',
    tabBarButton: (props) => <TabBarButton {...props} />,
  };

  if (tabBar.variant === 'docked') {
    const bottomPadding = Math.max(insets.bottom, 4);

    return {
      ...common,
      tabBarLabelStyle: {
        ...fontStyle(theme, labelType.font),
        fontSize: labelType.size,
        marginTop: 2,
      },
      tabBarStyle: {
        backgroundColor: colors.surface,
        borderTopColor: colors.border,
        borderTopWidth: theme.border.width,
        height: tabBar.height + bottomPadding,
        paddingBottom: bottomPadding,
        paddingTop: 4,
        // En tablet la barra se acota al ancho del contenido.
        ...(isTablet ? { alignSelf: 'center', maxWidth: CONTENT_MAX_WIDTH, width: '100%' } : null),
      },
    };
  }

  const horizontalInset = isTablet ? Math.max((width - CONTENT_MAX_WIDTH) / 2, tabBar.sideMargin) : tabBar.sideMargin;

  return {
    ...common,
    // El bloque ícono + etiqueta vive en un Pressable interno anclado ARRIBA
    // (flex-start + relleno de la librería): el relleno inferior de la barra
    // no lo mueve. El centrado se logra con el relleno superior y el alto del
    // bloque (interlineado de la etiqueta y su margen). Con menos interlineado
    // se recorta el descendente de la «g».
    tabBarLabelStyle: {
      ...fontStyle(theme, labelType.font),
      fontSize: labelType.size,
      lineHeight: labelType.lineHeight,
      marginTop: -2,
    },
    tabBarBackground: () => <FloatingTabBarBackground />,
    ...(tabBar.activePill ? { tabBarActiveTintColor: colors.link } : null),
    // Cápsula flotante: despegada de los bordes, con el contenido pasando por
    // detrás (posición absoluta).
    // OJO: la barra de la librería usa las propiedades lógicas start/end (ganan
    // sobre left/right), por eso los márgenes laterales van como start/end.
    tabBarStyle: {
      backgroundColor: 'transparent',
      borderTopWidth: 0,
      bottom: Math.max(insets.bottom, 0) + tabBar.bottomMargin,
      elevation: 0,
      end: horizontalInset,
      height: tabBar.height,
      // La librería mete un relleno inferior igual al margen seguro DENTRO de
      // la barra. Aquí sobra: la barra ya flota por encima de él. Sin esto, en
      // iOS el área de contenido se encoge y todo lo que se centra sube.
      paddingBottom: 0,
      // Con píldora, el botón ya se centra solo: sin relleno arriba.
      paddingTop: tabBar.activePill ? 0 : FLOATING_PADDING_TOP,
      position: 'absolute',
      start: horizontalInset,
    },
  };
}

type TabBarActionProps = {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  // Nombre para lector de pantalla: el botón no lleva etiqueta a la vista.
  accessibilityLabel: string;
  onPress: () => void;
};

// La acción principal de la app, al centro del menú y disponible desde
// cualquier pestaña: un círculo con el color del botón principal. No es una
// pestaña: se pone como `tabBarButton` de una ruta que no muestra nada.
//
//   <Tabs.Screen
//     name="create"
//     options={{ title: '', tabBarButton: () => <TabBarAction accessibilityLabel="Nuevo" icon="add" onPress={create} /> }}
//   />
export function TabBarAction({ icon, accessibilityLabel, onPress }: TabBarActionProps) {
  const theme = useTheme();
  const colors = useThemeColors();
  const floating = theme.tabBar.variant === 'floating';
  // Casi todo el alto de la barra: 2 de margen arriba y abajo.
  const size = theme.tabBar.height - 4;

  return (
    <View
      style={[
        styles.actionSlot,
        // El espacio del botón cubre la barra COMPLETA: su altura y el margen
        // negativo cancelan el relleno superior del contenedor, así el botón
        // queda centrado respecto a la barra y no respecto al área de
        // contenido. Nada de transform aquí: el de PressableScale lo pisa.
        { height: theme.tabBar.height, marginTop: floating ? -FLOATING_PADDING_TOP : -4 },
      ]}>
      <PressableScale
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
        style={[styles.action, { backgroundColor: colors.buttonBackground, borderRadius: size / 2, height: size, width: size }]}>
        <Ionicons color={colors.buttonText} name={icon} size={26} />
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  // La píldora abraza ícono y etiqueta; el botón la centra a lo alto y a lo ancho.
  // `overflow: hidden` recorta el fondo a las esquinas: en el teléfono, sin esto el fondo podía
  // pintarse cuadrado al tocar o volver a la pestaña.
  pill: {
    alignItems: 'center',
    overflow: 'hidden',
    gap: 2,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  // El botón llena el alto de la barra (sin esto mide lo que su contenido y la píldora queda
  // pegada arriba) y centra la píldora.
  pillButton: {
    alignItems: 'center',
    backgroundColor: 'transparent',
    alignSelf: 'stretch',
    flex: 1,
    justifyContent: 'center',
    paddingBottom: 0,
    paddingTop: 0,
  },
  action: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionSlot: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  background: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
});

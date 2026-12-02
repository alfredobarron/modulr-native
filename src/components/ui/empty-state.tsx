import { Ionicons } from '@expo/vector-icons';
import { ReactNode } from 'react';
import { LayoutChangeEvent, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

import { Button } from '@/src/components/ui/button';
import { Text } from '@/src/components/ui/text';
import { useTheme, useThemeColors } from '@/src/hooks/use-theme';

type EmptyStateProps = {
  icon?: React.ComponentProps<typeof Ionicons>['name'];
  // Un dibujo de la marca en lugar del ícono con sus anillos.
  illustration?: ReactNode;
  // Qué no hay («Todavía no tienes tareas»).
  title: string;
  // Qué va a aparecer aquí o qué hacer («Cuando pidas algo, aquí vas a ver en
  // qué va»).
  subtitle?: string;
  // La acción que saca del vacío: un `Button`.
  action?: ReactNode;
  // Los pone la lista cuando va como su `ListEmptyComponent`; no hace falta
  // pasarlos a mano.
  onLayout?: (event: LayoutChangeEvent) => void;
  style?: StyleProp<ViewStyle>;
};

// Una lista o una sección sin nada que mostrar. Va como `ListEmptyComponent`
// de la lista o en el lugar del contenido.
//
// Donde hay alto de sobra (una lista vacía llena la pantalla) se acomoda solo
// un poco arriba del centro: dos partes de aire arriba por tres abajo, que es
// donde el ojo lo ve centrado. Donde no lo hay (dentro de una tarjeta, o en un
// teléfono chico) queda con su margen fijo y, si no cabe, se desplaza.
export function EmptyState({ icon = 'file-tray-outline', illustration, title, subtitle, action, onLayout, style }: EmptyStateProps) {
  const colors = useThemeColors();
  const theme = useTheme();
  const ring = { borderColor: colors.surfaceNeutral, borderWidth: theme.border.width };

  return (
    <View onLayout={onLayout} style={[styles.container, style]}>
      <View style={styles.above} />
      <View style={styles.content}>
        {/* El ícono en su círculo y dos anillos alrededor: le dan tamaño a la
            figura sin agrandar el ícono ni cargar la pantalla de color. */}
        {illustration ?? (
          <View style={[styles.ring, ring]}>
            <View style={[styles.ring, ring]}>
              <View style={[styles.icon, { backgroundColor: colors.surfaceNeutral }]}>
                <Ionicons color={colors.text} name={icon} size={34} />
              </View>
            </View>
          </View>
        )}
        <View style={styles.copy}>
          <Text style={styles.center} variant="title">
            {title}
          </Text>
          {subtitle ? (
            <Text colorToken="textMuted" style={styles.center}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        {/* En fila para centrar la acción: un `Button` se alinea al inicio de
            su columna, y aquí todo va al centro. */}
        {action ? <View style={styles.action}>{action}</View> : null}
      </View>
      <View style={styles.below} />
    </View>
  );
}

type ErrorStateProps = {
  title?: string;
  message?: string;
  onRetry?: () => void;
  onLayout?: (event: LayoutChangeEvent) => void;
  style?: StyleProp<ViewStyle>;
};

// Algo no cargó. Mismo lenguaje que el vacío y SIN rojo: no es destructivo ni
// culpa de quien usa la app; solo hay que reintentar.
export function ErrorState({
  title = 'No se pudo cargar',
  message = 'Revisa tu conexión e intenta de nuevo.',
  onRetry,
  onLayout,
  style,
}: ErrorStateProps) {
  return (
    <EmptyState
      action={onRetry ? <Button icon="refresh" label="Reintentar" onPress={onRetry} variant="secondary" /> : undefined}
      icon="cloud-offline-outline"
      onLayout={onLayout}
      style={style}
      subtitle={message}
      title={title}
    />
  );
}

const styles = StyleSheet.create({
  action: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  center: {
    textAlign: 'center',
  },
  above: {
    flexGrow: 2,
  },
  below: {
    flexGrow: 3,
  },
  container: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  content: {
    alignItems: 'center',
    gap: 16,
  },
  copy: {
    gap: 4,
  },
  icon: {
    alignItems: 'center',
    borderRadius: 999,
    height: 72,
    justifyContent: 'center',
    width: 72,
  },
  ring: {
    borderRadius: 999,
    padding: 10,
  },
});

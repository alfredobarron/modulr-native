import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

import { Card } from '@/src/components/ui/card';
import { PressableScale } from '@/src/components/ui/pressable-scale';
import { Text } from '@/src/components/ui/text';
import { useThemeColors } from '@/src/hooks/use-theme';
import type { IconName, Tone } from '@/src/theme/tokens';

type SectionCardProps = {
  // El rótulo de arriba, en mayúsculas («DETALLES», «HORARIO»).
  title: string;
  // La acción del rótulo, como enlace («Cambiar»); con `icon` es solo el ícono (el lápiz) y `label`
  // queda para el lector de pantalla.
  action?: { label: string; onPress: () => void; icon?: IconName };
  // Lo que va a la derecha del rótulo cuando no hay acción: un estado («Activo»).
  trailing?: ReactNode;
  // Pide atención: el filete del tono (`warning`).
  tone?: Tone;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

// Una parte de una ficha en su tarjeta, con su rótulo arriba y, si la hay, su
// acción a la derecha. Entre el rótulo y lo de adentro, 8.
export function SectionCard({ title, action, trailing, tone, style, children }: SectionCardProps) {
  const colors = useThemeColors();

  return (
    <Card style={[styles.card, style]} tone={tone}>
      <View style={styles.head}>
        <Text colorToken="textMuted" numberOfLines={1} style={styles.title} variant="overline">
          {title}
        </Text>
        {/* La acción es un enlace de 24 de alto, como el rótulo: un botón haría más alto el renglón.
            El toque sigue siendo amplio por el `hitSlop`. */}
        {action ? (
          <PressableScale accessibilityLabel={action.label} accessibilityRole="button" hitSlop={10} onPress={action.onPress}>
            {action.icon ? (
              <Ionicons color={colors.link} name={action.icon} size={16} />
            ) : (
              <Text colorToken="link" variant="labelStrong">
                {action.label}
              </Text>
            )}
          </PressableScale>
        ) : (
          (trailing ?? null)
        )}
      </View>
      {children}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 8,
  },
  head: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
    minHeight: 24,
  },
  title: {
    flexShrink: 1,
  },
});

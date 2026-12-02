import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

import { Text } from '@/src/components/ui/text';
import { fontStyle, toneColors, useTheme, useThemeColors } from '@/src/hooks/use-theme';
import type { Tone } from '@/src/theme/tokens';

type BadgeProps = {
  // Sin `count`, solo el punto (algo nuevo sin leer); con él, la cápsula con el número.
  count?: number;
  // Por omisión, el acento.
  tone?: Tone;
  // Más de esto se lee «99+».
  max?: number;
  // Cuando va encima de un ícono, su posición.
  style?: StyleProp<ViewStyle>;
};

// La insignia de algo pendiente: el punto de «sin leer» o la cápsula con un
// conteo (en la pestaña del menú, en un botón del encabezado). Lleva un filete
// del fondo para despegarse del ícono que tapa.
export function Badge({ count, tone = 'primary', max = 99, style }: BadgeProps) {
  const theme = useTheme();
  const colors = useThemeColors();
  const solid = toneColors(colors, tone).solid;

  if (count === undefined) {
    return <View style={[styles.dot, { backgroundColor: solid, borderColor: colors.surface }, style]} />;
  }

  return (
    <View style={[styles.count, { backgroundColor: solid, borderColor: colors.surface }, style]}>
      <Text style={[fontStyle(theme, 'bold'), { color: colors.buttonText }]} variant="micro">
        {count > max ? `${max}+` : String(count)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  count: {
    alignItems: 'center',
    borderRadius: 999,
    borderWidth: 1.5,
    justifyContent: 'center',
    minWidth: 18,
    paddingHorizontal: 4,
  },
  dot: {
    borderRadius: 5,
    borderWidth: 1.5,
    height: 10,
    width: 10,
  },
});

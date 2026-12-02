import { StyleSheet, View } from 'react-native';

import { PressableScale } from '@/src/components/ui/pressable-scale';
import { Text } from '@/src/components/ui/text';
import { useTheme, useThemeColors } from '@/src/hooks/use-theme';

export type SegmentOption<T extends string> = { key: T; label: string };

type SegmentedControlProps<T extends string> = {
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
};

// Dos a cuatro vistas de lo mismo, una a la vez (Lista / Mapa; Día /
// Semana): la elegida en una píldora de superficie sobre el riel apagado.
// Para más opciones, o si se puede elegir varias, `FilterPills`.
export function SegmentedControl<T extends string>({ options, value, onChange }: SegmentedControlProps<T>) {
  const theme = useTheme();
  const colors = useThemeColors();

  return (
    <View accessibilityRole="tablist" style={[styles.track, { backgroundColor: colors.surfaceMuted, borderRadius: theme.radius.pill }]}>
      {options.map((option) => {
        const on = option.key === value;

        return (
          <PressableScale
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            key={option.key}
            onPress={() => onChange(option.key)}
            style={[
              styles.item,
              { borderRadius: theme.radius.pill },
              on ? [styles.on, { backgroundColor: colors.surface, shadowColor: colors.text }] : null,
            ]}>
            <Text numberOfLines={1} style={{ color: on ? colors.text : colors.textMuted }} variant="labelStrong">
              {option.label}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  item: {
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: 6,
    paddingVertical: 7,
  },
  // Una sombra corta para que la elegida se despegue del riel (no es adorno: dice cuál está puesta).
  on: {
    elevation: 1,
    shadowOffset: { height: 1, width: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
  },
  track: {
    flexDirection: 'row',
    padding: 3,
  },
});

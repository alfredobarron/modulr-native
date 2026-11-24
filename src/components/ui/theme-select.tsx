import { Ionicons } from '@expo/vector-icons';
import { ReactNode, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { BottomSheet } from '@/src/components/ui/bottom-sheet';
import { ListItem } from '@/src/components/ui/list-item';
import { PressableScale } from '@/src/components/ui/pressable-scale';
import { Text } from '@/src/components/ui/text';
import { useTheme, useThemeColors } from '@/src/hooks/use-theme';
import type { ThemePreference } from '@/src/theme/provider';
import type { Palette } from '@/src/theme/tokens';

type ThemeSelectProps = {
  value: ThemePreference;
  onChange: (value: ThemePreference) => void;
  // El nombre del renglón y de la hoja.
  label?: string;
  // Flecha a la derecha del renglón. Sin ella por defecto.
  chevron?: boolean;
};

const OPTIONS: readonly { value: ThemePreference; label: string }[] = [
  { value: 'system', label: 'Sistema' },
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Oscuro' },
];

// Miniatura de un tema: su fondo real con una tarjeta encima (punto de acento
// y líneas de texto), para elegir viendo el resultado en vez de leyendo la
// etiqueta. Se pinta con la paleta del tema de la app, así que cada marca ve
// sus propios colores.
function Swatch({ palette }: { palette: Palette }) {
  return (
    <View style={[styles.swatch, { backgroundColor: palette.background }]}>
      <View style={[styles.swatchCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        <View style={[styles.swatchDot, { backgroundColor: palette.primary }]} />
        <View style={styles.swatchLines}>
          <View style={[styles.swatchLine, styles.swatchLineTitle, { backgroundColor: palette.text }]} />
          <View style={[styles.swatchLine, { backgroundColor: palette.textMuted }]} />
        </View>
      </View>
    </View>
  );
}

// El ajuste de apariencia de una app: un renglón de menú que dice cuál tema
// está puesto y abre una hoja con los tres (sistema, claro, oscuro) en
// miniatura. Va dentro de una `Card` o un `ListGroup`, junto a otros ajustes.
//
// Solo elige: guardar la preferencia y pasársela al `ThemeProvider` es cosa de
// la app.
export function ThemeSelect({ value, onChange, label = 'Apariencia', chevron = false }: ThemeSelectProps) {
  const theme = useTheme();
  const colors = useThemeColors();
  const [open, setOpen] = useState(false);
  const current = OPTIONS.find((option) => option.value === value);

  const swatches: Record<ThemePreference, ReactNode> = {
    dark: <Swatch palette={theme.colors.dark} />,
    light: <Swatch palette={theme.colors.light} />,
    // «Sistema» enseña las dos mitades: claro y oscuro conviviendo.
    system: (
      <View style={styles.systemSwatch}>
        <Swatch palette={theme.colors.light} />
        <Swatch palette={theme.colors.dark} />
      </View>
    ),
  };

  return (
    <>
      <ListItem
        accessibilityLabel={`${label}: ${current?.label ?? ''}`}
        chevron={chevron}
        icon="contrast-outline"
        meta={current?.label}
        onPress={() => setOpen(true)}
        title={label}
        variant="plain"
      />

      <BottomSheet onClose={() => setOpen(false)} title={label} visible={open}>
        <View accessibilityRole="radiogroup" style={styles.options}>
          {OPTIONS.map((option) => {
            const selected = option.value === value;

            return (
              <PressableScale
                accessibilityLabel={`Tema ${option.label}`}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                key={option.value}
                // Se aplica al tocar y la hoja se cierra: el cambio se ve en
                // la pantalla de atrás.
                onPress={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                style={[
                  styles.option,
                  {
                    backgroundColor: selected ? colors.primarySoft : colors.surface,
                    borderColor: selected ? colors.primary : colors.border,
                    borderRadius: theme.radius.card,
                    borderWidth: theme.border.width,
                  },
                ]}>
                {swatches[option.value]}
                {/* Lo elegido lo dicen el borde y el fondo; la etiqueta y su
                    palomita van en tinta. */}
                <View style={styles.optionFooter}>
                  <Text colorToken={selected ? 'text' : 'textMuted'} numberOfLines={1} variant="buttonSmall">
                    {option.label}
                  </Text>
                  {selected ? <Ionicons color={colors.text} name="checkmark-circle" size={15} /> : null}
                </View>
              </PressableScale>
            );
          })}
        </View>
      </BottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  option: {
    flex: 1,
    gap: 8,
    padding: 8,
  },
  optionFooter: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
    justifyContent: 'center',
    minHeight: 16,
  },
  // Aire arriba y abajo: las miniaturas no van pegadas al título ni al borde
  // de la hoja.
  options: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 16,
    paddingTop: 8,
  },
  swatch: {
    borderRadius: 10,
    flex: 1,
    justifyContent: 'center',
    minHeight: 52,
    paddingHorizontal: 7,
  },
  swatchCard: {
    alignItems: 'center',
    borderRadius: 6,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 5,
    paddingHorizontal: 6,
    paddingVertical: 6,
  },
  swatchDot: {
    borderRadius: 999,
    height: 8,
    width: 8,
  },
  swatchLine: {
    borderRadius: 2,
    height: 3,
    width: '55%',
  },
  swatchLineTitle: {
    width: '85%',
  },
  swatchLines: {
    flex: 1,
    gap: 3,
  },
  systemSwatch: {
    flexDirection: 'row',
    gap: 4,
  },
});

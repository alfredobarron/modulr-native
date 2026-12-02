import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Skeleton } from '@/src/components/ui/skeleton';
import { Text } from '@/src/components/ui/text';
import { useTheme, useThemeColors } from '@/src/hooks/use-theme';

export type FilterPillOption<T extends string | number> = {
  key: T;
  label: string;
  // Cuántos hay en ese filtro.
  count?: number;
};

// Una sola: `null` cuando ninguna está elegida (un rango que salió del calendario).
type SingleProps<T extends string | number> = {
  multiple?: false;
  active: T | null;
  onChange: (key: T) => void;
};

// Varias a la vez (varios estados de una tarea: abierta y en curso): `active` es la
// lista de las elegidas y `onChange` recibe la que se tocó, para prenderla o apagarla.
type MultipleProps<T extends string | number> = {
  multiple: true;
  active: readonly T[];
  onChange: (key: T) => void;
};

type FilterPillsProps<T extends string | number> = {
  options: readonly FilterPillOption<T>[];
  // Sin deslizar: se acomodan en varios renglones con el mismo espacio (dentro de una hoja,
  // donde se tienen que ver todas).
  wrap?: boolean;
} & (SingleProps<T> | MultipleProps<T>);

// Los filtros de un listado: píldoras en una fila que se desliza. Las elegidas
// van en tinta; las demás, en superficie. El conteo va en su cápsula o suelto,
// según el tema (`pills.count`). No se animan al tocar: se usan decenas de
// veces al día.
//
// El aire bajo ellos lo pone el `gap` de la lista; nunca un margen propio, que
// lo duplicaría.
export function FilterPills<T extends string | number>(props: FilterPillsProps<T>) {
  const { options, onChange, wrap = false } = props;
  const theme = useTheme();
  const colors = useThemeColors();
  const loose = theme.pills.count === 'loose';
  const variant = theme.pills.strong ? 'labelStrong' : 'label';

  const isSelected = (key: T) => (props.multiple ? props.active.includes(key) : props.active === key);

  const pills = options.map((option) => {
    const selected = isSelected(option.key);
    const foreground = selected ? colors.surface : colors.text;

    return (
      <Pressable
        accessibilityLabel={option.count !== undefined ? `${option.label}, ${option.count}` : option.label}
        accessibilityRole={props.multiple ? 'checkbox' : 'radio'}
        accessibilityState={props.multiple ? { checked: selected } : { selected }}
        hitSlop={{ bottom: 6, top: 6 }}
        key={String(option.key)}
        onPress={() => onChange(option.key)}
        style={[
          styles.pill,
          {
            backgroundColor: selected ? colors.text : colors.surface,
            borderColor: selected ? colors.text : colors.border,
            borderRadius: theme.radius.pill,
            borderWidth: theme.border.width,
            height: theme.pills.height,
            paddingHorizontal: loose ? 12 : 14,
          },
        ]}>
        <Text style={{ color: foreground }} variant={variant}>
          {option.label}
        </Text>
        {option.count === undefined ? null : loose ? (
          // Suelto: gris apagado, o el tono de conteo sobre la tinta.
          <Text style={{ color: selected ? colors.pillCountOn : colors.textMuted }} variant={variant}>
            {option.count}
          </Text>
        ) : (
          // En su cápsula: en la elegida, un velo de su propia letra; en las demás, la superficie tenue.
          <View
            style={[
              styles.count,
              { backgroundColor: selected ? `${colors.surface}2E` : colors.surfaceMuted, borderRadius: theme.radius.pill },
            ]}>
            <Text style={{ color: foreground }} variant={variant}>
              {option.count}
            </Text>
          </View>
        )}
      </Pressable>
    );
  });

  const group = props.multiple ? undefined : 'radiogroup';

  if (wrap) {
    return (
      <View accessibilityRole={group} style={[styles.row, styles.wrap]}>
        {pills}
      </View>
    );
  }

  return (
    <ScrollView
      accessibilityRole={group}
      contentContainerStyle={styles.row}
      horizontal
      keyboardShouldPersistTaps="handled"
      showsHorizontalScrollIndicator={false}>
      {pills}
    </ScrollView>
  );
}

// La fila de pastillas mientras carga. `widths`: el ancho de cada una en esa pantalla.
export function FilterPillsSkeleton({ widths = [96, 112, 118] }: { widths?: number[] }) {
  const theme = useTheme();

  return (
    <View style={styles.row}>
      {widths.map((width, index) => (
        <Skeleton borderRadius={theme.radius.pill} height={theme.pills.height} key={index} width={width} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  count: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 22,
    paddingHorizontal: 6,
  },
  pill: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  row: {
    flexDirection: 'row',
    gap: 7,
    paddingVertical: 1,
  },
  wrap: {
    flexWrap: 'wrap',
  },
});

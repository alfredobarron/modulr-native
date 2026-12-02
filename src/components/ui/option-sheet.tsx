import { Ionicons } from '@expo/vector-icons';
import { ReactNode, useEffect, useEffectEvent, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';

import { BottomSheet } from '@/src/components/ui/bottom-sheet';
import { ListItemIcon } from '@/src/components/ui/list-item';
import { SearchField } from '@/src/components/ui/search-field';
import { SheetRow } from '@/src/components/ui/search-sheet';
import { Text } from '@/src/components/ui/text';
import { useThemeColors } from '@/src/hooks/use-theme';
import type { IconName } from '@/src/theme/tokens';

export type OptionSheetOption<K extends string | number = string> = {
  key: K;
  label: string;
  /** La línea de apoyo bajo el nombre («Para rangos de hasta 3 meses»). */
  description?: string | null;
  /** El ícono en su ficha cuadrada, a la izquierda. */
  icon?: IconName;
  /** Lo de la derecha, antes de la palomita: un texto corto (va en gris) o un nodo (un lápiz). */
  trailing?: ReactNode;
  /** No se puede elegir: el renglón se apaga y no responde. */
  disabled?: boolean;
  /** Por qué está apagada; toma el lugar de `description` («No aplica a 1 – 7 dic»). */
  disabledHint?: string | null;
};

type OptionSheetProps<K extends string | number> = {
  visible: boolean;
  onClose: () => void;
  /**
   * Se llama cada vez que la hoja se abre. Para cargar datos basta con `visible`
   * (`enabled: visible` en la consulta); esto es para lo que no es una consulta.
   */
  onOpen?: () => void;
  title: string;
  /** Una línea bajo el título («Vale para toda la ciudad…»). */
  note?: string | null;
  options: readonly OptionSheetOption<K>[];
  /** La elegida: lleva la palomita. */
  selected?: K | null;
  onSelect: (key: K) => void;
  /** Elegir cierra la hoja. Con `false` la cierra quien la usa (cuando termina de guardar). */
  closeOnSelect?: boolean;
  /** Toda la hoja apagada, p. ej. mientras guarda lo elegido. */
  disabled?: boolean;
  /** Lo que marca a la elegida; por omisión la palomita. `null`: sin marca. */
  selectedMark?: ReactNode;
  /** Buscador sobre la lista. Por sí solo filtra las opciones por su texto. */
  searchable?: boolean;
  searchPlaceholder?: string;
  /** Para buscar en el servidor: recibe lo escrito y las `options` llegan ya filtradas. */
  onSearch?: (text: string) => void;
  loading?: boolean;
  /** Qué decir cuando no hay opciones. */
  emptyText?: string;
};

// Mientras la hoja guarda, sus opciones se ven apagadas pero legibles.
const BUSY_OPACITY = 0.6;

/**
 * La hoja de «elige una»: título y renglones con palomita en la elegida. Los renglones son los de
 * las hojas (`SheetRow` en grupo, con las medidas de `SearchSheet`): separador entre uno y
 * otro, la ficha cuadrada de 36 si llevan ícono, y la palomita a la derecha.
 *
 * Solo elige: guardar lo elegido es cosa de quien la usa.
 */
export function OptionSheet<K extends string | number>({
  visible,
  onClose,
  onOpen,
  title,
  note,
  options,
  selected = null,
  onSelect,
  closeOnSelect = true,
  disabled = false,
  selectedMark,
  searchable = false,
  searchPlaceholder = 'Buscar',
  onSearch,
  loading = false,
  emptyText = 'Sin resultados',
}: OptionSheetProps<K>) {
  const colors = useThemeColors();
  const { height: windowHeight } = useWindowDimensions();
  const [query, setQuery] = useState('');
  const hasSearch = searchable || Boolean(onSearch);
  const mark = selectedMark === undefined ? <Ionicons color={colors.text} name="checkmark-circle" size={22} /> : selectedMark;

  const handleOpen = useEffectEvent(() => onOpen?.());
  useEffect(() => {
    if (visible) handleOpen();
  }, [visible]);

  const visibleOptions =
    !onSearch && query.trim().length > 0
      ? options.filter((option) => normalize(`${option.label} ${option.description ?? ''}`).includes(normalize(query)))
      : options;

  const changeQuery = (text: string) => {
    setQuery(text);
    onSearch?.(text);
  };

  const close = () => {
    onClose();
    if (query) changeQuery('');
  };

  return (
    <BottomSheet onClose={close} title={title} visible={visible}>
      {/* Con buscador la hoja toma un alto fijo, para que el buscador quede arriba y el teclado
          tape solo la cola de la lista. Sin él mide lo que sus opciones y, si son muchas, desplaza. */}
      <View style={[styles.content, hasSearch ? { height: Math.round(windowHeight * 0.72) } : { maxHeight: Math.round(windowHeight * 0.72) }]}>
        {note ? (
          <Text colorToken="textMuted" variant="caption">
            {note}
          </Text>
        ) : null}

        {hasSearch ? (
          <SearchField label={searchPlaceholder} onChangeText={changeQuery} placeholder={searchPlaceholder} tone="sunken" value={query} />
        ) : null}

        <FlatList
          accessibilityRole="radiogroup"
          contentContainerStyle={styles.list}
          data={visibleOptions}
          initialNumToRender={12}
          keyboardShouldPersistTaps="handled"
          keyExtractor={(option) => String(option.key)}
          ListEmptyComponent={
            <Text colorToken="textMuted" style={styles.empty}>
              {loading ? 'Buscando…' : emptyText}
            </Text>
          }
          renderItem={({ item, index }) => {
            const isSelected = item.key === selected;
            const off = disabled || !!item.disabled;
            const caption = item.disabled ? (item.disabledHint ?? item.description) : item.description;

            return (
              <Pressable
                accessibilityHint={caption ?? undefined}
                accessibilityLabel={item.label}
                accessibilityRole="radio"
                accessibilityState={{ selected: isSelected, disabled: off }}
                disabled={off}
                onPress={() => {
                  onSelect(item.key);
                  if (closeOnSelect) close();
                }}
                style={({ pressed }) => [
                  styles.row,
                  index > 0 ? [styles.divider, { borderTopColor: colors.border }] : null,
                  disabled ? styles.busy : null,
                  pressed ? styles.pressed : null,
                ]}>
                <SheetRow
                  caption={caption}
                  dimmed={!!item.disabled}
                  leading={item.icon ? <ListItemIcon icon={item.icon} size={36} tone={item.disabled ? 'neutral' : 'accent'} /> : undefined}
                  title={item.label}
                  trailing={
                    item.trailing || (isSelected && mark) ? (
                      <View style={styles.trailing}>
                        {typeof item.trailing === 'string' ? (
                          <Text colorToken="textMuted" variant="caption">
                            {item.trailing}
                          </Text>
                        ) : (
                          item.trailing
                        )}
                        {isSelected ? mark : null}
                      </View>
                    ) : null
                  }
                />
              </Pressable>
            );
          }}
          showsVerticalScrollIndicator={false}
          style={styles.flexShrink}
        />
      </View>
    </BottomSheet>
  );
}

// «Jose» encuentra «José».
function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

const styles = StyleSheet.create({
  busy: {
    opacity: BUSY_OPACITY,
  },
  content: {
    flexShrink: 1,
    gap: 12,
  },
  // El separador entre renglones es el filete de arriba de cada uno, como en `SearchSheet`.
  divider: {
    borderTopWidth: 1,
  },
  empty: {
    paddingVertical: 24,
    textAlign: 'center',
  },
  flexShrink: {
    flexShrink: 1,
  },
  list: {
    paddingBottom: 8,
  },
  pressed: {
    opacity: 0.6,
  },
  // Las medidas de los renglones en grupo de `SearchSheet`: 14 a los lados y 12 arriba y abajo.
  row: {
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  trailing: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
});

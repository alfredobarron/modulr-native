import { ReactNode, useEffect, useRef } from 'react';
import { FlatList, Pressable, StyleSheet, View, useWindowDimensions, type TextInputInstance } from 'react-native';

import { BottomSheet } from '@/src/components/ui/bottom-sheet';
import { SearchField } from '@/src/components/ui/search-field';
import { Skeleton, SkeletonCircle } from '@/src/components/ui/skeleton';
import { Text } from '@/src/components/ui/text';
import { useThemeColors } from '@/src/hooks/use-theme';

const LEADING = 36;

type SearchSheetProps<T> = {
  visible: boolean;
  onClose: () => void;
  title: string;
  /** Una línea bajo el título: a quién se le quita, de quién son las direcciones. */
  note?: string | null;
  items: T[];
  keyExtractor: (item: T) => string;
  /** El renglón; normalmente un `SheetRow`. */
  renderItem: (item: T) => ReactNode;
  /**
   * Tocar el renglón lo elige y cierra la hoja. Sin esto el renglón no se
   * toca: la acción va en su propio botón (asignar a alguien).
   */
  onSelect?: (item: T) => void;
  /** Elegir no cierra la hoja: se confirma con el botón del pie (asignar a alguien). */
  keepOpenOnSelect?: boolean;
  /** Los renglones en un grupo con filete y separadores. Sin él cada renglón trae su tarjeta. */
  grouped?: boolean;
  /** El pie fijo de la hoja: la acción que confirma lo elegido. */
  footer?: ReactNode;
  /** Acción secundaria a la derecha del renglón (eliminar). */
  renderRowAction?: (item: T) => ReactNode;
  /**
   * Para listas con secciones: si el renglón es un rótulo («Sucursales»), su
   * texto. Un rótulo no se toca ni lleva acción.
   */
  sectionLabel?: (item: T) => string | null;
  /** Lo que va arriba de la lista y se desplaza con ella: el sugerido. */
  listHeader?: ReactNode;
  searchValue?: string;
  /** Sin esto la hoja no lleva buscador. */
  onChangeSearch?: (value: string) => void;
  searchPlaceholder?: string;
  /**
   * Abre el teclado al presentar la hoja. Solo donde la lista nace vacía y
   * buscar es el único camino (un directorio grande); con opciones ya a la vista el
   * teclado taparía media hoja para nada.
   */
  autoFocusSearch?: boolean;
  /** Mayúsculas del buscador: `words` donde lo escrito puede darse de alta. */
  searchAutoCapitalize?: 'none' | 'words' | 'sentences';
  isLoading?: boolean;
  /** Lo que se ve sin renglones: una ayuda, un vacío o un alta. */
  emptyContent?: ReactNode;
};

/**
 * La hoja de buscar y elegir: título, buscador y lista. Una sola pieza para
 * toda hoja que busca y elige, así que todas se ven y se comportan igual.
 *
 * Toma un alto fijo y alto para que el buscador quede arriba y el teclado
 * tape solo la cola de la lista.
 */
export function SearchSheet<T>({
  visible,
  onClose,
  title,
  note,
  items,
  keyExtractor,
  renderItem,
  onSelect,
  keepOpenOnSelect = false,
  grouped = true,
  footer,
  renderRowAction,
  sectionLabel,
  listHeader,
  searchValue,
  onChangeSearch,
  searchPlaceholder = 'Buscar',
  autoFocusSearch = false,
  searchAutoCapitalize = 'none',
  isLoading = false,
  emptyContent,
}: SearchSheetProps<T>) {
  const colors = useThemeColors();
  const { height: windowHeight } = useWindowDimensions();
  const searchRef = useRef<TextInputInstance>(null);
  const hasSearch = !!onChangeSearch;

  // El foco se pide después de la animación de entrada: dentro de un Modal,
  // `autoFocus` se dispara antes de que la hoja termine de presentarse y en
  // Android el teclado no llega a abrirse.
  useEffect(() => {
    if (!visible || !hasSearch || !autoFocusSearch) {
      return undefined;
    }

    const timer = setTimeout(() => searchRef.current?.focus(), 320);

    return () => clearTimeout(timer);
  }, [autoFocusSearch, hasSearch, visible]);

  return (
    <BottomSheet footer={footer} onClose={onClose} title={title} visible={visible}>
      <View style={[styles.content, { height: Math.round(windowHeight * 0.72) }]}>
        {note ? (
          <Text colorToken="textMuted" variant="caption">
            {note}
          </Text>
        ) : null}

        {onChangeSearch ? (
          // El buscador de las hojas: el de Modulr, del gris del fondo y sin borde.
          <SearchField
            autoCapitalize={searchAutoCapitalize}
            label={searchPlaceholder}
            onChangeText={onChangeSearch}
            placeholder={searchPlaceholder}
            ref={searchRef}
            tone="sunken"
            value={searchValue ?? ''}
          />
        ) : null}

        {isLoading ? (
          <SheetRowsSkeleton />
        ) : items.length || listHeader ? (
          // FlatList (virtualizada): un map dentro de un ScrollView traba la
          // animación de apertura cuando la lista es larga.
          <FlatList
            contentContainerStyle={styles.list}
            data={items}
            initialNumToRender={12}
            keyboardShouldPersistTaps="handled"
            keyExtractor={keyExtractor}
            ListHeaderComponent={listHeader ? <View style={styles.listHeader}>{listHeader}</View> : undefined}
            renderItem={({ item, index }) => {
              const label = sectionLabel?.(item);
              // Los renglones van en grupo: sin contorno, solo un separador entre uno y otro.
              // Cada rótulo abre un grupo nuevo.
              const isFirst = index === 0 || !!sectionLabel?.(items[index - 1]);
              const groupStyle = grouped
                ? [styles.grouped, isFirst ? null : [styles.groupDivider, { borderTopColor: colors.border }]]
                : null;

              if (label) {
                return (
                  <View style={[styles.section, index > 0 ? styles.sectionNext : null]}>
                    <SheetSectionLabel>{label}</SheetSectionLabel>
                  </View>
                );
              }

              return (
              <View style={[styles.row, groupStyle]}>
                {onSelect ? (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => {
                      onSelect(item);
                      if (!keepOpenOnSelect) {
                        onClose();
                      }
                    }}
                    style={({ pressed }) => [styles.rowBody, pressed ? styles.pressed : null]}>
                    {renderItem(item)}
                  </Pressable>
                ) : (
                  <View style={styles.rowBody}>{renderItem(item)}</View>
                )}
                {renderRowAction ? renderRowAction(item) : null}
              </View>
              );
            }}
            showsVerticalScrollIndicator={false}
            style={styles.flex}
          />
        ) : (
          <View style={styles.flex}>{emptyContent}</View>
        )}
      </View>
    </BottomSheet>
  );
}

type SheetRowProps = {
  /** Lo de la izquierda: un `Avatar` o un `ListItemIcon` de 36. */
  leading?: ReactNode;
  title: string;
  caption?: string | null;
  /** `link`: un alta («Nueva dirección…»), en el color de enlace. */
  tone?: 'default' | 'link';
  /** Lo de la derecha: el botón de asignar, un indicador de carga. */
  trailing?: ReactNode;
  /** Opción que no se puede elegir: el nombre en gris, como el `dimmed` de `ListItem`. */
  dimmed?: boolean;
};

/** Un renglón de una hoja: lo que lo identifica, su nombre, una línea de apoyo y, si acaso, su acción. */
export function SheetRow({ leading, title, caption, tone = 'default', trailing, dimmed = false }: SheetRowProps) {
  return (
    <View style={styles.sheetRow}>
      {leading}
      <View style={styles.sheetRowCopy}>
        <Text
          colorToken={dimmed ? 'textMuted' : tone === 'link' ? 'link' : 'text'}
          numberOfLines={2}
          variant="bodyStrong">
          {title}
        </Text>
        {caption ? (
          <Text colorToken="textMuted" numberOfLines={2} variant="caption">
            {caption}
          </Text>
        ) : null}
      </View>
      {trailing}
    </View>
  );
}

/** El rótulo de un grupo dentro de la hoja: «Sugerido», «Disponibles». */
export function SheetSectionLabel({ children }: { children: string }) {
  return (
    <Text colorToken="textMuted" variant="overline">
      {children}
    </Text>
  );
}

/** Calca a los renglones mientras llega la lista. */
function SheetRowsSkeleton() {
  return (
    <View style={styles.skeleton}>
      {[150, 190, 130, 170].map((width) => (
        <View key={width} style={styles.sheetRow}>
          <SkeletonCircle size={LEADING} />
          <View style={styles.skeletonCopy}>
            <Skeleton height={14} width={width} />
            <Skeleton height={11} width={width - 30} />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  // El separador entre renglones es el filete de arriba de cada uno.
  groupDivider: {
    borderTopWidth: 1,
  },
  // 12 arriba y abajo, 14 a los lados.
  grouped: {
    paddingHorizontal: 14,
    paddingVertical: 4,
  },
  content: {
    gap: 12,
  },
  flex: {
    flex: 1,
  },
  list: {
    paddingBottom: 8,
  },
  listHeader: {
    gap: 8,
    paddingBottom: 8,
  },
  pressed: {
    opacity: 0.6,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  rowBody: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 8,
  },
  section: {
    paddingBottom: 2,
    paddingTop: 4,
  },
  // Una sección que sigue a otra se separa más que un renglón de otro.
  sectionNext: {
    paddingTop: 16,
  },
  sheetRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    minWidth: 0,
  },
  sheetRowCopy: {
    flex: 1,
    minWidth: 0,
  },
  skeleton: {
    gap: 16,
    paddingTop: 8,
  },
  skeletonCopy: {
    flex: 1,
    gap: 6,
  },
});

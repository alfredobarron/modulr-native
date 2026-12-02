import { ReactNode, useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { useThemeColors } from '@/src/hooks/use-theme';

type Positions = Record<string, number>;

type SortableListProps<T> = {
  items: T[];
  keyOf: (item: T) => string;
  /** Alto fijo de cada renglón, con su separación: con eso se calcula dónde cae al soltar. */
  rowHeight: number;
  /** Separación entre renglones (va dentro de `rowHeight`). */
  gap?: number;
  /** El renglón. `handle` es el asa que se arrastra: va donde el renglón quiera. */
  renderItem: (item: T, handle: ReactNode) => ReactNode;
  /** El asa (un ícono); se envuelve en el gesto de arrastre. */
  renderHandle: () => ReactNode;
  /** El orden nuevo, con las llaves, solo si cambió. */
  onReorder: (keys: string[]) => void;
  /** Avisa cuando empieza y termina un arrastre: la pantalla deja de desplazarse mientras tanto. */
  onDragChange?: (dragging: boolean) => void;
  disabled?: boolean;
};

const MOVE = { duration: 180 };

function positionsOf(keys: string[]): Positions {
  return Object.fromEntries(keys.map((key, index) => [key, index]));
}

/**
 * Una lista corta que se ordena arrastrando del asa.
 *
 * Hecha con Gesture Handler y Reanimated, que la app ya trae: las librerías de
 * listas arrastrables aún no soportan Gesture Handler 3. Los renglones miden lo
 * mismo (`rowHeight`), así que al mover uno basta su altura para saber a qué
 * lugar cae; los demás se recorren solos. Sin virtualizar: es para listas de
 * decenas, como los archivos de una persona.
 */
export function SortableList<T>({
  items,
  keyOf,
  rowHeight,
  gap = 0,
  renderItem,
  renderHandle,
  onReorder,
  onDragChange,
  disabled = false,
}: SortableListProps<T>) {
  const keys = useMemo(() => items.map(keyOf), [items, keyOf]);
  const signature = keys.join('|');
  const positions = useSharedValue<Positions>(positionsOf(keys));

  // Cuando la lista cambia de fuera (se sube o se borra un archivo, llega el
  // orden del servidor), el orden vuelve a ser el de `items`.
  useEffect(() => {
    positions.set(positionsOf(signature ? signature.split('|') : []));
  }, [positions, signature]);

  const handleDragChange = (dragging: boolean) => onDragChange?.(dragging);

  const handleDrop = (next: Positions) => {
    const ordered = Object.entries(next)
      .sort((left, right) => left[1] - right[1])
      .map(([key]) => key);

    if (ordered.join('|') !== signature) {
      onReorder(ordered);
    }
  };

  return (
    <View style={{ height: Math.max(0, items.length * rowHeight - gap) }}>
      {items.map((item) => {
        const key = keyOf(item);

        return (
          <SortableRow
            count={items.length}
            disabled={disabled}
            handle={renderHandle()}
            id={key}
            key={key}
            onDragChange={handleDragChange}
            onDrop={handleDrop}
            positions={positions}
            rowHeight={rowHeight}>
            {(handle) => renderItem(item, handle)}
          </SortableRow>
        );
      })}
    </View>
  );
}

function SortableRow({
  id,
  count,
  rowHeight,
  positions,
  onDrop,
  onDragChange,
  disabled,
  handle,
  children,
}: {
  id: string;
  count: number;
  rowHeight: number;
  positions: SharedValue<Positions>;
  onDrop: (next: Positions) => void;
  onDragChange: (dragging: boolean) => void;
  disabled: boolean;
  handle: ReactNode;
  children: (handle: ReactNode) => ReactNode;
}) {
  const colors = useThemeColors();
  const top = useSharedValue((positions.get()[id] ?? 0) * rowHeight);
  const startTop = useSharedValue(0);
  const dragging = useSharedValue(false);

  // Cuando otro renglón le gana el lugar, este se recorre.
  useAnimatedReaction(
    () => positions.get()[id],
    (position, previous) => {
      if (position !== undefined && position !== previous && !dragging.get()) {
        top.set(withTiming(position * rowHeight, MOVE));
      }
    }
  );

  const pan = Gesture.Pan()
    .enabled(!disabled)
    .minDistance(2)
    .onStart(() => {
      dragging.set(true);
      startTop.set(top.get());
      runOnJS(onDragChange)(true);
    })
    .onUpdate((event) => {
      const max = (count - 1) * rowHeight;
      const nextTop = Math.min(Math.max(startTop.get() + event.translationY, 0), max);
      top.set(nextTop);

      const current = positions.get();
      const from = current[id];
      const to = Math.min(Math.max(Math.round(nextTop / rowHeight), 0), count - 1);

      if (from === undefined || to === from) {
        return;
      }

      const next: Positions = {};
      for (const key of Object.keys(current)) {
        const position = current[key];
        if (key === id) {
          next[key] = to;
        } else if (from < to && position > from && position <= to) {
          next[key] = position - 1;
        } else if (from > to && position >= to && position < from) {
          next[key] = position + 1;
        } else {
          next[key] = position;
        }
      }
      positions.set(next);
    })
    .onEnd(() => {
      const finalPositions = positions.get();
      top.set(
        withTiming((finalPositions[id] ?? 0) * rowHeight, MOVE, () => {
          dragging.set(false);
        })
      );
      runOnJS(onDrop)(finalPositions);
      runOnJS(onDragChange)(false);
    })
    .onFinalize(() => {
      if (dragging.get()) {
        top.set(withTiming((positions.get()[id] ?? 0) * rowHeight, MOVE, () => dragging.set(false)));
      }
    });

  const style = useAnimatedStyle(() => ({
    top: top.get(),
    zIndex: dragging.get() ? 10 : 0,
    transform: [{ scale: withTiming(dragging.get() ? 1.02 : 1, { duration: 120 }) }],
    shadowOpacity: withTiming(dragging.get() ? 0.16 : 0, { duration: 120 }),
  }));

  return (
    <Animated.View style={[styles.row, { shadowColor: colors.text }, style]}>
      {/* El detector necesita una vista nativa como hijo directo: con un
          componente propio (el asa) no encuentra a qué engancharse y truena. */}
      {children(
        <GestureDetector gesture={pan}>
          <View collapsable={false} style={styles.handle}>
            {handle}
          </View>
        </GestureDetector>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  handle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    elevation: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    shadowOffset: { height: 6, width: 0 },
    shadowRadius: 12,
  },
});

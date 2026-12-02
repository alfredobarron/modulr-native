import { StyleSheet, View } from 'react-native';

import { PressableScale } from '@/src/components/ui/pressable-scale';
import { Skeleton } from '@/src/components/ui/skeleton';
import { Text } from '@/src/components/ui/text';
import { useTheme } from '@/src/hooks/use-theme';

// Aire TOTAL alrededor del encabezado, igual en toda la app. Más arriba que
// abajo a propósito: el título pertenece al bloque que abre, no al que cierra.
const SPACING = { bottom: 14, top: 28 };

type SectionHeadingVariant = 'title' | 'overline';

type SectionHeadingProps = {
  title: string;
  // Cuántos hay, junto al título (en `overline`, a la derecha del renglón).
  count?: number;
  // Acción a la derecha del mismo renglón («Ver todo»). Con ella el renglón
  // COMPLETO es el botón, no solo la etiqueta.
  action?: { label: string; onPress: () => void };
  // Primer encabezado de la pantalla: sin el aire de arriba, que ahí ya lo
  // pone el margen del contenido.
  first?: boolean;
  //   title     El título de sección de una pantalla (`cardTitle`), con su aire de 28 / 14.
  //   overline  El rótulo chico de un grupo dentro de una lista («ACTIVOS 7», «HOY 2»): en
  //             mayúsculas y apagado, con el conteo en tinta a la derecha y apenas 6 de aire
  //             arriba (la lista ya separa sus renglones).
  variant?: SectionHeadingVariant;
};

// El encabezado que parte una pantalla o una lista en bloques: los días de un
// historial, las secciones de un perfil, los grupos de una lista.
export function SectionHeading({ title, count, action, first = false, variant = 'title' }: SectionHeadingProps) {
  const theme = useTheme();
  const overline = variant === 'overline';
  // El `gap` del contenedor SE SUMA a estos márgenes, así que se resta: lo que
  // se ve es SPACING, no SPACING + gap.
  const spacing = overline
    ? first
      ? null
      : styles.overlineSpacing
    : {
        marginBottom: SPACING.bottom - theme.spacing.gap,
        marginTop: first ? 0 : SPACING.top - theme.spacing.gap,
      };

  const inner = overline ? (
    <>
      <Text accessibilityRole="header" colorToken="textMuted" numberOfLines={1} style={styles.overlineTitle} variant="overline">
        {title}
      </Text>
      {count !== undefined ? (
        <Text style={styles.tabular} variant="overline">
          {count}
        </Text>
      ) : null}
      {action ? (
        <Text colorToken="link" variant="labelStrong">
          {action.label}
        </Text>
      ) : null}
    </>
  ) : (
    <>
      <View style={styles.left}>
        <Text accessibilityRole="header" numberOfLines={1} variant="cardTitle">
          {title}
        </Text>
        {count !== undefined ? (
          <Text colorToken="link" variant="data">
            {count}
          </Text>
        ) : null}
      </View>
      {action ? (
        <Text colorToken="link" variant="labelStrong">
          {action.label}
        </Text>
      ) : null}
    </>
  );

  const rowStyle = overline ? styles.overlineRow : styles.row;

  if (!action) {
    return <View style={[rowStyle, spacing]}>{inner}</View>;
  }

  return (
    <PressableScale
      accessibilityLabel={`${title}, ${action.label}`}
      onPress={action.onPress}
      style={[rowStyle, styles.actionable, spacing]}>
      {inner}
    </PressableScale>
  );
}

// El encabezado mientras carga: mismo alto y mismo aire, para que la lista no brinque.
export function SectionHeadingSkeleton({ variant = 'title', first = true }: { variant?: SectionHeadingVariant; first?: boolean }) {
  const theme = useTheme();

  if (variant === 'overline') {
    return (
      <View style={[styles.overlineRow, styles.overlineSkeleton, first ? null : styles.overlineSpacing]}>
        <Skeleton height={11} width={64} />
        <Skeleton height={11} width={14} />
      </View>
    );
  }

  return (
    <View
      style={[
        styles.titleSkeleton,
        { marginBottom: SPACING.bottom - theme.spacing.gap, marginTop: first ? 0 : SPACING.top - theme.spacing.gap },
      ]}>
      <Skeleton height={16} width={120} />
    </View>
  );
}

const styles = StyleSheet.create({
  // Con acción el renglón entero es el botón: alto cómodo para el pulgar.
  actionable: {
    minHeight: 32,
  },
  left: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 8,
    minWidth: 0,
  },
  overlineRow: {
    alignItems: 'baseline',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  overlineSkeleton: {
    alignItems: 'center',
    height: 16,
  },
  overlineSpacing: {
    paddingTop: 6,
  },
  overlineTitle: {
    flexShrink: 1,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
  titleSkeleton: {
    height: 23,
    justifyContent: 'center',
  },
});

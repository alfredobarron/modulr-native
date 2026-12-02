import { Ionicons } from '@expo/vector-icons';
import { PropsWithChildren, ReactNode } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

import { PressableScale } from '@/src/components/ui/pressable-scale';
import { Text } from '@/src/components/ui/text';
import { useTheme, useThemeColors } from '@/src/hooks/use-theme';

// El bloque invertido: el resumen que pesa más que las tarjetas (el día, la
// semana de alguien, lo que se debe). Fondo `inverse` y todo lo de adentro en
// su letra. Se arma con piezas porque cada resumen acomoda sus cifras distinto:
//
//   <SummaryBlock title="Esta semana" footer={<SummaryFooter text="Desde marzo" action={{ label: '12 tareas', onPress }} />}>
//     <View style={{ flexDirection: 'row' }}>
//       <SummaryStat label="Días activo" value="4" />
//       <SummaryStat align="end" label="Entregas" size="lg" value="31" />
//     </View>
//   </SummaryBlock>
type SummaryBlockProps = PropsWithChildren<{
  // El rótulo de arriba, en mayúsculas.
  title?: string;
  footer?: ReactNode;
  style?: StyleProp<ViewStyle>;
}>;

export function SummaryBlock({ title, footer, style, children }: SummaryBlockProps) {
  const theme = useTheme();
  const colors = useThemeColors();

  return (
    <View
      style={[
        styles.block,
        { backgroundColor: colors.inverse, borderRadius: theme.radius.block ?? theme.radius.card },
        style,
      ]}>
      {title ? (
        <Text colorToken="inverseMuted" variant="overline">
          {title}
        </Text>
      ) : null}
      {children}
      {footer}
    </View>
  );
}

type SummaryStatProps = {
  value: string | number;
  label?: string;
  // `lg`: la cifra que manda (30); `md`: las de al lado (17).
  size?: 'lg' | 'md';
  // `faint`: lo que se lee pero ya no cuenta, tachado (lo cancelado). `warn` y `good`: atención y bien.
  tone?: 'default' | 'faint' | 'warn' | 'good';
  align?: 'start' | 'end';
  style?: StyleProp<ViewStyle>;
};

export function SummaryStat({ value, label, size = 'md', tone = 'default', align = 'start', style }: SummaryStatProps) {
  const colors = useThemeColors();
  const color =
    tone === 'faint' ? colors.inverseFaint : tone === 'warn' ? colors.inverseWarn : tone === 'good' ? colors.inverseGood : colors.inverseText;

  return (
    <View style={[align === 'end' ? styles.end : null, style]}>
      <Text
        adjustsFontSizeToFit
        numberOfLines={1}
        style={[{ color }, tone === 'faint' ? styles.struck : null]}
        variant={size === 'lg' ? 'figure' : 'figureSmall'}>
        {value}
      </Text>
      {label ? (
        <Text colorToken="inverseMuted" numberOfLines={1} variant="caption">
          {label}
        </Text>
      ) : null}
    </View>
  );
}

type SummaryFooterProps = {
  // Lo de la izquierda: un dato de apoyo («Miembro desde marzo de 2025»).
  text?: string;
  // Lo de la derecha: el número que abre su lista («31 tareas ›»).
  action?: { label: string; onPress: () => void; accessibilityLabel?: string };
};

// El pie del bloque: un filete y, a lo ancho, el dato de apoyo y el enlace.
export function SummaryFooter({ text, action }: SummaryFooterProps) {
  const colors = useThemeColors();

  return (
    <View style={[styles.footer, { borderTopColor: colors.inverseLine }]}>
      <Text colorToken="inverseMuted" numberOfLines={1} style={styles.footerText} variant="caption">
        {text ?? ''}
      </Text>
      {action ? (
        <PressableScale
          accessibilityLabel={action.accessibilityLabel ?? action.label}
          accessibilityRole="button"
          hitSlop={10}
          onPress={action.onPress}
          style={styles.link}>
          <Text colorToken="inverseText" variant="labelStrong">
            {action.label}
          </Text>
          <Ionicons color={colors.inverseText} name="chevron-forward" size={15} />
        </PressableScale>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  end: {
    alignItems: 'flex-end',
  },
  footer: {
    alignItems: 'center',
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
    paddingTop: 8,
  },
  footerText: {
    flexShrink: 1,
  },
  link: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 2,
  },
  struck: {
    textDecorationLine: 'line-through',
  },
});

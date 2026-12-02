import { Ionicons } from '@expo/vector-icons';
import { Children, Fragment, PropsWithChildren, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { PressableScale } from '@/src/components/ui/pressable-scale';
import { Skeleton } from '@/src/components/ui/skeleton';
import { Text } from '@/src/components/ui/text';
import { toneColors, useTheme, useThemeColors } from '@/src/hooks/use-theme';
import type { IconName, Tone } from '@/src/theme/tokens';

type ListItemProps = {
  title: string;
  // Sin `onPress` el renglón es de solo lectura: no responde al toque.
  onPress?: () => void;
  accessibilityLabel?: string;
  // Lo que identifica al renglón, a la izquierda: un ícono en su recuadro…
  icon?: React.ComponentProps<typeof Ionicons>['name'];
  // …o cualquier otra cosa (un `Avatar`, un ícono de otra familia).
  leading?: ReactNode;
  // El estado abre el segundo renglón: punto del tono y la palabra en tinta.
  status?: { label: string; tone: Tone };
  // Lo que sigue en ese mismo renglón (el tipo, la fecha, la tienda).
  meta?: string;
  // Tercer renglón, para lo que no cabe en el segundo: la vista previa de un
  // mensaje.
  detail?: string;
  // Bloque a la derecha: un monto, un `Status`, un punto de «sin leer».
  trailing?: ReactNode;
  //   card   Cada renglón es su propia tarjeta. Para listados (tareas, pagos).
  //   plain  Sin caja: dentro de una `Card`, una hoja o un `ListGroup`.
  variant?: 'card' | 'plain';
  // Registro apagado (un acceso inactivo, algo cerrado): el recuadro del ícono
  // y el título se van a gris.
  dimmed?: boolean;
  // Renglón destructivo de un menú («Eliminar cuenta»): título e ícono en rojo.
  danger?: boolean;
  // Flecha a la derecha. Regla: va SOLO cuando el renglón lleva a otra
  // pantalla. No va en el que abre una hoja ahí mismo (ya muestra su valor
  // bajo el nombre) ni en el que ejecuta una acción.
  chevron?: boolean;
};

const CHIP = 40;
// Aire arriba y abajo de un renglón sin caja.
const PLAIN_PADDING = 10;

// El renglón de toda lista: lo que identifica, el título, una línea de estado
// y datos, y algo a la derecha.
export function ListItem({
  title,
  onPress,
  accessibilityLabel,
  icon,
  leading,
  status,
  meta,
  detail,
  trailing,
  variant = 'card',
  dimmed = false,
  danger = false,
  chevron = false,
}: ListItemProps) {
  const theme = useTheme();
  const colors = useThemeColors();
  const ink = danger ? colors.redInk : dimmed ? colors.textMuted : colors.text;
  const accentChip = theme.listItem.chip === 'accent';

  const boxStyle =
    variant === 'card'
      ? {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: theme.radius.card,
          borderWidth: theme.border.width,
          padding: theme.spacing.cardPadding,
        }
      : { minHeight: theme.size.control.lg, paddingVertical: PLAIN_PADDING };

  const content = (
    <>
      {leading ?? (icon ? <ListItemIcon icon={icon} tone={accentChip && !danger && !dimmed ? 'accent' : 'neutral'} /> : null)}
      <View style={styles.copy}>
        {/* UN renglón: filas de alto parejo, sin que una trunque y otra envuelva. */}
        <Text numberOfLines={1} style={{ color: ink }} variant="title">
          {title}
        </Text>
        {status || meta ? (
          <View style={styles.metaRow}>
            {status ? <View style={[styles.dot, { backgroundColor: toneColors(colors, status.tone).solid }]} /> : null}
            <Text colorToken="textMuted" numberOfLines={1} style={styles.metaText} variant="caption">
              {status ? (
                <Text colorToken="text" variant="caption">
                  {status.label}
                </Text>
              ) : null}
              {status && meta ? `, ${meta}` : meta}
            </Text>
          </View>
        ) : null}
        {detail ? (
          <Text colorToken="textMuted" numberOfLines={1} variant="caption">
            {detail}
          </Text>
        ) : null}
      </View>
      {/* En su caja, centrada en el renglón: un `Status` trae `alignSelf: 'flex-start'` y sin ella
          se pegaría arriba, desalineado de la flecha. */}
      {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
      {chevron ? <Ionicons color={colors.textMuted} name="chevron-forward" size={18} /> : null}
    </>
  );

  if (!onPress) {
    return <View style={[styles.row, boxStyle]}>{content}</View>;
  }

  return (
    <PressableScale accessibilityLabel={accessibilityLabel ?? title} onPress={onPress} style={[styles.row, boxStyle]}>
      {content}
    </PressableScale>
  );
}

type ListItemIconProps = {
  icon: IconName;
  // `accent`: el tinte del acento con el ícono en el color de enlace; `neutral`: gris con el ícono en
  // tinta; un tono de estado, su tinte con su letra (un aviso de algo atrasado, en ámbar).
  tone?: 'accent' | 'neutral' | Tone;
  // El lado del cuadro: 40 en un renglón; 36 en los renglones compactos de una hoja.
  size?: number;
};

// El cuadro del ícono de un renglón. Lo pinta `ListItem` con su `icon`, y se usa suelto donde un
// renglón propio necesita el mismo cuadro (una hoja, una tarjeta de archivo, una notificación).
export function ListItemIcon({ icon, tone = 'accent', size = CHIP }: ListItemIconProps) {
  const theme = useTheme();
  const colors = useThemeColors();
  const skin =
    tone === 'accent'
      ? { background: colors.primarySoft, foreground: colors.link }
      : tone === 'neutral'
        ? { background: colors.surfaceMuted, foreground: colors.text }
        : { background: toneColors(colors, tone).tint, foreground: toneColors(colors, tone).ink };

  return (
    <View style={[styles.chip, { backgroundColor: skin.background, borderRadius: theme.radius.control, height: size, width: size }]}>
      <Ionicons color={skin.foreground} name={icon} size={Math.round(size / 2)} />
    </View>
  );
}

// La silueta de un `ListItem` mientras carga: mismas medidas, para que la
// lista no brinque al llegar los datos.
// `icon={false}` para los renglones que no llevan recuadro a la izquierda.
export function ListItemSkeleton({
  variant = 'card',
  detail = false,
  icon = true,
}: {
  variant?: 'card' | 'plain';
  detail?: boolean;
  icon?: boolean;
}) {
  const theme = useTheme();
  const colors = useThemeColors();

  return (
    <View
      style={[
        styles.row,
        variant === 'card'
          ? {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: theme.radius.card,
              borderWidth: theme.border.width,
              padding: theme.spacing.cardPadding,
            }
          : { minHeight: theme.size.control.lg, paddingVertical: PLAIN_PADDING },
      ]}>
      {icon ? <Skeleton borderRadius={theme.radius.control} height={CHIP} width={CHIP} /> : null}
      <View style={[styles.copy, styles.skeletonCopy]}>
        <Skeleton height={14} width="60%" />
        <Skeleton height={12} width="40%" />
        {detail ? <Skeleton height={12} width="78%" /> : null}
      </View>
    </View>
  );
}

// Varios `ListItem` en `plain` como un solo bloque, separados por una línea
// fina: un menú de cuenta, las opciones de un perfil. Va dentro de una `Card`
// o directo sobre el fondo. También con un solo renglón: así queda al mismo
// margen que los demás bloques.
//
// El primer renglón no deja aire arriba ni el último abajo: el borde lo pone
// la tarjeta, y así todas las tarjetas quedan con el mismo margen, lleven
// renglones o no.
export function ListGroup({ children }: PropsWithChildren) {
  const colors = useThemeColors();
  const items = Children.toArray(children);

  return (
    <View style={styles.group}>
      {items.map((child, index) => (
        <Fragment key={index}>
          {index > 0 ? <View style={[styles.separator, { backgroundColor: colors.border }]} /> : null}
          {child}
        </Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  trailing: {
    alignItems: 'flex-end',
    flexShrink: 0,
  },
  chip: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    flex: 1,
    gap: 3,
    minWidth: 0,
  },
  dot: {
    borderRadius: 4,
    flexShrink: 0,
    height: 7,
    width: 7,
  },
  // Cancela el aire del primer renglón hacia arriba y del último hacia abajo.
  group: {
    marginVertical: -PLAIN_PADDING,
  },
  metaRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
    minWidth: 0,
  },
  metaText: {
    flexShrink: 1,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  // El aire ENTRE renglones va aquí, en la línea, y no en cada renglón: así el
  // primero y el último no se separan de más del borde de la tarjeta.
  separator: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 4,
  },
  skeletonCopy: {
    gap: 8,
  },
});

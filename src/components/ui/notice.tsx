import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { PressableScale } from '@/src/components/ui/pressable-scale';
import { Text } from '@/src/components/ui/text';
import { toneColors, useTheme, useThemeColors } from '@/src/hooks/use-theme';
import type { Tone } from '@/src/theme/tokens';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

type NoticeProps = {
  // Texto, o piezas de `Text` anidadas (una negrita, un resaltado) que heredan su estilo.
  text: ReactNode;
  // Encabezado opcional, cuando el aviso necesita nombre («Cuenta sin verificar»).
  title?: string;
  // `primary` (por defecto) es el aviso normal del sistema; `warning` pide
  // atención; `danger` avisa de algo que salió mal; `success`, de algo logrado.
  tone?: Exclude<Tone, 'neutral'>;
  icon?: IconName;
  // Acción bajo el texto («Reenviar acceso», «Subir documentos»).
  action?: { label: string; onPress: () => void; loading?: boolean };
  // `tint` (por defecto): el fondo tenue del tono. `plain`: una nota en superficie, sin tinte,
  // entre las tarjetas de una ficha (radio de tarjeta y letra de lectura); el tono pinta solo el ícono.
  variant?: 'tint' | 'plain';
  // Toda la franja se toca (lleva a otra pantalla): el enlace va a la derecha con «›»
  // (`actionLabel`, p. ej. «Ver»). Para una acción bajo el texto, `action`.
  onPress?: () => void;
  actionLabel?: string;
  // Lo que lee el lector de pantalla al tocar la franja; por omisión, título, texto y enlace.
  accessibilityLabel?: string;
};

const ICONS: Record<Exclude<Tone, 'neutral'>, IconName> = {
  danger: 'alert-circle-outline',
  info: 'information-circle-outline',
  primary: 'information-circle-outline',
  success: 'checkmark-circle-outline',
  warning: 'warning-outline',
};

// Un aviso DENTRO de la pantalla: una o dos oraciones que explican algo o
// piden algo («Tu reservación quedará pendiente de aprobación»). Para avisar
// del resultado de una acción va el `Toast`; para una lista sin datos,
// `EmptyState`.
export function Notice({
  text,
  title,
  tone = 'primary',
  icon,
  action,
  variant = 'tint',
  onPress,
  actionLabel,
  accessibilityLabel,
}: NoticeProps) {
  const theme = useTheme();
  const colors = useThemeColors();
  const palette = toneColors(colors, tone);
  const plain = variant === 'plain';

  const body = (
    <>
      <Ionicons
        color={palette.ink}
        name={icon ?? ICONS[tone]}
        size={plain ? 16 : 18}
        style={plain ? styles.plainIcon : undefined}
      />
      <View style={styles.copy}>
        {title ? (
          <Text style={{ color: palette.ink }} variant="labelStrong">
            {title}
          </Text>
        ) : null}
        {/* El texto en tinta, no del color del tono: se lee mejor y el color ya
            lo dan el fondo y el ícono. */}
        <Text variant="caption">
          {text}
        </Text>
        {action ? (
          <PressableScale
            accessibilityLabel={action.label}
            accessibilityState={{ busy: action.loading, disabled: action.loading }}
            disabled={action.loading}
            hitSlop={10}
            onPress={action.onPress}
            style={{ opacity: action.loading ? theme.motion.disabledOpacity : 1 }}>
            <Text style={{ color: palette.ink }} variant="buttonSmall">
              {action.label}
            </Text>
          </PressableScale>
        ) : null}
      </View>
    </>
  );

  const surface = plain
    ? [styles.banner, styles.plain, { backgroundColor: colors.surface, borderRadius: theme.radius.card }]
    : [styles.banner, { backgroundColor: palette.tint, borderRadius: theme.radius.control }];

  if (onPress) {
    const said = [title, typeof text === 'string' ? text : null, actionLabel].filter(Boolean).join('. ');

    return (
      <PressableScale
        accessibilityLabel={accessibilityLabel ?? said}
        accessibilityRole="button"
        onPress={onPress}
        style={[surface, styles.pressable]}>
        {body}
        {actionLabel ? (
          <Text style={{ color: palette.ink }} variant="labelStrong">
            {actionLabel}
          </Text>
        ) : null}
        <Ionicons color={palette.ink} name="chevron-forward" size={15} />
      </PressableScale>
    );
  }

  return (
    <View accessibilityRole={tone === 'danger' || tone === 'warning' ? 'alert' : undefined} style={surface}>
      {body}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  copy: {
    alignItems: 'flex-start',
    flex: 1,
    gap: 4,
  },
  // La nota en superficie: más pegada que el aviso, como un renglón de la ficha.
  plain: {
    gap: 8,
    paddingVertical: 10,
  },
  plainIcon: {
    marginTop: 2,
  },
  // Con el enlace a la derecha, todo va centrado a lo alto.
  pressable: {
    alignItems: 'center',
  },
});

import { PropsWithChildren } from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';

import { PressableScale } from '@/src/components/ui/pressable-scale';
import { toneColors, useTheme, useThemeColors } from '@/src/hooks/use-theme';
import type { Tone } from '@/src/theme/tokens';

type CardProps = PropsWithChildren<{
  style?: StyleProp<ViewStyle>;
  // Con `onPress` la tarjeta entera es tocable (y encoge al presionar).
  onPress?: () => void;
  accessibilityLabel?: string;
  // Pide atención: un filete del tono, apenas teñido (`warning` en lo que se atrasa).
  tone?: Tone;
}>;

// La superficie de todo lo que va en tarjeta: fondo, contorno y relleno del tema (`card`), SIN
// sombra (en Android la elevación dibuja un contorno oscuro).
export function Card({ children, style, onPress, accessibilityLabel, tone }: CardProps) {
  const theme = useTheme();
  const colors = useThemeColors();

  const cardStyle = [
    {
      backgroundColor: colors.surface,
      // El tono va en un filete de su color al 35 % (`59` en hexadecimal), aunque la tarjeta no lleve contorno.
      borderColor: tone ? `${toneColors(colors, tone).solid}59` : colors.border,
      borderRadius: theme.radius.card,
      borderWidth: tone ? Math.max(theme.card.borderWidth, 1) : theme.card.borderWidth,
      gap: theme.spacing.cardGap,
      paddingHorizontal: theme.card.paddingHorizontal,
      paddingVertical: theme.card.paddingVertical,
    },
    style,
  ];

  if (onPress) {
    return (
      <PressableScale accessibilityLabel={accessibilityLabel} onPress={onPress} style={cardStyle}>
        {children}
      </PressableScale>
    );
  }

  return <View style={cardStyle}>{children}</View>;
}

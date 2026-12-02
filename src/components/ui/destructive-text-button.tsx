import { StyleSheet } from 'react-native';

import { PressableScale } from '@/src/components/ui/pressable-scale';
import { Text } from '@/src/components/ui/text';
import { useTheme } from '@/src/hooks/use-theme';

type DestructiveTextButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
};

/**
 * Lo que borra o cancela algo entero («Cancelar reserva», «Eliminar
 * cuenta»): hasta abajo de la pantalla, centrado, como texto y en tinta.
 *
 * En tinta y no en rojo: sobrio, para una marca cuyo rojo es su acento. Lleva aire arriba para
 * no quedar pegado a la última tarjeta, y siempre confirma antes de actuar
 * (eso lo hace quien lo usa). Una sola pieza para que se vea igual en toda la
 * app.
 */
export function DestructiveTextButton({ label, onPress, disabled = false, accessibilityLabel }: DestructiveTextButtonProps) {
  const theme = useTheme();

  return (
    <PressableScale
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={8}
      onPress={onPress}
      style={[styles.button, disabled ? { opacity: theme.motion.disabledOpacity } : null]}>
      <Text variant="label">{label}</Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    alignSelf: 'center',
    marginTop: 12,
    paddingVertical: 8,
  },
});

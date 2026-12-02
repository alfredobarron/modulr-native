import { StyleProp, StyleSheet, ViewStyle } from 'react-native';

import { BottomSheet } from '@/src/components/ui/bottom-sheet';
import { Button } from '@/src/components/ui/button';
import { PressableScale } from '@/src/components/ui/pressable-scale';
import { Text } from '@/src/components/ui/text';
import { useTheme, useThemeColors } from '@/src/hooks/use-theme';

type ConfirmSheetProps = {
  visible: boolean;
  onClose: () => void;
  // La pregunta: «¿Eliminar esta tarea?».
  title: string;
  // Qué pasa si se confirma, en una o dos líneas.
  message: string;
  // El botón que confirma: «Sí, eliminarla».
  confirmLabel: string;
  onConfirm: () => void;
  // El enlace que se arrepiente.
  cancelLabel?: string;
  loading?: boolean;
  // Para una marca cuyo botón principal mide distinto al `lg` del tema.
  buttonStyle?: StyleProp<ViewStyle>;
};

// Confirmar algo que borra, quita o desactiva. Es la regla: se confirma con
// esta hoja, nunca con la alerta del sistema (`Alert.alert`), que no lleva el
// tema y se ve distinta en cada teléfono.
//
// El botón que confirma toma el estilo que la marca eligió para lo destructivo
// (`destructive.variant` del tema: rojo o sobrio). Debajo, el enlace para
// dejarlo como está. Mientras confirma, el botón espera y no se toca dos veces.
export function ConfirmSheet({
  visible,
  onClose,
  title,
  message,
  confirmLabel,
  onConfirm,
  cancelLabel = 'No, dejarlo como está',
  loading = false,
  buttonStyle,
}: ConfirmSheetProps) {
  const theme = useTheme();
  const colors = useThemeColors();

  return (
    <BottomSheet
      footer={
        <>
          <Button
            fullWidth
            label={confirmLabel}
            loading={loading}
            onPress={onConfirm}
            size="lg"
            // Lo destructivo sobrio (`secondary`) va en contorno de tinta de 1.5, no en el filete
            // claro de un secundario: se distingue sin usar el rojo.
            style={[
              theme.destructive.variant === 'secondary' ? { borderColor: colors.text, borderWidth: 1.5 } : null,
              buttonStyle,
            ]}
            variant={theme.destructive.variant}
          />
          <PressableScale accessibilityRole="button" hitSlop={8} onPress={onClose} style={styles.keep}>
            <Text variant="bodyStrong">{cancelLabel}</Text>
          </PressableScale>
        </>
      }
      onClose={onClose}
      title={title}
      visible={visible}>
      <Text colorToken="body">
        {message}
      </Text>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  keep: {
    alignSelf: 'center',
    paddingVertical: 10,
  },
});

import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { PressableScale } from '@/src/components/ui/pressable-scale';
import { useThemeColors } from '@/src/hooks/use-theme';

type CollapsibleProps = {
  // Lo que se ve siempre (el título y lo que trae); se toca para abrir o cerrar.
  header: ReactNode;
  // Lo que se lee cuando está abierto.
  children: ReactNode;
  expanded: boolean;
  onToggle: () => void;
  // Lo que dice el lector de pantalla del encabezado; sin él, nada propio.
  accessibilityLabel?: string;
};

// Una parte que se abre y se cierra (una sección de un manual, una pregunta):
// el encabezado con la flecha y, abierto, lo de adentro bajo un filete. Quien
// lo usa guarda si está abierto, para poder abrir una sola a la vez. Abre sin
// animación de alto: no hay movimiento que reducir y nada brinca al leer.
//
// Va directo dentro de una `Card` (o de cualquier contenedor con `gap`): el
// encabezado y lo de adentro son hijos de ella, así que el aire entre los dos
// es el de la tarjeta más el del filete.
export function Collapsible({ header, children, expanded, onToggle, accessibilityLabel }: CollapsibleProps) {
  const colors = useThemeColors();

  return (
    <>
      <PressableScale
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={onToggle}
        style={styles.header}>
        <View style={styles.headerCopy}>{header}</View>
        <Ionicons color={colors.textMuted} name={expanded ? 'chevron-up' : 'chevron-down'} size={18} />
      </PressableScale>

      {expanded ? <View style={[styles.body, { borderTopColor: colors.border }]}>{children}</View> : null}
    </>
  );
}

const styles = StyleSheet.create({
  body: {
    borderTopWidth: StyleSheet.hairlineWidth,
    marginTop: 10,
    paddingTop: 10,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  headerCopy: {
    flex: 1,
    minWidth: 0,
  },
});

import { Ionicons } from '@expo/vector-icons';
import { StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PressableScale } from '@/src/components/ui/pressable-scale';
import { useIsInTabs } from '@/src/components/ui/screen-layout';
import { useTheme, useThemeColors } from '@/src/hooks/use-theme';
import type { IconName } from '@/src/theme/tokens';

// Lo que el círculo flota sobre el menú (o sobre la orilla de abajo, fuera de pestañas).
const FAB_AIR = 14;
const FAB_SIZE = 56;

type FabProps = {
  icon: IconName;
  accessibilityLabel: string;
  onPress: () => void;
  disabled?: boolean;
};

// La acción principal de una pantalla de lista: un círculo del color del botón principal, abajo a
// la derecha. Va dentro de la pantalla (después de la lista), flota sobre el contenido y sabe
// dónde queda el menú: con el menú flotante se sube por encima de él; con el pegado o fuera de
// pestañas, solo deja el margen seguro.
//
//   <ListScreen header={header}>
//     <FlatList … />
//     <Fab accessibilityLabel="Nueva tarea" icon="add" onPress={create} />
//   </ListScreen>
export function Fab({ icon, accessibilityLabel, onPress, disabled = false }: FabProps) {
  const theme = useTheme();
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const inTabs = useIsInTabs();
  const overTabBar = inTabs && theme.tabBar.variant === 'floating';
  const bottom = insets.bottom + (overTabBar ? theme.tabBar.bottomMargin + theme.tabBar.height : 0) + FAB_AIR;

  return (
    <PressableScale
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.fab,
        {
          backgroundColor: colors.buttonBackground,
          bottom,
          right: theme.spacing.screenHorizontal,
          shadowColor: colors.buttonBackground,
        },
      ]}>
      <Ionicons color={colors.buttonText} name={icon} size={28} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  // La sombra va del color del círculo, como un resplandor.
  fab: {
    alignItems: 'center',
    borderRadius: FAB_SIZE / 2,
    elevation: 6,
    height: FAB_SIZE,
    justifyContent: 'center',
    position: 'absolute',
    shadowOffset: { height: 8, width: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    width: FAB_SIZE,
  },
});

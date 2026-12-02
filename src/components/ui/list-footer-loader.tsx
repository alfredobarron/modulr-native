import { StyleSheet, View } from 'react-native';

import { LoadingDots } from '@/src/components/ui/loading-dots';
import { Text } from '@/src/components/ui/text';
import { useThemeColors } from '@/src/hooks/use-theme';

type ListFooterLoaderProps = {
  // Se pinta solo mientras llega la siguiente página.
  loading: boolean;
  // «Cargando más (40 de 112)»: cuántos van y cuántos hay, si se saben.
  loaded?: number;
  total?: number;
};

// El pie de una lista larga mientras trae la siguiente página: los puntos de
// cargar, no el indicador del sistema, con cuántos van. Va en el
// `ListFooterComponent` de la `FlatList`.
export function ListFooterLoader({ loading, loaded, total }: ListFooterLoaderProps) {
  const colors = useThemeColors();

  if (!loading) {
    return null;
  }

  return (
    <View accessibilityLabel="Cargando más" accessibilityRole="progressbar" style={styles.footer}>
      <LoadingDots color={colors.primary} size={7} />
      {loaded !== undefined && total !== undefined ? (
        <Text colorToken="textMuted" variant="caption">
          {`Cargando más (${loaded} de ${total})`}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    alignItems: 'center',
    gap: 6,
    paddingVertical: 16,
  },
});

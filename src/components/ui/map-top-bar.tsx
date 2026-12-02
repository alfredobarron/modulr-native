import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PressableScale } from '@/src/components/ui/pressable-scale';
import { Text } from '@/src/components/ui/text';
import { fontStyle, useTheme, useThemeColors } from '@/src/hooks/use-theme';
import type { IconName } from '@/src/theme/tokens';

// Lo que flota sobre un mapa a pantalla completa: fondo de tarjeta, su filete y una sombra suave
// (en Android, solo el filete: la elevación dibuja un contorno oscuro). Para la barra de arriba y
// para lo que flote abajo (una tarjeta con el detalle).
export function useFloatingSurface(): ViewStyle {
  const colors = useThemeColors();

  return {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    shadowColor: colors.text,
    shadowOffset: { height: 2, width: 0 },
    shadowOpacity: 0.16,
    shadowRadius: 8,
  };
}

type FloatingIconButtonProps = {
  icon: IconName;
  accessibilityLabel: string;
  onPress: () => void;
  iconSize?: number;
};

// Un círculo de 40 que flota sobre el mapa (regresar, centrar).
export function FloatingIconButton({ icon, accessibilityLabel, onPress, iconSize = 20 }: FloatingIconButtonProps) {
  const colors = useThemeColors();
  const floating = useFloatingSurface();

  return (
    <PressableScale
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      hitSlop={8}
      onPress={onPress}
      style={[styles.circle, floating]}>
      <Ionicons color={colors.text} name={icon} size={iconSize} />
    </PressableScale>
  );
}

type MapTopBarProps = {
  onBack: () => void;
  // La pastilla del centro: «Envío de Ana · **En camino**». Sin `title`, el centro queda vacío.
  title?: string;
  // Lo que va en negritas después del título.
  strong?: string | null;
  // Centrar: vuelve al encuadre de todo. Sin esto su lugar queda vacío, para que la pastilla no brinque.
  onRecenter?: () => void;
  recenterLabel?: string;
};

// La barra de arriba de un mapa a pantalla completa: regresar, la pastilla con qué se mira y
// centrar, flotando sobre el mapa bajo la barra de estado.
//
//   <MapTopBar onBack={router.back} onRecenter={recenter} strong="Centro" title="Sucursales" />
export function MapTopBar({ onBack, title, strong, onRecenter, recenterLabel = 'Centrar el mapa' }: MapTopBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const floating = useFloatingSurface();

  return (
    <View
      pointerEvents="box-none"
      style={[styles.top, { paddingHorizontal: theme.spacing.screenHorizontal, paddingTop: insets.top + 6 }]}>
      <FloatingIconButton accessibilityLabel="Regresar" icon={theme.icons.back} iconSize={22} onPress={onBack} />
      {title ? (
        <View style={[styles.chip, floating]}>
          <Text colorToken="body" numberOfLines={1} variant="caption">
            {title}
            {strong ? (
              <>
                {' · '}
                <Text style={fontStyle(theme, 'bold')} variant="caption">
                  {strong}
                </Text>
              </>
            ) : null}
          </Text>
        </View>
      ) : (
        <View style={styles.grow} />
      )}
      {onRecenter ? (
        <FloatingIconButton accessibilityLabel={recenterLabel} icon="locate-outline" onPress={onRecenter} />
      ) : (
        <View style={styles.circle} />
      )}
    </View>
  );
}

type MapHintProps = {
  text: string;
  // `inverse` (por defecto): la pista de siempre, en el bloque invertido. `warning`: en ámbar, cuando
  // falta algo para poder seguir («muévelo hasta la puerta para poder guardar»).
  tone?: 'inverse' | 'warning';
};

// La pista que flota sobre el mapa, centrada en su píldora: qué hacer con el mapa («Mueve el
// mapa hasta dejar el pin en la puerta»). Va sobre lo que flota abajo (el botón de guardar).
//
//   <MapHint text="Mueve el mapa hasta dejar el pin en la puerta." />
export function MapHint({ text, tone = 'inverse' }: MapHintProps) {
  const colors = useThemeColors();

  return (
    <Text
      accessibilityLiveRegion="polite"
      accessibilityRole="text"
      style={[
        styles.hint,
        tone === 'warning'
          ? { backgroundColor: colors.amberTint, color: colors.amberInk }
          : { backgroundColor: colors.inverse, color: colors.inverseText },
      ]}
      variant="caption">
      {text}
    </Text>
  );
}

const styles = StyleSheet.create({
  hint: {
    alignSelf: 'center',
    borderRadius: 999,
    overflow: 'hidden',
    paddingHorizontal: 14,
    paddingVertical: 8,
    textAlign: 'center',
  },
  chip: {
    alignItems: 'center',
    borderRadius: 999,
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  circle: {
    alignItems: 'center',
    borderRadius: 20,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  grow: {
    flex: 1,
    minWidth: 0,
  },
  top: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
});

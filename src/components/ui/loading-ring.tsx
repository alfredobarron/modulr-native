import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet } from 'react-native';

const TURN_MS = 900;

// «Cargando» de un botón redondo de solo ícono: un arco corto que gira por el
// borde del círculo, con el ícono a la vista pero apagado. Los tres puntos no
// caben en un círculo de 40 sin tapar el ícono. Con «reducir movimiento», el
// arco queda quieto.
export function LoadingRing({ color, size, width = 2 }: { color: string; size: number; width?: number }) {
  const [spin] = useState(() => new Animated.Value(0));
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      return undefined;
    }

    const loop = Animated.loop(
      Animated.timing(spin, { duration: TURN_MS, easing: Easing.linear, toValue: 1, useNativeDriver: true })
    );
    loop.start();

    return () => loop.stop();
  }, [reduceMotion, spin]);

  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.ring,
        {
          borderRadius: size / 2,
          borderTopColor: color,
          borderWidth: width,
          height: size,
          transform: [{ rotate }],
          width: size,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  // Solo el borde de arriba lleva color: un cuarto de vuelta que gira.
  ring: {
    borderBottomColor: 'transparent',
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    position: 'absolute',
  },
});

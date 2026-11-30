import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, View } from 'react-native';

const DOTS_STEP_MS = 360;

// Los tres puntos de «cargando»: se encienden uno tras otro; con «reducir
// movimiento», quietos. Los usa el `Button` cuando el tema pide `button.loading:
// 'dots'`, y cualquier renglón que esté haciendo algo (crear, asignar).
export function LoadingDots({ color, size = 9 }: { color: string; size?: number }) {
  const [values] = useState(() => [0, 1, 2].map(() => new Animated.Value(0.4)));
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      return undefined;
    }

    const pulse = (value: Animated.Value) =>
      Animated.sequence([
        Animated.timing(value, { duration: DOTS_STEP_MS, easing: Easing.out(Easing.quad), toValue: 1, useNativeDriver: true }),
        Animated.timing(value, { duration: DOTS_STEP_MS, easing: Easing.in(Easing.quad), toValue: 0.4, useNativeDriver: true }),
      ]);
    const loop = Animated.loop(Animated.stagger(DOTS_STEP_MS / 2, values.map(pulse)));
    loop.start();

    return () => loop.stop();
  }, [reduceMotion, values]);

  return (
    <View style={[styles.dots, { gap: Math.round(size * 0.66) }]}>
      {values.map((value, index) => (
        <Animated.View
          key={index}
          style={{ backgroundColor: color, borderRadius: size / 2, height: size, opacity: reduceMotion ? 1 : value, width: size }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  dots: {
    alignItems: 'center',
    flexDirection: 'row',
  },
});

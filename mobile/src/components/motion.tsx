import { useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Easing, type StyleProp, type ViewStyle } from 'react-native';

/**
 * Light motion with React Native's built-in Animated API: no extra library, nothing added to the
 * app size, and useNativeDriver keeps it smooth on slow phones. Everything is skipped when the
 * phone has "Reduce motion" turned on.
 */

/** true when the phone asks for less motion */
export function useReduceMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => alive && setReduce(v)).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);
  return reduce;
}

/** Fades in and rises a little. In a list, pass `index` so the items come in one after another. */
export function FadeInUp({
  children,
  index = 0,
  delay = 0,
  style,
}: {
  children: ReactNode;
  index?: number;
  delay?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const reduce = useReduceMotion();
  const progress = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    if (reduce) {
      progress.setValue(1);
      return;
    }
    const anim = Animated.timing(progress, {
      toValue: 1,
      duration: 320,
      delay: delay + Math.min(index, 6) * 60, // stagger, capped so long lists don't wait
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    anim.start();
    return () => anim.stop();
  }, [progress, reduce, index, delay]);

  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [14, 0] });
  return <Animated.View style={[style, { opacity: progress, transform: [{ translateY }] }]}>{children}</Animated.View>;
}

/** Grows in with a small spring, for the "booking confirmed" check mark. */
export function PopIn({ children, delay = 0, style }: { children: ReactNode; delay?: number; style?: StyleProp<ViewStyle> }) {
  const reduce = useReduceMotion();
  const scale = useState(() => new Animated.Value(0.4))[0];
  const opacity = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    if (reduce) {
      scale.setValue(1);
      opacity.setValue(1);
      return;
    }
    const anim = Animated.parallel([
      Animated.spring(scale, { toValue: 1, delay, friction: 5, tension: 120, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 1, delay, duration: 180, useNativeDriver: true }),
    ]);
    anim.start();
    return () => anim.stop();
  }, [scale, opacity, reduce, delay]);

  return <Animated.View style={[style, { opacity, transform: [{ scale }] }]}>{children}</Animated.View>;
}

/** Scale value that bounces once (1 → 1.18 → 1) every time `trigger` becomes true. */
export function useBounce(trigger: boolean) {
  const reduce = useReduceMotion();
  const scale = useState(() => new Animated.Value(1))[0];
  useEffect(() => {
    if (!trigger || reduce) return;
    const anim = Animated.sequence([
      Animated.timing(scale, { toValue: 1.18, duration: 110, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, friction: 4, tension: 160, useNativeDriver: true }),
    ]);
    anim.start();
    return () => anim.stop();
  }, [trigger, reduce, scale]);
  return scale;
}

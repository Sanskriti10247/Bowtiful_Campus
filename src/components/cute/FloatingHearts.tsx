import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';

// Each floating sparkle: what it shows, where it starts, and its timing.
const FLOATERS = [
  { symbol: '♡', left: '6%', size: 18, delay: 0, duration: 5200 },
  { symbol: '✦', left: '22%', size: 12, delay: 1600, duration: 4600 },
  { symbol: '♡', left: '48%', size: 14, delay: 800, duration: 6000 },
  { symbol: '✿', left: '66%', size: 16, delay: 2600, duration: 5400 },
  { symbol: '✦', left: '82%', size: 11, delay: 400, duration: 4800 },
  { symbol: '♡', left: '92%', size: 20, delay: 3200, duration: 5800 },
] as const;

type FloaterProps = (typeof FLOATERS)[number];

function Floater({ symbol, left, size, delay, duration }: FloaterProps) {
  const [rise] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(rise, {
        toValue: 1,
        duration,
        easing: Easing.linear,
        useNativeDriver: Platform.OS !== 'web',
      }),
    );
    const timer = setTimeout(() => loop.start(), delay);
    return () => {
      clearTimeout(timer);
      loop.stop();
    };
  }, [rise, delay, duration]);

  const translateY = rise.interpolate({ inputRange: [0, 1], outputRange: [0, -150] });
  const translateX = rise.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [0, 8, 0, -8, 0],
  });
  const opacity = rise.interpolate({ inputRange: [0, 0.15, 0.7, 1], outputRange: [0, 0.9, 0.6, 0] });

  return (
    <Animated.Text
      style={[
        styles.floater,
        { left, fontSize: size, opacity, transform: [{ translateY }, { translateX }] },
      ]}
    >
      {symbol}
    </Animated.Text>
  );
}

// Decorative hearts and sparkles drifting upwards behind the header.
export default function FloatingHearts() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none" accessibilityElementsHidden>
      {FLOATERS.map((floater, index) => (
        <Floater key={index} {...floater} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  floater: {
    position: 'absolute',
    bottom: 0,
    color: '#FFFFFF',
    fontWeight: '700',
  },
});

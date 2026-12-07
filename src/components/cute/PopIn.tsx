import { useEffect, useState } from 'react';
import { Animated, Platform, type StyleProp, type ViewStyle } from 'react-native';

type PopInProps = {
  delay?: number;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
};

// Fades and bounces its children in. Use a different delay per item for a staggered entrance.
export default function PopIn({ delay = 0, style, children }: PopInProps) {
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.spring(progress, {
      toValue: 1,
      delay,
      friction: 6,
      tension: 60,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [progress, delay]);

  const scale = progress.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] });
  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [18, 0] });
  const opacity = progress.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0, 1, 1] });

  return (
    <Animated.View style={[style, { opacity, transform: [{ translateY }, { scale }] }]}>
      {children}
    </Animated.View>
  );
}

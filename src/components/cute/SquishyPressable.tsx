import { useState } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

type SquishyPressableProps = Omit<PressableProps, 'style'> & {
  style?: StyleProp<ViewStyle>;
  squish?: number;
};

// A Pressable that squishes down when touched and springs back like jelly.
export default function SquishyPressable({
  style,
  squish = 0.92,
  children,
  ...pressableProps
}: SquishyPressableProps) {
  const [scale] = useState(() => new Animated.Value(1));

  const springTo = (toValue: number) => {
    Animated.spring(scale, {
      toValue,
      friction: 4,
      tension: 160,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  };

  return (
    <Pressable
      {...pressableProps}
      onPressIn={() => springTo(squish)}
      onPressOut={() => springTo(1)}
    >
      {(state) => (
        <Animated.View style={[style, { transform: [{ scale }] }]}>
          {typeof children === 'function' ? children(state) : children}
        </Animated.View>
      )}
    </Pressable>
  );
}

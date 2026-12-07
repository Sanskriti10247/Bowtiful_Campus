import { useEffect, useState } from 'react';
import { Animated, Easing, Platform } from 'react-native';

import { EMOJI_CDN } from '@/constants/bowtiful';

type WiggleBowProps = {
  size?: number;
};

// The Bowtiful logo: a ribbon that gently wiggles and breathes forever.
export default function WiggleBow({ size = 44 }: WiggleBowProps) {
  const [wiggle] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(wiggle, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(wiggle, {
          toValue: 0,
          duration: 900,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [wiggle]);

  const rotate = wiggle.interpolate({ inputRange: [0, 1], outputRange: ['-10deg', '10deg'] });
  const scale = wiggle.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.08, 1] });

  return (
    <Animated.Image
      source={{ uri: `${EMOJI_CDN}/Ribbon/3D/ribbon_3d.png` }}
      style={{ width: size, height: size, transform: [{ rotate }, { scale }] }}
      accessibilityLabel="Bowtiful Campus bow logo"
    />
  );
}

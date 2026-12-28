import { StyleSheet, Text, View } from 'react-native';

import SquishyPressable from '@/components/cute/SquishyPressable';
import { Bow } from '@/constants/bowtiful';

type QuantityStepperProps = {
  count: number;
  productName: string; // used in the accessibility labels
  onIncrement: () => void;
  onDecrement: () => void;
};

// − count + control. It only displays the count it is given and reports taps;
// the count itself lives in the cart context.
export default function QuantityStepper({
  count,
  productName,
  onIncrement,
  onDecrement,
}: QuantityStepperProps) {
  return (
    <View style={styles.stepper}>
      <SquishyPressable
        style={styles.stepButton}
        squish={0.8}
        onPress={onDecrement}
        accessibilityRole="button"
        accessibilityLabel={`Remove one ${productName}`}
        hitSlop={6}
      >
        <Text style={styles.stepButtonText}>−</Text>
      </SquishyPressable>
      <Text style={styles.stepCount} accessibilityLabel={`${count} ${productName} in bag`}>
        {count}
      </Text>
      <SquishyPressable
        style={styles.stepButton}
        squish={0.8}
        onPress={onIncrement}
        accessibilityRole="button"
        accessibilityLabel={`Add one more ${productName}`}
        hitSlop={6}
      >
        <Text style={styles.stepButtonText}>+</Text>
      </SquishyPressable>
    </View>
  );
}

const styles = StyleSheet.create({
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Bow.red,
    borderRadius: 999,
    padding: 3,
  },
  stepButton: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepButtonText: {
    fontSize: 16,
    fontWeight: '900',
    color: Bow.red,
    lineHeight: 18,
  },
  stepCount: {
    minWidth: 22,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});

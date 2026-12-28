import { useState, type Ref } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputInstance,
  type TextInputProps,
} from 'react-native';

import { Bow } from '@/constants/bowtiful';

type FormFieldProps = Omit<TextInputProps, 'ref'> & {
  label: string;
  error?: string;
  ref?: Ref<TextInputInstance>; // React 19: ref is a normal prop
};

// Labelled text input with an error line underneath.
// The error is announced by screen readers when it appears (live region / alert role).
export default function FormField({
  label,
  error,
  ref,
  style,
  onFocus,
  onBlur,
  ...inputProps
}: FormFieldProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        ref={ref}
        style={[styles.input, focused && styles.inputFocused, !!error && styles.inputError, style]}
        placeholderTextColor={Bow.inkSoft}
        accessibilityLabel={label}
        aria-invalid={!!error}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        {...inputProps}
      />
      {!!error && (
        <Text style={styles.error} accessibilityRole="alert" accessibilityLiveRegion="polite">
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    marginBottom: 14,
  },
  label: {
    fontSize: 14,
    fontWeight: '800',
    color: Bow.ink,
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: Bow.border,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: Bow.ink,
  },
  inputFocused: {
    borderColor: Bow.pinkDeep,
  },
  inputError: {
    borderColor: Bow.red,
  },
  error: {
    marginTop: 5,
    fontSize: 13,
    fontWeight: '600',
    color: Bow.red,
  },
});

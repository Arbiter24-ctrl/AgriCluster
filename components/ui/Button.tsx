import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, TouchableOpacityProps } from 'react-native';
import { Colors } from '../../constants/colors';

interface ButtonProps extends TouchableOpacityProps {
  title: string;
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'ghost';
  icon?: string;
  iconPosition?: 'left' | 'right';
}

export function Button({ title, loading, variant = 'primary', icon, iconPosition = 'left', style, disabled, ...props }: ButtonProps) {
  const backgroundColor =
    variant === 'primary' ? Colors.primary : variant === 'secondary' ? Colors.secondary : 'transparent';
  const textColor = variant === 'ghost' ? Colors.primary : '#fff';

  return (
    <TouchableOpacity
      style={[styles.button, { backgroundColor, opacity: disabled || loading ? 0.65 : 1 }, style]}
      disabled={disabled || loading}
      {...props}>
      {loading ? (
        <ActivityIndicator color={Colors.card} />
      ) : (
        <Text style={[styles.text, { color: textColor }]}>
          {icon && iconPosition === 'left' ? `${icon} ` : ''}
          {title}
          {icon && iconPosition === 'right' ? ` ${icon}` : ''}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 14,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
    marginVertical: 8,
  },
  text: {
    fontWeight: '700',
    fontSize: 16,
  },
});

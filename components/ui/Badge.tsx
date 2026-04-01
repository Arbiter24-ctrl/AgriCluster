import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors } from '../../constants/colors';

interface BadgeProps {
  text: string;
  variant?: 'success' | 'warning' | 'info';
}

export function Badge({ text, variant = 'info' }: BadgeProps) {
  const backgroundColor =
    variant === 'success' ? Colors.success : variant === 'warning' ? Colors.accent : Colors.secondary;
  return (
    <View style={[styles.badge, { backgroundColor }]}> 
      <Text style={styles.label}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginTop: 6,
  },
  label: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
});

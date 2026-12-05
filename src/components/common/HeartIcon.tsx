import { Feather, Ionicons } from '@expo/vector-icons';
import React from 'react';

export interface HeartIconProps {
  filled: boolean;
  size?: number;
  color: string;
}

export function HeartIcon({ filled, size = 18, color }: HeartIconProps) {
  if (filled) {
    return <Ionicons name="heart" size={size + 1} color={color} />;
  }
  return <Feather name="heart" size={size} color={color} />;
}

import React from 'react';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { IconButton } from './IconButton';

interface KidsIconButtonProps {
  name?: string; // Icon name for kids components
  size?: number;
  onPress: () => void;
  isActive?: boolean;
  style?: any;
  disabled?: boolean;
}

export function KidsIconButton({ name, size = 24, onPress, isActive, style, disabled }: KidsIconButtonProps) {
  const handlePress = disabled ? () => {} : onPress;
  
  return (
    <View style={style}>
      <IconButton onPress={handlePress} isActive={isActive}>
        <Ionicons name={name as any} size={size} />
      </IconButton>
    </View>
  );
}

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Button } from './Button';

interface KidsButtonProps {
  title: string;
  onPress: () => void;
  isLoading?: boolean;
  disabled?: boolean;
  style?: any; // Allow style prop for kids components
}

export function KidsButton({ title, onPress, isLoading, disabled, style }: KidsButtonProps) {
  // Don't pass invalid props to the original Button component
  const handlePress = disabled ? () => {} : onPress;
  
  return (
    <View style={style}>
      <Button 
        title={title} 
        onPress={handlePress} 
        isLoading={isLoading} 
      />
    </View>
  );
}

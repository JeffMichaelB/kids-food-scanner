import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity, Modal, Pressable } from 'react-native';
import { ThemedView, ThemedText, useThemeColor } from '../Themed';
import { KidsIconButton } from '../KidsIconButton';
import { theme } from '../../theme';

interface PlainLanguageTooltipProps {
  term: string;
  explanation: string;
  children: React.ReactNode;
}

export function PlainLanguageTooltip({ term, explanation, children }: PlainLanguageTooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  
  const backgroundColor = useThemeColor(theme.color.background);
  const borderColor = useThemeColor(theme.color.border);

  return (
    <>
      <TouchableOpacity 
        onPress={() => setIsVisible(true)}
        style={styles.trigger}
        activeOpacity={0.7}
      >
        {children}
      </TouchableOpacity>

      <Modal
        visible={isVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsVisible(false)}
      >
        <Pressable 
          style={styles.overlay}
          onPress={() => setIsVisible(false)}
        >
          <ThemedView style={[styles.tooltip, { backgroundColor, borderColor }]}>
            <ThemedView style={styles.header}>
              <ThemedText style={styles.term} fontSize={theme.fontSize16} fontWeight="semiBold">
                {term}
              </ThemedText>
              
              <KidsIconButton
                name="close"
                size={20}
                onPress={() => setIsVisible(false)}
              />
            </ThemedView>
            
            <ThemedText style={styles.explanation} fontSize={theme.fontSize14}>
              {explanation}
            </ThemedText>
          </ThemedView>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {},
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.space24,
  },
  tooltip: {
    borderWidth: 1,
    borderRadius: theme.borderRadius12,
    padding: theme.space16,
    maxWidth: '100%',
    width: '100%',
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.space12,
  },
  term: {},
  explanation: {
    lineHeight: 20,
  },
});

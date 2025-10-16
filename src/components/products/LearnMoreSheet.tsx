import React from 'react';
import { StyleSheet, Modal, ScrollView, Pressable } from 'react-native';
import { ThemedView, ThemedText, useThemeColor } from '../Themed';
import { KidsIconButton } from '../KidsIconButton';
import { KidsButton } from '../KidsButton';
import { theme } from '../../theme';
import type { ContentTemplate } from '../../types/products';

interface LearnMoreSheetProps {
  isVisible: boolean;
  onClose: () => void;
  template: ContentTemplate;
}

export function LearnMoreSheet({ isVisible, onClose, template }: LearnMoreSheetProps) {
  const backgroundColor = useThemeColor(theme.color.background);
  const borderColor = useThemeColor(theme.color.border);

  return (
    <Modal
      visible={isVisible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <ThemedView style={[styles.container, { backgroundColor }]}>
        <ThemedView style={[styles.header, { borderBottomColor: borderColor }]}>
          <ThemedText style={styles.title} fontSize={theme.fontSize20} fontWeight="bold">
            {template.title}
          </ThemedText>
          
          <KidsIconButton
            name="close"
            size={24}
            onPress={onClose}
          />
        </ThemedView>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <ThemedView style={styles.section}>
            <ThemedText style={styles.shortText} fontSize={theme.fontSize16} fontWeight="medium">
              {template.short_text}
            </ThemedText>
          </ThemedView>

          <ThemedView style={styles.section}>
            <ThemedText style={styles.longText} fontSize={theme.fontSize14}>
              {template.long_text}
            </ThemedText>
          </ThemedView>

          {template.tags && template.tags.length > 0 && (
            <ThemedView style={styles.section}>
              <ThemedText style={styles.sectionTitle} fontSize={theme.fontSize16} fontWeight="semiBold">
                Related Topics
              </ThemedText>
              
              <ThemedView style={styles.tagsContainer}>
                {template.tags.map((tag, index) => (
                  <ThemedView key={index} style={[styles.tag, { backgroundColor: useThemeColor(theme.color.backgroundSecondary), borderColor }]}>
                    <ThemedText style={styles.tagText} fontSize={theme.fontSize12}>
                      {tag}
                    </ThemedText>
                  </ThemedView>
                ))}
              </ThemedView>
            </ThemedView>
          )}

          <ThemedView style={styles.section}>
            <ThemedText style={styles.disclaimer} fontSize={theme.fontSize12} color={theme.color.textSecondary}>
              This information is for educational purposes only and should not replace professional medical advice. 
              Always consult with your pediatrician about your child's specific dietary needs.
            </ThemedText>
          </ThemedView>
        </ScrollView>

        <ThemedView style={[styles.footer, { borderTopColor: borderColor }]}>
          <KidsButton
            title="Got it"
            onPress={onClose}
            style={styles.closeButton}
          />
        </ThemedView>
      </ThemedView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.space16,
    borderBottomWidth: 1,
  },
  title: {},
  content: {
    flex: 1,
    padding: theme.space16,
  },
  section: {
    marginBottom: theme.space16,
  },
  shortText: {
    lineHeight: 24,
  },
  longText: {
    lineHeight: 20,
  },
  sectionTitle: {
    marginBottom: theme.space12,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.space8,
  },
  tag: {
    borderWidth: 1,
    borderRadius: theme.borderRadius20,
    paddingHorizontal: theme.space12,
    paddingVertical: theme.space8,
  },
  tagText: {},
  disclaimer: {
    fontStyle: 'italic',
    lineHeight: 16,
  },
  footer: {
    padding: theme.space16,
    borderTopWidth: 1,
  },
  closeButton: {},
});

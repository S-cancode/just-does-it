import { useState, useCallback } from 'react';
import {
  Modal,
  StyleSheet,
  View,
  Pressable,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useThemeColor } from '@/hooks/use-theme-color';
import { IconSymbol } from '@/components/ui/icon-symbol';
import type { Task, AIHelpSection } from '@/types/task';

interface AIHelpPanelProps {
  task: Task;
  visible: boolean;
  onClose: () => void;
}

const INITIAL_SECTIONS: AIHelpSection[] = [
  { id: '1', type: 'checklist', title: 'Checklist', content: null, isLoading: false },
  { id: '2', type: 'steps', title: 'Break into Steps', content: null, isLoading: false },
  { id: '3', type: 'call-script', title: 'Call Script', content: null, isLoading: false },
  { id: '4', type: 'email-template', title: 'Email Template', content: null, isLoading: false },
];

export function AIHelpPanel({ task, visible, onClose }: AIHelpPanelProps) {
  const [sections, setSections] = useState<AIHelpSection[]>(INITIAL_SECTIONS);
  const backgroundColor = useThemeColor({}, 'background');
  const tintColor = useThemeColor({}, 'tint');

  const fetchAIHelp = useCallback(
    async (sectionType: string) => {
      setSections(prev =>
        prev.map(s => (s.type === sectionType ? { ...s, isLoading: true } : s))
      );

      // TODO: Replace with actual API call
      // const response = await fetch(`${API_BASE}/api/ai/help`, {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ taskId: task.id, taskTitle: task.title, sectionType })
      // });
      // const data = await response.json();

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1500));

      const stubContent = getStubContent(sectionType, task.title);

      setSections(prev =>
        prev.map(s =>
          s.type === sectionType
            ? { ...s, content: stubContent, isLoading: false }
            : s
        )
      );
    },
    [task]
  );

  const handleClose = () => {
    setSections(INITIAL_SECTIONS);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <ThemedView style={[styles.container, { backgroundColor }]}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <IconSymbol name="sparkles" size={20} color={tintColor} />
            <ThemedText type="subtitle" style={styles.headerTitle}>
              AI Help
            </ThemedText>
          </View>
          <Pressable onPress={handleClose} style={styles.closeButton}>
            <IconSymbol name="xmark" size={20} color={tintColor} />
          </Pressable>
        </View>

        <View style={styles.taskInfo}>
          <ThemedText style={styles.taskLabel}>Task:</ThemedText>
          <ThemedText type="defaultSemiBold" numberOfLines={2}>
            {task.title}
          </ThemedText>
        </View>

        <ScrollView style={styles.sectionsContainer}>
          {sections.map(section => (
            <Pressable
              key={section.id}
              onPress={() => !section.isLoading && fetchAIHelp(section.type)}
              style={[
                styles.section,
                { borderColor: 'rgba(128, 128, 128, 0.2)' },
              ]}
              disabled={section.isLoading}
            >
              <View style={styles.sectionHeader}>
                <ThemedText type="defaultSemiBold">{section.title}</ThemedText>
                {section.isLoading && <ActivityIndicator size="small" color={tintColor} />}
              </View>
              {section.content ? (
                <ThemedText style={styles.sectionContent}>
                  {section.content}
                </ThemedText>
              ) : !section.isLoading ? (
                <ThemedText style={styles.placeholder}>
                  Tap to generate with AI
                </ThemedText>
              ) : null}
            </Pressable>
          ))}
        </ScrollView>

        <View style={styles.footer}>
          <ThemedText style={styles.footerText}>
            AI features coming soon. This is a preview of the interface.
          </ThemedText>
        </View>
      </ThemedView>
    </Modal>
  );
}

function getStubContent(sectionType: string, taskTitle: string): string {
  switch (sectionType) {
    case 'checklist':
      return `Example checklist for "${taskTitle}":\n\n[ ] Step 1: Prepare materials\n[ ] Step 2: Review requirements\n[ ] Step 3: Complete main work\n[ ] Step 4: Review and verify`;
    case 'steps':
      return `Breaking down "${taskTitle}":\n\n1. Understand the goal\n2. Gather necessary resources\n3. Execute the main task\n4. Review your work\n5. Mark as complete`;
    case 'call-script':
      return `Script for "${taskTitle}":\n\nOpening: "Hi, I'm calling about..."\n\nMain points:\n- Point 1\n- Point 2\n- Point 3\n\nClosing: "Thank you for your time."`;
    case 'email-template':
      return `Subject: Re: ${taskTitle}\n\nHi [Name],\n\nI wanted to follow up regarding ${taskTitle}.\n\n[Your message here]\n\nBest regards,\n[Your name]`;
    default:
      return 'Content will be generated by AI.';
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(128, 128, 128, 0.2)',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    marginLeft: 4,
  },
  closeButton: {
    padding: 8,
  },
  taskInfo: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'rgba(128, 128, 128, 0.05)',
  },
  taskLabel: {
    fontSize: 12,
    opacity: 0.6,
    marginBottom: 4,
  },
  sectionsContainer: {
    flex: 1,
    padding: 16,
  },
  section: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionContent: {
    fontSize: 14,
    lineHeight: 20,
    opacity: 0.8,
  },
  placeholder: {
    fontSize: 14,
    fontStyle: 'italic',
    opacity: 0.5,
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(128, 128, 128, 0.2)',
  },
  footerText: {
    fontSize: 12,
    textAlign: 'center',
    opacity: 0.5,
  },
});

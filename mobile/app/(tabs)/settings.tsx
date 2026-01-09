import { StyleSheet, View, Pressable, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useSettings } from '@/context/settings-context';
import { useAuth } from '@/context/auth-context';

export default function SettingsScreen() {
  const backgroundColor = useThemeColor({}, 'background');
  const tintColor = useThemeColor({}, 'tint');
  const { viewMode, setViewMode } = useSettings();
  const { user, signOut } = useAuth();

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: signOut },
    ]);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor }]} edges={['top']}>
      <ThemedView style={styles.header}>
        <ThemedText type="title">Settings</ThemedText>
      </ThemedView>

      <View style={styles.content}>
        <ThemedView style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Display</ThemedText>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <ThemedText>Default View</ThemedText>
              <ThemedText style={styles.settingDescription}>
                Choose your preferred home screen view
              </ThemedText>
            </View>
            <Pressable
              onPress={() => setViewMode(viewMode === 'calendar' ? 'list' : 'calendar')}
              style={[styles.viewToggle, { borderColor: tintColor }]}
            >
              <ThemedText style={{ color: tintColor }}>
                {viewMode === 'calendar' ? 'Calendar' : 'List'}
              </ThemedText>
            </Pressable>
          </View>
        </ThemedView>

        <ThemedView style={styles.section}>
          <ThemedText style={styles.sectionTitle}>About</ThemedText>

          <View style={styles.settingRow}>
            <ThemedText>Version</ThemedText>
            <ThemedText style={styles.settingValue}>1.0.0</ThemedText>
          </View>

          <View style={styles.settingRow}>
            <ThemedText>Remind AI</ThemedText>
            <ThemedText style={styles.settingValue}>Task Management</ThemedText>
          </View>
        </ThemedView>

        <ThemedView style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Notifications</ThemedText>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <ThemedText>Reminder Alerts</ThemedText>
              <ThemedText style={styles.settingDescription}>
                Get notified when tasks are due
              </ThemedText>
            </View>
            <ThemedText style={styles.settingValue}>Enabled</ThemedText>
          </View>

          <ThemedText style={styles.note}>
            Notifications are scheduled when you create a task with a specific time.
            You will receive a reminder 15 minutes before and at the due time.
          </ThemedText>
        </ThemedView>

        <ThemedView style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Account</ThemedText>

          <View style={styles.settingRow}>
            <ThemedText>Email</ThemedText>
            <ThemedText style={styles.settingValue}>{user?.email}</ThemedText>
          </View>

          <Pressable style={styles.signOutButton} onPress={handleSignOut}>
            <ThemedText style={styles.signOutText}>Sign Out</ThemedText>
          </Pressable>
        </ThemedView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    opacity: 0.5,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(128, 128, 128, 0.2)',
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingDescription: {
    fontSize: 13,
    opacity: 0.5,
    marginTop: 2,
  },
  settingValue: {
    opacity: 0.6,
  },
  viewToggle: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
  },
  note: {
    fontSize: 13,
    opacity: 0.5,
    marginTop: 12,
    lineHeight: 18,
  },
  signOutButton: {
    marginTop: 16,
    padding: 16,
    backgroundColor: '#ff3b30',
    borderRadius: 8,
    alignItems: 'center',
  },
  signOutText: {
    color: '#fff',
    fontWeight: '600',
  },
});

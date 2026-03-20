import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { useState } from 'react';
import { Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/contexts/ThemeContext';

export default function SecurityScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const handleChangePassword = () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert(t('common.error'), 'Please fill all fields');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert(t('common.error'), 'Passwords do not match');
      return;
    }
    Alert.alert(t('common.done'), t('account.changePassword'));
  };

  const handleEnable2FA = () => {
    Alert.alert(t('account.twoFactorAuth'), t('account.comingSoon'));
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: t('account.security'),
          headerStyle: { backgroundColor: colors.backgroundSecondary },
          headerTintColor: colors.text,
        }}
      />
      <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
        {/* Change Password Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>
            {t('account.changePassword')}
          </Text>
          <View style={[styles.card, { backgroundColor: colors.backgroundSecondary }]}>
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.textMuted }]}>
                {t('account.currentPassword')}
              </Text>
              <View style={[styles.inputContainer, { backgroundColor: colors.backgroundTertiary }]}>
                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  value={currentPassword}
                  onChangeText={setCurrentPassword}
                  secureTextEntry={!showCurrentPassword}
                  placeholderTextColor={colors.textMuted}
                />
                <TouchableOpacity onPress={() => setShowCurrentPassword(!showCurrentPassword)}>
                  <Ionicons
                    name={showCurrentPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={colors.textMuted}
                  />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.textMuted }]}>
                {t('account.newPassword')}
              </Text>
              <View style={[styles.inputContainer, { backgroundColor: colors.backgroundTertiary }]}>
                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  value={newPassword}
                  onChangeText={setNewPassword}
                  secureTextEntry={!showNewPassword}
                  placeholderTextColor={colors.textMuted}
                />
                <TouchableOpacity onPress={() => setShowNewPassword(!showNewPassword)}>
                  <Ionicons
                    name={showNewPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={colors.textMuted}
                  />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.textMuted }]}>
                {t('account.confirmNewPassword')}
              </Text>
              <View style={[styles.inputContainer, { backgroundColor: colors.backgroundTertiary }]}>
                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry
                  placeholderTextColor={colors.textMuted}
                />
              </View>
            </View>

            <TouchableOpacity
              style={[styles.changeButton, { backgroundColor: colors.primary }]}
              onPress={handleChangePassword}
              activeOpacity={0.7}
            >
              <Text style={styles.changeButtonText}>{t('account.changePassword')}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 2FA Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>
            {t('account.twoFactorAuth')}
          </Text>
          <TouchableOpacity
            style={[styles.card, { backgroundColor: colors.backgroundSecondary }]}
            onPress={handleEnable2FA}
            activeOpacity={0.7}
          >
            <View style={styles.twoFactorContent}>
              <View style={[styles.iconContainer, { backgroundColor: colors.backgroundTertiary }]}>
                <Ionicons name="shield-checkmark-outline" size={24} color={colors.primary} />
              </View>
              <View style={styles.twoFactorText}>
                <Text style={[styles.twoFactorTitle, { color: colors.text }]}>
                  {t('account.twoFactorAuth')}
                </Text>
                <Text style={[styles.twoFactorDesc, { color: colors.textMuted }]}>
                  {t('account.twoFactorDesc')}
                </Text>
              </View>
              <View style={[styles.comingSoonBadge, { backgroundColor: colors.backgroundTertiary }]}>
                <Text style={[styles.comingSoonText, { color: colors.textMuted }]}>
                  {t('account.comingSoon')}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  section: {
    marginTop: 16,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  card: {
    borderRadius: 12,
    padding: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 4,
  },
  input: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 10,
  },
  changeButton: {
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  changeButtonText: {
    color: '#000',
    fontSize: 15,
    fontWeight: '600',
  },
  twoFactorContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  twoFactorText: {
    flex: 1,
    marginLeft: 12,
  },
  twoFactorTitle: {
    fontSize: 15,
    fontWeight: '500',
  },
  twoFactorDesc: {
    fontSize: 13,
    marginTop: 2,
  },
  comingSoonBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  comingSoonText: {
    fontSize: 11,
    fontWeight: '500',
  },
});

import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, Alert, TextInput } from 'react-native';
import { useState } from 'react';
import { Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/contexts/ThemeContext';

interface LegalLink {
  icon: keyof typeof Ionicons.glyphMap;
  titleKey: string;
  url: string;
}

const legalLinks: LegalLink[] = [
  {
    icon: 'document-text-outline',
    titleKey: 'account.termsOfService',
    url: 'https://hedgie.app/terms',
  },
  {
    icon: 'shield-checkmark-outline',
    titleKey: 'account.privacyPolicy',
    url: 'https://hedgie.app/privacy',
  },
];

export default function LegalScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [confirmText, setConfirmText] = useState('');

  const handleOpenLink = (url: string) => {
    Linking.openURL(url);
  };

  const handleDeleteAccount = () => {
    setShowDeleteConfirm(true);
  };

  const confirmDelete = () => {
    const requiredText = t('common.delete').toUpperCase();
    if (confirmText.toUpperCase() === requiredText || confirmText.toUpperCase() === 'DELETE' || confirmText.toUpperCase() === 'ELIMINAR') {
      Alert.alert(t('common.done'), 'Account deletion requested');
      setShowDeleteConfirm(false);
      setConfirmText('');
    } else {
      Alert.alert(t('common.error'), t('account.typeToConfirm'));
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: t('account.legal'),
          headerStyle: { backgroundColor: colors.backgroundSecondary },
          headerTintColor: colors.text,
        }}
      />
      <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
        {/* Legal Links */}
        <View style={styles.section}>
          <View style={[styles.card, { backgroundColor: colors.backgroundSecondary }]}>
            {legalLinks.map((link, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.linkItem,
                  index < legalLinks.length - 1 && { borderBottomColor: colors.border, borderBottomWidth: 1 },
                ]}
                onPress={() => handleOpenLink(link.url)}
                activeOpacity={0.7}
              >
                <View style={[styles.iconContainer, { backgroundColor: colors.backgroundTertiary }]}>
                  <Ionicons name={link.icon} size={20} color={colors.primary} />
                </View>
                <Text style={[styles.linkTitle, { color: colors.text }]}>{t(link.titleKey)}</Text>
                <Ionicons name="open-outline" size={18} color={colors.textMuted} />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Delete Account Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.danger }]}>
            {t('account.deleteAccount')}
          </Text>
          <View style={[styles.card, { backgroundColor: colors.backgroundSecondary }]}>
            <View style={styles.deleteInfo}>
              <Ionicons name="warning-outline" size={24} color={colors.danger} />
              <Text style={[styles.deleteWarning, { color: colors.textMuted }]}>
                {t('account.deleteAccountWarning')}
              </Text>
            </View>

            {!showDeleteConfirm ? (
              <TouchableOpacity
                style={[styles.deleteButton, { borderColor: colors.danger }]}
                onPress={handleDeleteAccount}
                activeOpacity={0.7}
              >
                <Ionicons name="trash-outline" size={18} color={colors.danger} />
                <Text style={[styles.deleteButtonText, { color: colors.danger }]}>
                  {t('account.deleteAccount')}
                </Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.confirmSection}>
                <Text style={[styles.confirmLabel, { color: colors.textMuted }]}>
                  {t('account.typeToConfirm')}
                </Text>
                <TextInput
                  style={[
                    styles.confirmInput,
                    { backgroundColor: colors.backgroundTertiary, color: colors.text },
                  ]}
                  value={confirmText}
                  onChangeText={setConfirmText}
                  placeholder="DELETE"
                  placeholderTextColor={colors.textMuted}
                  autoCapitalize="characters"
                />
                <View style={styles.confirmButtons}>
                  <TouchableOpacity
                    style={[styles.cancelButton, { backgroundColor: colors.backgroundTertiary }]}
                    onPress={() => {
                      setShowDeleteConfirm(false);
                      setConfirmText('');
                    }}
                  >
                    <Text style={[styles.cancelButtonText, { color: colors.text }]}>
                      {t('common.cancel')}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.confirmDeleteButton, { backgroundColor: colors.danger }]}
                    onPress={confirmDelete}
                  >
                    <Text style={styles.confirmDeleteText}>{t('common.delete')}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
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
    overflow: 'hidden',
  },
  linkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  linkTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    marginLeft: 12,
  },
  deleteInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
    gap: 12,
  },
  deleteWarning: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    margin: 16,
    marginTop: 0,
    paddingVertical: 14,
    borderRadius: 10,
    borderWidth: 1,
    gap: 8,
  },
  deleteButtonText: {
    fontSize: 15,
    fontWeight: '500',
  },
  confirmSection: {
    padding: 16,
    paddingTop: 0,
  },
  confirmLabel: {
    fontSize: 13,
    marginBottom: 8,
  },
  confirmInput: {
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    textAlign: 'center',
    letterSpacing: 2,
  },
  confirmButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: '500',
  },
  confirmDeleteButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  confirmDeleteText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
});

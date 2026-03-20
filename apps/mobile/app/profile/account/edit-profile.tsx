import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { useState } from 'react';
import { Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/contexts/ThemeContext';

export default function EditProfileScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [name, setName] = useState('');

  const handleSave = () => {
    Alert.alert(t('common.done'), t('account.saveChanges'));
  };

  const handleChangePhoto = () => {
    Alert.alert(t('account.changePhoto'), t('account.comingSoon'));
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: t('account.editProfile'),
          headerStyle: { backgroundColor: colors.backgroundSecondary },
          headerTintColor: colors.text,
        }}
      />
      <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
        {/* Profile Photo Section */}
        <View style={styles.photoSection}>
          <TouchableOpacity
            style={[styles.avatarContainer, { backgroundColor: colors.primary }]}
            onPress={handleChangePhoto}
            activeOpacity={0.7}
          >
            <Text style={styles.avatarText}>
              {name?.charAt(0).toUpperCase() || 'U'}
            </Text>
            <View style={[styles.cameraIcon, { backgroundColor: colors.backgroundSecondary }]}>
              <Ionicons name="camera" size={14} color={colors.text} />
            </View>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleChangePhoto}>
            <Text style={[styles.changePhotoText, { color: colors.primary }]}>
              {t('account.changePhoto')}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Name Input */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.textMuted }]}>{t('account.name')}</Text>
          <View style={[styles.inputContainer, { backgroundColor: colors.backgroundSecondary }]}>
            <TextInput
              style={[styles.input, { color: colors.text }]}
              value={name}
              onChangeText={setName}
              placeholder={t('account.namePlaceholder')}
              placeholderTextColor={colors.textMuted}
              autoCapitalize="words"
            />
          </View>
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={[styles.saveButton, { backgroundColor: colors.primary }]}
          onPress={handleSave}
          activeOpacity={0.7}
        >
          <Text style={styles.saveButtonText}>{t('account.saveChanges')}</Text>
        </TouchableOpacity>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  photoSection: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  avatarText: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#000',
  },
  cameraIcon: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  changePhotoText: {
    marginTop: 12,
    fontSize: 15,
    fontWeight: '500',
  },
  section: {
    marginTop: 16,
    paddingHorizontal: 16,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  inputContainer: {
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  input: {
    fontSize: 16,
    paddingVertical: 12,
  },
  saveButton: {
    marginHorizontal: 16,
    marginTop: 32,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '600',
  },
});

import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/contexts/ThemeContext';

interface MenuItem {
  icon: keyof typeof Ionicons.glyphMap;
  titleKey: string;
  descriptionKey: string;
  route: string;
}

const menuItems: MenuItem[] = [
  {
    icon: 'person-outline',
    titleKey: 'account.editProfile',
    descriptionKey: 'account.editProfileDesc',
    route: '/profile/account/edit-profile',
  },
  {
    icon: 'shield-checkmark-outline',
    titleKey: 'account.security',
    descriptionKey: 'account.securityDesc',
    route: '/profile/account/security',
  },
  {
    icon: 'stats-chart-outline',
    titleKey: 'account.tradingData',
    descriptionKey: 'account.tradingDataDesc',
    route: '/profile/account/trading-data',
  },
  {
    icon: 'document-text-outline',
    titleKey: 'account.legal',
    descriptionKey: 'account.legalDesc',
    route: '/profile/account/legal',
  },
];

export default function AccountScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();

  return (
    <>
      <Stack.Screen
        options={{
          title: t('account.title'),
          headerStyle: { backgroundColor: colors.backgroundSecondary },
          headerTintColor: colors.text,
        }}
      />
      <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.menuList}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.menuItem,
                { backgroundColor: colors.backgroundSecondary },
                index < menuItems.length - 1 && { borderBottomColor: colors.border, borderBottomWidth: 1 },
              ]}
              onPress={() => router.push(item.route as any)}
              activeOpacity={0.7}
            >
              <View style={[styles.iconContainer, { backgroundColor: colors.backgroundTertiary }]}>
                <Ionicons name={item.icon} size={20} color={colors.primary} />
              </View>
              <View style={styles.textContainer}>
                <Text style={[styles.menuTitle, { color: colors.text }]}>{t(item.titleKey)}</Text>
                <Text style={[styles.menuDescription, { color: colors.textMuted }]}>
                  {t(item.descriptionKey)}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  menuList: {
    marginTop: 16,
    marginHorizontal: 16,
    borderRadius: 12,
    overflow: 'hidden',
  },
  menuItem: {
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
  textContainer: {
    flex: 1,
    marginLeft: 12,
  },
  menuTitle: {
    fontSize: 15,
    fontWeight: '500',
  },
  menuDescription: {
    fontSize: 13,
    marginTop: 2,
  },
});

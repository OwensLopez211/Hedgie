import { View, Text, StyleSheet, TouchableOpacity, Alert, Platform, ActivityIndicator, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { api } from '@/services/api';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import type { AccountInfo } from '@/types';

export default function ProfileScreen() {
  const { t } = useTranslation();
  const { user, signOut } = useAuth();
  const { colors, isDark, toggleTheme } = useTheme();
  const [account, setAccount] = useState<AccountInfo | null>(null);
  const [loadingAccount, setLoadingAccount] = useState(true);

  useEffect(() => {
    loadAccount();
  }, []);

  async function loadAccount() {
    try {
      setLoadingAccount(true);
      const data = await api.getAccount();
      setAccount(data);
    } catch (error) {
      console.error('Error loading account:', error);
    } finally {
      setLoadingAccount(false);
    }
  }

  function formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  }

  async function handleSignOut() {
    async function doSignOut() {
      await signOut();
      router.replace('/(auth)/login');
    }

    if (Platform.OS === 'web') {
      if (window.confirm(t('auth.signOutConfirm'))) {
        doSignOut();
      }
    } else {
      Alert.alert(
        t('auth.signOut'),
        t('auth.signOutConfirm'),
        [
          { text: t('common.cancel'), style: 'cancel' },
          { text: t('auth.signOut'), style: 'destructive', onPress: doSignOut },
        ]
      );
    }
  }

  const displayName = user?.user_metadata?.name || user?.email?.split('@')[0] || 'User';
  const email = user?.email || '';

  const dynamicStyles = {
    container: {
      backgroundColor: colors.background,
    },
    header: {
      borderBottomColor: colors.border,
    },
    name: {
      color: colors.text,
    },
    email: {
      color: colors.textMuted,
    },
    sectionTitle: {
      color: colors.textMuted,
    },
    menuItem: {
      backgroundColor: colors.card,
      borderBottomColor: colors.border,
    },
    menuText: {
      color: colors.text,
    },
    menuValue: {
      color: colors.primary,
    },
    portfolioValue: {
      color: colors.textMuted,
    },
    signOutButton: {
      backgroundColor: colors.card,
    },
    version: {
      color: colors.textMuted,
    },
  };

  return (
    <View style={[styles.container, dynamicStyles.container]}>
      <View style={[styles.header, dynamicStyles.header]}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {displayName.charAt(0).toUpperCase()}
          </Text>
        </View>
        <Text style={[styles.name, dynamicStyles.name]}>{displayName}</Text>
        <Text style={[styles.email, dynamicStyles.email]}>{email}</Text>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, dynamicStyles.sectionTitle]}>{t('profile.account')}</Text>
        </View>

        <TouchableOpacity style={[styles.menuItem, dynamicStyles.menuItem]}>
          <Ionicons name="wallet-outline" size={24} color={colors.primary} />
          <View style={styles.menuContent}>
            <Text style={[styles.menuText, dynamicStyles.menuText]}>{t('profile.paperBalance')}</Text>
            {loadingAccount ? (
              <ActivityIndicator size="small" color={colors.primary} style={{ marginTop: 4 }} />
            ) : (
              <Text style={[styles.menuValue, dynamicStyles.menuValue]}>
                {account ? formatCurrency(account.cash) : t('common.error')}
              </Text>
            )}
          </View>
          {account && (
            <Text style={[styles.portfolioValue, dynamicStyles.portfolioValue]}>
              {t('profile.portfolio')}: {formatCurrency(account.portfolio_value)}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.menuItem, dynamicStyles.menuItem]}
          onPress={() => router.push('/profile/my-portfolios')}
        >
          <Ionicons name="briefcase-outline" size={24} color={colors.textMuted} />
          <View style={styles.menuContent}>
            <Text style={[styles.menuText, dynamicStyles.menuText]}>{t('profile.myPortfolios')}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.menuItem, dynamicStyles.menuItem]}
          onPress={() => router.push('/profile/trade-history')}
        >
          <Ionicons name="time-outline" size={24} color={colors.textMuted} />
          <View style={styles.menuContent}>
            <Text style={[styles.menuText, dynamicStyles.menuText]}>{t('profile.tradeHistory')}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, dynamicStyles.sectionTitle]}>{t('profile.settings')}</Text>
        </View>

        <View style={[styles.menuItem, dynamicStyles.menuItem]}>
          <Ionicons name={isDark ? 'moon-outline' : 'sunny-outline'} size={24} color={colors.textMuted} />
          <View style={styles.menuContent}>
            <Text style={[styles.menuText, dynamicStyles.menuText]}>{t('profile.darkMode')}</Text>
            <Text style={[styles.themeDescription, dynamicStyles.portfolioValue]}>
              {isDark ? t('profile.darkModeOn') : t('profile.darkModeOff')}
            </Text>
          </View>
          <Switch
            value={isDark}
            onValueChange={toggleTheme}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={isDark ? '#fff' : '#f4f3f4'}
          />
        </View>

        <TouchableOpacity
          style={[styles.menuItem, dynamicStyles.menuItem]}
          onPress={() => router.push('/profile/notifications')}
        >
          <Ionicons name="notifications-outline" size={24} color={colors.textMuted} />
          <View style={styles.menuContent}>
            <Text style={[styles.menuText, dynamicStyles.menuText]}>{t('profile.notifications')}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.menuItem, dynamicStyles.menuItem]}
          onPress={() => router.push('/profile/language')}
        >
          <Ionicons name="language-outline" size={24} color={colors.textMuted} />
          <View style={styles.menuContent}>
            <Text style={[styles.menuText, dynamicStyles.menuText]}>{t('profile.language')}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.menuItem, dynamicStyles.menuItem]}
          onPress={() => router.push('/profile/help')}
        >
          <Ionicons name="help-circle-outline" size={24} color={colors.textMuted} />
          <View style={styles.menuContent}>
            <Text style={[styles.menuText, dynamicStyles.menuText]}>{t('profile.helpSupport')}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={[styles.signOutButton, dynamicStyles.signOutButton]} onPress={handleSignOut}>
        <Ionicons name="log-out-outline" size={24} color={colors.danger} />
        <Text style={[styles.signOutText, { color: colors.danger }]}>{t('auth.signOut')}</Text>
      </TouchableOpacity>

      <Text style={[styles.version, dynamicStyles.version]}>{t('profile.version')} 0.1.0</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f1a',
  },
  header: {
    alignItems: 'center',
    paddingVertical: 32,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a3e',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#4ade80',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#000',
  },
  name: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  email: {
    color: '#6b7280',
    fontSize: 14,
    marginTop: 4,
  },
  section: {
    marginTop: 24,
  },
  sectionHeader: {
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  sectionTitle: {
    color: '#6b7280',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    backgroundColor: '#1a1a2e',
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a3e',
  },
  menuContent: {
    flex: 1,
    marginLeft: 16,
  },
  menuText: {
    color: '#fff',
    fontSize: 16,
  },
  menuValue: {
    color: '#4ade80',
    fontSize: 14,
    marginTop: 2,
  },
  themeDescription: {
    fontSize: 12,
    marginTop: 2,
  },
  portfolioValue: {
    color: '#6b7280',
    fontSize: 12,
    marginRight: 8,
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 32,
    marginHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ef4444',
  },
  signOutText: {
    color: '#ef4444',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  version: {
    color: '#6b7280',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 'auto',
    paddingBottom: 32,
  },
});

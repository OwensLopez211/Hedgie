import { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Drawer from '@/components/Drawer';
import TopHeader from '@/components/TopHeader';
import { api, AccountInfo } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';

export default function TabLayout() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [account, setAccount] = useState<AccountInfo | null>(null);
  const [tradingMode, setTradingMode] = useState<'paper' | 'real'>('paper');

  const fetchAccount = useCallback(async () => {
    try {
      const accountData = await api.getAccount();
      setAccount(accountData);
    } catch (error) {
      console.error('Failed to fetch account:', error);
    }
  }, []);

  useEffect(() => {
    fetchAccount();
  }, [fetchAccount, user]);

  const openDrawer = () => setDrawerVisible(true);
  const closeDrawer = () => setDrawerVisible(false);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Custom Top Header */}
      <TopHeader
        onMenuPress={openDrawer}
        tradingMode={tradingMode}
        onTradingModeChange={setTradingMode}
      />

      <Tabs
        safeAreaInsets={{ bottom: insets.bottom }}
        screenOptions={{
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarStyle: {
            backgroundColor: colors.backgroundSecondary,
            borderTopColor: colors.border,
            borderTopWidth: 0.5,
            elevation: 0,
            shadowOpacity: 0,
            height: 60,
            paddingBottom: 8,
          },
          tabBarLabelStyle: {
            fontSize: 10,
            fontWeight: '500',
            overflow: 'visible',
            textAlign: 'center',
          },
          tabBarItemStyle: {
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            paddingTop: 8,
          },
          tabBarAllowFontScaling: false,
          headerShown: false,
        }}
      >
        <Tabs.Screen
          name="home"
          options={{
            title: t('tabs.home'),
            tabBarIcon: ({ color }) => (
              <Ionicons name="home-outline" size={20} color={color} />
            ),
            tabBarLabel: ({ color }) => (
              <Text style={[styles.tabLabel, { color }]}>{t('tabs.home')}</Text>
            ),
          }}
        />
        <Tabs.Screen
          name="portfolios"
          options={{
            title: t('tabs.portfolios'),
            tabBarIcon: ({ color }) => (
              <Ionicons name="briefcase-outline" size={20} color={color} />
            ),
            tabBarLabel: ({ color }) => (
              <Text style={[styles.tabLabel, { color }]}>{t('tabs.portfolios')}</Text>
            ),
          }}
        />
        <Tabs.Screen
          name="trading"
          options={{
            title: t('tabs.market'),
            tabBarIcon: ({ color }) => (
              <Ionicons name="stats-chart-outline" size={20} color={color} />
            ),
            tabBarLabel: ({ color }) => (
              <Text style={[styles.tabLabel, { color }]}>{t('tabs.market')}</Text>
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: t('tabs.profile'),
            tabBarIcon: ({ color }) => (
              <Ionicons name="person-outline" size={20} color={color} />
            ),
            tabBarLabel: ({ color }) => (
              <Text style={[styles.tabLabel, { color }]}>{t('tabs.profile')}</Text>
            ),
          }}
        />
      </Tabs>

      <Drawer
        visible={drawerVisible}
        onClose={closeDrawer}
        user={user ? {
          name: user.user_metadata?.name || user.email?.split('@')[0] || 'User',
          email: user.email || '',
        } : undefined}
        accountInfo={account ? {
          cash: account.cash,
          equity: account.equity,
          buyingPower: account.buying_power,
        } : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  tabLabel: {
    fontSize: 10,
    fontWeight: '500',
    marginTop: 2,
    textAlign: 'center',
  },
});

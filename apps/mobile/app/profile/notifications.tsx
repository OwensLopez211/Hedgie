import { View, Text, StyleSheet, Switch, ScrollView } from 'react-native';
import { useState } from 'react';
import { Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

interface NotificationSetting {
  id: string;
  titleKey: string;
  descriptionKey: string;
  icon: keyof typeof Ionicons.glyphMap;
}

const notificationSettings: NotificationSetting[] = [
  {
    id: 'portfolio_updates',
    titleKey: 'notifications.portfolioUpdates',
    descriptionKey: 'notifications.portfolioUpdatesDesc',
    icon: 'briefcase-outline',
  },
  {
    id: 'trade_executed',
    titleKey: 'notifications.tradeExecuted',
    descriptionKey: 'notifications.tradeExecutedDesc',
    icon: 'checkmark-circle-outline',
  },
  {
    id: 'price_alerts',
    titleKey: 'notifications.priceAlerts',
    descriptionKey: 'notifications.priceAlertsDesc',
    icon: 'trending-up-outline',
  },
  {
    id: 'market_open',
    titleKey: 'notifications.marketOpenClose',
    descriptionKey: 'notifications.marketOpenCloseDesc',
    icon: 'time-outline',
  },
  {
    id: 'weekly_summary',
    titleKey: 'notifications.weeklySummary',
    descriptionKey: 'notifications.weeklySummaryDesc',
    icon: 'calendar-outline',
  },
];

export default function NotificationsScreen() {
  const { t } = useTranslation();
  const [settings, setSettings] = useState<Record<string, boolean>>({
    portfolio_updates: true,
    trade_executed: true,
    price_alerts: false,
    market_open: false,
    weekly_summary: true,
  });

  const [pushEnabled, setPushEnabled] = useState(true);

  function toggleSetting(id: string) {
    setSettings((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: t('notifications.title'),
          headerStyle: { backgroundColor: '#0f0f1a' },
          headerTintColor: '#fff',
        }}
      />
      <ScrollView style={styles.container}>
        {/* Master Toggle */}
        <View style={styles.masterToggle}>
          <View style={styles.masterInfo}>
            <Ionicons name="notifications" size={24} color="#4ade80" />
            <View style={styles.masterText}>
              <Text style={styles.masterTitle}>{t('notifications.pushNotifications')}</Text>
              <Text style={styles.masterDescription}>
                {t('notifications.enableDisable')}
              </Text>
            </View>
          </View>
          <Switch
            value={pushEnabled}
            onValueChange={setPushEnabled}
            trackColor={{ false: '#3a3a4e', true: '#4ade80' }}
            thumbColor="#fff"
          />
        </View>

        {/* Individual Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('notifications.notificationTypes')}</Text>
          {notificationSettings.map((setting) => (
            <View
              key={setting.id}
              style={[styles.settingItem, !pushEnabled && styles.settingDisabled]}
            >
              <View style={styles.settingInfo}>
                <Ionicons
                  name={setting.icon}
                  size={22}
                  color={pushEnabled ? '#6b7280' : '#3a3a4e'}
                />
                <View style={styles.settingText}>
                  <Text style={[styles.settingTitle, !pushEnabled && styles.textDisabled]}>
                    {t(setting.titleKey)}
                  </Text>
                  <Text style={[styles.settingDescription, !pushEnabled && styles.textDisabled]}>
                    {t(setting.descriptionKey)}
                  </Text>
                </View>
              </View>
              <Switch
                value={settings[setting.id]}
                onValueChange={() => toggleSetting(setting.id)}
                disabled={!pushEnabled}
                trackColor={{ false: '#3a3a4e', true: '#4ade80' }}
                thumbColor="#fff"
              />
            </View>
          ))}
        </View>

        {/* Info Note */}
        <View style={styles.infoBox}>
          <Ionicons name="information-circle-outline" size={20} color="#6b7280" />
          <Text style={styles.infoText}>
            {t('notifications.permissionNote')}
          </Text>
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f1a',
  },
  masterToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1a1a2e',
    margin: 16,
    padding: 16,
    borderRadius: 12,
  },
  masterInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  masterText: {
    marginLeft: 12,
    flex: 1,
  },
  masterTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  masterDescription: {
    color: '#6b7280',
    fontSize: 13,
    marginTop: 2,
  },
  section: {
    marginTop: 8,
  },
  sectionTitle: {
    color: '#6b7280',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1a1a2e',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a3e',
  },
  settingDisabled: {
    opacity: 0.5,
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingText: {
    marginLeft: 12,
    flex: 1,
  },
  settingTitle: {
    color: '#fff',
    fontSize: 15,
  },
  settingDescription: {
    color: '#6b7280',
    fontSize: 12,
    marginTop: 2,
  },
  textDisabled: {
    color: '#4a4a5e',
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#1a1a2e',
    margin: 16,
    padding: 14,
    borderRadius: 8,
    gap: 10,
  },
  infoText: {
    color: '#6b7280',
    fontSize: 13,
    flex: 1,
    lineHeight: 18,
  },
});

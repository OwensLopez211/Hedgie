import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch } from 'react-native';
import { useState } from 'react';
import { Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/contexts/ThemeContext';

type RiskLevel = 'low' | 'medium' | 'high';

export default function TradingDataScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [autoSync, setAutoSync] = useState(true);
  const [tradeNotifications, setTradeNotifications] = useState(true);
  const [riskLevel, setRiskLevel] = useState<RiskLevel>('medium');
  const [currency, setCurrency] = useState('USD');

  const currencies = ['USD', 'CLP'];
  const riskLevels: { key: RiskLevel; labelKey: string }[] = [
    { key: 'low', labelKey: 'account.riskLow' },
    { key: 'medium', labelKey: 'account.riskMedium' },
    { key: 'high', labelKey: 'account.riskHigh' },
  ];

  return (
    <>
      <Stack.Screen
        options={{
          title: t('account.tradingData'),
          headerStyle: { backgroundColor: colors.backgroundSecondary },
          headerTintColor: colors.text,
        }}
      />
      <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
        {/* Currency Selection */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>
            {t('account.defaultCurrency')}
          </Text>
          <View style={[styles.optionsRow, { backgroundColor: colors.backgroundSecondary }]}>
            {currencies.map((curr) => (
              <TouchableOpacity
                key={curr}
                style={[
                  styles.optionButton,
                  currency === curr && { backgroundColor: colors.primary },
                ]}
                onPress={() => setCurrency(curr)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.optionText,
                    { color: currency === curr ? '#000' : colors.text },
                  ]}
                >
                  {curr}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Risk Level */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>
            {t('account.riskLevel')}
          </Text>
          <View style={[styles.optionsRow, { backgroundColor: colors.backgroundSecondary }]}>
            {riskLevels.map((level) => (
              <TouchableOpacity
                key={level.key}
                style={[
                  styles.optionButton,
                  riskLevel === level.key && { backgroundColor: colors.primary },
                ]}
                onPress={() => setRiskLevel(level.key)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.optionText,
                    { color: riskLevel === level.key ? '#000' : colors.text },
                  ]}
                >
                  {t(level.labelKey)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Toggle Settings */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>
            {t('profile.settings')}
          </Text>
          <View style={[styles.card, { backgroundColor: colors.backgroundSecondary }]}>
            <View style={[styles.settingItem, { borderBottomColor: colors.border }]}>
              <View style={styles.settingInfo}>
                <Ionicons name="sync-outline" size={22} color={colors.textSecondary} />
                <View style={styles.settingText}>
                  <Text style={[styles.settingTitle, { color: colors.text }]}>
                    {t('account.autoSync')}
                  </Text>
                  <Text style={[styles.settingDesc, { color: colors.textMuted }]}>
                    {t('account.autoSyncDesc')}
                  </Text>
                </View>
              </View>
              <Switch
                value={autoSync}
                onValueChange={setAutoSync}
                trackColor={{ false: colors.border, true: colors.success }}
                thumbColor="#fff"
              />
            </View>

            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <Ionicons name="notifications-outline" size={22} color={colors.textSecondary} />
                <View style={styles.settingText}>
                  <Text style={[styles.settingTitle, { color: colors.text }]}>
                    {t('account.notifications')}
                  </Text>
                  <Text style={[styles.settingDesc, { color: colors.textMuted }]}>
                    {t('account.notificationsDesc')}
                  </Text>
                </View>
              </View>
              <Switch
                value={tradeNotifications}
                onValueChange={setTradeNotifications}
                trackColor={{ false: colors.border, true: colors.success }}
                thumbColor="#fff"
              />
            </View>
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
  optionsRow: {
    flexDirection: 'row',
    padding: 6,
    borderRadius: 12,
    gap: 6,
  },
  optionButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  optionText: {
    fontSize: 14,
    fontWeight: '500',
  },
  card: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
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
    fontSize: 15,
  },
  settingDesc: {
    fontSize: 12,
    marginTop: 2,
  },
});

import { View, Text, StyleSheet, TouchableOpacity, Alert, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/contexts/ThemeContext';
import { useTranslation } from 'react-i18next';

interface TopHeaderProps {
  onMenuPress: () => void;
  tradingMode: 'paper' | 'real';
  onTradingModeChange: (mode: 'paper' | 'real') => void;
}

export default function TopHeader({ onMenuPress, tradingMode, onTradingModeChange }: TopHeaderProps) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  const handleRealModePress = () => {
    if (Platform.OS === 'web') {
      window.alert(t('header.realModeNotAvailable'));
    } else {
      Alert.alert(
        t('header.realModeTitle'),
        t('header.realModeNotAvailable'),
        [{ text: t('common.ok'), style: 'default' }]
      );
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.backgroundSecondary, borderBottomColor: colors.border, paddingTop: insets.top + 8 }]}>
      {/* Left - Hamburger Menu */}
      <TouchableOpacity onPress={onMenuPress} style={styles.menuButton}>
        <Ionicons name="menu" size={26} color={colors.text} />
      </TouchableOpacity>

      {/* Center - Trading Mode Switch */}
      <View style={[styles.switchContainer, { backgroundColor: colors.backgroundTertiary }]}>
        <TouchableOpacity
          style={[
            styles.switchOption,
            tradingMode === 'real' && [styles.switchOptionActive, { backgroundColor: colors.background }],
          ]}
          onPress={handleRealModePress}
        >
          <View style={[styles.dot, { backgroundColor: tradingMode === 'real' ? colors.success : colors.textMuted }]} />
          <Text style={[
            styles.switchText,
            { color: tradingMode === 'real' ? colors.text : colors.textMuted }
          ]}>
            {t('header.real')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.switchOption,
            tradingMode === 'paper' && [styles.switchOptionActive, { backgroundColor: colors.background }],
          ]}
          onPress={() => onTradingModeChange('paper')}
        >
          <View style={[styles.dot, { backgroundColor: tradingMode === 'paper' ? '#f59e0b' : colors.textMuted }]} />
          <Text style={[
            styles.switchText,
            { color: tradingMode === 'paper' ? colors.text : colors.textMuted }
          ]}>
            {t('header.paper')}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Right - Notifications */}
      <TouchableOpacity style={styles.notificationButton}>
        <Ionicons name="notifications-outline" size={24} color={colors.text} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  menuButton: {
    padding: 4,
  },
  switchContainer: {
    flexDirection: 'row',
    borderRadius: 20,
    padding: 3,
  },
  switchOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 17,
    gap: 6,
  },
  switchOptionActive: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  switchText: {
    fontSize: 14,
    fontWeight: '600',
  },
  notificationButton: {
    padding: 4,
  },
});

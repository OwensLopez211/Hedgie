import { View, Text, StyleSheet, Modal, TouchableOpacity, Animated, Dimensions, ScrollView, Pressable, Easing } from 'react-native';
import { useEffect, useRef, useState, useCallback } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/contexts/ThemeContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const DRAWER_WIDTH = Math.min(SCREEN_WIDTH * 0.8, 320);

interface DrawerProps {
  visible: boolean;
  onClose: () => void;
  user?: {
    name: string;
    email: string;
  };
  accountInfo?: {
    cash: number;
    equity: number;
    buyingPower: number;
  };
}

interface MenuItem {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  route?: string;
  onPress?: () => void;
  expandable?: boolean;
}

interface CollapsibleSectionProps {
  title: string;
  items: MenuItem[];
  isExpanded: boolean;
  onToggle: () => void;
  navigateTo: (route: string) => void;
  colors: any;
  iconColor?: string;
}

function CollapsibleSection({
  title,
  items,
  isExpanded,
  onToggle,
  navigateTo,
  colors,
  iconColor,
}: CollapsibleSectionProps) {
  const rotateAnim = useRef(new Animated.Value(isExpanded ? 1 : 0)).current;
  const heightAnim = useRef(new Animated.Value(isExpanded ? 1 : 0)).current;
  const itemAnims = useRef(items.map(() => new Animated.Value(isExpanded ? 1 : 0))).current;

  useEffect(() => {
    const duration = 280;
    const easing = Easing.bezier(0.4, 0.0, 0.2, 1);

    // Rotate chevron
    Animated.timing(rotateAnim, {
      toValue: isExpanded ? 1 : 0,
      duration,
      easing,
      useNativeDriver: true,
    }).start();

    // Animate height/opacity container
    Animated.timing(heightAnim, {
      toValue: isExpanded ? 1 : 0,
      duration,
      easing,
      useNativeDriver: false,
    }).start();

    // Staggered item animations
    if (isExpanded) {
      itemAnims.forEach((anim, index) => {
        Animated.timing(anim, {
          toValue: 1,
          duration: 200,
          delay: index * 40,
          easing,
          useNativeDriver: true,
        }).start();
      });
    } else {
      itemAnims.forEach((anim) => {
        Animated.timing(anim, {
          toValue: 0,
          duration: 150,
          easing,
          useNativeDriver: true,
        }).start();
      });
    }
  }, [isExpanded]);

  const chevronRotation = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  const containerHeight = heightAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, items.length * 60],
  });

  const containerOpacity = heightAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0.8, 1],
  });

  return (
    <View style={styles.menuSection}>
      <TouchableOpacity
        style={styles.sectionHeader}
        onPress={onToggle}
        activeOpacity={0.6}
      >
        <Text style={[styles.menuSectionTitle, { color: colors.textMuted }]}>{title}</Text>
        <Animated.View style={{ transform: [{ rotate: chevronRotation }] }}>
          <Ionicons name="chevron-down" size={16} color={colors.textMuted} />
        </Animated.View>
      </TouchableOpacity>

      <Animated.View
        style={[
          styles.collapsibleContent,
          {
            height: containerHeight,
            opacity: containerOpacity,
          }
        ]}
      >
        {items.map((item, index) => {
          const itemOpacity = itemAnims[index];
          const itemTranslateY = itemAnims[index].interpolate({
            inputRange: [0, 1],
            outputRange: [-8, 0],
          });

          return (
            <Animated.View
              key={index}
              style={{
                opacity: itemOpacity,
                transform: [{ translateY: itemTranslateY }],
              }}
            >
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => item.route && navigateTo(item.route)}
                activeOpacity={0.7}
              >
                <View style={[styles.menuIconContainer, { backgroundColor: colors.backgroundTertiary }]}>
                  <Ionicons name={item.icon} size={20} color={iconColor || colors.primary} />
                </View>
                <Text style={[styles.menuItemText, { color: colors.text }]}>{item.label}</Text>
                <Ionicons
                  name={item.expandable ? 'chevron-down' : 'chevron-forward'}
                  size={18}
                  color={colors.textMuted}
                />
              </TouchableOpacity>
            </Animated.View>
          );
        })}
      </Animated.View>
    </View>
  );
}

export default function Drawer({ visible, onClose, user, accountInfo }: DrawerProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const slideAnim = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const [expandedSections, setExpandedSections] = useState({
    trading: true,
    settings: true,
  });

  const toggleSection = useCallback((section: 'trading' | 'settings') => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section],
    }));
  }, []);

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: -DRAWER_WIDTH,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  const navigateTo = useCallback((route: string) => {
    onClose();
    setTimeout(() => {
      router.push(route as any);
    }, 200);
  }, [onClose, router]);

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(value);
  };

  const menuItems: MenuItem[] = [
    { icon: 'swap-horizontal-outline', label: t('drawer.trade'), route: '/(tabs)/trading' },
    { icon: 'briefcase-outline', label: t('drawer.openPositions'), route: '/(tabs)/trading' },
    { icon: 'document-text-outline', label: t('drawer.orders'), route: '/profile/trade-history' },
    { icon: 'checkmark-done-outline', label: t('drawer.closedPositions'), route: '/profile/trade-history' },
    { icon: 'wallet-outline', label: t('drawer.funds'), route: '/(tabs)/profile' },
  ];

  const settingsItems: MenuItem[] = [
    { icon: 'person-outline', label: t('drawer.account'), route: '/profile/account' },
    { icon: 'construct-outline', label: t('drawer.tools'), expandable: true },
    { icon: 'help-circle-outline', label: t('drawer.help'), route: '/profile/help' },
    { icon: 'settings-outline', label: t('drawer.settings'), route: '/(tabs)/profile' },
  ];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.container}>
        {/* Backdrop */}
        <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]}>
          <Pressable style={styles.backdropPressable} onPress={onClose} />
        </Animated.View>

        {/* Drawer */}
        <Animated.View
          style={[
            styles.drawer,
            {
              backgroundColor: colors.backgroundSecondary,
              transform: [{ translateX: slideAnim }],
              paddingTop: insets.top,
              paddingBottom: insets.bottom,
            },
          ]}
        >
          {/* Close Button */}
          <View style={styles.closeButtonContainer}>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {/* User Profile */}
            <TouchableOpacity
              style={[styles.profileSection, { borderBottomColor: colors.border }]}
              onPress={() => navigateTo('/(tabs)/profile')}
            >
              <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
                <Text style={styles.avatarText}>
                  {user?.name?.charAt(0).toUpperCase() || 'G'}
                </Text>
              </View>
              <View style={styles.profileInfo}>
                <View style={styles.profileNameRow}>
                  <Text style={[styles.profileName, { color: colors.text }]} numberOfLines={1}>
                    {user?.name || t('drawer.guest')}
                  </Text>
                  <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
                </View>
                <Text style={[styles.profileEmail, { color: colors.textMuted }]} numberOfLines={1}>
                  {user?.email || ''}
                </Text>
              </View>
            </TouchableOpacity>

            {/* Account Summary Card */}
            {accountInfo && (
              <View style={[styles.accountCard, { backgroundColor: colors.backgroundTertiary }]}>
                <View style={styles.accountCardRow}>
                  <View style={styles.accountCardItem}>
                    <Text style={[styles.accountCardLabel, { color: colors.textMuted }]}>{t('drawer.available')}</Text>
                    <Text style={[styles.accountCardValue, { color: colors.text }]}>{formatCurrency(accountInfo.cash)}</Text>
                  </View>
                  <View style={[styles.accountCardDivider, { backgroundColor: colors.border }]} />
                  <View style={styles.accountCardItem}>
                    <Text style={[styles.accountCardLabel, { color: colors.textMuted }]}>{t('drawer.capital')}</Text>
                    <Text style={[styles.accountCardValue, { color: colors.text }]}>{formatCurrency(accountInfo.equity)}</Text>
                  </View>
                </View>
              </View>
            )}

            {/* Trading Section */}
            <CollapsibleSection
              title="Trading"
              items={menuItems}
              isExpanded={expandedSections.trading}
              onToggle={() => toggleSection('trading')}
              navigateTo={navigateTo}
              colors={colors}
              iconColor={colors.primary}
            />

            {/* Settings Section */}
            <CollapsibleSection
              title={t('drawer.settings')}
              items={settingsItems}
              isExpanded={expandedSections.settings}
              onToggle={() => toggleSection('settings')}
              navigateTo={navigateTo}
              colors={colors}
              iconColor={colors.textSecondary}
            />

            {/* Extra Options */}
            <View style={styles.menuSection}>
              <View style={styles.sectionHeaderStatic}>
                <Text style={[styles.menuSectionTitle, { color: colors.textMuted }]}>More</Text>
              </View>

              <TouchableOpacity style={styles.menuItem} onPress={() => navigateTo('/(tabs)/portfolios')} activeOpacity={0.7}>
                <View style={[styles.menuIconContainer, { backgroundColor: colors.backgroundTertiary }]}>
                  <Ionicons name="analytics-outline" size={20} color={colors.textSecondary} />
                </View>
                <Text style={[styles.menuItemText, { color: colors.text }]}>{t('drawer.insights')}</Text>
                <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
              </TouchableOpacity>

              <TouchableOpacity style={styles.menuItem} activeOpacity={0.7}>
                <View style={[styles.menuIconContainer, { backgroundColor: colors.backgroundTertiary }]}>
                  <Ionicons name="swap-vertical-outline" size={20} color={colors.textSecondary} />
                </View>
                <Text style={[styles.menuItemText, { color: colors.text }]}>{t('drawer.demoMode')}</Text>
                <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
              </TouchableOpacity>
            </View>
          </ScrollView>

          {/* Bottom Section */}
          <View style={[styles.bottomSection, { borderTopColor: colors.border }]}>
            {/* Deposit Button */}
            <TouchableOpacity style={[styles.depositButton, { backgroundColor: colors.primary }]}>
              <Ionicons name="add-circle-outline" size={20} color="#000" />
              <Text style={styles.depositButtonText}>{t('drawer.deposit')}</Text>
            </TouchableOpacity>

            {/* Logout */}
            <TouchableOpacity style={styles.logoutButton}>
              <Ionicons name="log-out-outline" size={20} color={colors.danger} />
              <Text style={[styles.logoutText, { color: colors.danger }]}>{t('drawer.logout')}</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  backdropPressable: {
    flex: 1,
  },
  drawer: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: DRAWER_WIDTH,
    shadowColor: '#000',
    shadowOffset: { width: 4, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 16,
  },
  closeButtonContainer: {
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  closeButton: {
    padding: 8,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginHorizontal: 12,
    marginBottom: 8,
    borderRadius: 12,
    borderBottomWidth: 0,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
  },
  profileInfo: {
    flex: 1,
    marginLeft: 12,
  },
  profileNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  profileName: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  profileEmail: {
    fontSize: 13,
    marginTop: 2,
  },
  accountCard: {
    marginHorizontal: 12,
    marginBottom: 16,
    borderRadius: 12,
    padding: 16,
  },
  accountCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  accountCardItem: {
    flex: 1,
    alignItems: 'center',
  },
  accountCardDivider: {
    width: 1,
    height: 36,
    marginHorizontal: 12,
  },
  accountCardLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  accountCardValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  menuSection: {
    paddingTop: 4,
    paddingBottom: 4,
    overflow: 'hidden',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  sectionHeaderStatic: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  collapsibleContent: {
    overflow: 'hidden',
  },
  menuSectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginHorizontal: 8,
    borderRadius: 8,
  },
  menuIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuItemText: {
    fontSize: 15,
    fontWeight: '500',
    marginLeft: 12,
    flex: 1,
  },
  bottomSection: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
  },
  depositButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  depositButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '600',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    marginTop: 8,
    gap: 8,
  },
  logoutText: {
    fontSize: 15,
    fontWeight: '500',
  },
});

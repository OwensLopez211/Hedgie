import { View, Text, StyleSheet, ScrollView, RefreshControl, Dimensions, TouchableOpacity } from 'react-native';
import { useEffect, useState, useCallback } from 'react';
import { LineChart } from 'react-native-gifted-charts';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/contexts/ThemeContext';
import { api } from '@/services/api';
import type { Position, AccountInfo, MarketAsset } from '@/types';

const screenWidth = Dimensions.get('window').width;

type Category = 'favorites' | 'hot' | 'gainers' | 'losers';

export default function HomeScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const [account, setAccount] = useState<AccountInfo | null>(null);
  const [positions, setPositions] = useState<Position[]>([]);
  const [marketAssets, setMarketAssets] = useState<MarketAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [category, setCategory] = useState<Category>('hot');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      const [accountData, positionsData, assetsData] = await Promise.all([
        api.getAccount(),
        api.getPositions(),
        api.getMarketAssets(),
      ]);
      setAccount(accountData);
      setPositions(positionsData);
      setMarketAssets(assetsData);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  }

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const [accountData, positionsData, assetsData] = await Promise.all([
        api.getAccount(),
        api.getPositions(),
        api.getMarketAssets(),
      ]);
      setAccount(accountData);
      setPositions(positionsData);
      setMarketAssets(assetsData);
    } catch (error) {
      console.error('Failed to refresh data:', error);
    } finally {
      setRefreshing(false);
    }
  }, []);

  function formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(value);
  }

  function formatCompact(value: number): string {
    if (value >= 1000000) {
      return `$${(value / 1000000).toFixed(2)}M`;
    }
    if (value >= 1000) {
      return `$${(value / 1000).toFixed(1)}K`;
    }
    return formatCurrency(value);
  }

  // Calculate totals
  const totalEquity = account?.equity || 0;
  const totalCash = account?.cash || 0;
  const totalPL = positions.reduce((sum, p) => sum + p.unrealized_pl, 0);
  const totalPLPercent = positions.length > 0 && totalEquity > 0
    ? (totalPL / (totalEquity - totalPL)) * 100
    : 0;

  // Generate mini chart data
  const generateMiniChartData = () => {
    const points = 20;
    const data = [];
    let value = 100;
    for (let i = 0; i < points; i++) {
      value = value + (Math.random() - 0.48) * 3;
      data.push({ value });
    }
    return data;
  };

  const miniChartData = generateMiniChartData();
  const chartColor = totalPL >= 0 ? '#4ade80' : '#ef4444';

  // Get display data based on category
  const getDisplayData = (): MarketAsset[] => {
    switch (category) {
      case 'favorites':
        // Show user's positions as favorites
        return positions.map(p => ({
          symbol: p.symbol,
          name: p.symbol,
          exchange: '',
          tradable: true,
          price: p.current_price,
          change: p.unrealized_pl,
          changePercent: p.unrealized_plpc * 100,
        }));
      case 'gainers':
        return [...marketAssets].sort((a, b) => b.changePercent - a.changePercent).slice(0, 10);
      case 'losers':
        return [...marketAssets].sort((a, b) => a.changePercent - b.changePercent).slice(0, 10);
      case 'hot':
      default:
        return marketAssets.slice(0, 10);
    }
  };

  const displayData = getDisplayData();

  const navigateToStock = (symbol: string) => {
    router.push(`/stock/${symbol}`);
  };

  const categories: { key: Category; label: string }[] = [
    { key: 'favorites', label: t('home.favorites') },
    { key: 'hot', label: 'Hot' },
    { key: 'gainers', label: t('home.gainers') },
    { key: 'losers', label: t('home.losers') },
  ];

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.centered}>
          <Text style={[styles.loadingText, { color: colors.textMuted }]}>{t('common.loading')}</Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.primary}
          colors={[colors.primary]}
        />
      }
      showsVerticalScrollIndicator={false}
    >
      {/* Balance Cards */}
      <View style={styles.cardsContainer}>
        {/* USD Card */}
        <View style={[styles.balanceCard, { backgroundColor: colors.cardElevated }]}>
          <View style={styles.cardHeader}>
            <View style={[styles.currencyIcon, { backgroundColor: '#f59e0b' }]}>
              <Text style={styles.currencyIconText}>$</Text>
            </View>
            <Text style={[styles.currencyLabel, { color: colors.textMuted }]}>USD</Text>
          </View>

          <Text style={[styles.smallLabel, { color: colors.primary }]}>{t('home.available')}</Text>
          <Text style={[styles.balanceAmount, { color: colors.text }]}>{formatCompact(totalCash)}</Text>

          <TouchableOpacity style={[styles.depositButton, { backgroundColor: colors.backgroundTertiary }]}>
            <Ionicons name="add" size={18} color={colors.primary} />
            <Text style={[styles.depositButtonText, { color: colors.primary }]}>{t('home.deposit')}</Text>
          </TouchableOpacity>
        </View>

        {/* Portfolio Card */}
        <View style={[styles.balanceCard, { backgroundColor: colors.cardElevated }]}>
          <View style={styles.cardHeader}>
            <View style={[styles.currencyIcon, { backgroundColor: colors.primary }]}>
              <Ionicons name="stats-chart" size={14} color="#000" />
            </View>
            <Text style={[styles.currencyLabel, { color: colors.textMuted }]}>{t('home.portfolio')}</Text>
          </View>

          <Text style={[styles.balanceAmount, { color: colors.text, marginTop: 8 }]}>{formatCompact(totalEquity)}</Text>
          <View style={styles.changeRow}>
            <Ionicons
              name={totalPL >= 0 ? 'caret-up' : 'caret-down'}
              size={12}
              color={chartColor}
            />
            <Text style={[styles.changePercent, { color: chartColor }]}>
              {totalPLPercent >= 0 ? '+' : ''}{totalPLPercent.toFixed(2)}%
            </Text>
          </View>

          {/* Mini Chart */}
          <View style={styles.miniChartContainer}>
            <LineChart
              data={miniChartData}
              width={(screenWidth - 56) / 2}
              height={45}
              color={chartColor}
              thickness={2}
              hideDataPoints
              hideRules
              hideYAxisText
              hideAxesAndRules
              curved
              adjustToWidth
              areaChart
              startFillColor={chartColor}
              endFillColor={chartColor}
              startOpacity={0.2}
              endOpacity={0}
            />
          </View>
        </View>
      </View>

      {/* Category Tabs */}
      <View style={styles.tabsSection}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsContainer}
        >
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat.key}
              style={[styles.tab, category === cat.key && [styles.tabActive, { backgroundColor: colors.backgroundTertiary }]]}
              onPress={() => setCategory(cat.key)}
            >
              <Text style={[styles.tabText, { color: colors.textMuted }, category === cat.key && { color: colors.text }]}>
                {cat.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Stock List Header */}
      <View style={styles.listHeader}>
        <Text style={[styles.listHeaderText, { color: colors.textMuted }]}>{t('home.name')}</Text>
        <Text style={[styles.listHeaderText, { color: colors.textMuted }]}>{t('home.lastPrice')}</Text>
        <Text style={[styles.listHeaderText, { color: colors.textMuted }]}>{t('home.change24h')}</Text>
      </View>

      {/* Stock List */}
      <View style={styles.stockList}>
        {displayData.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="analytics-outline" size={40} color={colors.textMuted} />
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>
              {category === 'favorites' ? t('home.noFavorites') : t('home.noStocks')}
            </Text>
          </View>
        ) : (
          displayData.map((stock, index) => {
            const isPositive = stock.changePercent >= 0;
            const changeColor = isPositive ? colors.success : colors.danger;
            const changeBgColor = isPositive ? 'rgba(74, 222, 128, 0.15)' : 'rgba(239, 68, 68, 0.15)';

            return (
              <TouchableOpacity
                key={stock.symbol}
                style={[styles.stockRow, { borderBottomColor: colors.border }]}
                onPress={() => navigateToStock(stock.symbol)}
                activeOpacity={0.7}
              >
                {/* Stock Info */}
                <View style={styles.stockInfo}>
                  <Text style={[styles.stockSymbol, { color: colors.text }]}>{stock.symbol}</Text>
                  <Text style={[styles.stockName, { color: colors.textMuted }]} numberOfLines={1}>
                    {stock.name || stock.symbol}
                  </Text>
                </View>

                {/* Price */}
                <View style={styles.priceContainer}>
                  <Text style={[styles.stockPrice, { color: colors.text }]}>{stock.price.toFixed(2)}</Text>
                  <Text style={[styles.stockPriceUsd, { color: colors.textMuted }]}>${stock.price.toFixed(2)}</Text>
                </View>

                {/* Change Badge */}
                <View style={[styles.changeBadge, { backgroundColor: changeBgColor }]}>
                  <Text style={[styles.changeBadgeText, { color: changeColor }]}>
                    {isPositive ? '+' : ''}{stock.changePercent.toFixed(2)}%
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </View>

      {/* Quick Stats */}
      <View style={styles.statsSection}>
        <Text style={[styles.statsTitle, { color: colors.text }]}>{t('home.summary')}</Text>
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: colors.cardElevated }]}>
            <Ionicons name="wallet-outline" size={20} color={colors.primary} />
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>{t('home.cash')}</Text>
            <Text style={[styles.statValue, { color: colors.text }]}>{formatCurrency(totalCash)}</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.cardElevated }]}>
            <Ionicons name="pie-chart-outline" size={20} color="#8b5cf6" />
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>{t('home.invested')}</Text>
            <Text style={[styles.statValue, { color: colors.text }]}>{formatCurrency(totalEquity - totalCash)}</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.cardElevated }]}>
            <Ionicons name="layers-outline" size={20} color={colors.warning} />
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>{t('home.positions')}</Text>
            <Text style={[styles.statValue, { color: colors.text }]}>{positions.length}</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.cardElevated }]}>
            <Ionicons name="trending-up-outline" size={20} color={chartColor} />
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>{t('home.totalPL')}</Text>
            <Text style={[styles.statValue, { color: chartColor }]}>
              {totalPL >= 0 ? '+' : ''}{formatCurrency(totalPL)}
            </Text>
          </View>
        </View>
      </View>

      {/* Bottom Spacer */}
      <View style={{ height: 32 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
  },
  cardsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingTop: 16,
    gap: 10,
  },
  balanceCard: {
    flex: 1,
    borderRadius: 12,
    padding: 14,
    minHeight: 155,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  currencyIcon: {
    width: 26,
    height: 26,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },
  currencyIconText: {
    color: '#000',
    fontSize: 13,
    fontWeight: 'bold',
  },
  currencyLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  smallLabel: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: 14,
    marginBottom: 2,
  },
  balanceAmount: {
    fontSize: 22,
    fontWeight: '700',
  },
  depositButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 4,
  },
  depositButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  changeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginTop: 2,
  },
  changePercent: {
    fontSize: 13,
    fontWeight: '600',
  },
  miniChartContainer: {
    marginTop: 8,
    marginLeft: -14,
    marginRight: -14,
    marginBottom: -14,
    overflow: 'hidden',
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },
  tabsSection: {
    marginTop: 20,
  },
  tabsContainer: {
    paddingHorizontal: 16,
    gap: 8,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'transparent',
  },
  tabActive: {
    backgroundColor: '#2a2a3e',
  },
  tabText: {
    color: '#6b7280',
    fontSize: 14,
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#fff',
  },
  listHeader: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginTop: 8,
  },
  listHeaderText: {
    flex: 1,
    color: '#6b7280',
    fontSize: 12,
    fontWeight: '500',
  },
  stockList: {
    paddingHorizontal: 16,
  },
  stockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#1a1a2e',
  },
  stockInfo: {
    flex: 1,
  },
  stockSymbol: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  stockName: {
    color: '#6b7280',
    fontSize: 12,
    marginTop: 2,
  },
  priceContainer: {
    flex: 1,
    alignItems: 'flex-end',
    marginRight: 12,
  },
  stockPrice: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '500',
  },
  stockPriceUsd: {
    color: '#6b7280',
    fontSize: 12,
    marginTop: 2,
  },
  changeBadge: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    minWidth: 80,
    alignItems: 'center',
  },
  changeBadgeText: {
    fontSize: 14,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    color: '#6b7280',
    fontSize: 14,
    marginTop: 12,
  },
  statsSection: {
    marginTop: 24,
    paddingHorizontal: 12,
  },
  statsTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    marginLeft: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statCard: {
    flex: 1,
    minWidth: (screenWidth - 34) / 2,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 11,
    marginTop: 8,
  },
  statValue: {
    fontSize: 15,
    fontWeight: '600',
    marginTop: 4,
  },
});

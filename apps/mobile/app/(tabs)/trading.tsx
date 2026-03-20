import { View, Text, StyleSheet, FlatList, RefreshControl, TouchableOpacity, Dimensions } from 'react-native';
import { useEffect, useState, useCallback } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { LineChart } from 'react-native-gifted-charts';
import { useTheme } from '@/contexts/ThemeContext';
import { api, Position, MarketAsset, Bar } from '@/services/api';

const screenWidth = Dimensions.get('window').width;

type Category = 'popular' | 'positions' | 'gainers' | 'losers';

export default function TradingScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const [positions, setPositions] = useState<Position[]>([]);
  const [marketAssets, setMarketAssets] = useState<MarketAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [category, setCategory] = useState<Category>('popular');
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [selectedStock, setSelectedStock] = useState<MarketAsset | null>(null);
  const [chartBars, setChartBars] = useState<Bar[]>([]);
  const [chartTimeframe, setChartTimeframe] = useState<'1D' | '1W' | '1M' | '3M' | '1Y'>('1D');
  const [chartLoading, setChartLoading] = useState(false);

  const fetchData = useCallback(async (showRefreshing = false) => {
    if (showRefreshing) setRefreshing(true);
    try {
      const [positionsData, assets] = await Promise.all([
        api.getPositions(),
        api.getMarketAssets(),
      ]);
      setPositions(positionsData);
      setMarketAssets(assets);

      // Select first stock for chart if none selected
      if (!selectedStock && assets.length > 0) {
        setSelectedStock(assets[0]);
        fetchChartData(assets[0].symbol, chartTimeframe);
      }
    } catch (error) {
      console.error('Failed to load trading data:', error);
    } finally {
      setLoading(false);
      if (showRefreshing) setRefreshing(false);
    }
  }, [selectedStock, chartTimeframe]);

  const fetchChartData = useCallback(async (symbol: string, timeframe: '1D' | '1W' | '1M' | '3M' | '1Y') => {
    try {
      setChartLoading(true);
      const bars = await api.getBars(symbol, timeframe);
      setChartBars(bars);
    } catch (error) {
      console.error('Failed to load chart:', error);
      setChartBars([]);
    } finally {
      setChartLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (selectedStock) {
      fetchChartData(selectedStock.symbol, chartTimeframe);
    }
  }, [chartTimeframe, selectedStock]);

  const onRefresh = useCallback(() => {
    fetchData(true);
  }, [fetchData]);

  const handleStockSelect = (stock: MarketAsset) => {
    setSelectedStock(stock);
  };

  const navigateToStock = (symbol: string) => {
    router.push(`/stock/${symbol}`);
  };

  const openOrder = (symbol: string, side: 'buy' | 'sell', price: number) => {
    router.push({
      pathname: '/stock/order',
      params: { symbol, side, price: price.toString(), name: symbol },
    });
  };

  const getDisplayData = (): MarketAsset[] => {
    switch (category) {
      case 'positions':
        return positions.map(p => ({
          symbol: p.symbol,
          name: p.symbol,
          exchange: '',
          tradable: true,
          price: p.current_price,
          change: p.change_today * p.current_price,
          changePercent: p.change_today * 100,
        }));
      case 'gainers':
        return [...marketAssets].sort((a, b) => b.changePercent - a.changePercent);
      case 'losers':
        return [...marketAssets].sort((a, b) => a.changePercent - b.changePercent);
      default:
        return marketAssets;
    }
  };

  const getCategoryLabel = (): string => {
    switch (category) {
      case 'popular': return t('trading.popular');
      case 'positions': return t('trading.myPositions');
      case 'gainers': return t('trading.gainers');
      case 'losers': return t('trading.losers');
      default: return t('trading.popular');
    }
  };

  const formatPrice = (value: number): string => {
    return value.toFixed(2);
  };

  const getChartData = () => {
    if (chartBars.length === 0) return [];
    return chartBars.map(bar => ({ value: bar.close }));
  };

  const renderStockItem = ({ item }: { item: MarketAsset }) => {
    const isPositive = item.changePercent >= 0;
    const changeColor = isPositive ? colors.success : colors.danger;
    const isSelected = selectedStock?.symbol === item.symbol;

    // Simulate bid/ask spread (in real app, get from API)
    const bidPrice = item.price * 0.999;
    const askPrice = item.price * 1.001;

    return (
      <TouchableOpacity
        style={[styles.stockRow, { borderBottomColor: colors.border }, isSelected && { backgroundColor: colors.backgroundSecondary }]}
        onPress={() => handleStockSelect(item)}
        activeOpacity={0.7}
      >
        {/* Stock Icon */}
        <View style={[styles.stockIcon, { backgroundColor: colors.backgroundTertiary }]}>
          <Text style={[styles.stockIconText, { color: colors.text }]}>{item.symbol.charAt(0)}</Text>
        </View>

        {/* Stock Info */}
        <View style={styles.stockInfo}>
          <Text style={[styles.stockName, { color: colors.text }]} numberOfLines={2}>{item.name || item.symbol}</Text>
          <Text style={[styles.stockChange, { color: changeColor }]}>
            {isPositive ? '+' : ''}{item.changePercent.toFixed(2)}%
          </Text>
        </View>

        {/* Sell Button */}
        <TouchableOpacity
          style={[styles.tradeButton, { borderColor: colors.border }]}
          onPress={() => openOrder(item.symbol, 'sell', bidPrice)}
        >
          <Text style={[styles.tradeButtonLabel, { color: colors.textSecondary }]}>{t('trading.sell')}</Text>
          <Text style={[styles.tradeButtonPrice, { color: colors.text }]}>{formatPrice(bidPrice)}</Text>
        </TouchableOpacity>

        {/* Buy Button */}
        <TouchableOpacity
          style={[styles.tradeButton, styles.buyButton, { borderColor: colors.primary }]}
          onPress={() => openOrder(item.symbol, 'buy', askPrice)}
        >
          <Text style={[styles.tradeButtonLabel, { color: colors.textSecondary }]}>{t('trading.buy')}</Text>
          <Text style={[styles.tradeButtonPrice, { color: colors.primary }]}>{formatPrice(askPrice)}</Text>
        </TouchableOpacity>

        {/* Navigate Arrow */}
        <TouchableOpacity
          style={styles.arrowButton}
          onPress={() => navigateToStock(item.symbol)}
        >
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <Text style={[styles.loadingText, { color: colors.textMuted }]}>{t('common.loading')}</Text>
        </View>
      </View>
    );
  }

  const displayData = getDisplayData();
  const chartColor = selectedStock && selectedStock.changePercent >= 0 ? colors.success : colors.danger;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Category Header */}
      <TouchableOpacity
        style={[styles.categoryHeader, { backgroundColor: colors.backgroundSecondary }]}
        onPress={() => setShowCategoryPicker(!showCategoryPicker)}
      >
        <Text style={[styles.categoryTitle, { color: colors.text }]}>{t('trading.stocks')} ({getCategoryLabel()})</Text>
        <Ionicons name={showCategoryPicker ? 'chevron-up' : 'chevron-down'} size={20} color={colors.text} />
      </TouchableOpacity>

      {/* Category Picker */}
      {showCategoryPicker && (
        <View style={[styles.categoryPicker, { backgroundColor: colors.backgroundSecondary }]}>
          {(['popular', 'positions', 'gainers', 'losers'] as Category[]).map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[styles.categoryOption, category === cat && [styles.categoryOptionActive, { backgroundColor: colors.backgroundTertiary }]]}
              onPress={() => {
                setCategory(cat);
                setShowCategoryPicker(false);
              }}
            >
              <Text style={[styles.categoryOptionText, { color: colors.textSecondary }, category === cat && { color: colors.primary }]}>
                {cat === 'popular' && t('trading.popular')}
                {cat === 'positions' && t('trading.myPositions')}
                {cat === 'gainers' && t('trading.gainers')}
                {cat === 'losers' && t('trading.losers')}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Stock List */}
      <FlatList
        data={displayData}
        renderItem={renderStockItem}
        keyExtractor={(item) => item.symbol}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>{t('trading.noStocks')}</Text>
          </View>
        }
      />

      {/* Bottom Chart Section */}
      {selectedStock && (
        <View style={[styles.chartSection, { backgroundColor: colors.backgroundSecondary, borderTopColor: colors.border }]}>
          {/* Chart Header */}
          <View style={styles.chartHeader}>
            <View style={styles.chartStockInfo}>
              <View style={[styles.chartStockIcon, { backgroundColor: colors.backgroundTertiary }]}>
                <Text style={[styles.chartStockIconText, { color: colors.text }]}>{selectedStock.symbol.charAt(0)}</Text>
              </View>
              <Text style={[styles.chartStockName, { color: colors.text }]}>{selectedStock.name || selectedStock.symbol}</Text>
            </View>
          </View>

          {/* Chart */}
          <View style={styles.chartContainer}>
            {chartLoading ? (
              <View style={styles.chartLoading}>
                <Text style={[styles.chartLoadingText, { color: colors.textMuted }]}>{t('common.loading')}</Text>
              </View>
            ) : chartBars.length > 0 ? (
              <LineChart
                data={getChartData()}
                width={screenWidth - 48}
                height={100}
                color={chartColor}
                thickness={2}
                hideDataPoints
                hideRules
                hideYAxisText
                hideAxesAndRules
                areaChart
                startFillColor={chartColor}
                endFillColor={chartColor}
                startOpacity={0.3}
                endOpacity={0.05}
                curved
                adjustToWidth
              />
            ) : (
              <View style={styles.chartLoading}>
                <Text style={[styles.chartLoadingText, { color: colors.textMuted }]}>{t('trading.noChartData')}</Text>
              </View>
            )}
          </View>

          {/* Timeframe Selectors */}
          <View style={styles.timeframeContainer}>
            {(['1D', '1W', '1M', '3M', '1Y'] as const).map((tf) => (
              <TouchableOpacity
                key={tf}
                style={[styles.timeframeButton, chartTimeframe === tf && [styles.timeframeButtonActive, { backgroundColor: colors.primary }]]}
                onPress={() => setChartTimeframe(tf)}
              >
                <Text style={[styles.timeframeText, { color: colors.textMuted }, chartTimeframe === tf && styles.timeframeTextActive]}>
                  {tf}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f1a',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#6b7280',
    fontSize: 16,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#1a1a2e',
    gap: 8,
  },
  categoryTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  categoryPicker: {
    backgroundColor: '#1a1a2e',
    paddingBottom: 8,
  },
  categoryOption: {
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  categoryOptionActive: {
    backgroundColor: '#2a2a3e',
  },
  categoryOptionText: {
    color: '#9ca3af',
    fontSize: 15,
  },
  categoryOptionTextActive: {
    color: '#4ade80',
  },
  listContent: {
    paddingBottom: 16,
  },
  stockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a3e',
  },
  stockRowSelected: {
    backgroundColor: '#1a1a2e',
  },
  stockIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#2a2a3e',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  stockIconText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  stockInfo: {
    flex: 1,
    marginRight: 8,
  },
  stockName: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  stockChange: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  tradeButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#3a3a4e',
    marginHorizontal: 4,
    minWidth: 70,
    alignItems: 'center',
  },
  buyButton: {
    borderColor: '#4ade80',
  },
  tradeButtonLabel: {
    color: '#9ca3af',
    fontSize: 11,
    fontWeight: '500',
  },
  tradeButtonPrice: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  buyPrice: {
    color: '#4ade80',
  },
  arrowButton: {
    padding: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 50,
  },
  emptyText: {
    color: '#6b7280',
    fontSize: 16,
  },
  chartSection: {
    backgroundColor: '#1a1a2e',
    borderTopWidth: 1,
    borderTopColor: '#2a2a3e',
    paddingBottom: 20,
  },
  chartHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  chartStockInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chartStockIcon: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#2a2a3e',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  chartStockIconText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  chartStockName: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  chartContainer: {
    paddingHorizontal: 16,
  },
  chart: {
    borderRadius: 8,
  },
  chartLoading: {
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chartLoadingText: {
    color: '#6b7280',
    fontSize: 14,
  },
  timeframeContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 8,
  },
  timeframeButton: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 4,
  },
  timeframeButtonActive: {
    backgroundColor: '#4ade80',
  },
  timeframeText: {
    color: '#6b7280',
    fontSize: 13,
    fontWeight: '600',
  },
  timeframeTextActive: {
    color: '#000',
  },
});

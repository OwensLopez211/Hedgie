import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions, ActivityIndicator } from 'react-native';
import { useEffect, useState, useCallback } from 'react';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { LineChart, CandleStickChart } from 'react-native-gifted-charts';
import { api, Quote, Bar, AssetDetails, Position } from '@/services/api';

type Timeframe = '1D' | '1W' | '1M' | '3M' | '1Y';
type ChartType = 'line' | 'candle';

const TIMEFRAMES: Timeframe[] = ['1D', '1W', '1M', '3M', '1Y'];

export default function StockDetailScreen() {
  const { symbol } = useLocalSearchParams<{ symbol: string }>();
  const router = useRouter();
  const { t } = useTranslation();

  const [quote, setQuote] = useState<Quote | null>(null);
  const [asset, setAsset] = useState<AssetDetails | null>(null);
  const [bars, setBars] = useState<Bar[]>([]);
  const [position, setPosition] = useState<Position | null>(null);
  const [selectedTimeframe, setSelectedTimeframe] = useState<Timeframe>('1M');
  const [chartType, setChartType] = useState<ChartType>('line');
  const [loading, setLoading] = useState(true);
  const [chartLoading, setChartLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPoint, setSelectedPoint] = useState<{ value: number; date: string } | null>(null);

  const screenWidth = Dimensions.get('window').width;
  const chartWidth = screenWidth - 64;

  const fetchData = useCallback(async () => {
    if (!symbol) return;

    try {
      setLoading(true);
      setError(null);

      const [quoteData, assetData, barsData, positions] = await Promise.all([
        api.getQuote(symbol),
        api.getAssetDetails(symbol),
        api.getBars(symbol, selectedTimeframe),
        api.getPositions(),
      ]);

      setQuote(quoteData);
      setAsset(assetData);
      setBars(barsData);

      const currentPosition = positions.find(p => p.symbol === symbol);
      setPosition(currentPosition || null);
    } catch (err: any) {
      console.error('Failed to load stock data:', err);
      setError(err.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, [symbol, selectedTimeframe]);

  const fetchBars = useCallback(async (timeframe: Timeframe) => {
    if (!symbol) return;

    try {
      setChartLoading(true);
      const barsData = await api.getBars(symbol, timeframe);
      setBars(barsData);
    } catch (err) {
      console.error('Failed to load chart data:', err);
    } finally {
      setChartLoading(false);
    }
  }, [symbol]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleTimeframeChange = (timeframe: Timeframe) => {
    setSelectedTimeframe(timeframe);
    setSelectedPoint(null);
    fetchBars(timeframe);
  };

  const openOrderModal = (side: 'buy' | 'sell') => {
    router.push({
      pathname: '/stock/order',
      params: {
        symbol,
        side,
        price: quote?.price?.toString() || '0',
        name: asset?.name || symbol,
      },
    });
  };

  function formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  }

  function formatVolume(value: number): string {
    if (value >= 1000000000) {
      return `${(value / 1000000000).toFixed(2)}B`;
    }
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(2)}M`;
    }
    if (value >= 1000) {
      return `${(value / 1000).toFixed(2)}K`;
    }
    return value.toString();
  }

  // Convert bars to gifted-charts format
  const getLineChartData = () => {
    if (bars.length === 0) return [];
    return bars.map((bar, index) => ({
      value: bar.close,
      dataPointText: '',
      label: index % Math.ceil(bars.length / 5) === 0
        ? new Date(bar.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' })
        : '',
      date: new Date(bar.timestamp).toLocaleString(),
    }));
  };

  const getCandlestickData = () => {
    if (bars.length === 0) return [];
    return bars.map((bar) => ({
      open: bar.open,
      high: bar.high,
      low: bar.low,
      close: bar.close,
    }));
  };

  const chartColor = quote && quote.change >= 0 ? '#4ade80' : '#ef4444';
  const lineChartData = getLineChartData();
  const candlestickData = getCandlestickData();

  // Calculate min/max for better chart scaling
  const getMinMax = () => {
    if (bars.length === 0) return { min: 0, max: 100 };
    const closes = bars.map(b => b.close);
    const min = Math.min(...closes);
    const max = Math.max(...closes);
    const padding = (max - min) * 0.1;
    return { min: min - padding, max: max + padding };
  };

  const { min: yAxisMin, max: yAxisMax } = getMinMax();

  if (loading) {
    return (
      <View style={styles.container}>
        <Stack.Screen
          options={{
            headerShown: true,
            headerStyle: { backgroundColor: '#1a1a2e' },
            headerTintColor: '#fff',
            title: symbol || '',
          }}
        />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4ade80" />
          <Text style={styles.loadingText}>{t('common.loading')}</Text>
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Stack.Screen
          options={{
            headerShown: true,
            headerStyle: { backgroundColor: '#1a1a2e' },
            headerTintColor: '#fff',
            title: symbol || '',
          }}
        />
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={48} color="#ef4444" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchData}>
            <Text style={styles.retryText}>{t('common.retry')}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerShown: true,
          headerStyle: { backgroundColor: '#1a1a2e' },
          headerTintColor: '#fff',
          title: '',
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()} style={styles.headerBack}>
              <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
          ),
        }}
      />

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.symbolText}>{symbol}</Text>
            <Text style={styles.nameText} numberOfLines={1}>{asset?.name}</Text>
          </View>
          <View style={styles.priceContainer}>
            <Text style={styles.priceText}>
              {selectedPoint ? formatCurrency(selectedPoint.value) : (quote && formatCurrency(quote.price))}
            </Text>
            {selectedPoint ? (
              <Text style={styles.selectedDate}>{selectedPoint.date}</Text>
            ) : (
              <View style={[styles.changeBadge, { backgroundColor: quote && quote.change >= 0 ? '#1a3d2e' : '#3d1a1a' }]}>
                <Text style={[styles.changeText, { color: chartColor }]}>
                  {quote && quote.change >= 0 ? '+' : ''}
                  {quote?.change.toFixed(2)} ({quote?.changePercent.toFixed(2)}%)
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Chart */}
        <View style={styles.chartContainer}>
          {chartLoading ? (
            <View style={styles.chartLoading}>
              <ActivityIndicator size="small" color="#4ade80" />
            </View>
          ) : bars.length > 0 ? (
            <View style={styles.chartWrapper}>
              {chartType === 'line' && lineChartData.length > 0 ? (
                <LineChart
                  data={lineChartData}
                  width={chartWidth}
                  height={200}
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
                  pointerConfig={{
                    pointerStripHeight: 200,
                    pointerStripColor: '#6b7280',
                    pointerStripWidth: 1,
                    pointerColor: chartColor,
                    radius: 6,
                    pointerLabelWidth: 120,
                    pointerLabelHeight: 40,
                    activatePointersOnLongPress: false,
                    autoAdjustPointerLabelPosition: true,
                    pointerLabelComponent: (items: any) => {
                      const item = items[0];
                      if (item && item.date) {
                        setSelectedPoint({ value: item.value, date: item.date });
                      }
                      return null;
                    },
                  }}
                  onPress={() => setSelectedPoint(null)}
                />
              ) : chartType === 'candle' && candlestickData.length > 0 ? (
                <CandleStickChart
                  data={candlestickData}
                  width={chartWidth}
                  height={200}
                  upColor="#4ade80"
                  downColor="#ef4444"
                  borderColor="#6b7280"
                />
              ) : (
                <View style={styles.noChartData}>
                  <Text style={styles.noChartText}>{t('stock.noChartData')}</Text>
                </View>
              )}
            </View>
          ) : (
            <View style={styles.noChartData}>
              <Text style={styles.noChartText}>{t('stock.noChartData')}</Text>
            </View>
          )}
        </View>

        {/* Chart Type Toggle */}
        <View style={styles.chartTypeContainer}>
          <TouchableOpacity
            style={[styles.chartTypeButton, chartType === 'line' && styles.chartTypeButtonActive]}
            onPress={() => setChartType('line')}
          >
            <Ionicons
              name="analytics-outline"
              size={18}
              color={chartType === 'line' ? '#000' : '#6b7280'}
            />
            <Text style={[styles.chartTypeText, chartType === 'line' && styles.chartTypeTextActive]}>
              {t('stock.lineChart')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.chartTypeButton, chartType === 'candle' && styles.chartTypeButtonActive]}
            onPress={() => setChartType('candle')}
          >
            <Ionicons
              name="bar-chart-outline"
              size={18}
              color={chartType === 'candle' ? '#000' : '#6b7280'}
            />
            <Text style={[styles.chartTypeText, chartType === 'candle' && styles.chartTypeTextActive]}>
              {t('stock.candleChart')}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Timeframe Selector */}
        <View style={styles.timeframeContainer}>
          {TIMEFRAMES.map((tf) => (
            <TouchableOpacity
              key={tf}
              style={[
                styles.timeframeButton,
                selectedTimeframe === tf && styles.timeframeButtonActive,
              ]}
              onPress={() => handleTimeframeChange(tf)}
            >
              <Text
                style={[
                  styles.timeframeText,
                  selectedTimeframe === tf && styles.timeframeTextActive,
                ]}
              >
                {tf}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Quote Details */}
        {quote && (
          <View style={styles.detailsCard}>
            <Text style={styles.sectionTitle}>{t('stock.details')}</Text>
            <View style={styles.detailsGrid}>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>{t('stock.open')}</Text>
                <Text style={styles.detailValue}>{formatCurrency(quote.open)}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>{t('stock.high')}</Text>
                <Text style={[styles.detailValue, { color: '#4ade80' }]}>{formatCurrency(quote.high)}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>{t('stock.low')}</Text>
                <Text style={[styles.detailValue, { color: '#ef4444' }]}>{formatCurrency(quote.low)}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>{t('stock.prevClose')}</Text>
                <Text style={styles.detailValue}>{formatCurrency(quote.previousClose)}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>{t('stock.volume')}</Text>
                <Text style={styles.detailValue}>{formatVolume(quote.volume)}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>{t('stock.exchange')}</Text>
                <Text style={styles.detailValue}>{asset?.exchange}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Asset Info */}
        {asset && (
          <View style={styles.infoCard}>
            <View style={styles.infoBadges}>
              {asset.tradable && (
                <View style={[styles.badge, styles.badgeGreen]}>
                  <Text style={styles.badgeText}>{t('stock.tradable')}</Text>
                </View>
              )}
              {asset.shortable && (
                <View style={[styles.badge, styles.badgeBlue]}>
                  <Text style={styles.badgeText}>{t('stock.shortable')}</Text>
                </View>
              )}
              {asset.fractionable && (
                <View style={[styles.badge, styles.badgePurple]}>
                  <Text style={styles.badgeText}>{t('stock.fractionable')}</Text>
                </View>
              )}
            </View>
          </View>
        )}

        {/* Current Position */}
        {position && (
          <View style={styles.positionCard}>
            <Text style={styles.sectionTitle}>{t('stock.yourPosition')}</Text>
            <View style={styles.positionDetails}>
              <View style={styles.positionRow}>
                <Text style={styles.positionLabel}>{t('stock.shares')}</Text>
                <Text style={styles.positionValue}>{position.qty}</Text>
              </View>
              <View style={styles.positionRow}>
                <Text style={styles.positionLabel}>{t('stock.marketValue')}</Text>
                <Text style={styles.positionValue}>{formatCurrency(position.market_value)}</Text>
              </View>
              <View style={styles.positionRow}>
                <Text style={styles.positionLabel}>{t('stock.avgCost')}</Text>
                <Text style={styles.positionValue}>{formatCurrency(position.avg_entry_price)}</Text>
              </View>
              <View style={styles.positionRow}>
                <Text style={styles.positionLabel}>{t('stock.totalReturn')}</Text>
                <Text
                  style={[
                    styles.positionValue,
                    { color: position.unrealized_pl >= 0 ? '#4ade80' : '#ef4444' },
                  ]}
                >
                  {position.unrealized_pl >= 0 ? '+' : ''}
                  {formatCurrency(position.unrealized_pl)} ({(position.unrealized_plpc * 100).toFixed(2)}%)
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Spacer for buttons */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={[styles.actionButton, styles.sellButton]}
          onPress={() => openOrderModal('sell')}
        >
          <Ionicons name="arrow-down" size={20} color="#fff" />
          <Text style={styles.actionButtonText}>{t('stock.sell')}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.buyButton]}
          onPress={() => openOrderModal('buy')}
        >
          <Ionicons name="arrow-up" size={20} color="#fff" />
          <Text style={styles.actionButtonText}>{t('stock.buy')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f1a',
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#6b7280',
    marginTop: 12,
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  errorText: {
    color: '#ef4444',
    marginTop: 12,
    fontSize: 16,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#4ade80',
    borderRadius: 8,
  },
  retryText: {
    color: '#000',
    fontWeight: '600',
  },
  headerBack: {
    padding: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 16,
  },
  symbolText: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold',
  },
  nameText: {
    color: '#6b7280',
    fontSize: 14,
    marginTop: 4,
    maxWidth: 180,
  },
  priceContainer: {
    alignItems: 'flex-end',
  },
  priceText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  selectedDate: {
    color: '#6b7280',
    fontSize: 12,
    marginTop: 4,
  },
  changeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginTop: 4,
  },
  changeText: {
    fontSize: 14,
    fontWeight: '600',
  },
  chartContainer: {
    paddingHorizontal: 16,
    marginTop: 8,
  },
  chartWrapper: {
    backgroundColor: '#1a1a2e',
    borderRadius: 16,
    padding: 16,
    paddingBottom: 8,
    overflow: 'hidden',
  },
  chartLoading: {
    height: 240,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a1a2e',
    borderRadius: 16,
  },
  noChartData: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a1a2e',
    borderRadius: 16,
  },
  noChartText: {
    color: '#6b7280',
    fontSize: 14,
  },
  chartTypeContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: 16,
    marginTop: 12,
    gap: 8,
  },
  chartTypeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#1a1a2e',
    gap: 6,
  },
  chartTypeButtonActive: {
    backgroundColor: '#4ade80',
  },
  chartTypeText: {
    color: '#6b7280',
    fontSize: 13,
    fontWeight: '600',
  },
  chartTypeTextActive: {
    color: '#000',
  },
  timeframeContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: 16,
    marginTop: 12,
    gap: 8,
  },
  timeframeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#1a1a2e',
  },
  timeframeButtonActive: {
    backgroundColor: '#4ade80',
  },
  timeframeText: {
    color: '#6b7280',
    fontSize: 14,
    fontWeight: '600',
  },
  timeframeTextActive: {
    color: '#000',
  },
  detailsCard: {
    backgroundColor: '#1a1a2e',
    margin: 16,
    padding: 16,
    borderRadius: 12,
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  detailItem: {
    width: '50%',
    marginBottom: 12,
  },
  detailLabel: {
    color: '#6b7280',
    fontSize: 12,
  },
  detailValue: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
    marginTop: 2,
  },
  infoCard: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  infoBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  badgeGreen: {
    backgroundColor: '#1a3d2e',
  },
  badgeBlue: {
    backgroundColor: '#1a2d3d',
  },
  badgePurple: {
    backgroundColor: '#2d1a3d',
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  positionCard: {
    backgroundColor: '#1a1a2e',
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 12,
  },
  positionDetails: {},
  positionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a3e',
  },
  positionLabel: {
    color: '#6b7280',
    fontSize: 14,
  },
  positionValue: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  actionButtons: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    padding: 16,
    paddingBottom: 32,
    backgroundColor: '#0f0f1a',
    borderTopWidth: 1,
    borderTopColor: '#2a2a3e',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  buyButton: {
    backgroundColor: '#4ade80',
  },
  sellButton: {
    backgroundColor: '#ef4444',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

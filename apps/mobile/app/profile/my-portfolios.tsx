import { View, Text, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { useEffect, useState, useCallback } from 'react';
import { Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { api } from '@/services/api';
import type { Position, AccountInfo } from '@/types';

export default function MyPortfoliosScreen() {
  const { t } = useTranslation();
  const [positions, setPositions] = useState<Position[]>([]);
  const [account, setAccount] = useState<AccountInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      const [positionsData, accountData] = await Promise.all([
        api.getPositions(),
        api.getAccount(),
      ]);
      setPositions(positionsData);
      setAccount(accountData);
    } catch (error) {
      console.error('Failed to load positions:', error);
    } finally {
      setLoading(false);
    }
  }

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const [positionsData, accountData] = await Promise.all([
        api.getPositions(),
        api.getAccount(),
      ]);
      setPositions(positionsData);
      setAccount(accountData);
    } catch (error) {
      console.error('Failed to refresh positions:', error);
    } finally {
      setRefreshing(false);
    }
  }, []);

  function formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  }

  function formatPercent(value: number): string {
    const sign = value >= 0 ? '+' : '';
    return `${sign}${(value * 100).toFixed(2)}%`;
  }

  const totalPL = positions.reduce((sum, p) => sum + p.unrealized_pl, 0);
  const totalValue = positions.reduce((sum, p) => sum + p.market_value, 0);

  const renderPosition = ({ item }: { item: Position }) => {
    const isPositive = item.unrealized_pl >= 0;
    const plColor = isPositive ? '#4ade80' : '#ef4444';

    return (
      <View style={styles.positionCard}>
        <View style={styles.positionHeader}>
          <View>
            <Text style={styles.symbol}>{item.symbol}</Text>
            <Text style={styles.shares}>{item.qty} {t('trading.shares')}</Text>
          </View>
          <View style={styles.positionValues}>
            <Text style={styles.marketValue}>{formatCurrency(item.market_value)}</Text>
            <Text style={[styles.pl, { color: plColor }]}>
              {isPositive ? '+' : ''}{formatCurrency(item.unrealized_pl)} ({formatPercent(item.unrealized_plpc)})
            </Text>
          </View>
        </View>

        <View style={styles.positionDetails}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>{t('trading.avgCost')}</Text>
            <Text style={styles.detailValue}>{formatCurrency(item.avg_entry_price)}</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>{t('trading.current')}</Text>
            <Text style={styles.detailValue}>{formatCurrency(item.current_price)}</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>{t('trading.today')}</Text>
            <Text style={[styles.detailValue, { color: item.change_today >= 0 ? '#4ade80' : '#ef4444' }]}>
              {item.change_today >= 0 ? '+' : ''}{(item.change_today * 100).toFixed(2)}%
            </Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: t('profile.myPortfolios'),
          headerStyle: { backgroundColor: '#0f0f1a' },
          headerTintColor: '#fff',
        }}
      />
      <View style={styles.container}>
        {/* Summary Card */}
        {account && (
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>{t('home.value')}</Text>
                <Text style={styles.summaryValue}>{formatCurrency(totalValue)}</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>{t('home.totalPL')}</Text>
                <Text style={[styles.summaryValue, { color: totalPL >= 0 ? '#4ade80' : '#ef4444' }]}>
                  {totalPL >= 0 ? '+' : ''}{formatCurrency(totalPL)}
                </Text>
              </View>
            </View>
            <View style={styles.summaryRow}>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>{t('home.cash')}</Text>
                <Text style={styles.summaryValueSmall}>{formatCurrency(account.cash)}</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>{t('home.positions')}</Text>
                <Text style={styles.summaryValueSmall}>{positions.length}</Text>
              </View>
            </View>
          </View>
        )}

        {loading && !refreshing ? (
          <View style={styles.centered}>
            <Text style={styles.loadingText}>{t('common.loading')}</Text>
          </View>
        ) : (
          <FlatList
            data={positions}
            renderItem={renderPosition}
            keyExtractor={(item) => item.symbol}
            contentContainerStyle={styles.list}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor="#4ade80"
                colors={['#4ade80']}
              />
            }
            ListEmptyComponent={
              <View style={styles.empty}>
                <Ionicons name="pie-chart-outline" size={48} color="#6b7280" />
                <Text style={styles.emptyText}>{t('home.noPositions')}</Text>
                <Text style={styles.emptySubtext}>
                  {t('home.copyPortfolio')}
                </Text>
              </View>
            }
          />
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f1a',
  },
  summaryCard: {
    backgroundColor: '#1a1a2e',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    gap: 16,
  },
  summaryRow: {
    flexDirection: 'row',
  },
  summaryItem: {
    flex: 1,
  },
  summaryLabel: {
    color: '#6b7280',
    fontSize: 12,
    marginBottom: 4,
  },
  summaryValue: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
  },
  summaryValueSmall: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  list: {
    padding: 16,
    paddingTop: 0,
  },
  positionCard: {
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  positionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  symbol: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  shares: {
    color: '#6b7280',
    fontSize: 14,
    marginTop: 2,
  },
  positionValues: {
    alignItems: 'flex-end',
  },
  marketValue: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  pl: {
    fontSize: 14,
    marginTop: 2,
  },
  positionDetails: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#2a2a3e',
    paddingTop: 12,
  },
  detailItem: {
    flex: 1,
  },
  detailLabel: {
    color: '#6b7280',
    fontSize: 12,
  },
  detailValue: {
    color: '#fff',
    fontSize: 14,
    marginTop: 2,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#6b7280',
    fontSize: 16,
  },
  empty: {
    alignItems: 'center',
    marginTop: 60,
  },
  emptyText: {
    color: '#fff',
    fontSize: 18,
    marginTop: 16,
  },
  emptySubtext: {
    color: '#6b7280',
    fontSize: 14,
    marginTop: 4,
  },
});

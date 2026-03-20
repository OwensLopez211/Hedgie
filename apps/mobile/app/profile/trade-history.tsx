import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { useEffect, useState, useCallback } from 'react';
import { Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { api } from '@/services/api';
import type { Order } from '@/types';

type FilterStatus = 'all' | 'open' | 'closed';

export default function TradeHistoryScreen() {
  const { t } = useTranslation();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<FilterStatus>('all');

  useEffect(() => {
    loadOrders();
  }, [filter]);

  async function loadOrders() {
    try {
      setLoading(true);
      const data = await api.getOrders(filter);
      setOrders(data);
    } catch (error) {
      console.error('Failed to load orders:', error);
    } finally {
      setLoading(false);
    }
  }

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const data = await api.getOrders(filter);
      setOrders(data);
    } catch (error) {
      console.error('Failed to refresh orders:', error);
    } finally {
      setRefreshing(false);
    }
  }, [filter]);

  function getStatusColor(status: string): string {
    switch (status.toLowerCase()) {
      case 'filled':
        return '#4ade80';
      case 'partially_filled':
        return '#facc15';
      case 'pending_new':
      case 'accepted':
      case 'new':
        return '#60a5fa';
      case 'canceled':
      case 'expired':
        return '#6b7280';
      case 'rejected':
        return '#ef4444';
      default:
        return '#6b7280';
    }
  }

  function formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  const renderOrder = ({ item }: { item: Order }) => {
    const isBuy = item.side === 'buy';
    const sideColor = isBuy ? '#4ade80' : '#ef4444';

    return (
      <View style={styles.orderCard}>
        <View style={styles.orderHeader}>
          <View style={styles.symbolContainer}>
            <Text style={styles.symbol}>{item.symbol}</Text>
            <View style={[styles.sideBadge, { backgroundColor: sideColor + '20' }]}>
              <Text style={[styles.sideText, { color: sideColor }]}>
                {item.side.toUpperCase()}
              </Text>
            </View>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
            <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
              {item.status.replace('_', ' ')}
            </Text>
          </View>
        </View>

        <View style={styles.orderDetails}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>{t('tradeHistory.quantity')}</Text>
            <Text style={styles.detailValue}>
              {item.filled_qty}/{item.qty} {t('trading.shares')}
            </Text>
          </View>
          {item.filled_avg_price && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>{t('tradeHistory.avgPrice')}</Text>
              <Text style={styles.detailValue}>${item.filled_avg_price.toFixed(2)}</Text>
            </View>
          )}
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>{t('tradeHistory.type')}</Text>
            <Text style={styles.detailValue}>{item.type}</Text>
          </View>
        </View>

        <Text style={styles.date}>{formatDate(item.created_at)}</Text>
      </View>
    );
  };

  const FilterButton = ({ status, label }: { status: FilterStatus; label: string }) => (
    <TouchableOpacity
      style={[styles.filterButton, filter === status && styles.filterButtonActive]}
      onPress={() => setFilter(status)}
    >
      <Text style={[styles.filterText, filter === status && styles.filterTextActive]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <>
      <Stack.Screen
        options={{
          title: t('tradeHistory.title'),
          headerStyle: { backgroundColor: '#0f0f1a' },
          headerTintColor: '#fff',
        }}
      />
      <View style={styles.container}>
        <View style={styles.filterContainer}>
          <FilterButton status="all" label={t('tradeHistory.all')} />
          <FilterButton status="open" label={t('tradeHistory.open')} />
          <FilterButton status="closed" label={t('tradeHistory.closed')} />
        </View>

        {loading && !refreshing ? (
          <View style={styles.centered}>
            <Text style={styles.loadingText}>{t('common.loading')}</Text>
          </View>
        ) : (
          <FlatList
            data={orders}
            renderItem={renderOrder}
            keyExtractor={(item) => item.id}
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
                <Ionicons name="receipt-outline" size={48} color="#6b7280" />
                <Text style={styles.emptyText}>{t('tradeHistory.noOrders')}</Text>
                <Text style={styles.emptySubtext}>
                  {t('tradeHistory.historyAppears')}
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
  filterContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
  },
  filterButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#1a1a2e',
  },
  filterButtonActive: {
    backgroundColor: '#4ade80',
  },
  filterText: {
    color: '#6b7280',
    fontSize: 14,
    fontWeight: '500',
  },
  filterTextActive: {
    color: '#000',
  },
  list: {
    padding: 16,
    paddingTop: 0,
  },
  orderCard: {
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  symbolContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  symbol: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  sideBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  sideText: {
    fontSize: 12,
    fontWeight: '600',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  orderDetails: {
    gap: 6,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailLabel: {
    color: '#6b7280',
    fontSize: 14,
  },
  detailValue: {
    color: '#fff',
    fontSize: 14,
  },
  date: {
    color: '#6b7280',
    fontSize: 12,
    marginTop: 12,
    textAlign: 'right',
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
    marginTop: 80,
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

import { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { useLocalSearchParams, Stack, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api } from '@/services/api';
import type { Manager, Holding } from '@/types';

export default function PortfolioDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [manager, setManager] = useState<Manager | null>(null);
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadPortfolio();
    }
  }, [id]);

  async function loadPortfolio() {
    try {
      setLoading(true);
      const data = await api.getManagerWithHoldings(id!);
      setManager(data.manager);
      setHoldings(data.holdings);
    } catch (err) {
      console.error('Failed to load portfolio:', err);
      setError('Failed to load portfolio');
    } finally {
      setLoading(false);
    }
  }

  const totalValue = holdings.reduce((sum, h) => sum + h.value_usd, 0);

  const formatValue = (value: number) => {
    if (value >= 1_000_000_000) {
      return `$${(value / 1_000_000_000).toFixed(2)}B`;
    }
    if (value >= 1_000_000) {
      return `$${(value / 1_000_000).toFixed(2)}M`;
    }
    return `$${value.toLocaleString()}`;
  };

  const formatShares = (shares: number) => {
    if (shares >= 1_000_000) {
      return `${(shares / 1_000_000).toFixed(2)}M`;
    }
    if (shares >= 1_000) {
      return `${(shares / 1_000).toFixed(1)}K`;
    }
    return shares.toLocaleString();
  };

  const renderHolding = ({ item, index }: { item: Holding; index: number }) => (
    <View style={styles.holdingCard}>
      <View style={styles.holdingRank}>
        <Text style={styles.rankText}>{index + 1}</Text>
      </View>
      <View style={styles.holdingInfo}>
        <View style={styles.holdingHeader}>
          <Text style={styles.ticker}>{item.ticker}</Text>
          <Text style={styles.weight}>{item.weight_percent.toFixed(2)}%</Text>
        </View>
        <Text style={styles.companyName} numberOfLines={1}>
          {item.company_name}
        </Text>
        <View style={styles.holdingDetails}>
          <Text style={styles.detailText}>
            {formatShares(item.shares)} shares
          </Text>
          <Text style={styles.valueText}>{formatValue(item.value_usd)}</Text>
        </View>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#4ade80" />
      </View>
    );
  }

  if (error || !manager) {
    return (
      <View style={styles.centered}>
        <Ionicons name="alert-circle-outline" size={48} color="#ef4444" />
        <Text style={styles.errorText}>{error || 'Portfolio not found'}</Text>
      </View>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: manager.name,
          headerBackTitle: 'Back',
        }}
      />
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {manager.name.charAt(0)}
            </Text>
          </View>
          <View style={styles.headerInfo}>
            <Text style={styles.managerName}>{manager.name}</Text>
            <Text style={styles.fundName}>{manager.fund_name}</Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{holdings.length}</Text>
            <Text style={styles.statLabel}>Holdings</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>{formatValue(totalValue)}</Text>
            <Text style={styles.statLabel}>Total Value</Text>
          </View>
        </View>

        {/* Copy Portfolio Button */}
        <TouchableOpacity
          style={styles.copyButton}
          onPress={() => router.push(`/portfolio/copy/${id}`)}
        >
          <Ionicons name="copy-outline" size={20} color="#000" />
          <Text style={styles.copyButtonText}>Copy Portfolio</Text>
        </TouchableOpacity>

        {/* Holdings List */}
        <Text style={styles.sectionTitle}>Holdings</Text>
        <FlatList
          data={holdings}
          renderItem={renderHolding}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f1a',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0f0f1a',
  },
  errorText: {
    color: '#ef4444',
    fontSize: 16,
    marginTop: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a3e',
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#4ade80',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000',
  },
  headerInfo: {
    marginLeft: 16,
    flex: 1,
  },
  managerName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
  },
  fundName: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: '#1a1a2e',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    padding: 16,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: '#2a2a3e',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4ade80',
    marginHorizontal: 16,
    marginTop: 16,
    padding: 14,
    borderRadius: 12,
  },
  copyButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 16,
    marginTop: 24,
    marginBottom: 12,
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  holdingCard: {
    flexDirection: 'row',
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  holdingRank: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#2a2a3e',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  rankText: {
    color: '#6b7280',
    fontSize: 12,
    fontWeight: '600',
  },
  holdingInfo: {
    flex: 1,
  },
  holdingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ticker: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  weight: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4ade80',
  },
  companyName: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 2,
  },
  holdingDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  detailText: {
    fontSize: 12,
    color: '#6b7280',
  },
  valueText: {
    fontSize: 12,
    color: '#9ca3af',
  },
});

import { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import { useLocalSearchParams, Stack, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api } from '@/services/api';
import type { Manager, Holding, AccountInfo } from '@/types';

interface TradePreview {
  ticker: string;
  company_name: string;
  weight_percent: number;
  shares_to_buy: number;
  estimated_cost: number;
}

export default function CopyPortfolioScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [manager, setManager] = useState<Manager | null>(null);
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [account, setAccount] = useState<AccountInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [executing, setExecuting] = useState(false);
  const [amount, setAmount] = useState('1000');
  const [trades, setTrades] = useState<TradePreview[]>([]);

  useEffect(() => {
    loadData();
  }, [id]);

  useEffect(() => {
    calculateTrades();
  }, [amount, holdings]);

  async function loadData() {
    try {
      const [portfolioData, accountData] = await Promise.all([
        api.getManagerWithHoldings(id!),
        api.getAccount(),
      ]);
      setManager(portfolioData.manager);
      setHoldings(portfolioData.holdings);
      setAccount(accountData);
    } catch (err) {
      console.error('Failed to load data:', err);
    } finally {
      setLoading(false);
    }
  }

  function calculateTrades() {
    const investAmount = parseFloat(amount) || 0;
    if (investAmount <= 0 || holdings.length === 0) {
      setTrades([]);
      return;
    }

    // Calculate trades based on portfolio weights
    // Use top 10 holdings to keep it manageable
    const topHoldings = holdings.slice(0, 10);
    const totalWeight = topHoldings.reduce((sum, h) => sum + h.weight_percent, 0);

    const calculatedTrades: TradePreview[] = topHoldings.map(holding => {
      // Normalize weight to top 10
      const normalizedWeight = (holding.weight_percent / totalWeight) * 100;
      const allocationAmount = (investAmount * normalizedWeight) / 100;

      // Estimate price from value/shares
      const estimatedPrice = holding.value_usd / holding.shares;
      const sharesToBuy = Math.floor(allocationAmount / estimatedPrice);

      return {
        ticker: holding.ticker,
        company_name: holding.company_name || holding.ticker,
        weight_percent: normalizedWeight,
        shares_to_buy: sharesToBuy,
        estimated_cost: sharesToBuy * estimatedPrice,
      };
    }).filter(t => t.shares_to_buy > 0);

    setTrades(calculatedTrades);
  }

  async function executeTrades() {
    if (trades.length === 0) return;

    const totalCost = trades.reduce((sum, t) => sum + t.estimated_cost, 0);

    const confirmMessage = `This will execute ${trades.length} trades totaling ~$${totalCost.toFixed(2)}. Continue?`;

    const confirmed = Platform.OS === 'web'
      ? window.confirm(confirmMessage)
      : await new Promise(resolve => {
          Alert.alert('Confirm Trades', confirmMessage, [
            { text: 'Cancel', onPress: () => resolve(false) },
            { text: 'Execute', onPress: () => resolve(true) },
          ]);
        });

    if (!confirmed) return;

    setExecuting(true);
    let successCount = 0;
    let failCount = 0;

    for (const trade of trades) {
      try {
        await api.createOrder({
          symbol: trade.ticker,
          qty: trade.shares_to_buy,
          side: 'buy',
          type: 'market',
          time_in_force: 'day',
        });
        successCount++;
      } catch (err) {
        console.error(`Failed to buy ${trade.ticker}:`, err);
        failCount++;
      }
    }

    setExecuting(false);

    const resultMessage = failCount === 0
      ? `Successfully placed ${successCount} orders!`
      : `Placed ${successCount} orders, ${failCount} failed.`;

    if (Platform.OS === 'web') {
      window.alert(resultMessage);
    } else {
      Alert.alert('Complete', resultMessage);
    }

    if (successCount > 0) {
      router.back();
    }
  }

  const totalCost = trades.reduce((sum, t) => sum + t.estimated_cost, 0);
  const investAmount = parseFloat(amount) || 0;

  const renderTrade = ({ item }: { item: TradePreview }) => (
    <View style={styles.tradeCard}>
      <View style={styles.tradeInfo}>
        <Text style={styles.tradeTicker}>{item.ticker}</Text>
        <Text style={styles.tradeCompany} numberOfLines={1}>
          {item.company_name}
        </Text>
      </View>
      <View style={styles.tradeDetails}>
        <Text style={styles.tradeShares}>{item.shares_to_buy} shares</Text>
        <Text style={styles.tradeCost}>~${item.estimated_cost.toFixed(2)}</Text>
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

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Copy Portfolio',
          headerBackTitle: 'Back',
        }}
      />
      <View style={styles.container}>
        {/* Manager Info */}
        <View style={styles.managerCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{manager?.name.charAt(0)}</Text>
          </View>
          <View>
            <Text style={styles.managerName}>{manager?.name}</Text>
            <Text style={styles.fundName}>{manager?.fund_name}</Text>
          </View>
        </View>

        {/* Account Balance */}
        {account && (
          <View style={styles.balanceCard}>
            <Text style={styles.balanceLabel}>Available Cash</Text>
            <Text style={styles.balanceValue}>
              ${account.cash.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </Text>
          </View>
        )}

        {/* Investment Amount Input */}
        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>Amount to Invest</Text>
          <View style={styles.inputWrapper}>
            <Text style={styles.inputPrefix}>$</Text>
            <TextInput
              style={styles.input}
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
              placeholder="1000"
              placeholderTextColor="#6b7280"
            />
          </View>
        </View>

        {/* Trades Preview */}
        <View style={styles.tradesSection}>
          <View style={styles.tradesHeader}>
            <Text style={styles.tradesTitle}>Trades to Execute</Text>
            <Text style={styles.tradesCount}>{trades.length} orders</Text>
          </View>

          <FlatList
            data={trades}
            renderItem={renderTrade}
            keyExtractor={(item) => item.ticker}
            style={styles.tradesList}
            ListEmptyComponent={
              <Text style={styles.emptyText}>
                {investAmount > 0 ? 'Amount too small for trades' : 'Enter an amount'}
              </Text>
            }
          />
        </View>

        {/* Summary & Execute */}
        <View style={styles.footer}>
          <View style={styles.summary}>
            <Text style={styles.summaryLabel}>Estimated Total</Text>
            <Text style={styles.summaryValue}>~${totalCost.toFixed(2)}</Text>
          </View>

          <TouchableOpacity
            style={[styles.executeButton, (trades.length === 0 || executing) && styles.buttonDisabled]}
            onPress={executeTrades}
            disabled={trades.length === 0 || executing}
          >
            {executing ? (
              <ActivityIndicator color="#000" />
            ) : (
              <>
                <Ionicons name="flash" size={20} color="#000" />
                <Text style={styles.executeText}>Execute Trades</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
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
  managerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a3e',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#4ade80',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
  },
  managerName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  fundName: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  balanceCard: {
    backgroundColor: '#1a1a2e',
    margin: 16,
    padding: 16,
    borderRadius: 12,
  },
  balanceLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  balanceValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4ade80',
    marginTop: 4,
  },
  inputSection: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2a2a3e',
  },
  inputPrefix: {
    fontSize: 24,
    color: '#6b7280',
    paddingLeft: 16,
  },
  input: {
    flex: 1,
    fontSize: 24,
    color: '#fff',
    padding: 16,
    paddingLeft: 8,
  },
  tradesSection: {
    flex: 1,
    paddingHorizontal: 16,
  },
  tradesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  tradesTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  tradesCount: {
    fontSize: 14,
    color: '#6b7280',
  },
  tradesList: {
    flex: 1,
  },
  tradeCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1a1a2e',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  tradeInfo: {
    flex: 1,
  },
  tradeTicker: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  tradeCompany: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  tradeDetails: {
    alignItems: 'flex-end',
  },
  tradeShares: {
    fontSize: 14,
    color: '#fff',
  },
  tradeCost: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  emptyText: {
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 24,
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#2a2a3e',
  },
  summary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  executeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4ade80',
    padding: 16,
    borderRadius: 12,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  executeText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginLeft: 8,
  },
});

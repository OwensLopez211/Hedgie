import { View, Text, StyleSheet, TouchableOpacity, TextInput, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useState, useEffect } from 'react';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { api, AccountInfo } from '@/services/api';

type OrderType = 'market' | 'limit';
type OrderSide = 'buy' | 'sell';

export default function OrderScreen() {
  const params = useLocalSearchParams<{
    symbol: string;
    side: OrderSide;
    price: string;
    name: string;
  }>();
  const router = useRouter();
  const { t } = useTranslation();

  const [side, setSide] = useState<OrderSide>(params.side || 'buy');
  const [orderType, setOrderType] = useState<OrderType>('market');
  const [quantity, setQuantity] = useState('');
  const [limitPrice, setLimitPrice] = useState(params.price || '');
  const [account, setAccount] = useState<AccountInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const currentPrice = parseFloat(params.price || '0');
  const symbol = params.symbol || '';
  const name = params.name || '';

  useEffect(() => {
    fetchAccount();
  }, []);

  const fetchAccount = async () => {
    try {
      setLoading(true);
      const accountData = await api.getAccount();
      setAccount(accountData);
    } catch (err) {
      console.error('Failed to load account:', err);
    } finally {
      setLoading(false);
    }
  };

  const calculateTotal = (): number => {
    const qty = parseFloat(quantity) || 0;
    const price = orderType === 'limit' ? (parseFloat(limitPrice) || 0) : currentPrice;
    return qty * price;
  };

  const validateOrder = (): string | null => {
    const qty = parseFloat(quantity);

    if (!qty || qty <= 0) {
      return t('order.invalidQuantity');
    }

    if (orderType === 'limit') {
      const price = parseFloat(limitPrice);
      if (!price || price <= 0) {
        return t('order.invalidLimitPrice');
      }
    }

    if (side === 'buy' && account) {
      const total = calculateTotal();
      if (total > account.buying_power) {
        return t('order.insufficientFunds');
      }
    }

    return null;
  };

  const submitOrder = async () => {
    const error = validateOrder();
    if (error) {
      Alert.alert(t('common.error'), error);
      return;
    }

    try {
      setSubmitting(true);

      const orderRequest: {
        symbol: string;
        qty: number;
        side: 'buy' | 'sell';
        type: 'market' | 'limit';
        time_in_force: 'day' | 'gtc';
        limit_price?: number;
      } = {
        symbol: symbol.toUpperCase(),
        qty: parseFloat(quantity),
        side,
        type: orderType,
        time_in_force: orderType === 'market' ? 'day' : 'gtc',
      };

      if (orderType === 'limit') {
        orderRequest.limit_price = parseFloat(limitPrice);
      }

      await api.createOrder(orderRequest);

      Alert.alert(
        t('order.success'),
        t('order.orderPlaced', { side: t(`order.${side}`), qty: quantity, symbol }),
        [
          {
            text: t('common.ok'),
            onPress: () => router.back(),
          },
        ]
      );
    } catch (err: any) {
      console.error('Order failed:', err);
      Alert.alert(t('common.error'), err.message || t('order.orderFailed'));
    } finally {
      setSubmitting(false);
    }
  };

  function formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  }

  const total = calculateTotal();

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerShown: true,
          headerStyle: { backgroundColor: '#1a1a2e' },
          headerTintColor: '#fff',
          title: t('order.placeOrder'),
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()} style={styles.headerClose}>
              <Ionicons name="close" size={24} color="#fff" />
            </TouchableOpacity>
          ),
        }}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Stock Header */}
          <View style={styles.stockHeader}>
            <View>
              <Text style={styles.symbolText}>{symbol}</Text>
              <Text style={styles.nameText} numberOfLines={1}>{name}</Text>
            </View>
            <View style={styles.priceContainer}>
              <Text style={styles.currentPriceLabel}>{t('order.currentPrice')}</Text>
              <Text style={styles.currentPriceText}>{formatCurrency(currentPrice)}</Text>
            </View>
          </View>

          {/* Side Selector */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>{t('order.action')}</Text>
            <View style={styles.sideSelector}>
              <TouchableOpacity
                style={[styles.sideButton, side === 'buy' && styles.buyButtonActive]}
                onPress={() => setSide('buy')}
              >
                <Ionicons name="arrow-up" size={18} color={side === 'buy' ? '#fff' : '#6b7280'} />
                <Text style={[styles.sideButtonText, side === 'buy' && styles.sideButtonTextActive]}>
                  {t('order.buy')}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.sideButton, side === 'sell' && styles.sellButtonActive]}
                onPress={() => setSide('sell')}
              >
                <Ionicons name="arrow-down" size={18} color={side === 'sell' ? '#fff' : '#6b7280'} />
                <Text style={[styles.sideButtonText, side === 'sell' && styles.sideButtonTextActive]}>
                  {t('order.sell')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Order Type */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>{t('order.orderType')}</Text>
            <View style={styles.typeSelector}>
              <TouchableOpacity
                style={[styles.typeButton, orderType === 'market' && styles.typeButtonActive]}
                onPress={() => setOrderType('market')}
              >
                <Text style={[styles.typeButtonText, orderType === 'market' && styles.typeButtonTextActive]}>
                  {t('order.market')}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.typeButton, orderType === 'limit' && styles.typeButtonActive]}
                onPress={() => setOrderType('limit')}
              >
                <Text style={[styles.typeButtonText, orderType === 'limit' && styles.typeButtonTextActive]}>
                  {t('order.limit')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Quantity Input */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>{t('order.quantity')}</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                value={quantity}
                onChangeText={setQuantity}
                placeholder="0"
                placeholderTextColor="#6b7280"
                keyboardType="numeric"
                autoFocus
              />
              <Text style={styles.inputSuffix}>{t('order.shares')}</Text>
            </View>
          </View>

          {/* Limit Price Input */}
          {orderType === 'limit' && (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>{t('order.limitPrice')}</Text>
              <View style={styles.inputContainer}>
                <Text style={styles.inputPrefix}>$</Text>
                <TextInput
                  style={[styles.input, styles.inputWithPrefix]}
                  value={limitPrice}
                  onChangeText={setLimitPrice}
                  placeholder="0.00"
                  placeholderTextColor="#6b7280"
                  keyboardType="decimal-pad"
                />
              </View>
            </View>
          )}

          {/* Account Info */}
          {account && (
            <View style={styles.accountInfo}>
              <View style={styles.accountRow}>
                <Text style={styles.accountLabel}>{t('order.buyingPower')}</Text>
                <Text style={styles.accountValue}>{formatCurrency(account.buying_power)}</Text>
              </View>
              <View style={styles.accountRow}>
                <Text style={styles.accountLabel}>{t('order.cash')}</Text>
                <Text style={styles.accountValue}>{formatCurrency(account.cash)}</Text>
              </View>
            </View>
          )}

          {/* Order Summary */}
          <View style={styles.summary}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>
                {orderType === 'market' ? t('order.estimatedTotal') : t('order.total')}
              </Text>
              <Text style={styles.summaryValue}>{formatCurrency(total)}</Text>
            </View>
            {orderType === 'market' && (
              <Text style={styles.summaryNote}>{t('order.marketPriceNote')}</Text>
            )}
          </View>
        </ScrollView>

        {/* Submit Button */}
        <View style={styles.submitContainer}>
          <TouchableOpacity
            style={[
              styles.submitButton,
              side === 'buy' ? styles.submitBuy : styles.submitSell,
              submitting && styles.submitDisabled,
            ]}
            onPress={submitOrder}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitButtonText}>
                {side === 'buy' ? t('order.confirmBuy') : t('order.confirmSell')} {symbol}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f1a',
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  headerClose: {
    padding: 8,
  },
  stockHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#1a1a2e',
    marginBottom: 16,
  },
  symbolText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  nameText: {
    color: '#6b7280',
    fontSize: 14,
    marginTop: 2,
    maxWidth: 160,
  },
  priceContainer: {
    alignItems: 'flex-end',
  },
  currentPriceLabel: {
    color: '#6b7280',
    fontSize: 12,
  },
  currentPriceText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  sectionLabel: {
    color: '#6b7280',
    fontSize: 14,
    marginBottom: 8,
  },
  sideSelector: {
    flexDirection: 'row',
    gap: 12,
  },
  sideButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#1a1a2e',
    gap: 8,
  },
  buyButtonActive: {
    backgroundColor: '#4ade80',
  },
  sellButtonActive: {
    backgroundColor: '#ef4444',
  },
  sideButtonText: {
    color: '#6b7280',
    fontSize: 16,
    fontWeight: '600',
  },
  sideButtonTextActive: {
    color: '#fff',
  },
  typeSelector: {
    flexDirection: 'row',
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    padding: 4,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  typeButtonActive: {
    backgroundColor: '#2a2a3e',
  },
  typeButtonText: {
    color: '#6b7280',
    fontSize: 14,
    fontWeight: '600',
  },
  typeButtonTextActive: {
    color: '#fff',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    paddingHorizontal: 16,
  },
  input: {
    flex: 1,
    color: '#fff',
    fontSize: 24,
    fontWeight: '600',
    paddingVertical: 16,
  },
  inputWithPrefix: {
    marginLeft: 4,
  },
  inputPrefix: {
    color: '#6b7280',
    fontSize: 24,
    fontWeight: '600',
  },
  inputSuffix: {
    color: '#6b7280',
    fontSize: 16,
  },
  accountInfo: {
    backgroundColor: '#1a1a2e',
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  accountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  accountLabel: {
    color: '#6b7280',
    fontSize: 14,
  },
  accountValue: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  summary: {
    backgroundColor: '#1a1a2e',
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  summaryValue: {
    color: '#4ade80',
    fontSize: 24,
    fontWeight: 'bold',
  },
  summaryNote: {
    color: '#6b7280',
    fontSize: 12,
    marginTop: 8,
  },
  submitContainer: {
    padding: 16,
    paddingBottom: 32,
    backgroundColor: '#0f0f1a',
    borderTopWidth: 1,
    borderTopColor: '#2a2a3e',
  },
  submitButton: {
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBuy: {
    backgroundColor: '#4ade80',
  },
  submitSell: {
    backgroundColor: '#ef4444',
  },
  submitDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});

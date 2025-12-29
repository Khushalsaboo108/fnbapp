import React, {useEffect, useState} from 'react';
import {StyleSheet, FlatList, ActivityIndicator, Platform} from 'react-native';
import CommonHeader from './common/CommonHeader';
import {useAppTheme} from '../contexts/ThemeContext';
import ThemedSafeArea from './themed/ThemedSafeArea';
import ThemedView from './themed/ThemedView';
import ThemedText from './themed/ThemedText';
import useSWRInfinite from 'swr/infinite';
import {SwrConf} from '../configs/swr-fetcher';
import {formatDate, formatTime} from '../utils/functions';
import TransactionService from '../services/transactions-api.service';

const limit = 10;

const Transactions = () => {
  const {theme} = useAppTheme();
  const [totalPages, setTotalPages] = useState<number | null>(null);
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    TransactionService.fetchTransactions(1, limit)
      .then(response => {
        setTotalPages(response.totalPages);
      })
      .catch(error => {
        console.error('Error fetching transactions:', error);
        setTotalPages(0);
      })
      .finally(() => {
        setInitialLoading(false);
      });
  }, []);

  const {data, size, setSize, isValidating, error} = useSWRInfinite(
    (index, previousPageData) => {
      if (totalPages === null) return null;
      const page = totalPages - index;
      if (page < 1) return null;
      return SwrConf.Transactions.list(page, limit).key;
    },
    key => {
      const page = parseInt(key.match(/page=(\d+)/)?.[1] || '1');
      return SwrConf.Transactions.list(page, limit).fetcher();
    },
    {
      revalidateAll: false,
      persistSize: true,
      initialSize: 1,
    },
  );

  const removeDuplicateTransactions = (transactions: any[]) => {
    const seen = new Set();
    return transactions.filter(tx => {
      const key = `${tx.transactionId}-${tx.transactionDate}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  };

  const transactions = data
    ? removeDuplicateTransactions(
        data.flatMap(page => [...page.transactions].reverse()),
      )
    : [];

  useEffect(() => {
    if (transactions.length < limit && size < (totalPages ?? 1)) {
      setSize(size + 1);
    }
  }, [transactions, size, totalPages]);

  const loadMore = () => {
    if (!isValidating && totalPages !== null && size < totalPages) {
      setSize(size + 1);
    }
  };

  if (initialLoading) {
    return (
      <ThemedView style={styles.root} lightColor={theme.colors.background}>
        <CommonHeader headerText="Transactions" />
        <ThemedSafeArea edges={['bottom']} style={styles.container}>
          <ThemedView style={styles.footer}>
            <ActivityIndicator size="large" color={theme.colors.disabled} />
          </ThemedView>
        </ThemedSafeArea>
      </ThemedView>
    );
  }

  if (error) {
    return (
      <ThemedView style={styles.root} lightColor={theme.colors.background}>
        <CommonHeader headerText="Transactions" />
        <ThemedSafeArea edges={['bottom']} style={styles.container}>
          <ThemedText style={styles.errorText}>
            Failed to load transactions.
          </ThemedText>
        </ThemedSafeArea>
      </ThemedView>
    );
  }

  if (totalPages === 0 || (transactions.length === 0 && !isValidating)) {
    return (
      <ThemedView style={styles.root} lightColor={theme.colors.background}>
        <CommonHeader headerText="Transactions" />
        <ThemedSafeArea edges={['bottom']} style={styles.container}>
          <ThemedText style={styles.errorText} lightColor={theme.colors.grey}>No transactions yet.</ThemedText>
        </ThemedSafeArea>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.root} lightColor={theme.colors.background}>
      <CommonHeader headerText="Transactions" />
      <ThemedSafeArea edges={['bottom']} style={styles.container}>
        <FlatList
          data={transactions}
          keyExtractor={(item, index) => `${item.transactionId}-${index}`}
          renderItem={({item}) => (
            <ThemedView
              style={[
                styles.transactionRow,
                {borderColor: theme.colors.disabled},
              ]}>
              <ThemedView style={styles.firstColumn}>
                <ThemedText style={styles.transactionDetails}>
                  {item.paymentType === 'CREDIT'
                    ? 'Flowers Received'
                    : 'Flowers Sent'}
                  : {item.flowersCount}
                </ThemedText>
                <ThemedText
                  style={styles.transactionDate}
                  lightColor={theme.colors.disabled}>
                  {formatDate(new Date(item.transactionDate))} at{' '}
                  {formatTime(new Date(item.transactionDate))}
                </ThemedText>
              </ThemedView>
              <ThemedView style={styles.secondColumn}>
                <ThemedText
                  style={[
                    styles.transactionType,
                    {
                      color:
                        item.paymentType === 'CREDIT'
                          ? theme.colors.success
                          : theme.colors.primary,
                    },
                  ]}>
                  {item.paymentType === 'CREDIT' ? 'Credit' : 'Debit'}
                </ThemedText>
              </ThemedView>
            </ThemedView>
          )}
          onEndReached={loadMore}
          onEndReachedThreshold={0.1}
          contentContainerStyle={{minHeight: '100%'}}
          ListFooterComponent={
            isValidating ? (
              <ThemedView style={styles.footer}>
                <ActivityIndicator
                  size="large"
                  color={theme.colors.disabled}
                />
              </ThemedView>
            ) : null
          }
        />
      </ThemedSafeArea>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  root: {flex: 1},
  container: {
    flex: 1,
    paddingHorizontal: 20,
    marginTop: 10,
    paddingBottom: Platform.OS === 'ios' ? 60 : 0,
  },
  transactionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    marginBottom: 8,
  },
  firstColumn: {
    flex: 1,
    justifyContent: 'space-between',
  },
  secondColumn: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  transactionDetails: {
    fontSize: 16,
    fontWeight: '500',
  },
  transactionDate: {
    fontSize: 12,
    marginTop: 4,
  },
  transactionType: {
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  errorText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default Transactions;
import { useState, useCallback } from 'react';
import axios from 'axios';
import { apiTimeout, transactionSize } from 'config';
import {
  getInterpretedTransaction,
  ServerTransactionType,
  useGetAccount,
  useGetNetworkConfig
} from 'lib/sdkDapp';
import { TransactionsPropsType } from '../types';

export const useGetTransactions = (payload?: TransactionsPropsType) => {
  const { address } = useGetAccount();
  const {
    network: { apiAddress, explorerAddress }
  } = useGetNetworkConfig();

  const [isLoading, setIsLoading] = useState(false);
  const [transactions, setTransactions] = useState<ServerTransactionType[]>([]);

  const fetchTransactions = useCallback(async () => {
    try {
      setIsLoading(true);

      const { data } = await axios.get<ServerTransactionType[]>(
        `${apiAddress}/accounts/${address}/transfers`,
        {
          params: {
            size: transactionSize,
            from: 0,
            withTxsRelayedByAddress: true,
            ...(payload?.receiver ? { receiver: payload.receiver } : {})
          },
          timeout: apiTimeout
        }
      );

      const interpretedTransactions = data.map((transaction) =>
        getInterpretedTransaction({ transaction, address, explorerAddress })
      );

      setTransactions(interpretedTransactions);
    } catch (error) {
      console.error('Failed to fetch transactions', error);
    } finally {
      setIsLoading(false);
    }
  }, [apiAddress, address, explorerAddress, payload?.receiver]);

  return { isLoading, transactions, getTransactions: fetchTransactions };
};

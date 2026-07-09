import { useEffect, useState } from 'react';
import { TransactionsTableController } from '@multiversx/sdk-dapp/out/controllers/TransactionsTableController';
import { TransactionsRowType } from '@multiversx/sdk-dapp/out/controllers/TransactionsTableController/transactionsTableController.types';
import { MvxTransactionsTable } from '@multiversx/sdk-dapp-ui/react';
import { useGetAccount, useGetNetworkConfig } from '../sdkDapp.hooks';
import { ServerTransactionType } from '../sdkDapp.types';

interface TransactionsTablePropsType {
  transactions?: ServerTransactionType[];
}

export const TransactionsTable = ({
  transactions = []
}: TransactionsTablePropsType) => {
  const { address } = useGetAccount();
  const { network } = useGetNetworkConfig();
  const [processedTransaction, setProcessedTransactions] = useState<
    TransactionsRowType[]
  >([]);
  // Tick counter: increments every 6s to trigger a re-render so the "Age"
  // column recalculates from the already-cached timestamps — no API call needed.
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setTick((t) => t + 1);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    processTransactions();
  }, [transactions, tick]);

  const processTransactions = async () => {
    const transactionsData =
      await TransactionsTableController.processTransactions({
        address,
        egldLabel: network.egldLabel,
        explorerAddress: network.explorerAddress,
        transactions
      });

    setProcessedTransactions(transactionsData);
  };

  return <MvxTransactionsTable transactions={processedTransaction} />;
};

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { Transaction } from 'lib/sdkCore';
import {
  getAccountProvider,
  ProviderTypeEnum,
  TransactionsDisplayInfoType,
  useGetAccountInfo,
  useGetPendingTransactions,
  getActiveTransactionsStatus
} from 'lib/sdkDapp';

import { sendAndTrackTransactions } from './helpers/sendAndTrackTransactions';

interface SendTransactionsParamsType {
  redirectRoute?: string;
  skipAddNonce?: boolean;
  onSuccess?: () => void;
}

export function useSendTransactions(params?: SendTransactionsParamsType) {
  const {
    account: { nonce }
  } = useGetAccountInfo();
  const navigate = useNavigate();
  const pendingTransactions = useGetPendingTransactions();
  const provider = getAccountProvider();
  const providerType = provider.getType();

  const shouldRemoveUsernames = providerType === ProviderTypeEnum.walletConnect;

  const [txState, setTxState] = useState<'idle' | 'sending' | 'pending' | 'completed'>('idle');

  const sendTransactions = async (transactions: Transaction[]) => {
    const mappedTransactions = transactions.map((tx, index) => {
      if (!params?.skipAddNonce) {
        tx.nonce = BigInt(nonce + index);
      }

      const plainTransactionObject = tx.toPlainObject();

      if (shouldRemoveUsernames) {
        delete plainTransactionObject.receiverUsername;
        delete plainTransactionObject.senderUsername;
      }

      return Transaction.newFromPlainObject(plainTransactionObject);
    });

    const transactionsDisplayInfo: TransactionsDisplayInfoType = {
      successMessage: 'Transactions successfully sent',
      submittedMessage: 'Success',
      processingMessage: 'Processing transactions'
    };

    setTxState('sending');
    await sendAndTrackTransactions({
      transactions: mappedTransactions,
      options: {
        transactionsDisplayInfo
      }
    });
  };

  const sendBatchTransactions = async ({
    transactions,
    transactionsDisplayInfo
  }: {
    transactions: Transaction[][];
    transactionsDisplayInfo?: TransactionsDisplayInfoType;
  }) => {
    const defaultTransactionsDisplayInfo: TransactionsDisplayInfoType = {
      successMessage: 'Transactions successful',
      errorMessage: 'An error has occurred',
      submittedMessage: 'Success',
      processingMessage: 'Processing transactions',
      transactionDuration: 10000
    };

    setTxState('sending');
    await sendAndTrackTransactions({
      transactions,
      options: {
        transactionsDisplayInfo:
          transactionsDisplayInfo ?? defaultTransactionsDisplayInfo
      }
    });
  };

  useEffect(() => {
    if (txState === 'idle' || txState === 'completed') return;

    // pendingTransactions is an object in sdk-dapp Redux store
    const hasPending = pendingTransactions && Object.keys(pendingTransactions).length > 0;
    const status = getActiveTransactionsStatus();

    if (txState === 'sending') {
      if (hasPending || status.pending) {
        setTxState('pending');
      }
    } else if (txState === 'pending') {
      if (!hasPending && !status.pending) {
        if (status.success) {
          setTxState('completed');
          if (params?.onSuccess) {
            params.onSuccess();
          }
          if (params?.redirectRoute) {
            navigate(params.redirectRoute);
          }
        } else {
          setTxState('completed');
        }
      }
    }
  }, [txState, pendingTransactions, params, navigate]);

  return {
    sendTransactions,
    sendBatchTransactions
  };
}

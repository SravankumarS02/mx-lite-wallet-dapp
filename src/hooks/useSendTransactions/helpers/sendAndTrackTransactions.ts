import { Transaction } from 'lib/sdkCore';
import {
  getTransactionsByHashes,
  TransactionManager,
  TransactionBatchStatusesEnum,
  TransactionServerStatusesEnum,
  TransactionsDisplayInfoType,
  getAccountProvider,
  updateSessionStatus,
  updateTransactionStatus
} from 'lib/sdkDapp';
import type { SignedTransactionType } from 'lib/sdkDapp';

export type SendAndTrackTransactionsType = {
  transactions: Transaction[] | Transaction[][];
  options?: {
    disableToasts?: boolean;
    transactionsDisplayInfo?: TransactionsDisplayInfoType;
  };
};

const TRANSACTION_STATUS_POLL_INTERVAL = 2000;
const TRANSACTION_STATUS_MAX_POLLS = 30;

const COMPLETED_STATUSES = new Set<string>([
  TransactionBatchStatusesEnum.success,
  TransactionBatchStatusesEnum.fail,
  TransactionBatchStatusesEnum.timedOut,
  TransactionBatchStatusesEnum.invalid,
  TransactionBatchStatusesEnum.cancelled,
  TransactionServerStatusesEnum.success,
  TransactionServerStatusesEnum.fail,
  TransactionServerStatusesEnum.invalid,
  TransactionServerStatusesEnum.executed,
  TransactionServerStatusesEnum.notExecuted,
  TransactionServerStatusesEnum.rewardReverted
]);

const flattenTransactions = (
  transactions: SignedTransactionType[] | SignedTransactionType[][]
) =>
  transactions.every(Array.isArray)
    ? transactions.flat()
    : (transactions as SignedTransactionType[]);

const isCompletedTransaction = (transaction: SignedTransactionType) =>
  transaction.status != null && COMPLETED_STATUSES.has(transaction.status);

const SUCCESS_STATUSES = new Set<string>([
  TransactionBatchStatusesEnum.success,
  TransactionServerStatusesEnum.success,
  TransactionServerStatusesEnum.executed
]);

const FAIL_STATUSES = new Set<string>([
  TransactionBatchStatusesEnum.fail,
  TransactionBatchStatusesEnum.cancelled,
  TransactionServerStatusesEnum.fail,
  TransactionServerStatusesEnum.notExecuted,
  TransactionServerStatusesEnum.rewardReverted
]);

const TIMED_OUT_STATUSES = new Set<string>([
  TransactionBatchStatusesEnum.timedOut
]);

const INVALID_STATUSES = new Set<string>([
  TransactionBatchStatusesEnum.invalid,
  TransactionServerStatusesEnum.invalid
]);

const getSessionStatus = (transactions: SignedTransactionType[]) => {
  const statuses = transactions.map(({ status }) => status);

  if (
    statuses.every((status) => status != null && SUCCESS_STATUSES.has(status))
  ) {
    return TransactionBatchStatusesEnum.success;
  }

  if (statuses.some((status) => status != null && FAIL_STATUSES.has(status))) {
    return TransactionBatchStatusesEnum.fail;
  }

  if (
    statuses.some((status) => status != null && TIMED_OUT_STATUSES.has(status))
  ) {
    return TransactionBatchStatusesEnum.timedOut;
  }

  if (
    statuses.every((status) => status != null && INVALID_STATUSES.has(status))
  ) {
    return TransactionBatchStatusesEnum.invalid;
  }

  return null;
};

const pollTransactionStatuses = ({
  sessionId,
  transactions
}: {
  sessionId: string;
  transactions: SignedTransactionType[];
}) => {
  let pollCount = 0;
  let trackedTransactions = transactions;

  const poll = async () => {
    const pendingTransactions = trackedTransactions.filter(
      (transaction) => transaction.hash && !isCompletedTransaction(transaction)
    );

    if (
      pendingTransactions.length === 0 ||
      pollCount >= TRANSACTION_STATUS_MAX_POLLS
    ) {
      return;
    }

    pollCount += 1;

    try {
      const updatedTransactions =
        await getTransactionsByHashes(pendingTransactions);

      trackedTransactions = trackedTransactions.map((transaction) => {
        const updatedTransaction = updatedTransactions.find(
          ({ hash }) => hash === transaction.hash
        );

        if (updatedTransaction == null) {
          return transaction;
        }

        updateTransactionStatus({
          sessionId,
          transaction: updatedTransaction
        });

        return {
          ...transaction,
          ...updatedTransaction
        };
      });

      const sessionStatus = getSessionStatus(trackedTransactions);

      if (sessionStatus != null) {
        updateSessionStatus({
          sessionId,
          status: sessionStatus
        });
      }
    } catch (error) {
      console.error(error);
    }

    window.setTimeout(poll, TRANSACTION_STATUS_POLL_INTERVAL);
  };

  window.setTimeout(poll, TRANSACTION_STATUS_POLL_INTERVAL);
};

export const sendAndTrackTransactions = async ({
  transactions,
  options
}: SendAndTrackTransactionsType): Promise<string | null> => {
  const txManager = TransactionManager.getInstance();
  const provider = getAccountProvider();

  // Support both single and batch transactions
  const signTxs = async (
    txs: Transaction[] | Transaction[][]
  ): Promise<Transaction[] | Transaction[][]> => {
    if (Array.isArray(txs[0])) {
      // Batch of batches
      return Promise.all(
        (txs as Transaction[][]).map((batch) =>
          provider.signTransactions(batch)
        )
      );
    } else {
      // Single batch
      return provider.signTransactions(txs as Transaction[]);
    }
  };

  try {
    const signedTransactions = await signTxs(transactions);
    const sentTransactions = await txManager.send(signedTransactions);
    const sessionId = await txManager.track(sentTransactions, options);
    const trackedTransactions = flattenTransactions(sentTransactions);

    pollTransactionStatuses({
      sessionId,
      transactions: trackedTransactions
    });

    return sessionId;
  } catch (error) {
    console.error(error);

    return null;
  }
};

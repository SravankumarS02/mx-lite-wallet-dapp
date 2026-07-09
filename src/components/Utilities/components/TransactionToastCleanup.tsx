import React, { useEffect } from 'react';
import {
  removeTransactionToast,
  TransactionBatchStatusesEnum,
  TransactionServerStatusesEnum,
  transactionToastsSelector,
  transactionsSliceSelector,
  useSdkSelector
} from 'lib/sdkDapp';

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

const COMPLETED_TOAST_LIFETIME = 5000;

export const TransactionToastCleanup = () => {
  const transactionToasts = useSdkSelector(transactionToastsSelector) as { toastId: string }[];
  const transactionSessions = useSdkSelector(transactionsSliceSelector) as Record<string, any>;

  const activeTimers = React.useRef<Set<string>>(new Set());

  useEffect(() => {
    transactionToasts
      .filter(({ toastId }) => {
        const status = transactionSessions[toastId]?.status;
        return status != null && COMPLETED_STATUSES.has(status);
      })
      .forEach(({ toastId }) => {
        // Only start a timer if we haven't already started one for this toast
        if (!activeTimers.current.has(toastId)) {
          activeTimers.current.add(toastId);
          
          window.setTimeout(() => {
            removeTransactionToast(toastId);
            activeTimers.current.delete(toastId);
          }, COMPLETED_TOAST_LIFETIME);
        }
      });

    // We no longer clear timeouts on re-render. Once a transaction is complete,
    // its 5-second countdown is absolute and cannot be interrupted.
  }, [transactionSessions, transactionToasts]);

  return null;
};

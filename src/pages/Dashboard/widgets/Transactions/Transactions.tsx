import { useEffect, useState, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { OutputContainer } from 'components/OutputContainer';
import {
  getActiveTransactionsStatus,
  TransactionsTable,
  useGetAccount,
  refreshAccount
} from 'lib/sdkDapp';
import { networkSelector } from 'redux/selectors';
import { WebsocketEventsEnum, WebsocketSubcriptionsEnum } from 'types';
import { useRegisterWebsocketListener } from 'hooks';
import { useGetTransactions } from './hooks';
import { TransactionsPropsType } from './types';

export const Transactions = (props: TransactionsPropsType) => {
  const { isLoading, getTransactions, transactions } =
    useGetTransactions(props);
  const [liveTransactions, setLiveTransactions] = useState<any[]>([]);
  const { activeNetwork } = useSelector(networkSelector);
  const { success } = getActiveTransactionsStatus();
  const { address } = useGetAccount();

  useRegisterWebsocketListener({
    subscription: WebsocketSubcriptionsEnum.subscribeCustomTransfers,
    event: WebsocketEventsEnum.customTransferUpdate,
    config: { address },
    onWebsocketEvent: (response: any) => {
      if (response && response.transfers && Array.isArray(response.transfers)) {
        setLiveTransactions((prev) => [...response.transfers, ...prev]);
      }
      
      // Wait 2 seconds for the API database to index the new block before fetching balance
      setTimeout(() => {
        refreshAccount();
      }, 2000);
    }
  });

  useEffect(() => {
    if (success) {
      getTransactions();
    }
  }, [success, getTransactions]);

  useEffect(() => {
    getTransactions();
  }, [activeNetwork]);

  const displayTransactions = useMemo(() => {
    const all = [...liveTransactions, ...transactions];
    const unique = all.filter((v, i, a) => a.findIndex(t => (t.txHash === v.txHash)) === i);
    return unique;
  }, [liveTransactions, transactions]);

  if (!isLoading && displayTransactions.length === 0) {
    return (
      <OutputContainer>
        <div className='flex justify-center w-full'>
          <p className='text-gray-400'>No transactions found</p>
        </div>
      </OutputContainer>
    );
  }

  return (
    <div className='flex flex-col'>
      <OutputContainer isLoading={isLoading} className='p-0 mt-2'>
        <div className='w-full h-full overflow-x-auto bg-white shadow rounded-lg'>
          <TransactionsTable transactions={displayTransactions} />
        </div>
      </OutputContainer>
    </div>
  );
};

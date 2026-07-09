import {
  DrwaTransactionsTracker,
  PostMessageListener,
  RedirectWebviewLogin,
  TransactionToastCleanup
} from './components';

export const Utilities = () => {
  return (
    <>
      <DrwaTransactionsTracker />
      <PostMessageListener />
      <RedirectWebviewLogin />
      <TransactionToastCleanup />
    </>
  );
};

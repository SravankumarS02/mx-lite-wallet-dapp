import { faBell } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { NotificationsFeedManager } from 'lib/sdkDapp/sdkDapp.utils';
import { useSdkSelector } from 'lib/sdkDapp/sdkDapp.hooks';
import { transactionsSliceSelector } from 'lib/sdkDapp/sdkDapp.selectors';
import { Button } from '../../../Button/Button';

export const NotificationsButton = () => {
  const transactions = useSdkSelector(transactionsSliceSelector);
  const hasNotifications = Object.keys(transactions).length > 0;

  const handleOpenNotificationsFeed = () => {
    NotificationsFeedManager.getInstance().openNotificationsFeed();
  };

  return (
    <Button
      onClick={handleOpenNotificationsFeed}
      className='relative inline-block rounded-lg px-3 py-2 text-center hover:no-underline my-0 text-gray-600 hover:bg-slate-100 mx-0'
    >
      <FontAwesomeIcon icon={faBell} />
      {hasNotifications && (
        <span className='absolute top-1 right-1 flex h-2 w-2'>
          <span className='animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75'></span>
          <span className='relative inline-flex rounded-full h-2 w-2 bg-red-500'></span>
        </span>
      )}
    </Button>
  );
};

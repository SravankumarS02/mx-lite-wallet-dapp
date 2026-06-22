import { useEffect, useRef, useState } from 'react';
import { Loader } from 'components/Loader';
import { refreshAccount, useGetAccountInfo } from 'lib/sdkDapp';
import {
  useGetFaucetSettingsQuery,
  useRequestFundsMutation
} from 'redux/endpoints';
import { FaucetError } from '../FaucetError';
import { FaucetScreen } from '../FaucetScreen';
import { FaucetSuccess } from '../FaucetSuccess';

export const FaucetContent = () => {
  const ref = useRef(null);
  const [getFunds, { isLoading, isSuccess }] = useRequestFundsMutation();
  const [fundsReceived, setFundsReceived] = useState(false);
  const [requestFailed, setRequestFailed] = useState('');
  const { websocketEvent } = useGetAccountInfo();
  const { data: settings, error: settingsError } = useGetFaucetSettingsQuery();

  useEffect(() => {
    if (isSuccess && fundsReceived) {
      refreshAccount();
    }
  }, [isSuccess, fundsReceived, websocketEvent]);

  const handleRequestClick = async (captcha: string) => {
    setRequestFailed('');

    const response = await getFunds(captcha);

    if ('error' in response) {
      setRequestFailed(
        (response.error as any).data.message ||
          'The faucet is available once every 24 hours.'
      );

      return;
    }

    if (ref.current !== null && 'data' in response) {
      setFundsReceived(true);
    }
  };

  if (settingsError) {
    return <FaucetError message='Faucet not available. Try again later.' />;
  }

  if (!settings?.token) {
    return <Loader />;
  }

  if (requestFailed) {
    return <FaucetError message={requestFailed} />;
  }

  const showFaucetScreen = !fundsReceived && !isSuccess;

  return (
    <div ref={ref} className='flex flex-col flex-grow'>
      {showFaucetScreen ? (
        <FaucetScreen
          settings={settings}
          onRequestClick={handleRequestClick}
          isLoading={isLoading}
        />
      ) : (
        <FaucetSuccess token={settings.token} />
      )}
    </div>
  );
};

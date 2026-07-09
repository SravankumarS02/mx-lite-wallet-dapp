import { useSelector } from 'react-redux';
import { sharedNetworks } from 'config/sharedNetworks';
import { networkSelector } from 'redux/selectors';
import { NetworkType } from 'types';

export function useHasWebsocketUrl() {
  const { activeNetwork } = useSelector(networkSelector);
  const networkConfig = sharedNetworks.find((n) => n.id === activeNetwork.id);
  const websocketUrl =
    (activeNetwork as NetworkType)?.websocketUrl || networkConfig?.websocketUrl;

  return Boolean(websocketUrl);
}

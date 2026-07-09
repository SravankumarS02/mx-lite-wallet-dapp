import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { io } from 'socket.io-client';
import {
  websocketConnection,
  WebsocketConnectionStatusEnum
} from 'config/websocket';
import { sharedNetworks } from 'config/sharedNetworks';
import { networkSelector } from 'redux/selectors';
import { NetworkType } from 'types';

export function useInitWebsocket() {
  const { activeNetwork } = useSelector(networkSelector);
  const networkConfig = sharedNetworks.find((n) => n.id === activeNetwork.id);
  const websocketUrl =
    (activeNetwork as NetworkType)?.websocketUrl || networkConfig?.websocketUrl;

  useEffect(() => {
    if (!websocketUrl) return;

    if (
      websocketConnection.status === WebsocketConnectionStatusEnum.PENDING ||
      !websocketConnection.instance
    ) {
      websocketConnection.instance = io(websocketUrl, {
        reconnectionAttempts: 3,
        timeout: 5000,
        transports: ['websocket']
      });

      websocketConnection.instance.on('connect', () => {
        websocketConnection.status = WebsocketConnectionStatusEnum.COMPLETED;
        console.log('Websocket connected to:', websocketUrl);
      });

      websocketConnection.instance.on('disconnect', () => {
        websocketConnection.status = WebsocketConnectionStatusEnum.FAILED;
        console.log('Websocket disconnected');
      });
    }

    return () => {
      // We don't disconnect on unmount if it's a global singleton
    };
  }, [websocketUrl]);
}

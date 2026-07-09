import { io, Socket } from 'socket.io-client';

export enum WebsocketConnectionStatusEnum {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED'
}

class WebsocketConnection {
  instance: Socket | null = null;
  status: WebsocketConnectionStatusEnum = WebsocketConnectionStatusEnum.PENDING;
}

export const websocketConnection = new WebsocketConnection();
export const websocketSubscriptions = new Set<string>();
export const websocketActiveSubscriptions = new Set<string>();
export const websocketPendingSubscriptions = new Set<string>();

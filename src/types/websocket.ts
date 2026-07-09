export enum WebsocketEventsEnum {
  transactionUpdate = 'transactionUpdate',
  statsUpdate = 'statsUpdate',
  customTransactionUpdate = 'customTransactionUpdate',
  customTransferUpdate = 'customTransferUpdate',
  customEventUpdate = 'customEventUpdate'
}

export enum WebsocketSubcriptionsEnum {
  subscribeTransactions = 'subscribeTransactions',
  subscribeStats = 'subscribeStats',
  subscribeCustomTransactions = 'subscribeCustomTransactions',
  subscribeCustomTransfers = 'subscribeCustomTransfers'
}

import { EnvironmentsEnum } from 'lib/sdkDapp';
import { NetworkType } from 'types/network';
import { sharedNetworks } from './sharedNetworks';

export * from './sharedConfig';

export const networks: NetworkType[] = [
  ...sharedNetworks,
  {
    default: true,
    id: EnvironmentsEnum.devnet,
    name: 'Gateway',
    apiAddress: '',
    gatewayUrl: 'https://traditions-import-charlotte-log.trycloudflare.com',
    extrasApi: 'http://localhost:3000',
    sampleAuthenticatedDomains: [''],
    sovereignContractAddress: '',
    walletAddress: 'https://devnet-wallet.dharitri.org',
    WEGLDid: ''
  }
];

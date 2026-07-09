import { EnvironmentsEnum } from 'lib/sdkDapp';
import { NetworkType } from 'types';

export const sharedNetworks: NetworkType[] = [
  {
    default: false,
    id: EnvironmentsEnum.devnet,
    name: 'Devnet',
    apiAddress: 'http://localhost:3001',
    gatewayUrl: '',
    extrasApi: 'http://localhost:3000',
    sampleAuthenticatedDomains: ['http://localhost:3001'],
    sovereignContractAddress: '',
    walletAddress: 'https://devnet-wallet.dharitri.org',
    websocketUrl: 'http://localhost:6002',
    faucet: true,
    hasSovereignTransfer: true
  },
  {
    default: false,
    id: EnvironmentsEnum.mainnet,
    name: 'Mainnet',
    apiAddress: 'https://api.multiversx.com',
    gatewayUrl: '',
    extrasApi: 'https://extras-api.multiversx.com',
    sampleAuthenticatedDomains: ['https://api.multiversx.com'],
    sovereignContractAddress: '',
    walletAddress: 'https://wallet.multiversx.com',
    hasSovereignTransfer: true
  },
  {
    default: false,
    id: EnvironmentsEnum.testnet,
    name: 'Testnet',
    apiAddress: 'https://testnet-api.multiversx.com',
    gatewayUrl: '',
    extrasApi: 'https://testnet-extras-api.multiversx.com',
    sampleAuthenticatedDomains: ['https://testnet-api.multiversx.com'],
    sovereignContractAddress: '',
    walletAddress: 'https://testnet-wallet.multiversx.com',
    hasSovereignTransfer: true
  },
  {
    default: false,
    id: 'sovereign',
    name: 'Sovereign',
    apiAddress: 'https://localhost:3002',
    gatewayUrl: '',
    extrasApi: 'https://localhost:3001',
    sampleAuthenticatedDomains: ['https://localhost:3002'],
    sovereignContractAddress: '',
    walletAddress: 'https://localhost:3000',
    WEGLDid: 'WEGLD-bd4d79',
    hrp: 'erd',
    faucet: true,
    hasRegisterToken: true,
    hasSovereignTransfer: true
  }
];

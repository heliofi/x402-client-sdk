import type { NetworkName } from './types';
import { UnsupportedNetworkError } from './errors';

export interface EvmNetworkInfo {
  type: 'evm';
  caip2: string;
  chainId: number;
}

export interface SolanaNetworkInfo {
  type: 'solana';
  caip2: string;
  defaultRpcUrl: string;
}

export type NetworkInfo = EvmNetworkInfo | SolanaNetworkInfo;

const NETWORKS: Record<NetworkName, NetworkInfo> = {
  // EVM Mainnet
  base: { type: 'evm', caip2: 'eip155:8453', chainId: 8453 },
  ethereum: { type: 'evm', caip2: 'eip155:1', chainId: 1 },
  polygon: { type: 'evm', caip2: 'eip155:137', chainId: 137 },
  arbitrum: { type: 'evm', caip2: 'eip155:42161', chainId: 42161 },
  bsc: { type: 'evm', caip2: 'eip155:56', chainId: 56 },

  // EVM Testnet
  'base-sepolia': { type: 'evm', caip2: 'eip155:84532', chainId: 84532 },
  'ethereum-sepolia': {
    type: 'evm',
    caip2: 'eip155:11155111',
    chainId: 11155111,
  },

  // Solana
  solana: {
    type: 'solana',
    caip2: 'solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp',
    defaultRpcUrl: 'https://api.mainnet-beta.solana.com',
  },
  'solana-devnet': {
    type: 'solana',
    caip2: 'solana:EtWTRABZaYq6iMfeYKouRu166VU2xqa1',
    defaultRpcUrl: 'https://api.devnet.solana.com',
  },
};

/**
 * Resolve a friendly network name to its metadata.
 * Throws UnsupportedNetworkError for unknown names.
 */
export function resolveNetwork(name: string): NetworkInfo {
  const info = NETWORKS[name as NetworkName];
  if (!info) {
    throw new UnsupportedNetworkError(name);
  }
  return info;
}

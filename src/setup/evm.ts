import { privateKeyToAccount } from 'viem/accounts';
import { createPublicClient, http, type Chain } from 'viem';
import {
  base,
  baseSepolia,
  mainnet,
  sepolia,
  polygon,
  arbitrum,
  bsc,
} from 'viem/chains';
import { x402Client } from '@x402/core/client';
import { toClientEvmSigner, ExactEvmScheme } from '@x402/evm';
import { wrapFetchWithPayment } from '@x402/fetch';
import type { EvmClientConfig, SetupResult } from '../types';
import type { EvmNetworkInfo } from '../networks';
import { InvalidKeyError } from '../errors';

const CHAIN_ID_TO_VIEM: Record<number, Chain> = {
  8453: base,
  84532: baseSepolia,
  1: mainnet,
  11155111: sepolia,
  137: polygon,
  42161: arbitrum,
  56: bsc,
};

export async function setupEvm(
  config: EvmClientConfig,
  networkInfo: EvmNetworkInfo,
): Promise<SetupResult> {
  const key = config.privateKey.startsWith('0x')
    ? config.privateKey
    : `0x${config.privateKey}`;

  let account;
  try {
    account = privateKeyToAccount(key as `0x${string}`);
  } catch (err) {
    throw new InvalidKeyError(
      'evm',
      err instanceof Error ? err.message : String(err),
    );
  }

  const viemChain = CHAIN_ID_TO_VIEM[networkInfo.chainId];
  if (!viemChain) {
    throw new Error(`No viem chain mapping for chainId ${networkInfo.chainId}`);
  }

  const transport = config.rpcUrl ? http(config.rpcUrl) : http();
  const publicClient = createPublicClient({ chain: viemChain, transport });

  const signer = toClientEvmSigner(account, publicClient);
  const scheme = new ExactEvmScheme(signer);

  const client = new x402Client();
  client.register(networkInfo.caip2 as `${string}:${string}`, scheme);

  return {
    x402Fetch: wrapFetchWithPayment(fetch, client),
    walletAddress: account.address,
    extraHeaders: {},
  };
}

import { base58 } from '@scure/base';
import { createKeyPairSignerFromBytes } from '@solana/kit';
import { x402Client } from '@x402/core/client';
import { toClientSvmSigner } from '@x402/svm';
import { registerExactSvmScheme } from '@x402/svm/exact/client';
import { wrapFetchWithPayment } from '@x402/fetch';
import type { SolanaClientConfig, SetupResult } from '../types';
import type { SolanaNetworkInfo } from '../networks';
import { InvalidKeyError } from '../errors';

export async function setupSolana(
  config: SolanaClientConfig,
  _networkInfo: SolanaNetworkInfo,
): Promise<SetupResult> {
  let keypairBytes: Uint8Array;
  try {
    keypairBytes = base58.decode(config.privateKey);
  } catch (err) {
    throw new InvalidKeyError(
      'solana',
      `Failed to decode base58 key: ${err instanceof Error ? err.message : String(err)}`,
    );
  }

  if (keypairBytes.length !== 64) {
    throw new InvalidKeyError(
      'solana',
      `Expected 64-byte keypair, got ${keypairBytes.length} bytes`,
    );
  }

  const keypair = await createKeyPairSignerFromBytes(keypairBytes);
  const signer = toClientSvmSigner(keypair);

  const client = new x402Client();
  registerExactSvmScheme(client, { signer });

  return {
    x402Fetch: wrapFetchWithPayment(fetch, client),
    walletAddress: keypair.address,
    extraHeaders: { 'x-solana-wallet': keypair.address },
  };
}

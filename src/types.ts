/** Chain family identifier. */
export type ChainFamily = 'evm' | 'solana';

/** Friendly EVM network names. */
export type EvmNetworkName =
  | 'base'
  | 'base-sepolia'
  | 'ethereum'
  | 'ethereum-sepolia'
  | 'polygon'
  | 'arbitrum'
  | 'bsc';

/** Friendly Solana network names. */
export type SolanaNetworkName = 'solana' | 'solana-devnet';

/** All supported friendly network names. */
export type NetworkName = EvmNetworkName | SolanaNetworkName;

/** Configuration for an EVM-based client. */
export interface EvmClientConfig {
  chain: 'evm';
  /** Hex-encoded private key (with or without 0x prefix). */
  privateKey: string;
  /** Friendly network name (e.g. 'base', 'base-sepolia', 'polygon'). */
  network: EvmNetworkName;
  /** Helio backend URL. Defaults to 'https://api.hel.io'. */
  backendUrl?: string;
  /** Custom RPC URL. Uses public default if omitted. */
  rpcUrl?: string;
}

/** Configuration for a Solana-based client. */
export interface SolanaClientConfig {
  chain: 'solana';
  /** Base58-encoded 64-byte keypair. */
  privateKey: string;
  /** Friendly network name ('solana' or 'solana-devnet'). */
  network: SolanaNetworkName;
  /** Helio backend URL. Defaults to 'https://api.hel.io'. */
  backendUrl?: string;
  /** Custom RPC URL. Uses public default if omitted. */
  rpcUrl?: string;
}

/** Client configuration — discriminated union on `chain`. */
export type HelioPayClientConfig = EvmClientConfig | SolanaClientConfig;

/** Options for a single payment request. */
export interface PayOptions {
  /** The Helio paylink ID to pay. */
  paylinkId: string;
  /** Optional customer details required by the paylink (email, phoneNumber, etc.). */
  customerDetails?: Record<string, string>;
}

/** Successful payment result. */
export interface PayResult {
  status: 'confirmed';
  /** Wallet address of the payer. */
  payer: string;
  /** The paylink ID that was paid. */
  paylinkId: string;
  /** ISO-8601 timestamp of the payment. */
  timestamp: string;
  /** On-chain settlement proof (from PAYMENT-RESPONSE header). */
  settlement: SettlementProof | null;
  /** Raw response body from the server. */
  raw: Record<string, unknown>;
}

/** Settlement proof decoded from the PAYMENT-RESPONSE header. */
export interface SettlementProof {
  success: boolean;
  /** On-chain transaction hash or signature. */
  transaction: string;
  /** CAIP-2 network identifier. */
  network: string;
  /** Confirmed payer address. */
  payer?: string;
}

/** Internal setup result returned by chain-specific setup functions. */
export interface SetupResult {
  x402Fetch: (
    input: RequestInfo | URL,
    init?: RequestInit,
  ) => Promise<Response>;
  walletAddress: string;
  extraHeaders: Record<string, string>;
}

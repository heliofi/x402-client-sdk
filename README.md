# @heliofi/x402-client

TypeScript SDK for making [Helio](https://hel.io) paylink payments using the [x402 payment protocol](https://x402.org).

## Installation

```bash
npm install @heliofi/x402-client
```

No additional dependencies needed — all x402, viem, and Solana packages are included.

## Quick Start

### EVM (Base, Ethereum, Polygon, Arbitrum, BSC)

```typescript
import { HelioPayClient } from '@heliofi/x402-client';

const client = new HelioPayClient({
  chain: 'evm',
  privateKey: '0x...', // hex private key
  network: 'base-sepolia', // or 'base', 'ethereum', 'polygon', etc.
});

const result = await client.pay({
  paylinkId: '69b00fad1451933957ef3ca3',
  customerDetails: { email: 'user@example.com' }, // if required by paylink
});

console.log(result.status); // 'confirmed'
console.log(result.payer); // wallet address
console.log(result.settlement?.transaction); // on-chain TX hash
```

### Solana

```typescript
import { HelioPayClient } from '@heliofi/x402-client';

const client = new HelioPayClient({
  chain: 'solana',
  privateKey: '...', // base58-encoded 64-byte keypair
  network: 'solana-devnet', // or 'solana' for mainnet
});

const result = await client.pay({
  paylinkId: '69b00fad1451933957ef3ca3',
});
```

### Get Wallet Address

```typescript
const client = new HelioPayClient({ chain: 'evm', privateKey: '0x...', network: 'base' });

// Option 1: explicit init
await client.init();
console.log(client.walletAddress);

// Option 2: available after first pay()
const result = await client.pay({ paylinkId: '...' });
console.log(client.walletAddress);
```

## Supported Networks

| Name | Chain | CAIP-2 | Type |
|------|-------|--------|------|
| `base` | Base | eip155:8453 | Mainnet |
| `base-sepolia` | Base Sepolia | eip155:84532 | Testnet |
| `ethereum` | Ethereum | eip155:1 | Mainnet |
| `ethereum-sepolia` | Ethereum Sepolia | eip155:11155111 | Testnet |
| `polygon` | Polygon | eip155:137 | Mainnet |
| `arbitrum` | Arbitrum One | eip155:42161 | Mainnet |
| `bsc` | BNB Smart Chain | eip155:56 | Mainnet |
| `solana` | Solana | solana:5eykt4... | Mainnet |
| `solana-devnet` | Solana Devnet | solana:EtWTRA... | Testnet |

## API Reference

### `HelioPayClient`

```typescript
new HelioPayClient(config: HelioPayClientConfig)
```

**Config (EVM):**
| Field | Type | Required | Default |
|-------|------|----------|---------|
| `chain` | `'evm'` | Yes | — |
| `privateKey` | `string` | Yes | — |
| `network` | `EvmNetworkName` | Yes | — |
| `backendUrl` | `string` | No | `'https://api.hel.io'` |
| `rpcUrl` | `string` | No | Public RPC |

**Config (Solana):**
| Field | Type | Required | Default |
|-------|------|----------|---------|
| `chain` | `'solana'` | Yes | — |
| `privateKey` | `string` | Yes | — |
| `network` | `SolanaNetworkName` | Yes | — |
| `backendUrl` | `string` | No | `'https://api.hel.io'` |
| `rpcUrl` | `string` | No | Public RPC |

### Methods

#### `client.init(): Promise<void>`

Explicitly initialize the client. Called automatically by `pay()` if not called manually. Call this if you need `walletAddress` before making a payment.

#### `client.pay(options: PayOptions): Promise<PayResult>`

Execute a payment against a Helio paylink.

**PayOptions:**
| Field | Type | Required |
|-------|------|----------|
| `paylinkId` | `string` | Yes |
| `customerDetails` | `Record<string, string>` | No |

**PayResult:**
| Field | Type | Description |
|-------|------|-------------|
| `status` | `'confirmed'` | Payment status |
| `payer` | `string` | Payer wallet address |
| `paylinkId` | `string` | Paylink that was paid |
| `timestamp` | `string` | ISO-8601 timestamp |
| `settlement` | `SettlementProof \| null` | On-chain proof |
| `raw` | `object` | Full server response |

### Properties

- `client.walletAddress: string` — Derived wallet address (available after `init()`)
- `client.network: string` — CAIP-2 network identifier

## Error Handling

```typescript
import { PaymentFailedError, UnsupportedNetworkError, InvalidKeyError } from '@heliofi/x402-client';

try {
  await client.pay({ paylinkId: '...' });
} catch (err) {
  if (err instanceof PaymentFailedError) {
    console.error(`Payment failed (${err.statusCode}): ${err.responseBody}`);
  }
  if (err instanceof InvalidKeyError) {
    console.error(`Bad key: ${err.message}`);
  }
}
```

## Supported Tokens

- **USDC** (all chains)
- **EURC** (EVM chains only)

## License

MIT

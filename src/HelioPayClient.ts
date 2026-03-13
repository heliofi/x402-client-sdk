import { resolveNetwork, type NetworkInfo } from './networks';
import { PaymentFailedError } from './errors';
import type {
  HelioPayClientConfig,
  PayOptions,
  PayResult,
  SetupResult,
  SettlementProof,
} from './types';

const DEFAULT_BACKEND_URL = 'https://api.hel.io';

export class HelioPayClient {
  private readonly config: HelioPayClientConfig;
  private readonly networkInfo: NetworkInfo;
  private readonly backendUrl: string;

  private setupResult: SetupResult | null = null;
  private initPromise: Promise<void> | null = null;

  constructor(config: HelioPayClientConfig) {
    this.config = config;
    this.networkInfo = resolveNetwork(config.network);
    this.backendUrl = (config.backendUrl ?? DEFAULT_BACKEND_URL).replace(
      /\/$/,
      '',
    );
  }

  /**
   * Explicitly initialize the client (creates signer, x402 client, wrapped fetch).
   * Called automatically by `pay()` if not called manually.
   * Call this early if you need `walletAddress` before making a payment.
   */
  async init(): Promise<void> {
    if (this.setupResult) return;
    if (this.initPromise) return this.initPromise;

    this.initPromise = this.doInit();
    return this.initPromise;
  }

  /** The wallet address derived from the private key. Available after `init()` or first `pay()`. */
  get walletAddress(): string {
    if (!this.setupResult) {
      throw new Error(
        'Client not initialized. Call init() or pay() first.',
      );
    }
    return this.setupResult.walletAddress;
  }

  /** The CAIP-2 network identifier (e.g. "eip155:8453"). */
  get network(): string {
    return this.networkInfo.caip2;
  }

  /** Execute a payment against a Helio paylink. */
  async pay(options: PayOptions): Promise<PayResult> {
    await this.init();
    const setup = this.setupResult!;

    const url = `${this.backendUrl}/v1/x402/pay/${options.paylinkId}`;
    const hasCustomerDetails =
      options.customerDetails &&
      Object.keys(options.customerDetails).length > 0;

    const headers: Record<string, string> = {
      ...setup.extraHeaders,
      ...(hasCustomerDetails ? { 'Content-Type': 'application/json' } : {}),
    };

    const body = hasCustomerDetails
      ? JSON.stringify({ customerDetails: options.customerDetails })
      : undefined;

    const response = await setup.x402Fetch(url, {
      method: 'POST',
      headers,
      body,
    });

    if (!response.ok) {
      const responseBody = await response.text();
      throw new PaymentFailedError(response.status, responseBody);
    }

    const data = await response.json();
    const settlement = this.parseSettlement(response);

    return {
      status: data.status ?? 'confirmed',
      payer: data.payer ?? setup.walletAddress,
      paylinkId: data.paylinkId ?? options.paylinkId,
      timestamp: data.timestamp ?? new Date().toISOString(),
      settlement,
      raw: data,
    };
  }

  private async doInit(): Promise<void> {
    if (this.config.chain === 'evm') {
      const { setupEvm } = await import('./setup/evm');
      this.setupResult = await setupEvm(
        this.config,
        this.networkInfo as import('./networks').EvmNetworkInfo,
      );
    } else {
      const { setupSolana } = await import('./setup/svm');
      this.setupResult = await setupSolana(
        this.config,
        this.networkInfo as import('./networks').SolanaNetworkInfo,
      );
    }
  }

  private parseSettlement(response: Response): SettlementProof | null {
    const header = response.headers.get('PAYMENT-RESPONSE');
    if (!header) return null;

    try {
      const decoded = JSON.parse(
        typeof atob === 'function'
          ? atob(header)
          : Buffer.from(header, 'base64').toString('utf-8'),
      );
      return {
        success: decoded.success ?? false,
        transaction: decoded.transaction ?? '',
        network: decoded.network ?? '',
        payer: decoded.payer,
      };
    } catch {
      return null;
    }
  }
}

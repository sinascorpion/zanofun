import { ZanoWallet, ZanoWebError } from "zano_web3/web";

export interface ConnectedWallet {
  address: string;
  alias?: string;
}

export async function connectZanoCompanion(): Promise<{
  wallet?: ConnectedWallet;
  error?: string;
  notInstalled?: boolean;
}> {
  try {
    const zanoWallet = new ZanoWallet();
    const res = await zanoWallet.getWallet();
    const anyRes = res as unknown as Record<string, unknown> | null | undefined;
    const data =
      (anyRes?.data as Record<string, unknown> | undefined) ||
      (anyRes?.result as Record<string, unknown> | undefined) ||
      anyRes;

    if (data && typeof data.address === "string" && data.address.length > 0) {
      return {
        wallet: {
          address: data.address,
          alias: data.alias ? String(data.alias) : undefined,
        },
      };
    }

    return { error: "Connection rejected or no wallet data returned." };
  } catch (err) {
    if (err instanceof ZanoWebError && err.code === "ZANO_WALLET_NOT_AVAILABLE") {
      return {
        notInstalled: true,
        error: "Zano Companion browser extension is not installed.",
      };
    }
    return {
      error: err instanceof Error ? err.message : "Failed to connect to Zano Companion.",
    };
  }
}

export async function deployConfidentialAsset(params: {
  fullName: string;
  ticker: string;
  supply: number;
  decimals: number;
  metaInfo: string;
}): Promise<{
  txHash?: string;
  assetId?: string;
  error?: string;
}> {
  try {
    const zanoWallet = new ZanoWallet();
    const walletRes = await zanoWallet.getWallet();
    const anyWallet = walletRes as unknown as Record<string, unknown> | null | undefined;
    const walletData =
      (anyWallet?.data as Record<string, unknown> | undefined) ||
      (anyWallet?.result as Record<string, unknown> | undefined) ||
      anyWallet;

    const destinationAddress =
      walletData && typeof walletData.address === "string" ? walletData.address : "";

    const walletAny = zanoWallet as unknown as {
      deployAsset?: (args: Record<string, unknown>) => Promise<Record<string, unknown>>;
    };

    if (typeof walletAny.deployAsset === "function") {
      const res = await walletAny.deployAsset({
        asset_descriptor: {
          full_name: params.fullName,
          ticker: params.ticker,
          total_max_supply: params.supply,
          current_supply: params.supply,
          decimal_point: params.decimals,
          meta_info: params.metaInfo,
          hidden_supply: false,
        },
        destinations: destinationAddress
          ? [{ address: destinationAddress, amount: params.supply }]
          : [],
      });

      const data =
        (res?.data as Record<string, unknown> | undefined) ||
        (res?.result as Record<string, unknown> | undefined) ||
        res;

      const txHash =
        (data?.tx_id as string | undefined) ||
        (data?.tx_hash as string | undefined) ||
        (data?.txHash as string | undefined);
      const assetId =
        (data?.new_asset_id as string | undefined) || (data?.asset_id as string | undefined);

      if (txHash || assetId) {
        return {
          txHash: txHash ? String(txHash) : undefined,
          assetId: assetId ? String(assetId) : undefined,
        };
      }
    }

    // Fallback: open Zano Wallet via zano: URI and copy deploy_asset payload
    const payload = JSON.stringify(
      {
        jsonrpc: "2.0",
        id: "0",
        method: "deploy_asset",
        params: {
          asset_descriptor: {
            full_name: params.fullName,
            ticker: params.ticker,
            total_max_supply: params.supply,
            current_supply: params.supply,
            decimal_point: params.decimals,
            meta_info: params.metaInfo,
            hidden_supply: false,
          },
          destinations: destinationAddress
            ? [{ address: destinationAddress, amount: params.supply }]
            : [],
        },
      },
      null,
      2
    );

    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(payload).catch(() => {});
    }
    if (typeof window !== "undefined") {
      window.location.href = destinationAddress ? `zano:${destinationAddress}` : "zano:";
    }

    return {
      txHash: "Opened Zano Wallet & copied deploy_asset config to clipboard",
    };
  } catch (err) {
    if (err instanceof ZanoWebError && err.code === "ZANO_WALLET_NOT_AVAILABLE") {
      return { error: "Zano Companion browser extension is not installed." };
    }
    return {
      error: err instanceof Error ? err.message : "Asset deployment failed or was rejected.",
    };
  }
}

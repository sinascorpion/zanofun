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
  const formattedFields = [
    `Ticker: ${params.ticker}`,
    `Full name: ${params.fullName}`,
    `Total Max Supply: ${params.supply}`,
    `Current Supply: ${params.supply}`,
    `Decimal Point: ${params.decimals}`,
    `Meta info: ${params.metaInfo}`,
  ].join("\n");

  if (typeof navigator !== "undefined" && navigator.clipboard) {
    await navigator.clipboard.writeText(formattedFields).catch(() => {});
  }

  return {
    txHash: formattedFields,
  };
}

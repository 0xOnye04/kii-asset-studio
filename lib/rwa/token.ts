import { DeliverTxResponse } from '@cosmjs/stargate';
import { Coin } from '@cosmjs/launchpad';

import { RwaClient } from './client';
import {
  CW20InstantiateMsg,
  CW20ExecuteMsg,
  CW20QueryMsg,
  BalanceResponse,
  TokenInfoResponse,
  AllowanceResponse,
  InitialBalance,
  TokenInfo,
  TokenRegistries,
} from './types';

export class TokenModule {
  constructor(
    private rwaClient: RwaClient,
  ) {}

  // Deploy a new CW20Base token
  public async deployToken({
    from,
    codeId,
    tokenInfo,
    registries,
    label,
    gasLimit,
    funds,
  }: {
    from: string;
    codeId: number;
    tokenInfo: TokenInfo;
    registries: TokenRegistries;
    label: string;
    gasLimit: number;
    funds?: Coin[];
  }): Promise<DeliverTxResponse> {
    const initMsg: CW20InstantiateMsg = {
      token_info: tokenInfo,
      registeries: registries, // match contract typo
    };

    return this.rwaClient.instantiate(
      from,
      codeId,
      initMsg,
      label,
      gasLimit,
      funds
    );
  }

  // Query token balance
  public async queryBalance({
    tokenAddress,
    address,
  }: {
    tokenAddress: string;
    address: string;
  }): Promise<BalanceResponse> {
    const queryMsg: CW20QueryMsg = {
      balance: { address },
    };

    return this.rwaClient.query<BalanceResponse>(tokenAddress, queryMsg);
  }

  // Query token info (name, symbol, total supply, etc.)
  public async queryTokenInfo({
    tokenAddress,
  }: {
    tokenAddress: string;
  }): Promise<TokenInfoResponse> {
    const queryMsg: CW20QueryMsg = {
      token_info: {},
    };

    return this.rwaClient.query<TokenInfoResponse>(tokenAddress, queryMsg);
  }

  // Query allowance
  public async queryAllowance({
    tokenAddress,
    owner,
    spender,
  }: {
    tokenAddress: string;
    owner: string;
    spender: string;
  }): Promise<AllowanceResponse> {
    const queryMsg: CW20QueryMsg = {
      allowance: { owner, spender },
    };

    return this.rwaClient.query<AllowanceResponse>(tokenAddress, queryMsg);
  }

  // Transfer tokens
  public async transfer({
    from,
    tokenAddress,
    recipient,
    amount,
    gasLimit,
  }: {
    from: string;
    tokenAddress: string;
    recipient: string;
    amount: string;
    gasLimit: number;
  }): Promise<DeliverTxResponse> {
    const executeMsg: CW20ExecuteMsg = {
      transfer: { recipient, amount },
    };

    return this.rwaClient.execute(from, executeMsg, tokenAddress, [], gasLimit);
  }

  // Burn tokens
  public async burn({
    from,
    tokenAddress,
    amount,
    gasLimit,
  }: {
    from: string;
    tokenAddress: string;
    amount: string;
    gasLimit: number;
  }): Promise<DeliverTxResponse> {
    const executeMsg: CW20ExecuteMsg = {
      burn: { amount },
    };

    return this.rwaClient.execute(from, executeMsg, tokenAddress, [], gasLimit);
  }

  // Mint tokens
  public async mint({
    from,
    tokenAddress,
    recipient,
    amount,
    gasLimit,
  }: {
    from: string;
    tokenAddress: string;
    recipient: string;
    amount: string;
    gasLimit: number;
  }): Promise<DeliverTxResponse> {
    const executeMsg: CW20ExecuteMsg = {
      mint: { recipient, amount },
    };

    return this.rwaClient.execute(from, executeMsg, tokenAddress, [], gasLimit);
  }
}

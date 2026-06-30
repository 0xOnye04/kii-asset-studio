import { CosmWasmClient, JsonObject } from '@cosmjs/cosmwasm-stargate';
import { toUtf8 } from '@cosmjs/encoding';
import { Coin } from '@cosmjs/launchpad';
import { OfflineSigner, Registry } from '@cosmjs/proto-signing';
import { DeliverTxResponse, SigningStargateClient } from '@cosmjs/stargate';
import { defaultRegistryTypes } from '@cosmjs/stargate';
import { MsgExecuteContract, MsgInstantiateContract } from 'cosmjs-types/cosmwasm/wasm/v1/tx';
import { ethsecpAccountParser, signWithEthsecpSigner } from '../utils/ethsecp';

const myRegistry = new Registry(defaultRegistryTypes);
myRegistry.register('/cosmwasm.wasm.v1.MsgExecuteContract', MsgExecuteContract);
myRegistry.register('/cosmwasm.wasm.v1.MsgInstantiateContract', MsgInstantiateContract);

export class RwaClient {
  private rpcClient: SigningStargateClient;
  private queryClient: CosmWasmClient;
  private chainId: string;
  private denom: string;
  private gasPrice: string;
  private signer: OfflineSigner;

  private constructor(
    rpcClient: SigningStargateClient,
    queryClient: CosmWasmClient,
    chainId: string,
    denom: string,
    gasPrice: string,
    signer: OfflineSigner
  ) {
    this.rpcClient = rpcClient;
    this.queryClient = queryClient;
    this.chainId = chainId;
    this.denom = denom;
    this.gasPrice = gasPrice;
    this.signer = signer;
  }

  public static async new(
    rpcUrl: string,
    chainId: string,
    denom: string,
    gasPrice: string,
    signer: OfflineSigner
  ): Promise<RwaClient> {
    const rpcClient = await SigningStargateClient.connectWithSigner(
      rpcUrl,
      signer,
      {
        registry: myRegistry,
        accountParser: ethsecpAccountParser,
      }
    );

    const queryClient = await CosmWasmClient.connect(rpcUrl);

    return new RwaClient(rpcClient, queryClient, chainId, denom, gasPrice, signer);
  }

  public async execute<T>(
    fromAddress: string,
    msg: T,
    contractAddress: string,
    funds: Coin[],
    gasLimit: number
  ): Promise<DeliverTxResponse> {
    const executeContractMsg: MsgExecuteContract = {
      sender: fromAddress,
      contract: contractAddress,
      msg: toUtf8(JSON.stringify(msg)),
      funds: funds,
    };

    const msgAny = {
      typeUrl: '/cosmwasm.wasm.v1.MsgExecuteContract',
      value: executeContractMsg,
    };

    const txBytes = await signWithEthsecpSigner(
      this.rpcClient,
      this.signer as any,
      this.chainId,
      fromAddress,
      [msgAny],
      'Execute Contract',
      parseFloat(this.gasPrice),
      gasLimit,
      this.denom
    );

    const result = await this.rpcClient.broadcastTx(txBytes);
    return result;
  }

  public async instantiate<T>(
    fromAddress: string,
    codeId: number,
    msg: T,
    label: string,
    gasLimit: number,
    funds?: Coin[]
  ): Promise<DeliverTxResponse> {
    const instantiateContractMsg: MsgInstantiateContract = {
      sender: fromAddress,
      admin: fromAddress,
      codeId: BigInt(codeId),
      label,
      msg: toUtf8(JSON.stringify(msg)),
      funds: funds || [],
    };

    const msgAny = {
      typeUrl: '/cosmwasm.wasm.v1.MsgInstantiateContract',
      value: instantiateContractMsg,
    };

    const txBytes = await signWithEthsecpSigner(
      this.rpcClient,
      this.signer as any,
      this.chainId,
      fromAddress,
      [msgAny],
      'Instantiate Contract',
      parseFloat(this.gasPrice),
      gasLimit,
      this.denom
    );

    const result = await this.rpcClient.broadcastTx(txBytes);
    return result;
  }

  public async query<T>(
    contractAddress: string,
    queryMsg: JsonObject
  ): Promise<T> {
    return await this.queryClient.queryContractSmart(contractAddress, queryMsg);
  }

  public getChainId(): string {
    return this.chainId;
  }

  public getRpcClient(): SigningStargateClient {
    return this.rpcClient;
  }
}

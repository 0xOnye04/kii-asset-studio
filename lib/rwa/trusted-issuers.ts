import { RwaClient } from './client';
import { TrustedIssuersExecuteMsg, TrustedIssuersQueryMsg } from './types';

export interface IsTrustedIssuerResponse {
  is_trusted_issuer: boolean;
}

export interface GetIssuerClaimTopicsResponse {
  claim_topics: string[];
}

export class TrustedIssuersModule {
  constructor(
    private rwaClient: RwaClient,
    private trustedIssuersAddress: string,
  ) {}

  public async addTrustedIssuer({
    from,
    issuer,
    claimTopics,
    gasLimit,
  }: {
    from: string;
    issuer: string;
    claimTopics: string[];
    gasLimit: number;
  }) {
    const msg: TrustedIssuersExecuteMsg = {
      add_trusted_issuer: { issuer, claim_topics: claimTopics },
    };
    return this.rwaClient.execute(from, msg, this.trustedIssuersAddress, [], gasLimit);
  }

  public async updateIssuerClaimTopics({
    from,
    issuer,
    claimTopics,
    gasLimit,
  }: {
    from: string;
    issuer: string;
    claimTopics: string[];
    gasLimit: number;
  }) {
    const msg: TrustedIssuersExecuteMsg = {
      update_issuer_claim_topics: { issuer, claim_topics: claimTopics },
    };
    return this.rwaClient.execute(from, msg, this.trustedIssuersAddress, [], gasLimit);
  }

  public async removeTrustedIssuer({
    from,
    issuer,
    gasLimit,
  }: {
    from: string;
    issuer: string;
    gasLimit: number;
  }) {
    const msg: TrustedIssuersExecuteMsg = {
      remove_trusted_issuer: { issuer },
    };
    return this.rwaClient.execute(from, msg, this.trustedIssuersAddress, [], gasLimit);
  }

  public async isTrustedIssuer({
    issuer,
  }: {
    issuer: string;
  }): Promise<IsTrustedIssuerResponse> {
    const queryMsg: TrustedIssuersQueryMsg = {
      is_trusted_issuer: { issuer },
    };
    return this.rwaClient.query(this.trustedIssuersAddress, queryMsg);
  }

  public async getIssuerClaimTopics({
    issuer,
  }: {
    issuer: string;
  }): Promise<GetIssuerClaimTopicsResponse> {
    const queryMsg: TrustedIssuersQueryMsg = {
      get_issuer_claim_topics: { issuer },
    };
    return this.rwaClient.query(this.trustedIssuersAddress, queryMsg);
  }
}

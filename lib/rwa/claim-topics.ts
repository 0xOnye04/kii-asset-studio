import { RwaClient } from './client';
import { ClaimTopicsExecuteMsg, ClaimTopicsQueryMsg } from './types';

export interface GetClaimsForTokenResponse {
  claim_topics: string[];
}

export class ClaimTopicsModule {
  constructor(
    private rwaClient: RwaClient,
    private claimTopicsAddress: string,
  ) {}

  public async addClaimTopicForToken({
    from,
    tokenAddr,
    topic,
    gasLimit,
  }: {
    from: string;
    tokenAddr: string;
    topic: string;
    gasLimit: number;
  }) {
    const msg: ClaimTopicsExecuteMsg = {
      add_claim_topic_for_token: { token_addr: tokenAddr, topic },
    };
    return this.rwaClient.execute(from, msg, this.claimTopicsAddress, [], gasLimit);
  }

  public async removeClaimTopicForToken({
    from,
    tokenAddr,
    topic,
    gasLimit,
  }: {
    from: string;
    tokenAddr: string;
    topic: string;
    gasLimit: number;
  }) {
    const msg: ClaimTopicsExecuteMsg = {
      remove_claim_topic_for_token: { token_addr: tokenAddr, topic },
    };
    return this.rwaClient.execute(from, msg, this.claimTopicsAddress, [], gasLimit);
  }

  public async getClaimsForToken({
    tokenAddr,
  }: {
    tokenAddr: string;
  }): Promise<GetClaimsForTokenResponse> {
    const queryMsg: ClaimTopicsQueryMsg = {
      get_claims_for_token: { token_addr: tokenAddr },
    };
    return this.rwaClient.query(this.claimTopicsAddress, queryMsg);
  }
}

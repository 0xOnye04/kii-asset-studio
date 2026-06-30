import { RwaClient } from './client';
import { RawIdentityExecuteMsg, RawIdentityQueryMsg, Identity, Claim } from './types';

export enum KeyType {
  ECDSA = "ecdsa",
  ED25519 = "ed25519",
}

export class RawIdentityModule {
  constructor(
    private rwaClient: RwaClient,
    private rawIdentityAddress: string,
  ) {}

  public async addIdentity({
    from,
    country,
    gasLimit,
  }: {
    from: string;
    country: string;
    gasLimit: number;
  }) {
    const msg: RawIdentityExecuteMsg = {
      add_identity: { country },
    };
    return this.rwaClient.execute(from, msg, this.rawIdentityAddress, [], gasLimit);
  }

  public async updateCountry({
    from,
    newCountry,
    identityOwner,
    gasLimit,
  }: {
    from: string;
    newCountry: string;
    identityOwner: string;
    gasLimit: number;
  }) {
    const msg: RawIdentityExecuteMsg = {
      update_country: { new_country: newCountry, identity_owner: identityOwner },
    };
    return this.rwaClient.execute(from, msg, this.rawIdentityAddress, [], gasLimit);
  }

  public async addClaim({
    from,
    claim,
    identityOwner,
    gasLimit,
  }: {
    from: string;
    claim: Claim;
    identityOwner: string;
    gasLimit: number;
  }) {
    const msg: RawIdentityExecuteMsg = {
      add_claim: { claim, identity_owner: identityOwner },
    };
    return this.rwaClient.execute(from, msg, this.rawIdentityAddress, [], gasLimit);
  }

  public async removeClaim({
    from,
    claimTopic,
    identityOwner,
    gasLimit,
  }: {
    from: string;
    claimTopic: string;
    identityOwner: string;
    gasLimit: number;
  }) {
    const msg: RawIdentityExecuteMsg = {
      remove_claim: { claim_topic: claimTopic, identity_owner: identityOwner },
    };
    return this.rwaClient.execute(from, msg, this.rawIdentityAddress, [], gasLimit);
  }

  public async getIdentity({
    identityOwner,
  }: {
    identityOwner: string;
  }): Promise<Identity> {
    const queryMsg: RawIdentityQueryMsg = {
      get_identity: { identity_owner: identityOwner },
    };
    return this.rwaClient.query(this.rawIdentityAddress, queryMsg);
  }

  public async getValidatedClaimsForUser({
    identityOwner,
  }: {
    identityOwner: string;
  }): Promise<{ claims: Claim[] }> {
    const queryMsg: RawIdentityQueryMsg = {
      get_validated_claims_for_user: { identity_owner: identityOwner },
    };
    return this.rwaClient.query(this.rawIdentityAddress, queryMsg);
  }
}

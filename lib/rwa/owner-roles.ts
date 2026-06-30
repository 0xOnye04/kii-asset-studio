import { RwaClient } from './client';
import { OwnerRole, OwnerRolesExecuteMsg, OwnerRolesQueryMsg, IsOwnerResponse } from './types';

export class OwnerRolesModule {
  constructor(
    private rwaClient: RwaClient,
    private ownerRolesAddress: string,
  ) {}

  public async addOwnerRole({
    from,
    role,
    owner,
    gasLimit,
  }: {
    from: string;
    role: OwnerRole;
    owner: string;
    gasLimit: number;
  }) {
    const msg: OwnerRolesExecuteMsg = {
      add_owner_role: { role, owner },
    };
    return this.rwaClient.execute(from, msg, this.ownerRolesAddress, [], gasLimit);
  }

  public async removeOwnerRole({
    from,
    role,
    owner,
    gasLimit,
  }: {
    from: string;
    role: OwnerRole;
    owner: string;
    gasLimit: number;
  }) {
    const msg: OwnerRolesExecuteMsg = {
      remove_owner_role: { role, owner },
    };
    return this.rwaClient.execute(from, msg, this.ownerRolesAddress, [], gasLimit);
  }

  public async isOwner({
    role,
    owner,
  }: {
    role: OwnerRole;
    owner: string;
  }): Promise<IsOwnerResponse> {
    const queryMsg: OwnerRolesQueryMsg = {
      is_owner: { role, owner },
    };
    return this.rwaClient.query(this.ownerRolesAddress, queryMsg);
  }
}

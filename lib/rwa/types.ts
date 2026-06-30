// T-REX Protocol Types - Based on real contract interfaces

// Owner Roles Contract Types
export interface OwnerRolesInstantiateMsg {
  owner: string;
}

export enum OwnerRole {
  ComplianceManager = "compliance_manager",
  IssuersRegistryManager = "issuers_registry_manager",
  ClaimRegistryManager = "claim_registry_manager",
}

export type OwnerRolesExecuteMsg =
  | {
      add_owner_role: {
        role: OwnerRole;
        owner: string;
      };
    }
  | {
      remove_owner_role: {
        role: OwnerRole;
        owner: string;
      };
    };

export type OwnerRolesQueryMsg =
  | {
      is_owner: {
        role: OwnerRole;
        owner: string;
      };
    };

export interface IsOwnerResponse {
  is_owner: boolean;
  role: OwnerRole;
}

// Trusted Issuers Contract Types
export interface TrustedIssuersInstantiateMsg {
  owner_roles_address: string;
}

export type TrustedIssuersExecuteMsg =
  | {
      add_trusted_issuer: {
        issuer: string;
        claim_topics: string[];
      };
    }
  | {
      update_issuer_claim_topics: {
        issuer: string;
        claim_topics: string[];
      };
    }
  | {
      remove_trusted_issuer: {
        issuer: string;
      };
    };

export type TrustedIssuersQueryMsg =
  | {
      is_trusted_issuer: {
        issuer: string;
      };
    }
  | {
      get_issuer_claim_topics: {
        issuer: string;
      };
    };

// Claim Topics Contract Types
export interface ClaimTopicsInstantiateMsg {
  owner_roles_address: string;
}

export type ClaimTopicsExecuteMsg =
  | {
      add_claim_topic_for_token: {
        token_addr: string;
        topic: string;
      };
    }
  | {
      remove_claim_topic_for_token: {
        token_addr: string;
        topic: string;
      };
    };

export type ClaimTopicsQueryMsg =
  | {
      get_claims_for_token: {
        token_addr: string;
      };
    };

// On-Chain ID (RawIdentity) Contract Types
export interface Identity {
  identity_owner: string;
  country: string;
}

export interface Claim {
  topic: string;
  issuer: string;
  data: string; // base64 encoded
  uri: string;
}

export interface Key {
  key: string;
  purpose: string;
  key_type: string;
}

export interface RawIdentityInstantiateMsg {
  owner: string;
  trusted_issuer_addr: string;
}

export type RawIdentityExecuteMsg =
  | {
      add_identity: {
        country: string;
      };
    }
  | {
      update_country: {
        new_country: string;
        identity_owner: string;
      };
    }
  | {
      add_key: {
        key_owner: string;
        key_type: string;
        identity_owner: string;
      };
    }
  | {
      add_claim: {
        claim: Claim;
        identity_owner: string;
      };
    }
  | {
      remove_claim: {
        claim_topic: string;
        identity_owner: string;
      };
    };

export type RawIdentityQueryMsg =
  | {
      get_identity: {
        identity_owner: string;
      };
    }
  | {
      get_validated_claims_for_user: {
        identity_owner: string;
      };
    };

// Compliance Module Types (Base)
export interface ComplianceModule {
  name: string;
  active: boolean;
  address: string;
}

export type ComplianceQueryMsg =
  | {
      check_token_compliance: {
        token_address: string;
        from?: string;
        to?: string;
        amount?: string;
      };
    };

// Compliance Registry Contract Types
export interface ComplianceRegistryInstantiateMsg {
  owner_roles_address: string;
}

export type ComplianceRegistryExecuteMsg =
  | {
      add_compliance_module: {
        token_address: string;
        module_address: string;
        module_name: string;
      };
    }
  | {
      remove_compliance_module: {
        token_address: string;
        module_address: string;
      };
    }
  | {
      update_compliance_module: {
        token_address: string;
        module_address: string;
        active: boolean;
      };
    };

// Country Restriction Compliance Module Types
export interface CountryRestrictionComplianceInstantiateMsg {
  identity_address: string;
  owner_roles_address: string;
}

export type CountryRestrictionComplianceExecuteMsg =
  | {
      add_country_restriction: {
        token_address: string;
        country: string;
        active: boolean;
      };
    };

// Claims Compliance Module Types
export interface ClaimsComplianceInstantiateMsg {
  identity_address: string;
  owner_roles_address: string;
  claim_topics_address: string;
}

// CW20 Base (T-REX Token) Contract Types
export interface CW20Coin {
  denom: string;
  amount: string;
}

export interface InitialBalance {
  address: string;
  amount: string;
}

export interface TokenInfo {
  name: string;
  symbol: string;
  decimals: number;
  initial_balances: InitialBalance[];
  mint?: {
    minter: string;
    cap?: string;
  };
}

export interface TokenRegistries {
  compliance_address: string;
}

export interface CW20InstantiateMsg {
  token_info: TokenInfo;
  registeries: TokenRegistries; // Note: typo as per contract ("registeries")
}

export type CW20ExecuteMsg =
  | {
      transfer: {
        recipient: string;
        amount: string;
      };
    }
  | {
      burn: {
        amount: string;
      };
    }
  | {
      mint: {
        recipient: string;
        amount: string;
      };
    }
  | {
      increase_allowance: {
        spender: string;
        amount: string;
        expires?: {
          at_height?: number;
          at_time?: number;
        };
      };
    }
  | {
      decrease_allowance: {
        spender: string;
        amount: string;
        expires?: {
          at_height?: number;
          at_time?: number;
        };
      };
    }
  | {
      transfer_from: {
        owner: string;
        recipient: string;
        amount: string;
      };
    };

export type CW20QueryMsg =
  | {
      balance: {
        address: string;
      };
    }
  | {
      token_info: {};
    }
  | {
      allowance: {
        owner: string;
        spender: string;
      };
    };

export interface BalanceResponse {
  balance: string;
}

export interface TokenInfoResponse {
  name: string;
  symbol: string;
  decimals: number;
  total_supply: string;
}

export interface AllowanceResponse {
  allowance: string;
  expires?: {
    at_height?: number;
    at_time?: number;
  };
}

// RWA Token Suite (Complete T-REX setup)
export interface RWATokenSuite {
  tokenAddress: string;
  tokenName: string;
  tokenSymbol: string;
  decimals: number;
  complianceRegistryAddress: string;
  ownerRolesAddress: string;
  onChainIdAddress: string;
  claimTopicsAddress: string;
  trustedIssuersAddress: string;
  complianceModules: string[];
}

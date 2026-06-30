export interface NetworkConfig {
  chainId: string;
  rpcUrl: string;
  restUrl: string;
  denom: string;
  gasPrice: string;
  ownerRolesAddress: string;
  trustedIssuersAddress: string;
  claimTopicsAddress: string;
  rawIdentityAddress: string;
  complianceRegistryAddress: string;
}

export const TESTNET_CONFIG: NetworkConfig = {
  chainId: 'oro_1336-1',
  rpcUrl: 'https://rpc.uno.sentry.testnet.v3.kiivalidator.com',
  restUrl: 'https://lcd.uno.sentry.testnet.v3.kiivalidator.com',
  denom: 'akii',
  gasPrice: '40000000000',
  ownerRolesAddress: 'kii1ghd753shjuwexxywmgs4xz7x2q732vcnkm6h2p',
  trustedIssuersAddress: 'kii1ghd753shjuwexxywmgs4xz7x2q732vcnkm6h2p',
  claimTopicsAddress: 'kii1ghd753shjuwexxywmgs4xz7x2q732vcnkm6h2p',
  rawIdentityAddress: 'kii1ghd753shjuwexxywmgs4xz7x2q732vcnkm6h2p',
  complianceRegistryAddress: 'kii1ghd753shjuwexxywmgs4xz7x2q732vcnkm6h2p',
};

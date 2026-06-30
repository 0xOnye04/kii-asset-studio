'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { OfflineDirectSigner } from '@cosmjs/proto-signing';
import {
  RwaClient,
  TokenModule,
  OwnerRolesModule,
  TrustedIssuersModule,
  ClaimTopicsModule,
  RawIdentityModule,
  NetworkConfig,
  TESTNET_CONFIG,
  TokenInfoResponse
} from './rwa';
import { Window as KeplrWindow } from '@keplr-wallet/types';

declare global {
  interface Window extends KeplrWindow {}
}

interface WalletContextType {
  wallet: any;
  address: string | null;
  rwaClient: RwaClient | null;
  tokenModule: TokenModule | null;
  ownerRolesModule: OwnerRolesModule | null;
  trustedIssuersModule: TrustedIssuersModule | null;
  claimTopicsModule: ClaimTopicsModule | null;
  rawIdentityModule: RawIdentityModule | null;
  config: NetworkConfig;
  deployedTokens: DeployedToken[];
  addDeployedToken: (token: DeployedToken) => void;
  connectKeplr: () => Promise<void>;
  connectMnemonic: (mnemonic: string) => Promise<void>;
  disconnect: () => void;
  isConnected: boolean;
}

interface DeployedToken {
  address: string;
  tokenInfo: TokenInfoResponse;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const WalletProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [wallet, setWallet] = useState<any>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [rwaClient, setRwaClient] = useState<RwaClient | null>(null);
  const [deployedTokens, setDeployedTokens] = useState<DeployedToken[]>(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('deployedTokens') : null;
    return saved ? JSON.parse(saved) : [];
  });
  const config = TESTNET_CONFIG;

  const addDeployedToken = (token: DeployedToken) => {
    const newTokens = [...deployedTokens, token];
    setDeployedTokens(newTokens);
    localStorage.setItem('deployedTokens', JSON.stringify(newTokens));
  };

  const createRwaClientFromSigner = async (signer: any) => {
    const client = await RwaClient.new(
      config.rpcUrl,
      config.chainId,
      config.denom,
      config.gasPrice,
      signer
    );
    return client;
  };

  const tokenModule = rwaClient
    ? new TokenModule(rwaClient)
    : null;
  const ownerRolesModule = rwaClient
    ? new OwnerRolesModule(rwaClient, config.ownerRolesAddress)
    : null;
  const trustedIssuersModule = rwaClient
    ? new TrustedIssuersModule(rwaClient, config.trustedIssuersAddress)
    : null;
  const claimTopicsModule = rwaClient
    ? new ClaimTopicsModule(rwaClient, config.claimTopicsAddress)
    : null;
  const rawIdentityModule = rwaClient
    ? new RawIdentityModule(rwaClient, config.rawIdentityAddress)
    : null;

  const connectKeplr = async () => {
    // Check if Keplr is actually installed (not just a compatibility layer from another wallet)
    let keplr = window.keplr;
    
    // If multiple wallets are installed, try to find the real Keplr
    // Keplr typically has a version property and unique methods
    if (keplr) {
      // Check if this is actually Keplr by looking for unique properties
      // OKX Wallet and others might have different identifiers
      const isRealKeplr = keplr.version || 
                          (keplr as any).mode === 'extension' ||
                          typeof (keplr as any).getKey === 'function';
      
      if (!isRealKeplr) {
        // If it's not real Keplr, try to find the real one
        // Some wallets inject keplr but also have their own namespace
        // Try to get the original Keplr if possible
        keplr = (window as any)._keplr || window.keplr;
      }
    }

    if (!keplr) {
      throw new Error('Please install Keplr extension from https://keplr.app');
    }

    await keplr.experimentalSuggestChain({
      chainId: config.chainId,
      chainName: 'KiiChain Testnet Oro',
      rpc: config.rpcUrl,
      rest: config.restUrl,
      bip44: { coinType: 118 },
      bech32Config: {
        bech32PrefixAccAddr: 'kii',
        bech32PrefixAccPub: 'kiipub',
        bech32PrefixValAddr: 'kiivaloper',
        bech32PrefixValPub: 'kiivaloperpub',
        bech32PrefixConsAddr: 'kiivalcons',
        bech32PrefixConsPub: 'kiivalconspub',
      },
      currencies: [
        {
          coinDenom: 'ORO',
          coinMinimalDenom: 'akii',
          coinDecimals: 18,
        },
      ],
      feeCurrencies: [
        {
          coinDenom: 'ORO',
          coinMinimalDenom: 'akii',
          coinDecimals: 18,
          gasPriceStep: {
            low: 40000000000,
            average: 40000000000,
            high: 40000000000,
          },
        },
      ],
      stakeCurrency: {
        coinDenom: 'ORO',
        coinMinimalDenom: 'akii',
        coinDecimals: 18,
      },
    });

    await keplr.enable(config.chainId);
    const offlineSigner = keplr.getOfflineSigner(config.chainId);
    const accounts = await offlineSigner.getAccounts();
    const client = await createRwaClientFromSigner(
      offlineSigner
    );

    setWallet(offlineSigner);
    setAddress(accounts[0].address);
    setRwaClient(client);
  };

  const connectMnemonic = async (mnemonic: string) => {
    const { DirectSecp256k1HdWallet } = await import('@cosmjs/proto-signing');
    const newWallet = await DirectSecp256k1HdWallet.fromMnemonic(mnemonic, {
      prefix: 'kii',
    });
    const [firstAccount] = await newWallet.getAccounts();
    const client = await createRwaClientFromSigner(newWallet);

    setWallet(newWallet);
    setAddress(firstAccount.address);
    setRwaClient(client);
  };

  const disconnect = () => {
    setWallet(null);
    setAddress(null);
    setRwaClient(null);
    setDeployedTokens([]);
  };

  return (
    <WalletContext.Provider
      value={{
        wallet,
        address,
        rwaClient,
        tokenModule,
        ownerRolesModule,
        trustedIssuersModule,
        claimTopicsModule,
        rawIdentityModule,
        config,
        deployedTokens,
        addDeployedToken,
        connectKeplr,
        connectMnemonic,
        disconnect,
        isConnected: !!wallet,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = (): WalletContextType => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
};

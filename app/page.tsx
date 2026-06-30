'use client';

import React, { useState } from 'react';
import { useWallet } from '@/lib/WalletContext';
import { TokenInfo, TokenRegistries } from '@/lib/rwa/types';

const KiiAssetStudio: React.FC = () => {
  const {
    wallet,
    address,
    tokenModule,
    deployedTokens,
    addDeployedToken,
    connectKeplr,
    connectMnemonic,
    disconnect,
    isConnected,
  } = useWallet();

  const [mnemonic, setMnemonic] = useState('');
  const [showMnemonic, setShowMnemonic] = useState(false);
  const [activeTab, setActiveTab] = useState<'create' | 'mint' | 'transfer' | 'redeem' | 'assets'>('assets');

  // Create Token form state
  const [tokenName, setTokenName] = useState('');
  const [tokenSymbol, setTokenSymbol] = useState('');
  const [tokenDecimals, setTokenDecimals] = useState(18);
  const [initialSupply, setInitialSupply] = useState('');
  const [cw20CodeId, setCw20CodeId] = useState('');
  const [complianceAddress, setComplianceAddress] = useState('');

  // Mint/Transfer/Redeem form state
  const [selectedToken, setSelectedToken] = useState<string | null>(null);
  const [amount, setAmount] = useState('');
  const [recipient, setRecipient] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleCreateToken = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokenModule || !address) {
      setStatus('Please connect your wallet first');
      return;
    }
    setIsLoading(true);
    setStatus('Creating token...');

    try {
      const initialBalances = initialSupply ? [{ address, amount: initialSupply }] : [];
      const tokenInfo: TokenInfo = {
        name: tokenName,
        symbol: tokenSymbol,
        decimals: tokenDecimals,
        initial_balances: initialBalances,
        mint: { minter: address },
      };
      const registries: TokenRegistries = {
        compliance_address: complianceAddress,
      };

      const result = await tokenModule.deployToken({
        from: address,
        codeId: parseInt(cw20CodeId),
        tokenInfo,
        registries,
        label: `T-REX: ${tokenSymbol}`,
        gasLimit: 300000,
      });

      // Extract contract address from events
      let contractAddress: string | null = null;
      for (const event of result.events) {
        for (const attr of event.attributes) {
          if (attr.key === '_contract_address') {
            contractAddress = attr.value;
            break;
          }
        }
        if (contractAddress) break;
      }

      if (contractAddress) {
        const tokenInfoResult = await tokenModule.queryTokenInfo({ tokenAddress: contractAddress });
        addDeployedToken({ address: contractAddress, tokenInfo: tokenInfoResult });
        setStatus(`Successfully created token ${tokenInfoResult.name} at ${contractAddress}`);
        setTokenName('');
        setTokenSymbol('');
        setInitialSupply('');
        setComplianceAddress('');
      } else {
        setStatus('Token created but address extraction failed');
      }
    } catch (err) {
      console.error(err);
      setStatus(`Error: ${(err as Error).message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokenModule || !address || !selectedToken) {
      setStatus('Please connect wallet and select token first');
      return;
    }
    setIsLoading(true);
    setStatus('Minting tokens...');

    try {
      await tokenModule.mint({
        from: address,
        tokenAddress: selectedToken,
        recipient: address,
        amount,
        gasLimit: 200000,
      });
      setStatus(`Successfully minted ${amount} tokens`);
      setAmount('');
    } catch (err) {
      console.error(err);
      setStatus(`Error: ${(err as Error).message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokenModule || !address || !selectedToken) {
      setStatus('Please connect wallet and select token first');
      return;
    }
    setIsLoading(true);
    setStatus('Transferring tokens...');

    try {
      await tokenModule.transfer({
        from: address,
        tokenAddress: selectedToken,
        recipient,
        amount,
        gasLimit: 200000,
      });
      setStatus(`Successfully transferred ${amount} tokens to ${recipient}`);
      setAmount('');
      setRecipient('');
    } catch (err) {
      console.error(err);
      setStatus(`Error: ${(err as Error).message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokenModule || !address || !selectedToken) {
      setStatus('Please connect wallet and select token first');
      return;
    }
    setIsLoading(true);
    setStatus('Burning/redeeming tokens...');

    try {
      await tokenModule.burn({
        from: address,
        tokenAddress: selectedToken,
        amount,
        gasLimit: 200000,
      });
      setStatus(`Successfully burned/redeemed ${amount} tokens`);
      setAmount('');
    } catch (err) {
      console.error(err);
      setStatus(`Error: ${(err as Error).message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
      <header className="bg-black/30 backdrop-blur-lg border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex justify-between items-center">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            Kii Asset Studio
          </h1>
          <div className="flex items-center gap-4">
            {isConnected ? (
              <div className="flex items-center gap-4">
                <div className="px-4 py-2 bg-green-500/20 text-green-300 rounded-full text-sm font-medium">
                  Connected
                </div>
                <span className="text-sm font-mono bg-slate-800 px-3 py-1 rounded-lg">
                  {address?.slice(0, 10)}...{address?.slice(-8)}
                </span>
                <button
                  onClick={disconnect}
                  className="px-4 py-2 bg-red-500 hover:bg-red-600 rounded-lg transition-colors font-medium"
                >
                  Disconnect
                </button>
              </div>
            ) : (
              <div className="flex gap-3">
                <button
                  onClick={connectKeplr}
                  className="px-6 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors font-medium"
                >
                  Connect Keplr
                </button>
                <button
                  onClick={() => setShowMnemonic(!showMnemonic)}
                  className="px-6 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors font-medium"
                >
                  Use Mnemonic
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {showMnemonic && !isConnected && (
        <div className="max-w-xl mx-auto px-4 py-8">
          <div className="bg-slate-800/50 backdrop-blur p-6 rounded-2xl border border-white/10">
            <h3 className="text-xl font-semibold mb-4">Enter Mnemonic</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                connectMnemonic(mnemonic);
                setShowMnemonic(false);
              }}
            >
              <textarea
                value={mnemonic}
                onChange={(e) => setMnemonic(e.target.value)}
                placeholder="Enter your 12 or 24 word mnemonic"
                className="w-full h-32 bg-slate-900/50 border border-slate-600 rounded-lg p-4 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <div className="flex gap-3 mt-4">
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
                >
                  Connect
                </button>
                <button
                  type="button"
                  onClick={() => setShowMnemonic(false)}
                  className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {isConnected ? (
          <>
            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 mb-6">
              <div className="flex items-start gap-3">
                <div className="text-2xl">⚠️</div>
                <div>
                  <h3 className="text-yellow-400 font-semibold mb-1">Get Testnet Tokens First!</h3>
                  <p className="text-yellow-200 text-sm">
                    To use Kii Asset Studio, you need testnet ORO tokens! You can get them from the official KiiChain testnet faucet at{' '}
                    <a 
                      href="https://www.kiichain.io/testnet" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="underline hover:text-yellow-300"
                    >
                      https://www.kiichain.io/testnet
                    </a>
                  </p>
                </div>
              </div>
            </div>
            <div className="flex gap-3 mb-8 border-b border-white/10 pb-2">
              {[
                { id: 'assets', label: 'My Assets' },
                { id: 'create', label: 'Create Token' },
                { id: 'mint', label: 'Mint' },
                { id: 'transfer', label: 'Transfer' },
                { id: 'redeem', label: 'Redeem/Burn' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-4 py-2 rounded-t-lg font-medium transition-all ${
                    activeTab === tab.id
                      ? 'bg-purple-600 text-white'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {status && (
              <div className={`mb-6 p-4 rounded-lg ${status.startsWith('Error') ? 'bg-red-500/20 text-red-300' : 'bg-green-500/20 text-green-300'}`}>
                {status}
              </div>
            )}

            {activeTab === 'assets' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold mb-4">My RWA Tokens</h2>
                {deployedTokens.length === 0 ? (
                  <div className="bg-slate-800/50 backdrop-blur p-8 rounded-2xl border border-white/10 text-center">
                    <div className="text-6xl mb-4">📦</div>
                    <h3 className="text-xl font-semibold mb-2">No tokens yet</h3>
                    <p className="text-slate-400 mb-4">
                      Create your first T-REX token to get started
                    </p>
                    <button
                      onClick={() => setActiveTab('create')}
                      className="px-6 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors font-medium"
                    >
                      Create Token
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {deployedTokens.map((token) => (
                      <div
                        key={token.address}
                        className="bg-slate-800/50 backdrop-blur p-6 rounded-2xl border border-white/10 hover:border-purple-500/50 transition-all"
                      >
                        <div className="text-3xl mb-4">🪙</div>
                        <h3 className="text-xl font-bold mb-2">{token.tokenInfo.name}</h3>
                        <p className="text-purple-400 font-mono mb-4">{token.tokenInfo.symbol}</p>
                        <div className="space-y-2 text-sm text-slate-400">
                          <div className="flex justify-between">
                            <span>Total Supply</span>
                            <span className="text-white">{token.tokenInfo.total_supply}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Decimals</span>
                            <span className="text-white">{token.tokenInfo.decimals}</span>
                          </div>
                          <div className="mt-4 pt-4 border-t border-white/10">
                            <span className="text-xs font-mono text-slate-500 break-all">
                              {token.address}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'create' && (
              <div className="max-w-2xl mx-auto bg-slate-800/50 backdrop-blur p-8 rounded-2xl border border-white/10">
                <h2 className="text-2xl font-bold mb-6">Create a New T-REX Token</h2>
                <form onSubmit={handleCreateToken} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Token Name
                    </label>
                    <input
                      type="text"
                      value={tokenName}
                      onChange={(e) => setTokenName(e.target.value)}
                      placeholder="My RWA Token"
                      className="w-full bg-slate-900/50 border border-slate-600 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Token Symbol
                    </label>
                    <input
                      type="text"
                      value={tokenSymbol}
                      onChange={(e) => setTokenSymbol(e.target.value.toUpperCase())}
                      placeholder="RWA"
                      className="w-full bg-slate-900/50 border border-slate-600 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Decimals
                    </label>
                    <input
                      type="number"
                      value={tokenDecimals}
                      onChange={(e) => setTokenDecimals(parseInt(e.target.value))}
                      className="w-full bg-slate-900/50 border border-slate-600 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      min="0"
                      max="18"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Initial Supply
                    </label>
                    <input
                      type="text"
                      value={initialSupply}
                      onChange={(e) => setInitialSupply(e.target.value)}
                      placeholder="1000000"
                      className="w-full bg-slate-900/50 border border-slate-600 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      CW20 Base Code ID
                    </label>
                    <input
                      type="number"
                      value={cw20CodeId}
                      onChange={(e) => setCw20CodeId(e.target.value)}
                      placeholder="123"
                      className="w-full bg-slate-900/50 border border-slate-600 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Compliance Contract Address (optional)
                    </label>
                    <input
                      type="text"
                      value={complianceAddress}
                      onChange={(e) => setComplianceAddress(e.target.value)}
                      placeholder="kii1..."
                      className="w-full bg-slate-900/50 border border-slate-600 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full px-6 py-3 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 rounded-lg transition-colors font-medium"
                  >
                    {isLoading ? 'Creating...' : 'Create Token'}
                  </button>
                </form>
              </div>
            )}

            {['mint', 'transfer', 'redeem'].includes(activeTab) && (
              <div className="max-w-2xl mx-auto bg-slate-800/50 backdrop-blur p-8 rounded-2xl border border-white/10">
                <h2 className="text-2xl font-bold mb-6">
                  {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Tokens
                </h2>
                <form
                  onSubmit={
                    activeTab === 'mint'
                      ? handleMint
                      : activeTab === 'transfer'
                      ? handleTransfer
                      : handleRedeem
                  }
                  className="space-y-6"
                >
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Select Token
                    </label>
                    <select
                      value={selectedToken || ''}
                      onChange={(e) => setSelectedToken(e.target.value || null)}
                      className="w-full bg-slate-900/50 border border-slate-600 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      required
                    >
                      <option value="">-- Choose a token --</option>
                      {deployedTokens.map((token) => (
                        <option key={token.address} value={token.address}>
                          {token.tokenInfo.name} ({token.tokenInfo.symbol})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Amount
                    </label>
                    <input
                      type="text"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="100"
                      className="w-full bg-slate-900/50 border border-slate-600 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      required
                    />
                  </div>
                  {activeTab === 'transfer' && (
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Recipient Address
                      </label>
                      <input
                        type="text"
                        value={recipient}
                        onChange={(e) => setRecipient(e.target.value)}
                        placeholder="kii1..."
                        className="w-full bg-slate-900/50 border border-slate-600 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                        required
                      />
                    </div>
                  )}
                  <button
                    type="submit"
                    disabled={isLoading || !selectedToken}
                    className="w-full px-6 py-3 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 rounded-lg transition-colors font-medium"
                  >
                    {isLoading ? (
                      `${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}ing...`
                    ) : (
                      activeTab.charAt(0).toUpperCase() + activeTab.slice(1)
                    )}
                  </button>
                </form>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-24">
            <div className="text-8xl mb-6">🏗️</div>
            <h2 className="text-4xl font-bold mb-4">Welcome to Kii Asset Studio</h2>
            <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-8">
              Create, mint, transfer, and redeem RWA tokens on KiiChain using the T-REX protocol
            </p>
            <button
              onClick={connectKeplr}
              className="px-8 py-4 bg-purple-600 hover:bg-purple-700 rounded-xl transition-colors font-bold text-lg"
            >
              Connect Keplr to Get Started
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default KiiAssetStudio;

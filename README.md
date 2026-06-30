# Kii Asset Studio

This is a demo application for creating, minting, transferring, and redeeming T-REX protocol RWA tokens on KiiChain.

## Features

- **Connect Wallet**: Connect via Keplr extension or mnemonic
- **Create Tokens**: Deploy new T-REX protocol-compliant CW20 tokens
- **Mint Tokens**: Mint new tokens (if configured as minter)
- **Transfer Tokens**: Transfer tokens between addresses (with compliance checks)
- **Redeem/Burn Tokens**: Burn existing tokens
- **View Assets**: See all your deployed tokens and their metadata

## Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Run the dev server**:
   ```bash
   npm run dev
   ```

3. **Open in browser**: Navigate to http://localhost:3000

## T-REX Protocol Overview

The T-REX (Token for Regulated Exchanges) protocol is a set of CosmWasm contracts designed for compliant tokenization of real-world assets.

### Core Contract Types:
- **Owner Roles**: Manages owner permissions for other contracts
- **Agent Roles**: Manages agent permissions
- **Trusted Issuers**: Registers issuers who can validate claims
- **Claim Topics**: Manages claim types for a token
- **On-Chain ID**: Manages user identities and claims
- **Compliance Registry**: Tracks compliance modules for tokens
- **Compliance Modules**: Perform compliance checks (e.g. country restrictions, claim requirements)
- **CW20 Base**: The token contract that enforces compliance on transfers

## Usage Notes

- This demo app requires the CW20 Base contract to be deployed on KiiChain (enter the code ID when creating a token)
- For full T-REX functionality, all supporting contracts (compliance registry, on-chain ID, etc.) should be deployed
- Token transfers will fail if compliance checks are not passed

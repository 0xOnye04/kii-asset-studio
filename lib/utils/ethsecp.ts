import { fromBase64 } from '@cosmjs/encoding';
import {
  type Coin,
  type EncodeObject,
  makeAuthInfoBytes,
  makeSignDoc,
  type OfflineDirectSigner,
} from '@cosmjs/proto-signing';
import { type Account, SigningStargateClient } from '@cosmjs/stargate';
import { BaseAccount } from 'cosmjs-types/cosmos/auth/v1beta1/auth';
import { TxRaw } from 'cosmjs-types/cosmos/tx/v1beta1/tx';
import { Any } from 'cosmjs-types/google/protobuf/any';

// Simple PubKey encoder/decoder for ethsecp256k1
const PubKey = {
  typeUrl: '/cosmos.evm.crypto.v1.ethsecp256k1.PubKey',
  encode: (message: { key: Uint8Array }): Uint8Array => {
    const writer: number[] = [];
    // Field 1, wire type 2 (length-delimited)
    writer.push(10);
    // Encode key length as varint
    let len = message.key.length;
    while (len > 127) {
      writer.push((len & 0x7f) | 0x80);
      len >>= 7;
    }
    writer.push(len);
    // Write key
    writer.push(...message.key);
    return new Uint8Array(writer);
  },
  decode: (input: Uint8Array): { key: Uint8Array } => {
    let offset = 0;
    // Skip tag (10)
    offset++;
    // Decode length
    let len = 0;
    let shift = 0;
    let byte;
    do {
      byte = input[offset++];
      len |= (byte & 0x7f) << shift;
      shift += 7;
    } while (byte & 0x80);
    const key = input.slice(offset, offset + len);
    return { key };
  },
};

// Account parser that handles ethsecp256k1 pubkeys
export function ethsecpAccountParser(accountAny: Any): Account {
  if (
    accountAny.typeUrl === '/cosmos.auth.v1beta1.BaseAccount' ||
    accountAny.typeUrl === '/ethermint.types.v1.EthAccount'
  ) {
    const account = BaseAccount.decode(accountAny.value);
    if (account.pubKey?.typeUrl === '/cosmos.evm.crypto.v1.ethsecp256k1.PubKey') {
      account.pubKey.value = PubKey.decode(account.pubKey.value).key;
    }
    return account as unknown as Account;
  }
  throw new Error(`Unknown account type: ${accountAny.typeUrl}`);
}

// Sign transaction with ethsecp256k1 (NO SIMULATION!)
export async function signWithEthsecpSigner(
  client: SigningStargateClient,
  signer: OfflineDirectSigner,
  chainId: string,
  signerAddress: string,
  messages: EncodeObject[],
  memo: string,
  gasPricePerUnit: number,
  gasLimit: number,
  denom: string
) {
  const accountData = await client.getAccount(signerAddress);
  if (!accountData) {
    throw new Error(
      `Account with address ${signerAddress} does not exist on chain ${chainId}`
    );
  }

  const accountFromSigner = (await signer.getAccounts()).find(
    (account) => account.address === signerAddress
  );
  if (!accountFromSigner) {
    throw new Error('Failed to retrieve account from signer');
  }

  const pubkeyBytes = accountFromSigner.pubkey;
  if (!pubkeyBytes || pubkeyBytes.length === 0) {
    throw new Error('Public key not available from signer');
  }

  const pubkey = Any.fromPartial({
    typeUrl: PubKey.typeUrl,
    value: PubKey.encode({ key: pubkeyBytes }),
  });

  const txBodyEncodeObject = {
    typeUrl: '/cosmos.tx.v1beta1.TxBody',
    value: { messages, memo },
  };
  const txBodyBytes = client.registry.encode(txBodyEncodeObject);

  const feeAmount = Math.ceil(gasLimit * gasPricePerUnit).toString();
  const fee: Coin = { denom, amount: feeAmount };

  const authInfoBytes = makeAuthInfoBytes(
    [{ pubkey, sequence: accountData.sequence }],
    [fee],
    gasLimit,
    undefined,
    signerAddress
  );

  const signDoc = makeSignDoc(
    txBodyBytes,
    authInfoBytes,
    chainId,
    accountData.accountNumber
  );

  const { signature, signed } = await signer.signDirect(signerAddress, signDoc);

  return TxRaw.encode({
    bodyBytes: signed.bodyBytes,
    authInfoBytes: signed.authInfoBytes,
    signatures: [fromBase64(signature.signature)],
  }).finish();
}

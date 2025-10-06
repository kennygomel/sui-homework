import { createNetworkConfig } from '@mysten/dapp-kit';
import { getFullnodeUrl } from '@mysten/sui/client';
import {
  DEVNET_FAUCET_STORAGE_ID,
  DEVNET_PACKAGE_ID,
  TESTNET_GUEST_BOOK_ID,
  TESTNET_NFT_REGISTRY_ID,
  TESTNET_PACKAGE_ID
} from './constants.ts';

const { networkConfig, useNetworkVariable, useNetworkVariables } =
  createNetworkConfig({
    devnet: {
      url: getFullnodeUrl('devnet'),
      variables: {
        packageId: DEVNET_PACKAGE_ID,
        faucetStorageId: DEVNET_FAUCET_STORAGE_ID,
        guestBookId: null,
        nftRegistryId: null,
      },
    },
    testnet: {
      url: getFullnodeUrl('testnet'),
      variables: {
        packageId: TESTNET_PACKAGE_ID,
        faucetStorageId: null,
        guestBookId: TESTNET_GUEST_BOOK_ID,
        nftRegistryId: TESTNET_NFT_REGISTRY_ID,
      },
    },
  });

export { useNetworkVariable, useNetworkVariables, networkConfig };

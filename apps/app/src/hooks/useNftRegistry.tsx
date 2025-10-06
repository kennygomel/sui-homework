import { bcs as suiBcs } from '@mysten/sui/bcs';
import { bcs, toB64 } from '@mysten/bcs';
import {
  SignedTransaction,
  useCurrentAccount,
  useSignTransaction,
  useSuiClient
} from '@mysten/dapp-kit';
import { Transaction } from '@mysten/sui/transactions';
import { CreateSponsoredTransactionReponse } from '@sui-homework/core';
import { ExecuteSponsoredTransactionReponse } from '@sui-homework/core';
import { Nft } from '@sui-homework/core';
import { TESTNET_CHAIN_NAME } from '../constants.ts';
import { useNetworkVariables } from '../networkConfig.ts';
import { useApiService } from './useApiService.tsx';

export const useNftRegistry = () => {
  const suiClient = useSuiClient();
  const apiService = useApiService();
  const currentAccount = useCurrentAccount();
  const { mutateAsync: signTransaction } = useSignTransaction();
  const { packageId, nftRegistryId } = useNetworkVariables();
  const getMyNfts = (): Promise<Nft[]> => {
    const tx = new Transaction();

    tx.moveCall({
      arguments: [tx.object(nftRegistryId!)],
      target: `${packageId}::mint_nft::owned_ids`,
    });

    return suiClient
      .devInspectTransactionBlock({
        sender: currentAccount!.address,
        transactionBlock: tx,
      })
      .then(({ results }) => {
        let encodedIds;

        try {
          encodedIds = results![0].returnValues![0];
        } catch (e) {
          throw new Error('Fetch failed, please try again later');
        }

        if (!encodedIds[0]) {
          return [];
        }

        const ID = bcs.struct('0x2::object::ID', { id: suiBcs.Address });
        const VecID = bcs.vector(ID);

        const decodedIds = VecID.parse(new Uint8Array(encodedIds[0])) as Array<{ id: string }>;

        return Promise.all(
          decodedIds.map(async ({ id }) => {
            const obj = await suiClient.getObject({
              id,
              options: { showContent: true },
            });
            const { url, name, description } = (obj.data?.content as any)
              .fields;
            return {
              id,
              url,
              name,
              description,
            };
          })
        );
      })
      .catch((e) => {
        console.error(e);
        throw new Error('Fetch failed, please try again later')
      }) as Promise<Nft[]>;
  };

  const mint = (url: string, name: string, description: string) => {
    return createSponsoredTransaction(url, name, description)
      .then((result: CreateSponsoredTransactionReponse) => Promise.all([
        new Promise((resolve) => resolve(result)),
        signTransaction({
          transaction: result.bytes,
          chain: TESTNET_CHAIN_NAME,
        }),
      ]) as Promise<[CreateSponsoredTransactionReponse, SignedTransaction]>)
      .then(([{ digest }, { signature }]) =>
        apiService.executeSponsoredTransaction({ digest, signature })
      )
      .then(async (_result: ExecuteSponsoredTransactionReponse) => {
        const result = await suiClient.waitForTransaction({
          digest: _result.digest,
          options: { showEffects: true },
        });

        return result;
      });
  };

  const createSponsoredTransaction = (url: string, name: string, description: string) => {
    const tx = new Transaction();
    const target = `${packageId}::mint_nft::mint`;
    const encoder = new TextEncoder();

    tx.moveCall({
      arguments: [
        tx.object(nftRegistryId!),
        tx.pure.vector('u8', Array.from(encoder.encode(url))),
        tx.pure.vector('u8', Array.from(encoder.encode(name))),
        tx.pure.option('vector<u8>', description ? Array.from(encoder.encode(description)) : null),
      ],
      target,
    });

    return tx
      .build({ client: suiClient, onlyTransactionKind: true })
      .then((transactionBlockKindBytes: Uint8Array<ArrayBuffer>) =>
        apiService.createSponsoredTransaction({
          transactionBlockKindBytes: toB64(transactionBlockKindBytes),
          sender: currentAccount!.address,
          allowedMoveCallTargets: [target],
        })
      );
  };

  return { getMyNfts, mint };
};

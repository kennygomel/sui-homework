import { toB64 } from '@mysten/bcs';
import {
  SignedTransaction,
  useCurrentAccount,
  useSignTransaction,
  useSuiClient
} from '@mysten/dapp-kit';
import { Transaction } from '@mysten/sui/transactions';
import { CreateSponsoredTransactionReponse } from '@sui-homework/core';
import { ExecuteSponsoredTransactionReponse } from '@sui-homework/core';
import { GuestBookEntry } from '@sui-homework/core';
import { TESTNET_CHAIN_NAME } from '../constants.ts';
import { useNetworkVariables } from '../networkConfig.ts';
import { useApiService } from './useApiService.tsx';

export const useGuestBook = () => {
  const suiClient = useSuiClient();
  const apiService = useApiService();
  const currentAccount = useCurrentAccount();
  const { mutateAsync: signTransaction } = useSignTransaction();
  const { packageId, guestBookId } = useNetworkVariables();
  const getEntries = (): Promise<GuestBookEntry[]> => {
    return suiClient
      .getObject({
        id: guestBookId!,
        options: { showContent: true },
      })
      .then(({ data }: any) => {
        const entries = data?.content?.fields.entries;

        return entries
          .map((entry: any) => entry.fields)
          .map(({ name, message, timestamp }: any) => {
            const decoder = new TextDecoder('utf-8');

            return {
              name: decoder.decode(new Uint8Array(name)),
              message: decoder.decode(new Uint8Array(message)),
              timestamp: +timestamp,
            }
          }).reverse();
      });
  };

  const addEntry = (name: string, message: string) => {
    return createSponsoredTransaction(name, message)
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

  const createSponsoredTransaction = (name: string, message: string) => {
    const tx = new Transaction();
    const target = `${packageId}::guest_book::add_entry`;
    const encoder = new TextEncoder();

    tx.moveCall({
      arguments: [
        tx.object(guestBookId!),
        tx.object('0x6'),
        tx.pure.vector('u8', Array.from(encoder.encode(name))),
        tx.pure.vector('u8', Array.from(encoder.encode(message))),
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

  return { addEntry, getEntries };
};

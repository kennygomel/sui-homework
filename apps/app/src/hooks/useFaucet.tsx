import {
  useCurrentAccount,
  useSignAndExecuteTransaction,
  useSuiClient
} from '@mysten/dapp-kit';
import { Transaction } from '@mysten/sui/transactions';
import { getFaucetHost, requestSuiFromFaucetV2 } from '@mysten/sui/faucet';
import { FaucetResponseV2 } from '@sui-homework/core';
import { DEVNET_CHAIN_NAME } from '../constants.ts';
import { useNetworkVariables } from '../networkConfig.ts';

export const useFaucet = () => {
  const suiClient = useSuiClient();
  const currentAccount = useCurrentAccount();
  const {
    packageId,
    faucetStorageId,
  } = useNetworkVariables();
  const { mutate: signAndExecuteTransaction } = useSignAndExecuteTransaction();

  const hasClaimed = () => {
    const tx = new Transaction();

    tx.moveCall({
      arguments: [tx.object(faucetStorageId!)],
      target: `${packageId}::faucet::has_claimed`,
    });

    return suiClient
      .devInspectTransactionBlock({
        sender: currentAccount!.address,
        transactionBlock: tx,
      })
      .then(({ results }) => {
        try {
          return !!results![0].returnValues![0][0][0]; // todo: WAT?! is there an easier way?
        } catch (e) {
          throw new Error('Check failed, please try again later');
        }
      })
      .catch(() => {
        throw new Error('Check failed, please try again later')
      }) as Promise<boolean>;
  };

  const claim = () => {
    const tx = new Transaction();

    tx.moveCall({
      arguments: [ tx.object(faucetStorageId!) ],
      target: `${packageId}::faucet::claim`
    });

    return new Promise((resolve) =>
      signAndExecuteTransaction(
        { chain: DEVNET_CHAIN_NAME, transaction: tx },
        {
          onSuccess: async (_result) => {
            await suiClient.waitForTransaction({
              digest: _result.digest,
              options: { showEffects: true },
            });

            const result = await requestSuiFromFaucetV2({
              host: getFaucetHost('devnet'),
              recipient: currentAccount!.address!,
            });

            resolve(result);
          },
          onError: () => {
            resolve({ status: { Failure: { internal: '' } }, coins_sent: [] });
          },
        }
      )
    ) as Promise<FaucetResponseV2>;
  };

  return { claim, hasClaimed };
};

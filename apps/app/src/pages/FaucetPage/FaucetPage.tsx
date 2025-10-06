import { useCurrentAccount, useSuiClientContext } from '@mysten/dapp-kit';
import { FaucetResponseV2 } from '@sui-homework/core';
import { FC, useEffect, useState } from 'react';
import { FaCheckCircle } from 'react-icons/fa';
import { FaTriangleExclamation } from 'react-icons/fa6';
import { SectionLoader } from '../../components/SectionLoader/SectionLoader.tsx';
import { Button } from '../../components/Button/Button';
import { ConnectionProvider } from '../../components/ConnectionProvider/ConnectionProvider.tsx';
import { Notification } from '../../components/Notification/Notification';
import { Page } from '../../components/Page/Page';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { DEVNET_CHAIN_NAME } from '../../constants.ts';
import { useFaucet } from '../../hooks/useFaucet';

export const FaucetPage: FC = () => {
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isChecking, setIsChecking] = useState<boolean>(true);
  const [isAvailable, setIsAvailable] = useState<boolean>(true);

  const { network } = useSuiClientContext();
  const currentAccount = useCurrentAccount();
  const { claim, hasClaimed } = useFaucet();
  const [isClaiming, setIsClaiming] = useState<boolean>(false);
  const [claimResultTimeout, setClaimResultTimeout] =
    useState<NodeJS.Timeout | null>(null);
  const [claimResult, setClaimResult] = useState<FaucetResponseV2 | null>(null);

  useEffect(() => {
    if (!currentAccount || isLoading) return;

    setIsChecking(true);

    hasClaimed().then((hasClaimed: boolean) => {
      setIsChecking(false);
      setIsAvailable(!hasClaimed);
    });
  }, [currentAccount, isLoading, network]);

  const showClaimResult = (result: FaucetResponseV2 | null) => {
    if (claimResultTimeout && clearTimeout) clearTimeout(claimResultTimeout);

    setClaimResult(result);
    setIsClaiming(false);
    setIsAvailable(result?.status !== 'Success');
    setClaimResultTimeout(
      setTimeout(() => {
        setClaimResult(null);
      }, 5000)
    );
  };

  const onClaimClick = () => {
    if (isChecking || !isAvailable || claimResult) return;

    setIsClaiming(true);

    claim().then((result) => showClaimResult(result));
  };

  return (
    <Page>
      <PageHeader
        title="Starting point"
        subTitle="Get your first tokens in SUI Devnet"
      />

      <ConnectionProvider
        loaded={() => setIsLoading(false)}
        chain={DEVNET_CHAIN_NAME}
      >
        {isLoading ? (
          <SectionLoader />
        ) : (
          <>
            <Button
              onClick={onClaimClick}
              disabled={
                isChecking || !isAvailable || isClaiming || !!claimResult
              }
              loading={isChecking || isClaiming}
              label={isAvailable ? 'Claim test tokens' : 'Already claimed'}
            />

            {claimResult && (
              claimResult.status === 'Success' ? (
                <Notification
                  Icon={() => <FaCheckCircle size={32} />}
                  type="success"
                  title="Claimed successful"
                  subTitle={`${
                    claimResult.coins_sent![0].amount / 1000000000
                  } SUI was sent in TX ${
                    claimResult.coins_sent![0].transferTxDigest
                  }`}
                />
              ) : (
                <Notification
                  Icon={() => <FaTriangleExclamation size={32} />}
                  type="danger"
                  title="Something went wrong"
                  subTitle="Please try again later back later"
                />
              )
            )}
          </>
        )}
      </ConnectionProvider>
    </Page>
  );
};

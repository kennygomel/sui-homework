import { useCurrentAccount, useSuiClientContext } from '@mysten/dapp-kit';
import { FC, PropsWithChildren, useEffect, useState } from 'react';
import { FaTriangleExclamation } from 'react-icons/fa6';
import { SectionLoader } from '../SectionLoader/SectionLoader.tsx';
import { TESTNET_CHAIN_NAME } from '../../constants.ts';
import { Notification } from '../Notification/Notification.tsx';

export interface ConnectionProviderProps {
  chain: string;
  loaded: () => void;
}

export const ConnectionProvider: FC<
  PropsWithChildren<ConnectionProviderProps>
> = ({ chain, loaded, children }) => {
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const { network, selectNetwork } = useSuiClientContext();
  const currentAccount = useCurrentAccount();
  const chainName = chain.split(':').pop();
  const isSponsored = chain === TESTNET_CHAIN_NAME;
  const chainBadgeClasses = {
    'sui:devnet': 'bg-red-100 text-red-500',
    'sui:testnet': 'bg-orange-100 text-orange-500',
  }[chain];

  useEffect(() => {
    if (!chainName || !currentAccount || !network) return;

    if (network !== chainName) {
      selectNetwork(chainName!);
      return;
    }

    setIsLoading(false);
    loaded();
  }, [chainName, currentAccount, network]);

  return isLoading ? (<SectionLoader />) : !currentAccount ? (
    <Notification
      Icon={() => <FaTriangleExclamation size={32} />}
      type="warning"
      title="Wallet is not connected"
      subTitle="Please connect your wallet first"
    />
  ) : currentAccount?.chains.includes(chain as any) ? (
    <>
      <div className="flex flex-row justify-start items-center text-sm gap-x-4 -mt-3 mb-5">

      <div className="flex flex-row items-center gap-x-2">
        <span className="text-gray-400">Chain:</span>

        <div
          className={`${chainBadgeClasses} text-sm lowercase rounded-xl py-0.5 px-2`}
        >
          {chainName}
        </div>
      </div>

      <div className="flex flex-row items-center gap-x-2">
        {isSponsored && (
          <>
            <span className="text-gray-400">Sponsored by</span>

            <img className="w-[54px]" src="/public/enoki.svg" alt="Enoki" />
          </>
        )}
      </div>

      </div>

      {children}
    </>
  ) : (<Notification
    Icon={() => <FaTriangleExclamation size={32} />}
    type="warning"
    title="Unsupported chain"
    subTitle={`Please switch your wallet to ${chainName} and reload the page`}
  />);
};

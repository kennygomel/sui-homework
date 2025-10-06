import { useCurrentAccount } from '@mysten/dapp-kit';
import { Nft } from '@sui-homework/core';
import { FC, useEffect, useState } from 'react';
import { FieldValues, useForm } from 'react-hook-form';
import { FaArrowsRotate, FaRegFaceSadTear } from 'react-icons/fa6';
import { SectionLoader } from '../../components/SectionLoader/SectionLoader.tsx';
import { useNftRegistry } from '../../hooks/useNftRegistry.tsx';
import { Button } from '../../components/Button/Button.tsx';
import { ConnectionProvider } from '../../components/ConnectionProvider/ConnectionProvider.tsx';
import { Page } from '../../components/Page/Page';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { TESTNET_CHAIN_NAME } from '../../constants.ts';
import './mint-nft.css';

export const MintNFTPage: FC = () => {
  const currentAccount = useCurrentAccount();
  const [isPageLoading, setIsPageLoading] = useState<boolean>(true);
  const [isNftsLoading, setIsNftsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [nfts, setNfts] = useState<Nft[] | null>(null);
  const { getMyNfts, mint } = useNftRegistry();
  const { register, handleSubmit } = useForm();
  const [isValidUrl, setIsValidUrl] = useState<boolean>(true);
  const validateUrl = (_url: string) => {
    let url;

    try {
      url = new URL(_url);
    } catch (_e) {
      return false;
    }

    return /https?/.test(url.protocol) && url.host.includes('.');
  };
  const onSubmit = (data: FieldValues) => {
    const { url, name, description } = data || {};

    if (!data || !name || !url) {
      setIsValidUrl(true);

      return;
    }

    setIsValidUrl(validateUrl(url));

    if (!isValidUrl) return;


    setIsSubmitting(true);

    mint(url, name, description)
      .then(() => refreshNfts())
      .finally(() => setIsSubmitting(false));
  };
  const refreshNfts = () => {
    setIsNftsLoading(true);

    return getMyNfts()
      .then((nfts) => setNfts(nfts))
      .finally(() => {
        setIsNftsLoading(false)
      });
  };

  useEffect(() => {
    if (!currentAccount || isPageLoading) return;

    refreshNfts().then();
  }, [currentAccount, isPageLoading]);

  return (
    <Page>
      <PageHeader
        title={nfts?.length ? 'Mint yet another NFT' : 'Mint your first NFT'}
        subTitle="Paste image URL, enter NFT name and deploy. That's it"
      />

      <ConnectionProvider
        loaded={() => setIsPageLoading(false)}
        chain={TESTNET_CHAIN_NAME}
      >
        <form
          onSubmit={handleSubmit((data: FieldValues) => onSubmit(data))}
          className="max-w-[360px] flex flex-col gap-y-3"
        >
          <div className="flex flex-col gap-y-1">
            <label className="text-sm text-gray-400">
              Image URL<sup className="text-red-500">*</sup>
            </label>
            <input
              type="url"
              className={`border-1 rounded-sm px-2 py-3 ${
                isValidUrl ? ' border-gray-300' : 'border-red-500'
              }`}
              {...register('url')}
              placeholder="https://example.com/image.jpg"
              maxLength={256}
              required
            />
            {!isValidUrl && (
              <p className="text-xs text-red-500 p-0">Valid URL required</p>
            )}
          </div>

          <div className="flex flex-col gap-y-1">
            <label className="text-sm text-gray-400">
              Name<sup className="text-red-500">*</sup>
            </label>
            <input
              className="border-1 border-gray-300 rounded-sm px-2 py-3"
              {...register('name')}
              placeholder="NFT Name"
              maxLength={64}
              required
            />
          </div>

          <div className="flex flex-col gap-y-1">
            <label className="text-sm text-gray-400">Description</label>
            <textarea
              className="border-1 border-gray-300 rounded-sm px-2 py-3"
              {...register('description')}
              placeholder="NFT Description"
              maxLength={256}
            />
          </div>

          <Button loading={isSubmitting} type="submit" label="Mint"></Button>

        </form>

        <div className="border-b-1 border-gray-300 my-10"></div>

        <div className="flex flex-row justify-between items-center gap-x-5 mb-5">
          <h2 className="text-2xl font-semibold">My NFTs</h2>

          <div
            onClick={() => refreshNfts()}
            className="inline-flex flex-row justify-end gap-x-2 items-center cursor-pointer"
          >
            <FaArrowsRotate size={16} />
            <span>Refresh</span>
          </div>
        </div>

        {isNftsLoading ? (
          <SectionLoader />
        ) : nfts?.length ? (
          <div className="grid grid-cols-4 gap-5">
            {nfts?.map(({ id, url, name, description }, index) => (
              <div
                key={index}
                className="nft-card relative border-1 border-gray-300 shadow-xl hover:shadow-md rounded-xl transition-all duration-200"
              >
                <img src={url} alt={name} className="w-full h-full object-cover rounded-xl" />
                <div className="overlay absolute left-0 bottom-0 right-0 bg-linear-to-t from-66% from-black to-transparent text-white p-2 pt-5 rounded-b-xl z-5 transition-all duration-200">
                  <div className="text-xs whitespace-nowrap overflow-hidden text-ellipsis opacity-80">{id}</div>
                  <div className="text-md font-semibold whitespace-nowrap overflow-hidden text-ellipsis">{name}</div>
                  <div className="text-sm whitespace-nowrap overflow-hidden text-ellipsis opacity-60">{description}</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="w-full flex flex-col justify-center items-center text-gray-300 text-center gap-y-3 py-16">
            <FaRegFaceSadTear size={32} />
            <div className="text-lg">No NFTs yet</div>
          </div>
        )}
      </ConnectionProvider>
    </Page>
  );
};

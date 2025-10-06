import { useCurrentAccount } from '@mysten/dapp-kit';
import { GuestBookEntry } from '@sui-homework/core';
import { FC, useEffect, useState } from 'react';
import { FieldValues, useForm } from 'react-hook-form';
import { FaArrowsRotate, FaRegFaceSadTear } from 'react-icons/fa6';
import { SectionLoader } from '../../components/SectionLoader/SectionLoader.tsx';
import { Button } from '../../components/Button/Button';
import { ConnectionProvider } from '../../components/ConnectionProvider/ConnectionProvider.tsx';
import { Page } from '../../components/Page/Page';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { TESTNET_CHAIN_NAME } from '../../constants.ts';
import { useGuestBook } from '../../hooks/useGuestBook.tsx';

export const GuestBookPage: FC = () => {
  const currentAccount = useCurrentAccount();
  const [isPageLoading, setIsPageLoading] = useState<boolean>(true);
  const [isEntriesLoading, setIsEntriesLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [entries, setEntries] = useState<
    GuestBookEntry[] | null
  >(null);
  const { addEntry, getEntries } = useGuestBook();
  const { register, handleSubmit } = useForm();
  const onSubmit = (data: FieldValues) => {
    const { name, message } = data || {};

    if (!data || !name || !message) return;

    setIsSubmitting(true);

    addEntry(name, message)
      .then(() => refreshEntries())
      .finally(() => setIsSubmitting(false));
  };
  const refreshEntries = () => {
    setIsEntriesLoading(true);

    return getEntries()
      .then((entries) => setEntries(entries))
      .finally(() => setIsEntriesLoading(false));
  };

  useEffect(() => {
    if (!currentAccount || isPageLoading) return;

    refreshEntries().then();
  }, [currentAccount, isPageLoading]);

  return (
    <Page>
      <PageHeader title="Leave a message" subTitle="Make a history" />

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
              Name<sup className="text-red-500">*</sup>
            </label>
            <input
              className="border-1 border-gray-300 rounded-sm px-2 py-3"
              {...register('name')}
              maxLength={24}
              placeholder="Enter your name"
              required
            />
          </div>

          <div className="flex flex-col gap-y-1">
            <label className="text-sm text-gray-400">
              Message<sup className="text-red-500">*</sup>
            </label>
            <textarea
              className="border-1 border-gray-300 rounded-sm px-2 py-3"
              {...register('message')}
              placeholder="Enter your message"
              maxLength={129}
              required
            />
          </div>

          <Button loading={isSubmitting} type="submit" label="Submit"></Button>
        </form>

        <div className="border-b-1 border-gray-300 my-10"></div>

        <div className="flex flex-row justify-between items-center gap-x-5 mb-5">
          <h2 className="text-2xl font-semibold">Messages</h2>

          <div onClick={() => refreshEntries()} className="inline-flex flex-row justify-end gap-x-2 items-center cursor-pointer">
            <FaArrowsRotate size={16} />
            <span>Refresh</span>
          </div>
        </div>

        {isEntriesLoading ? (
          <SectionLoader />
        ) : entries?.length ? (
          <>
            <div className="grid grid-cols-4 gap-5">
              {entries?.map(({ name, message, timestamp }, index) => (
                <div
                  key={index}
                  className="flex flex-col justify-between gap-y-3 border-1 border-gray-300 shadow-md hover:shadow-sm rounded-xl p-4 transition-all duration-200"
                >
                  <div className="text-gray-600">"{message}"</div>
                  {/*<div className="w-1/4 border-b-1 border-gray-300 my-3" />*/}
                  <div className="flex flex-col justify-start items-start gap-y-1 text-sm">
                    <div className="font-semibold">{name}</div>
                    <div className="text-gray-300">
                      {new Date(timestamp).toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="w-full flex flex-col justify-center items-center text-gray-300 text-center gap-y-3 py-16">
            <FaRegFaceSadTear size={32} />
            <div className="text-lg">No entries yet</div>
          </div>
        )}
      </ConnectionProvider>
    </Page>
  );
};

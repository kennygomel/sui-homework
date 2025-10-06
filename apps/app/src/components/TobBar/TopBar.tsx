'use client';

import { ConnectButton } from '@mysten/dapp-kit';
import { FC } from 'react';
import { FaHouse } from 'react-icons/fa6';
import { useLocation, useNavigate } from 'react-router-dom';
import { Container } from '../Container/Container';
import { links } from './links';

export const TopBar: FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isCurrent = (link: string) =>
    link === location.pathname ||
    (link !== '/' && location.pathname.startsWith(link));

  return (
    <div className="relative w-full px-5 py-3 bg-white shadow-lg z-10">
      <Container>
        <div className=" flex flex-row justify-between items-center">
          <div
            onClick={() => navigate('/')}
            className="inline-flex flex-row justify-center items-center font-semibold gap-x-2 cursor-pointer"
          >
            <FaHouse /> SUI Homework
          </div>

          <div className="flex flex-row justify-end items-center gap-x-5">
            <div className="flex flex-row justify-end items-center gap-x-2">
              {links.map(({ Icon, label, link }) => (
                <a
                  key={label}
                  className={`inline-flex flex-row justify-center items-center font-bold ${
                    isCurrent(link)
                      ? 'text-blue-500'
                      : 'text-gray-400 hover:text-black hover:bg-gray-200 cursor-pointer'
                  } rounded-[16px] gap-x-2 px-3 py-1 transition-all duration-200 ease-in-out`}
                  onClick={() => navigate(link)}
                >
                  <Icon />
                  <span>{label}</span>
                </a>
              ))}
            </div>

            <ConnectButton
              style={{
                height: '50px',
                background: 'var(--color-blue-500)',
                color: 'var(--color-white)',
              }}
            >
              Connect your wallet
            </ConnectButton>
          </div>
        </div>
      </Container>
    </div>
  );
};

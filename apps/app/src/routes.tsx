import type { ComponentType, JSX } from 'react';
import { GuestBookPage } from './pages/GuestBookPage/GuestBookPage';
import { MintNFTPage } from './pages/MintNFTPage/MintNFTPage';
import { FaucetPage } from './pages/FaucetPage/FaucetPage';
import { HomePage } from './pages/HomePage/HomePage';


interface Route {
  path: string;
  Component: ComponentType;
  title?: string;
  icon?: JSX.Element;
}

export const routes: Route[] = [
  { path: '/', Component: HomePage, title: 'Homepage' },
  { path: '/faucet', Component: FaucetPage, title: 'Faucet' },
  { path: '/guest-book', Component: GuestBookPage, title: 'Guest book' },
  { path: '/mint-nft', Component: MintNFTPage, title: 'Mint NFT' },
];

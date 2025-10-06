import { FaBook, FaFaucet, FaImage } from 'react-icons/fa6';

export const links = [
  {
    Icon: () => <FaFaucet size={16} />,
    label: 'Faucet',
    link: '/faucet'
  },
  {
    Icon: () => <FaBook size={16} />,
    label: 'Guest book',
    link: '/guest-book'
  },
  {
    Icon: () => <FaImage size={16} />,
    label: 'Mint NFT',
    link: '/mint-nft'
  },
]

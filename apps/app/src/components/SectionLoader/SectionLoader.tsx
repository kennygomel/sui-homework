import { FC } from 'react';
import { FaSpinner } from 'react-icons/fa6';

export const SectionLoader: FC = () => {
  return (
    <div className="w-full flex flex-row justify-center items-center py-16">
      <div className="animate-spin text-gray-300"><FaSpinner size={48} /></div>
    </div>
  );
};

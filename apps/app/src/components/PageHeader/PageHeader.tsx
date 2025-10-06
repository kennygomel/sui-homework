import { FC } from 'react';

export interface PageHeaderProps {
  title: string;
  subTitle?: string;
}

export const PageHeader: FC<PageHeaderProps> = ({ title, subTitle }) => {
  return (
    <div className="flex flex-col gap-y-2 mb-5">
      <h1 className="text-5xl font-black">{title}</h1>
      {subTitle && <div className="text-sm text-gray-600">{subTitle}</div>}
    </div>
  );
};

import { FC, JSX } from 'react';

export interface NotificationProps {
  Icon: () => JSX.Element;
  type: 'success' | 'warning' | 'danger';
  title: string;
  subTitle?: string;
}

export const Notification: FC<NotificationProps> = ({ Icon, type, title, subTitle }) => {
  const classNames = {
    success: 'bg-green-500 text-white',
    warning: 'bg-yellow-500 text-black',
    danger: 'bg-red-500 text-white',
  }[type];

  return (
    <div
      className={`${classNames} flex flex-row justify-start items-center gap-x-5 rounded-md p-5 mt-10`}>
      <Icon />
      <div>
        <div className="font-semibold text-lg">{title}</div>
        {subTitle && (<div className="opacity-80 text-sm">
          {subTitle}
        </div>)}
      </div>
    </div>
  );
};

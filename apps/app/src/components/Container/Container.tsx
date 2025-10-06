import { FC, PropsWithChildren } from 'react';

export const Container: FC<PropsWithChildren> = ({ children}) => {
  return (<div className="relative w-[1200px] max-w-[100vw] mx-auto px-5">
    {children}
  </div>);
};

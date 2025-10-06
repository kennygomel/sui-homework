import { FC, PropsWithChildren } from 'react';
import { Container } from '../Container/Container';

export const Page: FC<PropsWithChildren> = ({ children }) => (
  <div className="relative py-10">
    <Container>{children}</Container>
  </div>
);

import { FC } from 'react';
import { Container } from '../../components/Container/Container';

export const HomePage: FC = () => {
  return (
    <div className="bg-linear-to-r from-cyan-200 to-blue-300 min-h-[calc(100vh-74px)] flex flex-col justify-center items-start p-10">
      <Container>
        <h1 className="text-white max-w-[860px] text-9xl font-black mb-5">
          Start your SUI journey
        </h1>
        <div className="text-gray-600 text-2xl">Use this app to do it today</div>
      </Container>
    </div>
  );
};

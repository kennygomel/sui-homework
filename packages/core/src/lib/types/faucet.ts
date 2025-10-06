export type FaucetResponseV2 = {
  status: 'Success' | FaucetFailure;
  coins_sent: FaucetCoinInfo[] | null;
};

export type FaucetFailure = {
  Failure: {
    internal: string;
  };
};

export type FaucetCoinInfo = {
  amount: number;
  id: string;
  transferTxDigest: string;
};

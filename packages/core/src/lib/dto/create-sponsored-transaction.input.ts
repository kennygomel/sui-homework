export interface CreateSponsoredTransactionInput {
  transactionBlockKindBytes: string;
  sender: string;
  allowedMoveCallTargets: string[];
}

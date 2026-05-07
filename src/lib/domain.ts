export interface Account {
  id: string;
  ownerName: string;
  balance: number;
}

export interface TransferInput {
  fromAccountId: string;
  toAccountId: string;
  amount: number;
}

export interface TransferResult {
  transferId: string;
  executedAt: Date;
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  fee: number;
}

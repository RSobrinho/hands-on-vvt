export type TransferErrorCode =
  | 'INVALID_AMOUNT'
  | 'ACCOUNT_NOT_FOUND'
  | 'INSUFFICIENT_FUNDS'
  | 'DAILY_LIMIT_EXCEEDED'
  | 'FRAUD_SUSPECTED';

export class TransferError extends Error {
  constructor(public readonly code: TransferErrorCode, message?: string) {
    super(message ?? code);
    this.name = 'TransferError';
  }
}

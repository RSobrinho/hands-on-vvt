import type { Account } from './domain';

export interface AccountRepository {
  findById(id: string): Promise<Account | null>;
  save(account: Account): Promise<void>;
  sumTransfersToday(accountId: string, today: Date): Promise<number>;
}

export interface FraudDetector {
  analyze(input: { accountId: string; amount: number }): Promise<{ riskScore: number }>;
}

export interface Notifier {
  notifyTransfer(accountId: string, message: string): Promise<void>;
}

export interface Clock {
  now(): Date;
}

export interface IdGenerator {
  next(): string;
}

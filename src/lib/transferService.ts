import type { TransferInput, TransferResult } from './domain';
import { TransferError } from './errors';
import type {
  AccountRepository,
  Clock,
  FraudDetector,
  IdGenerator,
  Notifier,
} from './ports';

export const DAILY_LIMIT = 5000;
export const FRAUD_THRESHOLD = 0.8;

export const HIGH_VALUE_THRESHOLD = 1000;
export const HIGH_VALUE_FEE = 2;

export class TransferService {
  constructor(
    private readonly accountsRepository: AccountRepository,
    private readonly fraud: FraudDetector,
    private readonly notifier: Notifier,
    private readonly clock: Clock,
    private readonly ids: IdGenerator,
  ) {}

  async transfer(input: TransferInput): Promise<TransferResult> {
    if (input.amount <= 0) {
      throw new TransferError('INVALID_AMOUNT');
    }

    const account = await this.accountsRepository.findById(input.fromAccountId);
    if (!account) {
      throw new TransferError('ACCOUNT_NOT_FOUND');
    }

    const fee = input.amount >= HIGH_VALUE_THRESHOLD ? HIGH_VALUE_FEE : 0;
    const totalDebit = input.amount + fee;

    if (account.balance < totalDebit) {
      throw new TransferError('INSUFFICIENT_FUNDS');
    }

    const now = this.clock.now();
    const transferredToday = await this.accountsRepository.sumTransfersToday(account.id, now);
    if (transferredToday + input.amount > DAILY_LIMIT) {
      throw new TransferError('DAILY_LIMIT_EXCEEDED');
    }

    const { riskScore } = await this.fraud.analyze({
      accountId: account.id,
      amount: input.amount,
    });
    if (riskScore >= FRAUD_THRESHOLD) {
      throw new TransferError('FRAUD_SUSPECTED');
    }

    account.balance -= totalDebit;
    await this.accountsRepository.save(account);

    await this.notifier.notifyTransfer(
      account.id,
      `Transferência de ${input.amount} para ${input.toAccountId}`,
    );

    return {
      transferId: this.ids.next(),
      executedAt: now,
      fromAccountId: account.id,
      toAccountId: input.toAccountId,
      amount: input.amount,
      fee,
    };
  }
}

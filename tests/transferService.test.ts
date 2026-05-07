import { describe, it, expect, vi } from 'vitest';
import { TransferService } from '../src/lib/transferService';
import { any, anyString, mock } from 'vitest-mock-extended'
import { AccountRepository, Clock, FraudDetector, IdGenerator, Notifier } from '../src/lib/ports';
import { Account, TransferInput, TransferResult } from '../src/lib/domain';

describe('TransferService', () => {

  // smoke test - setup básico ("sistema liga")
  it('é instanciável com suas dependências', () => {
    const service = new TransferService(
      {
        findById: async () => null,
        save: async () => {},
        sumTransfersToday: async () => 0,
      },
      { analyze: async () => ({ riskScore: 0 }) },
      { notifyTransfer: async () => {} },
      { now: () => new Date('2026-01-01T00:00:00Z') },
      { next: () => 'transfer-1' },
    );

    expect(service).toBeDefined();
  });

});






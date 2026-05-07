# Transfer Service — Requisitos

## Contexto

Serviço de **transferência saindo de uma conta** em um banco digital.
A operação acontece dentro de um caso de uso (use case) que coordena várias
dependências: repositório de contas, detector de fraude, notificador e relógio.

> **Hands-on caixa branca:** durante a aula, este documento é lido **junto**
> com `src/lib/transferService.ts`. Os requisitos descrevem o "o quê";
> o código mostra o "como" — e a partir dele identificamos cada branch
> a ser exercitado por um teste.

---

## Caso de uso

```ts
class TransferService {
  transfer(input: TransferInput): Promise<TransferResult>
}
```

### Entrada

```ts
interface TransferInput {
  fromAccountId: string;
  toAccountId: string; // identificador externo do destino — não é validado
  amount: number;      // valor positivo
}
```

### Saída (sucesso)

```ts
interface TransferResult {
  transferId: string;
  executedAt: Date;
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  fee: number; // 0 ou R$ 2 — ver "Caso alternativo: alto valor"
}
```

### Erros

Quando alguma regra falha, o serviço lança `TransferError` com um `code`. As
checagens são feitas **na ordem da tabela abaixo** — a primeira regra violada
interrompe o fluxo (fail-fast).


| #   | Regra                                                        | `TransferErrorCode`    |
| --- | ------------------------------------------------------------ | ---------------------- |
| 1   | `amount` deve ser maior que zero                             | `INVALID_AMOUNT`       |
| 2   | Conta de origem deve existir                                 | `ACCOUNT_NOT_FOUND`    |
| 3   | Saldo da origem deve ser ≥ `amount`                          | `INSUFFICIENT_FUNDS`   |
| 4   | Soma do que já foi transferido hoje + `amount` ≤ R$ 5.000    | `DAILY_LIMIT_EXCEEDED` |
| 5   | `riskScore` retornado pelo detector de fraude deve ser < 0.8 | `FRAUD_SUSPECTED`      |


---

## Comportamento esperado no caminho feliz

1. Calcula `fee` (ver "Caso alternativo: alto valor" abaixo).
2. Debita `amount + fee` da conta de origem.
3. Persiste a conta de origem (`save`).
4. Envia uma notificação ao titular da conta de origem.
5. Retorna `TransferResult` com:
  - `transferId` gerado pelo `IdGenerator`.
  - `executedAt` igual ao `clock.now()` capturado **antes** da operação de saldo.
  - `fee` aplicado (0 ou R$ 2).

---

## Caso alternativo: transferência de alto valor

Não é um erro — é uma **bifurcação no caminho feliz** que altera o
`TransferResult` e o débito.


| Condição         | Efeito                               |
| ---------------- | ------------------------------------ |
| `amount >= 1000` | aplica taxa fixa de R$ 2 (`fee = 2`) |
| `amount < 1000`  | sem taxa (`fee = 0`)                 |


Detalhes:

- A taxa é cobrada **além** do valor da transferência. O total debitado
da origem é `amount + fee`.
- O saldo deve cobrir `amount + fee`. Se cobrir só `amount`, lança
`INSUFFICIENT_FUNDS` (a regra 3 passa a olhar o débito total).
- A taxa **não** entra no cálculo do limite diário (que continua
comparando só `transferredToday + amount` com `DAILY_LIMIT`).
- O campo `fee` é sempre devolvido no `TransferResult` (0 quando não se aplica).

---

## Exemplos


| Cenário                                        | Resultado                                                   |
| ---------------------------------------------- | ----------------------------------------------------------- |
| Saldo R$ 1.000, transfere R$ 100               | `fee = 0`, saldo vira R$ 900                                |
| Saldo R$ 1.500, transfere R$ 1.000             | `fee = 2`, saldo vira R$ 498 (debita 1002)                  |
| Saldo R$ 1.001, transfere R$ 1.000             | lança `INSUFFICIENT_FUNDS` (precisa de R$ 1.002 com a taxa) |
| `amount = 0`                                   | lança `TransferError('INVALID_AMOUNT')`                     |
| Origem inexistente                             | lança `TransferError('ACCOUNT_NOT_FOUND')`                  |
| Saldo R$ 50, transferência R$ 100              | lança `TransferError('INSUFFICIENT_FUNDS')`                 |
| Já transferiu R$ 4.900 hoje, tenta mais R$ 200 | lança `TransferError('DAILY_LIMIT_EXCEEDED')`               |
| `riskScore = 0.95`                             | lança `TransferError('FRAUD_SUSPECTED')`                    |



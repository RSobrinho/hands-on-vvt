# Workshop de Testes com Vitest — Transfer Service

Caso de uso real (transferência saindo de uma conta) com várias dependências
para mocar. O foco do workshop são os **testes**: AAA, mocks (manuais e com
`[vitest-mock-extended](https://www.npmjs.com/package/vitest-mock-extended)`),
caixa branca, TDD e qualidade.

## Pré-requisitos

- Node.js 18+
- npm

## Setup

```bash
npm install
npm test
```

Você deve ver **1 teste passando** (o smoke test inicial).

## Scripts


| Script                  | O que faz                                            |
| ----------------------- | ---------------------------------------------------- |
| `npm test`              | Roda os testes em watch mode                         |
| `npm run test:run`      | Roda os testes uma vez (CI-style)                    |
| `npm run test:ui`       | Abre a UI interativa do Vitest                       |
| `npm run test:coverage` | Gera relatório de cobertura em `coverage/index.html` |


## Estrutura

```
src/
  lib/
    domain.ts               # tipos do domínio (Account, TransferInput…)
    errors.ts               # TransferError + TransferErrorCode
    ports.ts                # interfaces das dependências (collaborators)
    transferService.ts      # serviço a ser testado (entry point lógico)
tests/
  transferService.test.ts   # ponto de partida do workshop
REQUIREMENTS.md             # spec — fonte da verdade pros testes
```

## Para participantes do workshop

Esta aula é **caixa branca**: você vai trabalhar com o código (`src/lib/transferService.ts`)
e os requisitos (`REQUIREMENTS.md`) abertos lado a lado desde o início. A
ideia é mapear cada branch da implementação e cobrir todos com testes
unitários, mocando as dependências.
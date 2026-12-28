# JAY - Gestor pessoal de negócios digitais

Núcleo **Fase 1** (local, custo **0 MT/mês**): painel web + backend Node.js/Express
com tarefas e registo financeiro simples. Sem APIs pagas ligadas ainda.

## O que já funciona (Fase 1)
- Painel web (PC + telemóvel): http://127.0.0.1:8787
- Tarefas: criar, concluir/reabrir, apagar (guardadas em memória; reiniciam ao desligar)
- Finanças: registar receitas/despesas em MT, saldo no resumo
- Registo de atividades recentes
- Autenticação opcional por token (`JAY_TOKEN` no `.env`; sem token, só local)

## Como correr localmente
Requer Node.js 20+.

```bash
npm install
copy .env.example .env   # opcional; preencher JAY_TOKEN e chaves depois
npm start
```

Abrir http://127.0.0.1:8787 no navegador.

## Próximas fases (gratuitas primeiro)
1. **Fase 2 - IA**: ligar Gemini API (nível gratuito do Google AI Studio) com chave só no servidor (`.env`). GPT/Claude só com orçamento.
2. **Fase 3 - Base de dados**: migrar tarefas/finanças para PostgreSQL (ex.: Supabase gratuito; atenção: projetos gratuitos podem pausar por inatividade).
3. **Fase 4 - Autonomia**: verificações programadas do AcadMZ, relatórios e alertas.
4. **Fase 5 - Monetização**: outras ferramentas no AcadMZ e pagamentos locais (M-Pesa/e-Mola já em uso no site).

## Segurança
- Nunca colocar chaves de API, palavras-passe ou tokens no código público.
- O `.env` está no `.gitignore`. Partilhar só `.env.example` (sem valores).
- Publicações no AcadMZ continuam a exigir a sua aprovação.

## Estrutura
```
jay-assistant/
  frontend/index.html      painel web
  backend/server.js        API + servidor estático
  docs/IDENTIDADE.md       missão e regras do JAY
  package.json
```

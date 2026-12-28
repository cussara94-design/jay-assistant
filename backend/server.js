// JAY - núcleo Fase 1 (local, gratuito). Sem dependências pagas.
// Estado em memória (reinicia ao desligar). Fase 2 ligará PostgreSQL/Supabase.
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

dotenv.config();
const PORT = Number(process.env.PORT || 8787);
const TOKEN = process.env.JAY_TOKEN || "";
const raiz = dirname(fileURLToPath(import.meta.url)); // .../backend
const frontend = join(raiz, "..", "frontend");

const app = express();
app.use(cors());
app.use(express.json({ limit: "256kb" }));

// ---------- Estado ----------
const tarefas = new Map(); // id -> {id, titulo, estado, prioridade, notas, criadoEm, atualizadoEm}
const registo = []; // {ts, tipo, texto}
const financeiro = []; // {id, tipo: receita|despesa, valorMT, descricao, data}

function log(tipo, texto) {
  registo.unshift({ ts: new Date().toISOString(), tipo, texto });
  if (registo.length > 500) registo.pop();
}
function novaTarefa(titulo, prioridade = "normal") {
  const t = { id: randomUUID(), titulo, estado: "pendente", prioridade, notas: "", criadoEm: new Date().toISOString(), atualizadoEm: new Date().toISOString() };
  tarefas.set(t.id, t);
  log("tarefa", "Criada: " + titulo);
  return t;
}
// Semente inicial (só na primeira vez que o servidor arranca)
if (tarefas.size === 0) {
  novaTarefa("Auditar o AcadMZ (preços, SEO e FAQ)", "alta");
  novaTarefa("Publicar Fase 2: planos e ferramentas", "alta");
  novaTarefa("Preparar integração Gemini (nível gratuito)", "normal");
  novaTarefa("Ligar base de dados Supabase/PostgreSQL (Fase 2+)", "normal");
}

// ---------- Autenticação simples (token no header) ----------
// Sem token configurado: só localhost. Com token: exige x-jay-token.
function auth(req, res, next) {
  if (!TOKEN) return next();
  if (req.get("x-jay-token") === TOKEN) return next();
  return res.status(401).json({ erro: "token inválido ou em falta" });
}

// ---------- API ----------
app.get("/api/health", (_req, res) => res.json({ ok: true, servico: "jay", versao: "1.0.0", hora: new Date().toISOString() }));

app.get("/api/resumo", auth, (_req, res) => {
  const lista = [...tarefas.values()];
  const receitas = financeiro.filter((f) => f.tipo === "receita").reduce((s, f) => s + f.valorMT, 0);
  const despesas = financeiro.filter((f) => f.tipo === "despesa").reduce((s, f) => s + f.valorMT, 0);
  res.json({
    tarefasTotal: lista.length,
    tarefasPendentes: lista.filter((t) => t.estado === "pendente").length,
    tarefasConcluidas: lista.filter((t) => t.estado === "concluida").length,
    receitasMT: receitas,
    despesasMT: despesas,
    saldoMT: receitas - despesas,
    sites: [{ nome: "AcadMZ", url: "https://acadmz.github.io/acadmz/", estado: "ativo" }],
    atividades: registo.slice(0, 12),
  });
});

app.get("/api/tarefas", auth, (_req, res) => res.json([...tarefas.values()].sort((a, b) => b.criadoEm.localeCompare(a.criadoEm))));
app.post("/api/tarefas", auth, (req, res) => {
  const titulo = String(req.body?.titulo || "").trim();
  if (!titulo) return res.status(400).json({ erro: "titulo em falta" });
  const t = novaTarefa(titulo, String(req.body?.prioridade || "normal"));
  res.status(201).json(t);
});
app.patch("/api/tarefas/:id", auth, (req, res) => {
  const t = tarefas.get(req.params.id);
  if (!t) return res.status(404).json({ erro: "tarefa não encontrada" });
  if (req.body?.estado) t.estado = String(req.body.estado);
  if (req.body?.notas !== undefined) t.notas = String(req.body.notas);
  if (req.body?.titulo) t.titulo = String(req.body.titulo);
  t.atualizadoEm = new Date().toISOString();
  log("tarefa", "Atualizada: " + t.titulo + " -> " + t.estado);
  res.json(t);
});
app.delete("/api/tarefas/:id", auth, (req, res) => {
  const t = tarefas.get(req.params.id);
  if (!t) return res.status(404).json({ erro: "tarefa não encontrada" });
  tarefas.delete(t.id);
  log("tarefa", "Apagada: " + t.titulo);
  res.json({ ok: true });
});

app.get("/api/financeiro", auth, (_req, res) => res.json(financeiro));
app.post("/api/financeiro", auth, (req, res) => {
  const item = {
    id: randomUUID(),
    tipo: req.body?.tipo === "despesa" ? "despesa" : "receita",
    valorMT: Number(req.body?.valorMT || 0),
    descricao: String(req.body?.descricao || "").trim(),
    data: String(req.body?.data || new Date().toISOString().slice(0, 10)),
  };
  if (!(item.valorMT > 0)) return res.status(400).json({ erro: "valorMT deve ser positivo" });
  financeiro.unshift(item);
  log("financeiro", item.tipo + " MT " + item.valorMT.toLocaleString("pt-PT") + " - " + item.descricao);
  res.status(201).json(item);
});

app.get("/api/atividades", auth, (_req, res) => res.json(registo.slice(0, 100)));

// ---------- Painel (ficheiros estáticos) ----------
app.use(express.static(frontend));
app.get("*", (_req, res) => res.sendFile(join(frontend, "index.html")));

const servidor = createServer(app);
servidor.listen(PORT, "127.0.0.1", () => {
  console.log("JAY a correr em http://127.0.0.1:" + PORT + " (Fase 1 local, custo 0 MT)");
  log("sistema", "JAY iniciado (Fase 1)");
});

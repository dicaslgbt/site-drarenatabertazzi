// Edge Function "ditado" · Portal Dra. Renata Bertazzi
// Recebe o áudio do ditado (ou um texto, para teste), transcreve e encaixa no modelo de prontuário.
// O áudio NÃO é guardado: só passa por aqui e é descartado.
//
// Segredos necessários (Supabase → Edge Functions → Secrets):
//   OPENAI_API_KEY     → transcrição do áudio (gpt-4o-transcribe)
//   ANTHROPIC_API_KEY  → opcional: encaixe no modelo com Claude (sem ela, usa a OpenAI)
// SUPABASE_URL e SUPABASE_ANON_KEY já existem automaticamente.

import { createClient } from "jsr:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const MODELO_CLAUDE = "claude-sonnet-5-5";

// Modelos da Dra. Renata (texto em maiúsculas, como ela usa no prontuário)
const MODELOS: Record<string, string> = {
  consulta: `*CONSULTA*

NEGA DM // HAS
NEGA INFARTO // AVC
NEGA USO DE COLIRIOS OU GLAUCOMA NA FAMILIA

VEIO PARA CONSULTA DE ROTINA

* AV:
- OD:
- OE:

* PIO :

* BIO
- OD: OLHO CALMO, FACICO
- OE: OLHO CALMO, FACICO

* BIO DE FUNDO:
- OD: ESCAV. FISIOL.
- OE: ESCAV. FISIOL.

* CD:
- FAÇO REFRAÇÃO`,

  preop: `*PRÉ-OPERATÓRIO*

NEGA DM // HAS
NEGA INFARTO // AVC
QUEIXA DE BAIXA VISUAL PROGRESSIVA

* AV CC:
- OD:
- OE:

* PIO :

* BIO
- OD: CATARATA NUCLEAR __+
- OE: CATARATA NUCLEAR __+

* BIO DE FUNDO:
- OD: ESCAV. FISIOL.
- OE: ESCAV. FISIOL.

* BIOMETRIA:
- OD: LIO __ D
- OE: LIO __ D

* CD:
- INDICO FACO + LIO EM __
- SOLICITO EXAMES PRÉ-OPERATÓRIOS`,

  posop: `*PÓS-OPERATÓRIO*

__º DIA DE PO DE FACO + LIO EM __
SEM QUEIXAS

* AV SC:
- OD:
- OE:

* PIO :

* BIO
- __: CÓRNEA TRANSPARENTE, CA FORMADA, LIO TÓPICA

* CD:
- MANTENHO COLÍRIOS CONFORME PRESCRIÇÃO
- RETORNO EM __`,

  injecao: `*RETINA / INJEÇÃO*

__ EM __
__ª APLICAÇÃO DE __

* AV CC:
- OD:
- OE:

* PIO :

* BIO DE FUNDO / OCT:
- OD:
- OE:

* CD:
- INDICO INJEÇÃO INTRAVÍTREA DE __ EM __
- PRÓXIMA APLICAÇÃO EM __ SEMANAS`,
};

const INSTRUCOES = `Você preenche o prontuário oftalmológico da Dra. Renata Bertazzi a partir de um ditado curto feito por ela depois da consulta.

ESCOLHA DO MODELO: pelo tipo que a Dra. diz, normalmente NO FIM do ditado (ela começa pelo nome do paciente) — "consulta" → consulta; "pré-op"/"pré-operatório"/"avaliação para cirurgia" → preop; "pós-op"/"pós-operatório" → posop; "injeção"/"retina" → injecao. Se não disser, use consulta.

REGRAS DE PREENCHIMENTO (muito importantes):
1. Comece do texto do modelo escolhido, sem mudar a ordem nem o estilo (MAIÚSCULAS, "* " para seções, "- OD:"/"- OE:").
2. As linhas do modelo que já vêm preenchidas são o NORMAL: mantenha-as quando a Dra. não ditar nada diferente sobre aquele item.
3. Quando ela ditar um achado, ele SUBSTITUI o normal daquele olho/item. "AO" ou "ambos" vale para OD e OE. Quando ela der dois valores seguidos (ex.: "PIO 14 e 15", "AV 20/40 e 20/25"), o primeiro é OD e o segundo OE.
4. NUNCA invente valor, achado, droga, lente ou data. Campo vazio no modelo que ela não ditou fica com "___" e entra na lista "pendentes".
5. Antecedentes ditados (ex.: "diabética", "usa timolol") substituem a linha "NEGA ..." correspondente.
6. Coisas ditadas que não cabem em nenhum item vão numa linha "* OBS:" antes do "* CD:".
7. Escreva PIO como "14 / 15 MMHG" (OD / OE) e acuidade como ditada (ex.: 20/40).
8. Não inclua o nome do paciente, o local nem o convênio no texto do prontuário.

Responda SOMENTE com um JSON válido, sem nada antes ou depois, neste formato:
{
  "modelo": "consulta|preop|posop|injecao",
  "paciente_nome": "nome completo como ditado, ou null",
  "local": "OA Palmas|OA Paraíso|ICOG Palmas|ICOG Porto|OPUS ou null",
  "convenio": "texto ou null",
  "texto": "prontuário final, com quebras de linha \\n",
  "pendentes": ["itens que ficaram com ___"],
  "retorno_dias": número de dias até o retorno se ditado (1 mês = 30, 1 ano = 365), senão null,
  "indicacao_cirurgia": "ex.: FACO + LIO OD, ou null",
  "proxima_injecao_dias": número de dias se ditado, senão null
}`;

async function transcrever(audio: File): Promise<string> {
  const key = Deno.env.get("OPENAI_API_KEY");
  if (!key) throw new Error("Falta o segredo OPENAI_API_KEY no Supabase.");
  const fd = new FormData();
  fd.append("file", audio, audio.name || "ditado.webm");
  fd.append("model", "gpt-4o-transcribe");
  fd.append("language", "pt");
  fd.append(
    "prompt",
    "Ditado de oftalmologista: AV, PIO, biomicroscopia, BIO, fundoscopia, OD, OE, AO, escavação fisiológica, fácico, pseudofácico, catarata nuclear, facoemulsificação, faco, LIO, OCT, DMRI, edema macular, aflibercepte, ranibizumabe, faricimabe, colírio, retorno.",
  );
  const r = await fetch("https://api.openai.com/v1/audio/transcriptions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}` },
    body: fd,
  });
  if (!r.ok) throw new Error(`Transcrição falhou (${r.status}): ${await r.text()}`);
  return (await r.json()).text ?? "";
}

async function encaixar(ditado: string) {
  const modelos = Object.entries(MODELOS).map(([k, v]) => `### MODELO "${k}"\n${v}`).join("\n\n");
  const key = Deno.env.get("ANTHROPIC_API_KEY");
  if (!key) return encaixarOpenAI(ditado, modelos);
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({
      model: MODELO_CLAUDE,
      max_tokens: 2000,
      system: `${INSTRUCOES}\n\n${modelos}`,
      messages: [{ role: "user", content: `DITADO DA DRA.:\n"""${ditado}"""` }],
    }),
  });
  if (!r.ok) throw new Error(`Formatação falhou (${r.status}): ${await r.text()}`);
  const out = await r.json();
  const txt: string = (out.content ?? []).map((c: { text?: string }) => c.text ?? "").join("");
  const m = txt.match(/\{[\s\S]*\}/);
  if (!m) throw new Error("A IA não devolveu o formato esperado.");
  return JSON.parse(m[0]);
}

// Só com a chave da OpenAI (quando não houver ANTHROPIC_API_KEY)
async function encaixarOpenAI(ditado: string, modelos: string) {
  const key = Deno.env.get("OPENAI_API_KEY");
  if (!key) throw new Error("Falta a chave OPENAI_API_KEY no Supabase (Edge Functions → Secrets).");
  const r = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "gpt-4.1",
      temperature: 0,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: `${INSTRUCOES}\n\n${modelos}` },
        { role: "user", content: `DITADO DA DRA.:\n"""${ditado}"""` },
      ],
    }),
  });
  if (!r.ok) throw new Error(`Formatação falhou (${r.status}): ${await r.text()}`);
  const out = await r.json();
  return JSON.parse(out.choices?.[0]?.message?.content ?? "{}");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ erro: "use POST" }, 405);
  try {
    // Só quem está em usuarios_autorizados pode usar
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
      db: { schema: "renata" },
      global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
    });
    const { data: ok, error } = await sb.rpc("autorizado");
    if (error || !ok) return json({ erro: "Sem permissão. Entre no portal com o seu e-mail autorizado." }, 403);

    let ditado = "";
    const tipo = req.headers.get("content-type") ?? "";
    if (tipo.includes("multipart/form-data")) {
      const form = await req.formData();
      const audio = form.get("audio");
      if (!(audio instanceof File) || audio.size < 1000) return json({ erro: "Áudio vazio ou curto demais." }, 400);
      if (audio.size > 20_000_000) return json({ erro: "Áudio longo demais (máx. ~10 min)." }, 400);
      ditado = await transcrever(audio);
    } else {
      ditado = String((await req.json()).texto ?? "");
    }
    ditado = ditado.trim();
    if (!ditado) return json({ erro: "Não entendi nada no áudio. Tente de novo, mais perto do microfone." }, 400);

    const r = await encaixar(ditado);
    return json({ transcricao: ditado, ...r });
  } catch (e) {
    return json({ erro: e instanceof Error ? e.message : String(e) }, 500);
  }
});

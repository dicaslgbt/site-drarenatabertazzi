/* ===== Novo layout do portal (dez/2026) =====
   Telas: Agenda cheia · WhatsApp · Cirurgias · Injeções · Pacientes · Decisões.
   Usa os mesmos dados e regras do index.html (carregado antes deste arquivo).
   Datas de cirurgia e aplicação vêm da agenda dos sistemas (EyecareBI e Amigo); a indicação vem das planilhas. */

const NV_FIM="\n\nCom carinho, da sua oftalmologista Dra. Renata Bertazzi\nwww.drarenatabertazzi.com.br\n@dra.renatabertazzi";
const NV_FERIADOS=["01-01","04-21","05-01","09-07","10-12","11-02","11-15","11-20","12-25"];
const NV_FORA=/CANCEL|MISSED/;
const nvMed=a=>{ if(!a.length) return 0; const s=[...a].sort((x,y)=>x-y), m=Math.floor(s.length/2); return s.length%2?s[m]:(s[m-1]+s[m])/2; };
const nvPagPlano=p=>ehPart(p)?"particular":ehPlano(p)?"convenio":"";
const nvPagTx={particular:"Particular",convenio:"Convênio","":"Pagamento não informado"};
const nvTel=t=>{ const f=fones(t)[0]; if(!f) return "sem telefone"; const x=f.replace(/^55(?=\d{10,11}$)/,""); return x.length===11?`(${x.slice(0,2)}) ${x.slice(2,7)}-${x.slice(7)}`:x.length===10?`(${x.slice(0,2)}) ${x.slice(2,6)}-${x.slice(6)}`:f; };
const nvSemFiltro=fn=>{ const a=S.fLocal; S.fLocal=""; try{ return fn(); } finally{ S.fLocal=a; } };
const nvLoc=l=>!S.fLocal||(S.fLocal==="sem"?!l:l===S.fLocal);
const nvPag=p=>!S.fPag||p===S.fPag;
const nvTrat=x=>sexoDe(x)==="f"?["Sra.","a senhora"]:["Sr.","o senhor"];
const nvMesNome=(d,o)=>d.toLocaleDateString("pt-BR",Object.assign({month:"long"},o||{}));
const nvCap=s=>s.charAt(0).toUpperCase()+s.slice(1);

/* ---------- Histórico por paciente (agenda dos sistemas) ---------- */
let _nvI=null;
function nvIdx(){
  const a=S.atend||[], h=hojeISO(); if(_nvI&&_nvI.a===a&&_nvI.p===S.pacientes&&_nvI.h===h) return _nvI.m;
  const m=new Map();
  a.forEach(x=>{ const k=chaveNome(x.paciente); if(!k) return; let P=m.get(k);
    if(!P){ P={k,nome:x.paciente,tel:null,nasc:null,pid:null,vis:[],fut:[],falt:[]}; m.set(k,P); }
    if(String(x.paciente).length>P.nome.length) P.nome=x.paciente; if(x.telefone) P.tel=P.tel||x.telefone; if(x.nascimento) P.nasc=P.nasc||x.nascimento; if(x.paciente_id) P.pid=x.paciente_id;
    const st=x.status||""; if(st==="FINISHED"){ if(x.data<=h) P.vis.push(x); } else if(NV_FORA.test(st)){ if(x.data<=h) P.falt.push(x); } else if(x.data>=h) P.fut.push(x); });
  const cad=new Map(); S.pacientes.forEach(p=>{ const k=chaveNome(p.nome); if(k&&!cad.has(k)) cad.set(k,p); });
  const ord=(x,y)=>x.data.localeCompare(y.data);
  m.forEach(P=>{ P.vis.sort(ord); P.fut.sort(ord); P.falt.sort(ord); P.cad=cad.get(P.k)||null; if(!P.tel&&P.cad) P.tel=P.cad.telefone;
    const u=P.vis.at(-1)||P.fut[0]||P.falt.at(-1); P.ult=P.vis.at(-1)?.data||null; P.local=u?.local||""; P.pag=nvPagPlano(u?.plano); P.plano=u?.plano||""; });
  cad.forEach((p,k)=>{ if(!m.has(k)) m.set(k,{k,nome:p.nome,tel:p.telefone,nasc:null,pid:null,vis:[],fut:[],falt:[],cad:p,ult:null,local:"",pag:"",plano:""}); });
  _nvI={a,p:S.pacientes,h,m}; return m;
}
function nvExames(P){ if(P._ex) return P._ex; const a=[...P.vis].reverse().find(x=>nomesExames(x).length); return P._ex=a?{data:a.data,l:[...new Set(P.vis.filter(x=>x.data===a.data).flatMap(nomesExames))]}:{data:null,l:[]}; }
const nvTxEx=P=>{ const e=nvExames(P); return e.data?`${esc(e.l.slice(0,3).join(", "))}${e.l.length>3?` e mais ${e.l.length-3}`:""}, ${br(e.data)}`:"Nenhum registrado"; };
const nvDeCaso=c=>nvIdx().get(chaveNome(pacOf(c).nome))||{k:chaveNome(pacOf(c).nome),nome:pacOf(c).nome,tel:pacOf(c).telefone,vis:[],fut:[],falt:[],cad:pacOf(c),pag:"",local:""};
const nvNaoEnviar=P=>!!((P.pid&&prefDe(P.pid)?.nao_enviar)||prefDe("n:"+normNome(P.nome))?.nao_enviar);

/* ---------- Próximos procedimentos: agenda dos sistemas + datas marcadas no portal ---------- */
function nvProx(){
  const out=[], h=hojeISO();
  nvIdx().forEach(P=>P.fut.forEach(a=>{ const t=classeItem(a.itens); if(!TIPO_LABEL[t]) return;
    if(out.some(o=>o.P===P&&o.tipo===t&&o.data===a.data)) return;
    const cs=P.cad?S.casos.filter(c=>c.paciente_id===P.cad.id&&c.tipo===t&&c.etapa!=="desistiu"):[]; const c=cs.find(x=>!["finalizado","realizado","pos_op"].includes(x.etapa))||null;
    out.push({P,k:P.k,nome:P.nome,tel:P.tel,tipo:t,data:a.data,hora:a.inicio?new Date(a.inicio).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit",timeZone:"America/Araguaina"}):"",local:a.local||"",pag:(c&&c.pagamento)||nvPagPlano(a.plano),c,txt:c&&c.procedimento?`${c.procedimento}${c.olho?" "+c.olho:""}`:nvItem(a.itens),fonte:/^ICOG/.test(a.local||"")?"Amigo":"EyecareBI"}); }));
  nvSemFiltro(procsAgendados).filter(x=>x.data>=h).forEach(x=>{ const P=nvDeCaso(x.c); if(out.some(o=>o.k===P.k&&o.tipo===x.c.tipo)) return;
    out.push({P,k:P.k,nome:P.nome,tel:P.tel||pacOf(x.c).telefone,tipo:x.c.tipo,data:x.data,hora:"",local:x.c.local||"",pag:x.c.pagamento||"",c:x.c,txt:`${x.c.procedimento||TIPO_LABEL[x.c.tipo]}${x.c.olho?" "+x.c.olho:""}`,fonte:"Portal"}); });
  return out.sort((a,b)=>(a.data+a.hora).localeCompare(b.data+b.hora));
}
function nvItem(t){ t=String(t||"").toUpperCase(); const r=[]; if(/FACECT|FACOEM/.test(t)) r.push("Catarata"); if(/VITRECT/.test(t)) r.push("Vitrectomia"); if(/PTERIG/.test(t)) r.push("Pterígio"); if(/LUCENTIS/.test(t)) r.push("Lucentis"); if(/EYLIA/.test(t)) r.push("Eylia"); if(/AVASTIN/.test(t)) r.push("Avastin"); if(/VABYSMO/.test(t)) r.push("Vabysmo"); if(/CAPSULOTOMIA|YAG/.test(t)) r.push("YAG laser"); else if(/FOTOCOAG|PANFOTO/.test(t)) r.push("Fotocoagulação");
  return r.length?r.join(" + "):TIPO_LABEL[classeItem(t)]||""; }

/* ---------- Registro das mensagens (tabela mensagens; sem ela, guarda no aparelho) ---------- */
let _nvL=null; const nvLog=()=>{ if(S.msgs) return S.msgs; if(_nvL) return _nvL; try{ _nvL=JSON.parse(localStorage.getItem("nvMsgs")||"[]"); }catch(e){ _nvL=[]; } return _nvL; };
async function nvCarregaLog(){ const r=await sb.from("mensagens").select("*").order("criado_em",{ascending:false}).limit(5000); S.msgs=r.error?null:(r.data||[]); _nvG=null; }
const nvReg=(k,tipo,ref)=>nvLog().find(m=>m.paciente===k&&m.tipo===tipo&&(!ref||m.ref===ref))||null;
async function nvMarca(x,status){
  const row={paciente:x.k,nome:x.nome,tipo:x.tipo,ref:x.ref||null,status,em:hojeISO(),adiar_ate:status==="adiado"?iso(addDias(hoje(),30)):null,por:S.user?.email||null};
  if(S.msgs){ const {error}=await sb.from("mensagens").insert(row); if(!error){ await nvCarregaLog(); render(); toast("Registrado ✔"); return; } toast("Não foi possível salvar: "+error.message); return; }
  const L=nvLog(); L.unshift(row); try{ localStorage.setItem("nvMsgs",JSON.stringify(L.slice(0,3000))); }catch(e){} _nvG=null; render(); toast("Registrado neste aparelho ✔");
}

/* ---------- Grupos para chamar: cada paciente em um só ---------- */
const NV_G=[["injecao","Injeção e laser","Próxima aplicação, primeira aplicação ou reavaliação pendente","Ligar"],
 ["indicado","Cirurgia ou tratamento indicado, sem data","Indicação da planilha sem data na agenda dos sistemas","Ligar e tirar a dúvida do orçamento ou da guia"],
 ["faltou","Faltou ou cancelou","Não remarcou nos últimos 100 dias","Mensagem curta oferecendo data"],
 ["risco","Retina, diabetes e glaucoma","Retorno vencido ou vencendo até o fim do mês","Mensagem e ligação em 2 dias"],
 ["catarata","Catarata para reavaliar","Diagnóstico no prontuário, sem cirurgia","Mensagem e ligação em 2 dias"],
 ["checkup","Checkup anual","Prazo do retorno até o fim do mês","Mensagem, em lotes por clínica"]];
let _nvG=null;
const nvMes=()=>{ const h=hoje(), o=S.nvMes==="0"?0:1; return new Date(h.getFullYear(),h.getMonth()+o,1); };
function nvGrupos(){
  const m0=nvMes(), fim=iso(new Date(m0.getFullYear(),m0.getMonth()+1,0)), h=hojeISO();
  const sig=[S.atend,S.casos,S.sessoes,S.msgs,S.exLemb,S.exConds,S.pacCid,fim,h,S.cprefs]; if(_nvG&&_nvG.sig.every((x,i)=>x===sig[i])) return _nvG.v;
  const out=[], usados=new Set();
  const põe=(g,P,o)=>{ if(!P||!P.k||usados.has(P.k)||P.fut.length) return; usados.add(P.k); if(nvNaoEnviar(P)) return;
    const x=Object.assign({g,tipo:"grupo_"+g,P,k:P.k,nome:P.nome,tel:P.tel,local:P.local,pag:P.pag},o); x.ref=x.ref||P.ult||null;
    const r=x.E?x.E.lemb:nvReg(x.k,x.tipo,x.ref); x.est=!r?"chamar":r.status==="enviado"?"enviada":r.status==="nao_enviar"?"fora":(r.adiar_ate&&r.adiar_ate>h)?"fora":"chamar"; x.reg=r; out.push(x); };
  const ESTI={late:"Aplicação vencida",lembrar:"Agendar a próxima",primeira:"Primeira aplicação sem data",avaliar:"Ciclo completo, reavaliar",pausa:"Parado há mais de 60 dias"}, PR=["late","primeira","lembrar","avaliar","pausa"];
  S.casos.filter(c=>c.tipo!=="cirurgia"&&c.etapa==="em_tratamento").map(c=>({c,st:statusTrat(c)})).filter(x=>ESTI[x.st.estado]).sort((a,b)=>PR.indexOf(a.st.estado)-PR.indexOf(b.st.estado))
    .forEach(({c,st})=>põe("injecao",nvDeCaso(c),{c,st,local:c.local||nvDeCaso(c).local,pag:c.pagamento||"",why:`${ESTI[st.estado]} · ${TIPO_LABEL[c.tipo]}${c.olho?" "+c.olho:""}${st.ultima?` · última em ${br(st.ultima)}`:""}`,ref:st.ultima||c.data_indicacao}));
  S.casos.filter(c=>ABERTAS.includes(c.etapa)||(c.etapa==="fechado"&&!(c.data_agendada>=h))).sort((a,b)=>(b.data_indicacao||"").localeCompare(a.data_indicacao||""))
    .forEach(c=>põe("indicado",nvDeCaso(c),{c,local:c.local||nvDeCaso(c).local,pag:c.pagamento||"",why:`${TIPO_LABEL[c.tipo]}${c.procedimento?" "+c.procedimento:""}${c.olho?" "+c.olho:""} · ${c.data_indicacao?`indicada em ${br(c.data_indicacao)}`:"sem data de indicação"}`,ref:c.data_indicacao}));
  const lim=iso(addDias(hoje(),-100));
  nvIdx().forEach(P=>{ const f=P.falt.at(-1); if(f&&f.data>=lim&&!(P.ult&&P.ult>=f.data)) põe("faltou",P,{local:f.local||P.local,pag:P.pag||nvPagPlano(f.plano),why:`${/CANCEL/.test(f.status)?"Cancelou":"Faltou"} em ${br(f.data)}`,ref:f.data}); });
  pacientesExames(true).filter(E=>!["marcado","ciclo"].includes(E.sit)&&(E.vence<=fim||E.falta<=0)).sort((a,b)=>a.falta-b.falta).forEach(E=>{ const P=nvIdx().get(E.k);
    const g=EX_LEVE.includes(E.g)?"checkup":E.g==="catarata"?"catarata":"risco";
    põe(g,P,{E,local:E.local,why:`${EX_G[E.g].nome} · ${E.falta<=0?`retorno venceu em ${br(E.vence)}`:`retorno até ${br(E.vence)}`}`,ref:E.base}); });
  _nvG={sig,v:out}; return out;
}

/* ---------- Vagas: movimento de costume por clínica e dia da semana ---------- */
function nvVagas(){
  const ini=iso(addDias(hoje(),-100)), h=hojeISO(), D={};
  (S.atend||[]).forEach(a=>{ if(a.status!=="FINISHED"||a.data<ini||a.data>=h) return; const k=a.local+"|"+parse(a.data).getDay(); ((D[k]=D[k]||{})[a.data]=D[k][a.data]||new Set()).add(chaveNome(a.paciente)); });
  return (l,w)=>{ const d=D[l+"|"+w]; return d?Math.max(1,Math.round(nvMed(Object.values(d).map(s=>s.size)))):0; };
}
// Até que dia a agenda de cada sistema foi lida
function nvLido(){ const s=(S.syncs||[]).filter(x=>(x.origem||"eyecare")==="eyecare"&&x.ate).sort((a,b)=>String(b.em).localeCompare(String(a.em))); if(!s.length) return {em:null,de:()=>""};
  const d0=String(s[0].em).slice(0,10), u=s.filter(x=>String(x.em).slice(0,10)===d0).map(x=>x.ate).sort();
  const ult=s.map(x=>x.ate).sort(); return {em:s[0].em,de:l=>/^ICOG/.test(l)?(ult.at(-1)):(u[0])}; }
function nvMesDados(){
  const m0=nvMes(), V=nvVagas(), L=nvLido(), h=hojeISO(), M={};
  (S.atend||[]).forEach(a=>{ if(NV_FORA.test(a.status||"")||!a.data.startsWith(iso(m0).slice(0,7))) return; const k=a.data+"|"+a.local; (M[k]=M[k]||new Set()).add(chaveNome(a.paciente)); });
  const ult=new Date(m0.getFullYear(),m0.getMonth()+1,0).getDate(), dias=[];
  for(let i=1;i<=ult;i++){ const d=new Date(m0.getFullYear(),m0.getMonth(),i), w=d.getDay(), ds=iso(d); if(w<1||w>5) continue; const fer=NV_FERIADOS.includes(ds.slice(5));
    const sl=(AGENDA[w]||[]).map(([l])=>({l,cap:fer?0:V(l,w),n:(M[ds+"|"+l]||{size:0}).size,lido:ds<=L.de(l)||ds<h}));
    dias.push({ds,i,w,fer,passou:ds<h,sl}); }
  return {m0,dias,L};
}

/* ---------- Fila do WhatsApp ---------- */
const NV_TP={aniversario:"Aniversário",pos:"Pós-operatório",posinj:"Pós-injeção e laser",vespera:"Antes do procedimento",proxinj:"Próxima aplicação",faltou:"Remarcar"};
function nvFila(){
  const out=[], h=hojeISO(), ano=anoAtual();
  aniversariantes(0).filter(x=>!prefDe(x.c.k).nao_enviar&&prefDe(x.c.k).aniv_ano!==ano&&telIntl(x.c.tel)).forEach(x=>out.push({t:"aniversario",k:x.c.k,nome:x.c.nome,tel:x.c.tel,local:x.c.local||"",pag:nvIdx().get(chaveNome(x.c.nome))?.pag||"",why:`Faz ${x.idade} anos hoje`,aniv:x.c.k}));
  const tem=new Set();
  nvSemFiltro(()=>procsRealizados(46)).forEach(x=>{
    if(x.k==="portal"&&!x.conf) return; const tipo=tipoDe(x), P=x.k==="portal"?nvDeCaso(x.c):nvIdx().get(chaveNome(x.a.paciente)); if(!P||nvNaoEnviar(P)) return;
    const d=desde(x.data), passo=d>=1&&d<=6?"dia1":d>=7&&d<=13?"sem1":d>=30&&d<=40?"mes1":null; if(!passo||(tipo!=="cirurgia"&&passo==="mes1")||(tipo==="laser"&&passo!=="dia1")) return;
    const ch=P.k+x.data+tipo; if(tem.has(ch)) return; tem.add(ch);
    const tp=`${tipo}_${passo}`; if((passo==="dia1"&&x.pos?.whatsapp_em)||nvReg(P.k,tp,x.data)) return;
    const nome=x.k==="portal"?(x.c.procedimento||TIPO_LABEL[tipo])+(x.c.olho?" "+x.c.olho:""):nvItem(x.a.itens);
    out.push({t:tipo==="cirurgia"?"pos":"posinj",k:P.k,nome:P.nome,tel:P.tel,local:x.k==="portal"?x.c.local||P.local:x.a.local,pag:x.k==="portal"?x.c.pagamento||P.pag:nvPagPlano(x.a.plano),why:`${nome}, ${br(x.data)} · ${{dia1:"dia 1",sem1:"1ª semana",mes1:"1º mês"}[passo]}`,tipo:tp,ref:x.data,passo,proc:tipo,pnome:nome,poskey:passo==="dia1"&&x.k==="portal"?`${x.c.id}|${x.ses?x.ses.id:""}`:null}); });
  let lim=addDias(hoje(),1); while(lim.getDay()===0||lim.getDay()===6) lim=addDias(lim,1); const li=iso(lim);
  nvProx().filter(x=>x.data>h&&x.data<=li&&!nvNaoEnviar(x.P)&&!nvReg(x.k,"vespera_"+x.tipo,x.data)).forEach(x=>out.push({t:"vespera",k:x.k,nome:x.nome,tel:x.tel,local:x.local,pag:x.pag,why:`${TIPO_LABEL[x.tipo]} ${x.txt===TIPO_LABEL[x.tipo]?"":x.txt} em ${br(x.data)}${x.hora?" às "+x.hora:""}`,tipo:"vespera_"+x.tipo,ref:x.data,proc:x.tipo,hora:x.hora}));
  nvGrupos().filter(x=>x.est==="chamar"&&((x.g==="injecao"&&["late","lembrar"].includes(x.st.estado))||(x.g==="faltou"&&desde(x.ref)<=30))).forEach(x=>out.push(Object.assign({},x,{t:x.g==="faltou"?"faltou":"proxinj"})));
  return out;
}
function nvTexto(x){
  const [tr,pr]=nvTrat(x), oi=`Olá, ${tr} ${primeiroNome(x.nome)}. Aqui é da equipe da Dra. Renata Bertazzi.\n\n`;
  const alerta="Se tiver dor forte, piora da visão, olho muito vermelho ou com secreção, fale com a gente na mesma hora.";
  if(x.E) return textoExMsg(x.E);
  if(x.t==="vespera"){ const d=parse(x.ref).toLocaleDateString("pt-BR",{weekday:"long",day:"2-digit",month:"2-digit"}); return oi+`${x.proc==="cirurgia"?"A sua cirurgia":x.proc==="injecao"?"A sua aplicação":"O seu laser"} está ${x.proc==="laser"?"marcado":"marcada"} para ${d}${x.hora?", às "+x.hora:""}${x.local?", na clínica "+x.local:""}. Podemos confirmar a sua presença?\n\nSe tiver qualquer dúvida sobre o preparo, é só responder por aqui.`+NV_FIM; }
  if(x.passo){ const p=x.proc==="cirurgia"?"da sua cirurgia":x.proc==="injecao"?"da aplicação":"do laser";
    if(x.passo==="dia1") return oi+`Como ${pr} está depois ${p} de ${br(x.ref).slice(0,5)}? Use os colírios nos horários da receita, com as mãos limpas, e não coce nem aperte o olho.\n\n${alerta}`+NV_FIM;
    if(x.passo==="sem1") return oi+`Já faz ${desde(x.ref)===7?"uma semana":desde(x.ref)+" dias"} ${p}. Como ${pr} está se sentindo?\n\n${alerta}\n\nÉ importante não faltar ao retorno.`+NV_FIM;
    return oi+`Já faz cerca de um mês ${p}. Como está a sua visão?\n\nSe ainda não fez o retorno, responda esta mensagem e marcamos a melhor data.\n\n${alerta}`+NV_FIM; }
  if(x.g==="injecao"){ const e=x.st.estado; if(["avaliar","primeira"].includes(e)) return oi+(e==="primeira"?"Gostaríamos de marcar a data da sua primeira aplicação, indicada pela Dra. Renata. Qual o melhor dia?":"O seu ciclo de tratamento foi concluído e a Dra. Renata gostaria de reavaliar. Podemos marcar a consulta?")+`\n\n${contatoAgenda(x.local)}`+NV_FIM;
    return oi+`${x.st.vence?`A sua próxima aplicação ${iso(x.st.vence)<hojeISO()?"estava prevista":"está prevista"} para ${br(iso(x.st.vence)).slice(0,5)}.`:"Está na hora da sua próxima aplicação."} O tratamento funciona em sequência, por isso a data é importante.\n\nPodemos marcar?\n\n${contatoAgenda(x.local)}`+NV_FIM; }
  if(x.g==="indicado") return oi+`A Dra. Renata indicou ${x.c&&x.c.tipo==="cirurgia"?"uma cirurgia":"um tratamento"} para ${pr} e ainda não temos a data marcada. Ficou alguma dúvida em que possamos ajudar?\n\nSe ${pr} já fez em outro lugar, por favor nos avise.\n\n${contatoAgenda(x.local)}`+NV_FIM;
  return oi+`A sua consulta não aconteceu na data marcada e gostaríamos de cuidar disso com ${pr}. Qual o melhor dia para remarcar?\n\n${contatoAgenda(x.local)}`+NV_FIM;
}
let _nvItens=[];
const nvGuarda=x=>(_nvItens.push(x)-1);
function nvFolhaMsg(x){
  const f=telIntl(x.tel);
  abrir(`<header><div><h2>${esc(nomeCurto(x.nome))}</h2><div class="sub">${esc(x.why)} · ${esc(nvTel(x.tel))}</div></div><button class="close" data-close aria-label="Fechar">×</button></header>
  <form id="fnv" class="form"><label>Mensagem (pode ajustar antes de enviar)<textarea id="nvTxt" rows="13">${esc(nvTexto(x))}</textarea></label>
  <button class="btn okb" type="submit">${f?"Abrir WhatsApp e marcar como enviada":"Sem telefone: marcar como avisado"}</button>${f?`<button class="btn ghost" type="button" id="nvSo">Só marcar como enviada</button>`:""}</form>`);
  const grava=()=>{ fechar(); nvStatus(x,"enviado"); };
  $("#fnv").addEventListener("submit",e=>{ e.preventDefault(); if(f) window.open(`https://api.whatsapp.com/send?phone=${f}&text=${encodeURIComponent($("#nvTxt").value)}`,"_blank","noopener"); grava(); });
  if($("#nvSo")) $("#nvSo").addEventListener("click",grava);
}
function nvStatus(x,st){ if(x.E) return marcaExame(x.E,st,st==="adiado"?{adiar_ate:iso(addDias(hoje(),30))}:null).then(()=>{ _nvG=null; render(); }); return nvMarca(x,st); }

/* ---------- Peças de tela ---------- */
const nvNum=n=>Number(n).toLocaleString("pt-BR");
const nvNome=P=>P.cad?`<button class="nv-nome" data-pac="${P.cad.id}">${esc(nomeTitulo(P.nome))}</button>`:`<b class="nv-nome">${esc(nomeTitulo(P.nome))}</b>`;
const nvTag=(t,c)=>`<span class="nv-tag ${c||""}">${t}</span>`;
const nvBt=(on,attr,t)=>`<button class="nv-f" ${attr} aria-pressed="${!!on}">${t}</button>`;
function nvFiltros(pag){ return `<div class="nv-fs"><div role="group" aria-label="Clínica">${nvBt(!S.fLocal,'data-floc=""',"Todas as clínicas")}${LOCAIS.map(l=>nvBt(S.fLocal===l,`data-floc="${l}"`,l)).join("")}</div>${pag?`<div role="group" aria-label="Pagamento">${nvBt(!S.fPag,'data-fpag=""',"Convênio e particular")}${nvBt(S.fPag==="convenio",'data-fpag="convenio"',"Convênio")}${nvBt(S.fPag==="particular",'data-fpag="particular"',"Particular")}</div>`:""}</div>`; }
const nvTopo=(t,s,x)=>`<div class="nv-topo"><div><h1>${t}</h1><p>${s}</p></div>${x||""}</div>`;
function nvTab(cols,rows,foot){ const al=i=>cols[i][1]?' class="n"':""; const linha=(r,tf)=>`<tr>${r.map((c,i)=>i===0?`<th scope="row">${c}</th>`:`<td${al(i)}>${c}</td>`).join("")}</tr>`;
  return `<div class="nv-tw"><table class="nv-t"><thead><tr>${cols.map((c,i)=>`<th scope="col"${al(i)}>${c[0]}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>linha(r)).join("")}</tbody>${foot?`<tfoot>${linha(foot)}</tfoot>`:""}</table></div>`; }
const NV_MAX=40;
function nvLista(id,L,linha,vazio){ const tudo=S.nvTudo===id; return `<div class="nv-l">${(tudo?L:L.slice(0,NV_MAX)).map(linha).join("")||`<p class="nv-v">${vazio}</p>`}</div>${L.length>NV_MAX?`<button class="linkbtn" data-pset="nvTudo=${tudo?"":id}">${tudo?"Mostrar menos":`Mostrar todos os ${L.length}`}</button>`:""}`; }
function nvAvisoTab(){ return S.msgs===null?`<p class="nv-av">O registro das mensagens está guardado só neste aparelho. Para valer para toda a equipe, rode uma vez o arquivo <b>controle/sql/2026-12-16-mensagens.sql</b> no SQL Editor do Supabase.</p>`:""; }
function nvSyncBox(){ const L=nvLido(); const h=L.em?(Date.now()-new Date(L.em))/36e5:999, velho=h>80; return `<div class="nv-sync ${velho?"velho":""}"><span>${L.em?`Agenda dos sistemas lida em ${new Date(L.em).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})}`:"Agenda dos sistemas ainda não foi lida"}</span><button class="btn small" data-act="sync">Atualizar</button></div>`; }

/* ---------- 1. Agenda cheia ---------- */
function telaAgendaCheia(){
  const D=nvMesDados(), G=nvGrupos().filter(x=>x.est==="chamar"), mes=nvMesNome(D.m0), h=hojeISO();
  const loc={}; LOCAIS.forEach(l=>loc[l]={cap:0,n:0}); D.dias.forEach(d=>{ if(d.passou) return; d.sl.forEach(s=>{ loc[s.l].cap+=s.cap; loc[s.l].n+=s.n; }); });
  const capT=LOCAIS.reduce((a,l)=>a+loc[l].cap,0), nT=LOCAIS.reduce((a,l)=>a+loc[l].n,0);
  const fila=nvFila(), conf=nvAConfirmar().length, inj=nvTrats().filter(x=>x.e==="late").length, semd=nvSemData().length, an=fila.filter(x=>x.t==="aniversario").length, pos=fila.filter(x=>["pos","posinj"].includes(x.t)).length;
  const cel=(n,t,tab,l,x)=>`<div><b>${nvNum(n)}</b><span>${t}</span><button class="linkbtn" data-tab="${tab}" ${x||""}>${l}</button></div>`;
  const sem=[]; let cur=null; D.dias.forEach(d=>{ if(!cur||d.w<=cur.at(-1).w){ cur=[]; sem.push(cur); } cur.push(d); });
  const dia=d=>!d?`<div class="nv-dia fora"></div>`:`<div class="nv-dia ${d.passou?"foi":""}"><strong>${d.i}</strong>${d.fer?`<small>Feriado</small>`:d.sl.filter(s=>nvLoc(s.l)).map(s=>{ const p=s.cap?s.n/s.cap:1; const c=!s.lido?"nl":p>=.8?"ch":p>=.4?"me":"va"; return `<div class="nv-s ${c}"><b>${s.l}</b>${!s.lido&&!s.n?`cabem ${s.cap}`:`${s.n} de ${s.cap||s.n}`}</div>`; }).join("")}</div>`;
  const locs=LOCAIS.map(l=>{ const c=G.filter(x=>x.local===l).length, v=Math.max(0,loc[l].cap-loc[l].n); return {l,v,c,f:v-c}; }).sort((a,b)=>a.f-b.f);
  const grp=NV_G.map(([g,n,w,hw])=>({g,n,w,hw,q:G.filter(x=>x.g===g&&nvLoc(x.local)&&nvPag(x.pag)).length}));
  return nvTopo(`${nvCap(mes)} tem ${nvNum(nT)} ${nT===1?"paciente marcado":"pacientes marcados"}`,`No movimento de costume caberiam cerca de ${nvNum(capT)}. Há ${nvNum(G.length)} pacientes para chamar, separados por motivo.`,nvSyncBox())
  +`<section class="nv-hoje" aria-label="Para resolver hoje">${cel(an,"aniversários para dar parabéns hoje","whats","Dar parabéns",'data-pset="nvT=aniversario"')}${cel(pos,"pós-procedimento para enviar","whats","Enviar",'data-pset="nvT="')}${cel(conf,"procedimentos para confirmar se aconteceram","cirurgias","Confirmar")}${cel(inj,"aplicações vencidas","injecoes","Ver quem é")}${cel(semd,"cirurgias indicadas, sem data","cirurgias","Ver cirurgias")}</section>
  <div class="nv-fs"><div role="group" aria-label="Mês">${nvBt(S.nvMes==="0",'data-pset="nvMes=0"',nvCap(nvMesNome(hoje())))}${nvBt(S.nvMes!=="0",'data-pset="nvMes=1"',nvCap(nvMesNome(new Date(hoje().getFullYear(),hoje().getMonth()+1,1))))}</div></div>${nvFiltros(true)}
  <div class="nv-2"><section class="nv-g"><h2>Dias de atendimento</h2><div class="nv-tw"><div class="nv-cal"><div class="nv-cab"><span>Segunda</span><span>Terça</span><span>Quarta</span><span>Quinta</span><span>Sexta</span></div>${sem.map(s=>`<div class="nv-sem">${[1,2,3,4,5].map(w=>dia(s.find(d=>d.w===w))).join("")}</div>`).join("")}</div></div>
    <div class="nv-leg"><span><i class="va"></i>Vazia ou quase</span><span><i class="me"></i>Pela metade</span><span><i class="ch"></i>Cheia</span><span><i class="nl"></i>Data que ainda não foi lida nos sistemas</span></div></section>
  <section class="nv-p"><h2>Onde os grupos bastam</h2>${nvTab([["Clínica"],["Vagas",1],["Chamar",1],["Situação",1]],locs.map(x=>[x.l,x.v,x.c,x.f<=0?`<b class="bom">Sobra</b>`:`<b class="ruim">Faltam ${x.f}</b>`]),["Total",locs.reduce((a,x)=>a+x.v,0),locs.reduce((a,x)=>a+x.c,0),""])}
    <p class="nv-nota">Vagas = movimento de costume dos últimos 100 dias, menos quem já está marcado. Nem todos que chamarmos vão marcar.</p></section></div>
  <section><div class="nv-h"><h2>Quem chamar primeiro</h2></div><div class="nv-grps">${grp.map(x=>`<div><b>${nvNum(x.q)}</b><div><strong>${x.n}</strong><span>${x.w}</span></div><span>${x.hw}</span><button class="btn ghost" data-tab="chamar" data-pset="nvGr=${x.g}">Abrir lista</button></div>`).join("")}</div></section>`;
}

/* ---------- 2. WhatsApp ---------- */
function telaWhats(){
  const F0=nvFila(), F=F0.filter(x=>nvLoc(x.local)&&nvPag(x.pag)), t=S.nvT||"", L=F.filter(x=>!t||x.t===t);
  const ORD=["aniversario","pos","posinj","vespera","proxinj","faltou"]; L.sort((a,b)=>ORD.indexOf(a.t)-ORD.indexOf(b.t));
  const prox=aniversariantes(7).filter(x=>x.em>0).length, conf=nvAConfirmar().length;
  return nvTopo("WhatsApp de hoje","O pós só sai para quem teve o procedimento confirmado no prontuário ou pela equipe.",nvSyncBox())+nvAvisoTab()
  +`<div class="nv-fs"><div role="group" aria-label="Tipo de mensagem">${nvBt(!t,'data-pset="nvT="',`Tudo (${F.length})`)}${ORD.map(k=>nvBt(t===k,`data-pset="nvT=${k}"`,`${NV_TP[k]} (${F.filter(x=>x.t===k).length})`)).join("")}</div></div>${nvFiltros(true)}
  ${nvLista("fila",L,x=>{ const i=nvGuarda(x), P=nvIdx().get(chaveNome(x.nome))||{nome:x.nome}; return `<div class="nv-r"><div>${nvNome(P)}<small>${esc(x.why)}</small></div><div class="nv-r2">${NV_TP[x.t]}<small>${esc(x.local||"—")} · ${nvPagTx[x.pag||""]}</small></div><div class="nv-ac">${x.aniv?`<button class="btn small okb" data-ctaniv="${esc(x.aniv)}">Dar parabéns</button>`:x.poskey?`<button class="btn small okb" data-act="pos-whats" data-key="${x.poskey}">Enviar pós</button>`:`<button class="btn small okb" data-nv="msg" data-i="${i}">${telIntl(x.tel)?"Enviar WhatsApp":"Sem telefone"}</button>`}</div></div>`; },"Nada na fila de hoje com este filtro.")}
  <p class="nv-nota">Nos próximos 7 dias há mais ${prox} aniversários.${conf?` ${conf} procedimentos ainda precisam de confirmação antes do pós.`:""}</p>
  <div class="nv-links"><button class="btn ghost" data-tab="chamar">Chamar pacientes por grupo</button><button class="btn ghost" data-act="modelos">Modelos do pós-operatório</button><button class="btn ghost" data-act="ct-msg" data-tipo="aniversario">Texto do aniversário</button><button class="btn ghost" data-tab="cont">Natal e contatos</button></div>`;
}
function telaChamar(){
  const g=S.nvGr||"", e=S.nvEst||"chamar", B=nvGrupos().filter(x=>nvLoc(x.local)&&nvPag(x.pag)), T=B.filter(x=>!g||x.g===g), L=T.filter(x=>x.est===e), n=k=>T.filter(x=>x.est===k).length, I=NV_G.find(x=>x[0]===g);
  return `<button class="linkbtn" data-tab="painel">Voltar para a agenda</button>`+nvTopo(I?I[1]:"Chamar pacientes",(I?I[2]+". ":"")+"Quem marca consulta sai da lista quando a agenda é lida.")+nvAvisoTab()
  +`<div class="nv-fs"><div role="group" aria-label="Grupo">${nvBt(!g,'data-pset="nvGr="',`Todos (${B.filter(x=>x.est===e).length})`)}${NV_G.map(x=>nvBt(g===x[0],`data-pset="nvGr=${x[0]}"`,`${x[1]} (${B.filter(y=>y.g===x[0]&&y.est===e).length})`)).join("")}</div></div>${nvFiltros(true)}
  <div class="nv-fs"><div role="group" aria-label="Situação">${nvBt(e==="chamar",'data-pset="nvEst=chamar"',`Para chamar (${n("chamar")})`)}${nvBt(e==="enviada",'data-pset="nvEst=enviada"',`Mensagem enviada (${n("enviada")})`)}${nvBt(e==="fora",'data-pset="nvEst=fora"',`Adiados e fora da lista (${n("fora")})`)}</div></div>
  ${nvLista("ch",L,x=>{ const i=nvGuarda(x); return `<div class="nv-r"><div>${nvNome(x.P)}<small>${esc(x.why)}</small><small>Exames: ${nvTxEx(x.P)}</small></div><div class="nv-r2">${esc(x.local||"—")}<small>${nvPagTx[x.pag||""]} · ${esc(nvTel(x.tel))}</small>${x.reg?`<small>${x.reg.status==="enviado"?"Enviada":"Registrado"} em ${br(x.reg.em)}</small>`:""}</div><div class="nv-ac"><button class="btn small okb" data-nv="msg" data-i="${i}">${e==="enviada"?"Reenviar":"WhatsApp"}</button>${telIntl(x.tel)?`<a class="btn small ghost" href="tel:+${telIntl(x.tel)}">Ligar</a>`:""}${e==="chamar"?`<button class="btn small ghost" data-nv="adiar" data-i="${i}">Em 30 dias</button><button class="btn small ghost" data-nv="nao" data-i="${i}">Não quer</button>`:""}</div></div>`; },"Ninguém nesta situação com este filtro.")}`;
}

/* ---------- 3. Cirurgias ---------- */
function nvSemData(){ const com=new Set(nvProx().filter(x=>x.tipo==="cirurgia").map(x=>x.k)), h=hojeISO(); return S.casos.filter(c=>c.tipo==="cirurgia"&&(ABERTAS.includes(c.etapa)||(c.etapa==="fechado"&&!c.data_agendada))&&!(c.data_realizado&&c.data_realizado<=h)&&!com.has(chaveNome(pacOf(c).nome))); }
// Já passou a data e ninguém confirmou (nem prontuário, nem equipe)
function nvAConfirmar(){ const h=hojeISO(), v=new Set(), o=[]; nvSemFiltro(()=>procsRealizados(45)).filter(aConfirmar).forEach(x=>{ const k=x.c.id+"|"+x.data; if(!v.has(k)){ v.add(k); o.push({r:1,x,c:x.c,data:x.data}); } });
  nvSemFiltro(procsAgendados).filter(x=>x.data<h).forEach(x=>{ const k=x.c.id+"|"+x.data; if(!v.has(k)){ v.add(k); o.push({r:0,x,c:x.c,data:x.data}); } }); return o.sort((a,b)=>b.data.localeCompare(a.data)); }
function nvLinhaConf({r,x,c,data}){ const P=nvDeCaso(c), key=`${c.id}|${x.ses?x.ses.id:""}`, sid=x.ses?`data-sid="${x.ses.id}"`:""; return `<div class="nv-r"><div>${nvNome(P)}<small>${TIPO_LABEL[c.tipo]} ${esc(c.procedimento||"")} ${esc(c.olho||"")} · ${br(data)}</small></div><div class="nv-r2">${esc(c.local||"—")}<small>${nvPagTx[c.pagamento||""]}</small></div><div class="nv-ac">${r?`<button class="btn small okb" data-act="pos-confirmar" data-key="${key}">Aconteceu</button>`:`<button class="btn small okb" data-act="ag-feito" data-id="${c.id}" ${sid} data-data="${data}">Aconteceu</button>`}<button class="btn small ghost" data-act="ag-nao" data-id="${c.id}" ${sid} data-data="${data}">Não aconteceu</button></div></div>`; }
function nvPassos(k,tipo,data,pos,conf){ const D=[["Véspera","vespera_"+tipo,-1,0],["Dia 1",tipo+"_dia1",1,6],["Semana 1",tipo+"_sem1",7,13],["Mês 1",tipo+"_mes1",30,40]], h=hojeISO();
  return D.map(([n,tp,a,b],i)=>{ const de=iso(addDias(parse(data),a)), ate=iso(addDias(parse(data),b)), r=nvReg(k,tp,data), ok=r||(i===1&&pos?.whatsapp_em); return ok?nvTag("Enviada "+dm(r?r.em:pos.whatsapp_em),"ok"):i&&data<=h&&!conf?nvTag("Confirmar antes"):h<de?dm(de):h<=ate?nvTag("Enviar","wa"):`<span class="nv-ap">Sem registro</span>`; }); }
function telaCirurgias(){
  const px=nvProx().filter(x=>x.tipo==="cirurgia"), sd=nvSemData(), cf=nvAConfirmar().filter(x=>x.c.tipo==="cirurgia"), f=x=>nvLoc(x.local)&&nvPag(x.pag);
  const feitas=nvSemFiltro(()=>procsRealizados(45)).filter(x=>tipoDe(x)==="cirurgia").map(x=>{ const P=x.k==="portal"?nvDeCaso(x.c):nvIdx().get(chaveNome(x.a.paciente)); return {P,k:P.k,data:x.data,local:x.k==="portal"?x.c.local:x.a.local,pag:x.k==="portal"?x.c.pagamento||"":nvPagPlano(x.a.plano),c:x.c,txt:x.k==="portal"?`${x.c.procedimento||"Cirurgia"}${x.c.olho?" "+x.c.olho:""}`:nvItem(x.a.itens),pos:x.pos,feita:1,conf:x.k==="pront"||x.conf}; });
  const T=[...px.map(x=>Object.assign({},x,{conf:false})),...feitas.sort((a,b)=>b.data.localeCompare(a.data))].filter(f), sdf=sd.filter(c=>nvLoc(c.local)&&nvPag(c.pagamento||""));
  const len=c=>c&&ehFaco(c)?(temLente(c)?`${esc(txtLente(c))}${c.lente_conferir?" · conferir":""}`:`<b class="ruim">Lente não informada</b>`):"";
  const fx=[["Até 60 dias",c=>c.data_indicacao&&desde(c.data_indicacao)<=60&&c.etapa!=="fechado","Ligar esta semana: decisão ainda fresca"],["Mais de 60 dias",c=>c.data_indicacao&&desde(c.data_indicacao)>60&&c.etapa!=="fechado","Perguntar se já operou em outro lugar; se não, oferecer data"],["Sem data de indicação",c=>!c.data_indicacao&&c.etapa!=="fechado","Completar a data na planilha"],["Já fechada, falta marcar",c=>c.etapa==="fechado","Marcar primeiro"]];
  const q=(L,p)=>L.filter(c=>c.pagamento===p).length, sl=S.nvSd||"", mostra=sl===""?sdf:sdf.filter(fx[+sl][1]);
  return nvTopo(px.length?`${px.length===1?"1 cirurgia marcada":px.length+" cirurgias marcadas"} na agenda`:"Nenhuma cirurgia marcada na agenda lida","A data vem dos sistemas (EyecareBI e Amigo); a indicação vem das planilhas. Com a data, o portal sabe quando mandar cada mensagem.",nvSyncBox())
  +`<section class="nv-hoje">${[[sd.length,"indicadas ou fechadas, sem data"],[px.length,"marcadas a partir de hoje"],[cf.length,"para confirmar se aconteceram"],[feitas.length,"feitas nos últimos 45 dias"]].map(([n,t])=>`<div><b>${n}</b><span>${t}</span></div>`).join("")}</section>${nvFiltros(true)}
  ${cf.filter(x=>nvLoc(x.c.local)&&nvPag(x.c.pagamento||"")).length?`<section><h2>Confirmar se aconteceu</h2>${nvLista("cf",cf.filter(x=>nvLoc(x.c.local)&&nvPag(x.c.pagamento||"")),nvLinhaConf,"")}</section>`:""}
  <section><div class="nv-h"><h2>Data da cirurgia e mensagens</h2><button class="linkbtn" data-tab="whats" data-pset="nvT=pos">Abrir a fila do WhatsApp</button></div>${T.length?nvTab([["Paciente"],["Data e local"],["Pagamento e lente"],["Véspera"],["Dia 1"],["Semana 1"],["Mês 1"]],T.slice(0,80).map(x=>[`${nvNome(x.P)}<small>${esc(x.txt)}</small>`,`${br(x.data)}${x.hora?" às "+x.hora:""}<small>${esc(x.local||"")}</small>${x.feita?(x.conf?nvTag("Operou","ok"):nvTag("A confirmar","at")):nvTag("Marcada","az")}`,`${nvPagTx[x.pag||""]}<small>${len(x.c)}</small>`,...nvPassos(x.k,"cirurgia",x.data,x.pos,x.conf)])):`<p class="nv-v">Nenhuma cirurgia com este filtro.</p>`}</section>
  <section><h2>Indicadas e fechadas, sem data</h2>${nvTab([["Tempo desde a indicação"],["Particular",1],["Convênio",1],["O que fazer"]],fx.map(([t,fn,o],i)=>[`<button class="nv-nome" data-pset="nvSd=${sl===String(i)?"":i}" aria-pressed="${sl===String(i)}">${t}</button>`,q(sdf.filter(fn),"particular"),q(sdf.filter(fn),"convenio"),o]),["Total",q(sdf,"particular"),q(sdf,"convenio"),""])}
  ${nvLista("sd",[...mostra].sort((a,b)=>(b.data_indicacao||"").localeCompare(a.data_indicacao||"")),c=>{ const P=nvDeCaso(c), i=nvGuarda({g:"indicado",tipo:"grupo_indicado",k:P.k,nome:P.nome,tel:P.tel,local:c.local||P.local,c,ref:c.data_indicacao||P.ult||null,why:"Cirurgia indicada"}); return `<div class="nv-r"><div>${nvNome(P)}<small>${esc(c.procedimento||"Cirurgia")} ${esc(c.olho||"")} · ${c.data_indicacao?"indicada em "+br(c.data_indicacao):"sem data de indicação"}</small><small>Exames: ${nvTxEx(P)}</small></div><div class="nv-r2">${esc(c.local||"—")}<small>${esc(pagLabel(c))}</small><small>${len(c)}</small></div><div class="nv-ac"><button class="btn small okb" data-nv="msg" data-i="${i}">WhatsApp</button>${telIntl(P.tel)?`<a class="btn small ghost" href="tel:+${telIntl(P.tel)}">Ligar</a>`:""}</div></div>`; },"Ninguém aqui.")}
  <div class="nv-links"><button class="btn ghost" data-tab="cir">Abrir o quadro de cirurgias</button></div></section>`;
}

/* ---------- 4. Injeções ---------- */
const NV_EI=[["late","Vencida, mais de 30 dias","Ligar hoje e oferecer data"],["lembrar","Agendar a próxima","WhatsApp com a data prevista"],["primeira","Primeira aplicação sem data","Conferir guia ou orçamento e marcar"],["marcada","Próxima já marcada","Mensagem na véspera"],["ok","Em dia","Nada a fazer agora"],["avaliar","Ciclo completo, reavaliar","Dra. decide: novo ciclo ou alta"],["pausa","Em pausa, mais de 60 dias","Dra. revisa; equipe liga"]];
function nvTrats(tipo){ const px=nvProx().filter(x=>x.tipo!=="cirurgia"), t=tipo||"injecao"; return S.casos.filter(c=>c.tipo===t&&c.etapa==="em_tratamento").map(c=>{ const P=nvDeCaso(c), st=statusTrat(c), m=px.find(x=>x.k===P.k&&x.tipo===c.tipo); return {c,P,st,m,e:m?"marcada":st.estado==="agendado"?(st.agendada.data_prevista<hojeISO()?"late":"marcada"):st.estado}; }); }
function telaInjecoes(){
  const tp=S.nvTi||"injecao", T0=nvTrats(tp), T=T0.filter(x=>nvLoc(x.c.local)), tx=tp==="laser"?"laser":"injeção", e=S.nvEi||"", n=(k,p)=>T.filter(x=>x.e===k&&(x.c.pagamento||"")===p).length, tot=p=>T.filter(x=>(x.c.pagamento||"")===p).length;
  const ven=T0.filter(x=>x.e==="late"), vp=ven.filter(x=>x.c.pagamento==="particular").length, px=nvProx().filter(x=>x.tipo===tp&&nvLoc(x.local)&&nvPag(x.pag));
  const L=T.filter(x=>(!e||x.e===e)&&nvPag(x.c.pagamento||"")).sort((a,b)=>NV_EI.findIndex(i=>i[0]===a.e)-NV_EI.findIndex(i=>i[0]===b.e)), SS=S.sessoes.map(s=>[s,S.casos.find(c=>c.id===s.caso_id)]).filter(([s,c])=>s.data_realizada&&s.data_realizada<=hojeISO()&&c&&c.tipo===tp&&nvLoc(c.local));
  const ms=[]; for(let i=5;i>=0;i--){ const d=new Date(hoje().getFullYear(),hoje().getMonth()-i,1), k=iso(d).slice(0,7), z=SS.filter(([s])=>s.data_realizada.startsWith(k)); ms.push([nvCap(nvMesNome(d,{month:"short"}).replace(".","")),z.filter(([,c])=>c.pagamento==="convenio").length,z.filter(([,c])=>c.pagamento!=="convenio").length]); } const mx=Math.max(1,...ms.map(m=>m[1]+m[2]));
  const quando=x=>x.m?`${br(x.m.data)}${x.m.hora?" às "+x.m.hora:""}<small>${x.m.fonte}</small>`:x.st.agendada?`${br(x.st.agendada.data_prevista)}<small>Portal</small>`:["late","lembrar","ok"].includes(x.e)&&x.st.vence?`Prevista ${br(iso(x.st.vence))}<small>sem agendamento</small>`:"Sem data";
  return nvTopo(tp==="laser"?`${T0.length} tratamentos de laser abertos`:ven.length?`${ven.length} ${ven.length===1?"injeção vencida":"injeções vencidas"}${vp?`, ${vp} de particular`:""}`:"Nenhuma injeção vencida",`${px.length} ${px.length===1?"aplicação marcada":"aplicações marcadas"} a partir de hoje. As datas vêm dos sistemas; a indicação, das planilhas.`,nvSyncBox())
  +`<div class="nv-fs"><div role="group" aria-label="Tipo">${nvBt(tp==="injecao",'data-pset="nvTi=injecao"',"Injeções")}${nvBt(tp==="laser",'data-pset="nvTi=laser"',"Laser")}</div></div>${nvFiltros(true)}
  <section><h2>Próximos agendamentos</h2>${nvLista("px",px,x=>`<div class="nv-r"><div>${nvNome(x.P)}<small>${esc(x.txt)}</small></div><div class="nv-r2">${br(x.data)}${x.hora?" às "+x.hora:""}<small>${esc(x.local)} · ${nvPagTx[x.pag||""]}</small></div><div class="nv-ac">${nvTag(x.fonte,"az")}${x.c?"":nvTag("Sem indicação na planilha","at")}</div></div>`,"Nenhum agendamento de "+tx+" na agenda lida.")}</section>
  <section><h2>Onde está cada tratamento</h2>${nvTab([["Situação"],["Convênio",1],["Particular",1],["Próximo passo"]],NV_EI.map(([k,t,o])=>[`<button class="nv-nome" data-pset="nvEi=${e===k?"":k}" aria-pressed="${e===k}">${t}</button>`,n(k,"convenio"),n(k,"particular"),o]),["Total",tot("convenio"),tot("particular"),tot("")?`${tot("")} sem pagamento informado`:""])}
  ${nvLista("ti",L,x=>{ const i=nvGuarda({g:"injecao",tipo:"grupo_injecao",k:x.P.k,nome:x.P.nome,tel:x.P.tel,local:x.c.local||x.P.local,c:x.c,st:x.st,ref:x.st.ultima||x.c.data_indicacao||null,why:NV_EI.find(y=>y[0]===x.e)?.[1]||""}); return `<div class="nv-r"><div>${nvNome(x.P)}<small>${esc(x.c.procedimento||TIPO_LABEL[tp])} ${esc(x.c.olho||"")} · ${x.st.feitas.length} de ${x.st.total} feitas${x.st.ultima?" · última "+br(x.st.ultima):""}</small><small>Exames: ${nvTxEx(x.P)}</small></div><div class="nv-r2">${quando(x)}<small>${esc(x.c.local||"—")} · ${esc(pagLabel(x.c))}</small></div><div class="nv-ac">${nvTag(NV_EI.find(y=>y[0]===x.e)?.[1]||"",x.e==="late"?"ru":x.e==="marcada"||x.e==="ok"?"ok":"at")}${["marcada","ok"].includes(x.e)?"":`<button class="btn small okb" data-nv="msg" data-i="${i}">WhatsApp</button>`}</div></div>`; },"Ninguém nesta situação.")}</section>
  <section class="nv-bar"><h2>Aplicações feitas por mês</h2><div class="nv-leg"><span><i class="cv"></i>Convênio</span><span><i class="pt"></i>Particular</span></div>${ms.map(([m,a,b])=>`<div><span>${m}</span><div>${a?`<i class="cv" style="width:${a/mx*100}%">${a}</i>`:""}${b?`<i class="pt" style="width:${b/mx*100}%">${b}</i>`:""}${a+b?"":"0"}</div></div>`).join("")}</section>
  <div class="nv-links"><button class="btn ghost" data-tab="${tp==="laser"?"laser":"trat"}">Abrir o quadro de aplicações</button></div>`;
}

/* ---------- 5. Pacientes ---------- */
function nvPessoas(){
  const R=new Map(), h=hojeISO(), px=nvProx(), O=["Pode operar","Injeção","Já operou"];
  const põe=(c,g,sit,v)=>{ const P=nvDeCaso(c), a=R.get(P.k); const o={P,g,sit,v,c,local:c.local||P.local,pag:c.pagamento||P.pag||""}; if(!a){ o.lente=ehFaco(c)&&temLente(c)?c:null; R.set(P.k,o); } else { if(!a.lente&&ehFaco(c)&&temLente(c)) a.lente=c; if(O.indexOf(g)<O.indexOf(a.g)){ o.lente=a.lente; R.set(P.k,o); } } };
  S.casos.forEach(c=>{ if(c.etapa==="desistiu") return; const nm=`${c.procedimento||TIPO_LABEL[c.tipo]}${c.olho?" "+c.olho:""}`;
    if(c.tipo==="cirurgia"){ if(c.data_realizado&&c.data_realizado<=h){ const prox=addDias(parse(c.data_realizado),180); põe(c,"Já operou",`${nm}, ${br(c.data_realizado)}`,iso(prox)); } else if([...ABERTAS,"fechado","agendado"].includes(c.etapa)) põe(c,"Pode operar",nm,h); }
    else if(c.tipo==="injecao"&&c.etapa==="em_tratamento"){ const st=statusTrat(c); põe(c,"Injeção",`${st.feitas.length} de ${st.total} aplicações${st.ultima?", "+br(st.ultima):""}`,st.vence?iso(st.vence):h); } });
  const L=[...R.values()]; L.forEach(x=>{ const f=x.P.fut[0], p=px.find(y=>y.k===x.P.k); if(p) x.mk=`${TIPO_LABEL[p.tipo]} ${br(p.data)}`,x.v=p.data; else if(f) x.mk=`Consulta ${br(f.data)}`,x.v=f.data;
    else if(x.g==="Já operou"){ const u=x.P.ult, d=parse(x.c.data_realizado); if(u&&desde(x.c.data_realizado)>150&&diff(parse(u),d)>150) x.v=iso(addDias(parse(u),365)); } });
  return L.sort((a,b)=>O.indexOf(a.g)===O.indexOf(b.g)?a.v.localeCompare(b.v):O.indexOf(a.g)-O.indexOf(b.g));
}
function telaPacientes(){
  const q=(S.ctBusca||"").trim(), T=nvPessoas(), g=S.nvPg||"", GR=["Pode operar","Já operou","Injeção"], h=hojeISO(), q1=(l,gg,p)=>T.filter(x=>x.local===l&&x.g===gg&&x.pag===p).length, cols=GR.flatMap(x=>[[x,"convenio"],[x,"particular"]]);
  const L=T.filter(x=>(!g||x.g===g)&&nvLoc(x.local)&&nvPag(x.pag)), idx=nvIdx(), b=q?buscaPaciente(q):null;
  const lente=x=>x.lente?`${esc(txtLente(x.lente))}${x.lente.lente_conferir?" · conferir":""}`:ehFaco(x.c)?"Não informada":"Não se aplica";
  const volta=x=>x.mk?nvTag(esc(x.mk),"ok"):x.g==="Pode operar"?nvTag("Marcar data","at"):x.v<h?nvTag("Venceu "+br(x.v),"ru"):nvTag("Até "+br(x.v),"az");
  const ach=c=>{ const P=idx.get(chaveNome(c.nome))||{nome:c.nome,tel:c.tel,vis:[],fut:[]}, x=T.find(y=>y.P.k===P.k); return `<div class="nv-r"><div>${nvNome(P)}<small>${esc(nvTel(c.tel))}${c.nasc?" · nasc. "+br(c.nasc):""}</small>${x?`<small>${x.g}: ${esc(x.sit)}</small>`:""}</div><div class="nv-r2">${esc([...c.locais].join(", ")||"—")}<small>${P.fut&&P.fut[0]?"Próximo agendamento "+br(P.fut[0].data):c.ult?"Último atendimento "+br(c.ult):"Sem atendimento"}</small><small>Exames: ${nvTxEx(P)}</small>${x&&x.lente?`<small>Lente: ${lente(x)}</small>`:""}</div><div class="nv-ac">${contato(c.tel)}</div></div>`; };
  return nvTopo("Quem deve voltar, e quando","Primeiro quem pode operar, quem está em injeção e quem já operou.",`<label class="nv-busca">Quem é este número?<input id="ctBusca" type="search" placeholder="Telefone ou nome" value="${esc(S.ctBusca||"")}"></label>`)
  +(b?`<section><h2>${b.res.length?`${b.res.length} encontrado${b.res.length>1?"s":""}`:"Nenhum paciente encontrado"}</h2><div class="nv-l">${b.res.map(ach).join("")}</div></section>`:"")
  +`<section><h2>Quantos são, por clínica e pagamento</h2>${nvTab([["Clínica"],...cols.map(([a,p])=>[`${a}, ${p==="convenio"?"convênio":"particular"}`,1])],LOCAIS.map(l=>[l,...cols.map(([a,p])=>q1(l,a,p))]),["Total",...cols.map(([a,p])=>T.filter(x=>x.g===a&&x.pag===p).length)])}</section>
  <section><h2>Lista</h2><div class="nv-fs"><div role="group" aria-label="Grupo">${nvBt(!g,'data-pset="nvPg="',`Todos (${T.filter(x=>nvLoc(x.local)&&nvPag(x.pag)).length})`)}${GR.map(x=>nvBt(g===x,`data-pset="nvPg=${x}"`,`${x} (${T.filter(y=>y.g===x&&nvLoc(y.local)&&nvPag(y.pag)).length})`)).join("")}</div></div>${nvFiltros(true)}
  ${L.length?nvTab([["Paciente e telefone"],["Situação"],["Local e pagamento"],["Últimos exames"],["Lente"],["Deve voltar"],["Chamar"]],(S.nvTudo==="pa"?L:L.slice(0,60)).map(x=>[`${nvNome(x.P)}<small>${esc(nvTel(x.P.tel))}</small>`,`${x.g}<small>${esc(x.sit)}</small>`,`${esc(x.local||"—")}<small>${nvPagTx[x.pag]}</small>`,nvTxEx(x.P),lente(x),volta(x),contato(x.P.tel)])):`<p class="nv-v">Ninguém com este filtro.</p>`}${L.length>60?`<button class="linkbtn" data-pset="nvTudo=${S.nvTudo==="pa"?"":"pa"}">${S.nvTudo==="pa"?"Mostrar menos":`Mostrar todos os ${L.length}`}</button>`:""}</section>`;
}

/* ---------- 6. Decisões ---------- */
function telaDecisoes(){
  const D=nvMesDados(), G=nvGrupos().filter(x=>x.est==="chamar"), mes=nvMesNome(D.m0), loc=LOCAIS.map(l=>{ let v=0; D.dias.forEach(d=>{ if(!d.passou) d.sl.forEach(s=>{ if(s.l===l) v+=Math.max(0,s.cap-s.n); }); }); return {l,v,c:G.filter(x=>x.local===l).length}; }), fal=loc.filter(x=>x.v>x.c).sort((a,b)=>(b.v-b.c)-(a.v-a.c));
  const sd=nvSemData(), nov=sd.filter(c=>c.data_indicacao&&desde(c.data_indicacao)<=60).length, I=nvTrats(), v=p=>I.filter(x=>x.e==="late"&&x.c.pagamento===p).length, t=p=>I.filter(x=>x.c.pagamento===p).length;
  const R=resultadoCampanha(90), ok=R.filter(x=>x.st!=="sem").length, fc=sd.filter(ehFaco), sl=fc.filter(c=>!temLente(c)).length;
  const it={}; (S.repItens||[]).forEach(i=>{ const k=catItem(i); if(k==="retorno"||!(Number(i.valor)>0)) return; const p=ehPart(i.convenio)?1:0; ((it[k]=it[k]||[[0,0],[0,0]])[p][0]+=Number(i.valor)); it[k][p][1]+=Number(i.qtd||1)||1; });
  const md=x=>x[1]?"R$ "+nvNum(Math.round(x[0]/x[1])):"—", CT=[["consulta","Consulta"],["exame","Exame"],["injecao","Injeção"],["laser","Laser"],["cirurgia","Cirurgia"]].filter(([k])=>it[k]);
  const ms=[]; for(let i=5;i>=0;i--) ms.push(new Date(hoje().getFullYear(),hoje().getMonth()-i,1)); const cm=(d,p)=>S.casos.filter(c=>c.tipo==="cirurgia"&&c.etapa!=="desistiu"&&c.data_realizado&&c.data_realizado<=hojeISO()&&c.data_realizado.startsWith(iso(d).slice(0,7))&&(!p||c.pagamento===p)).length;
  const ask=(q,a,tab,l)=>`<div><strong>${q}</strong><span>${a}</span><button class="linkbtn" data-tab="${tab}">${l}</button></div>`;
  const rs=S.reps.filter(r=>r.periodo_ini).map(r=>r.periodo_ini).sort();
  return nvTopo("O que decidir este mês","Cada linha junta o número, o que ele indica e onde agir.")
  +`<section class="nv-ask">${ask(`Onde vai faltar paciente em ${mes}?`,fal.length?fal.map(x=>`${x.l}: ${x.v} vagas e ${x.c} para chamar`).join(". ")+". Nessas, reforçar Instagram, indicação e recepção.":"Os grupos cobrem as vagas de todas as clínicas.","painel","Ver agenda")}${ask("Qual cirurgia destravar primeiro?",`${nov} indicadas há até 60 dias e ${sd.length-nov} mais antigas ou sem data de indicação.`,"cirurgias","Ver cirurgias")}${ask("Falta definir lente?",`${sl} de ${fc.length} cirurgias de catarata a marcar estão sem o modelo da lente.`,"cirurgias","Ver lentes")}${ask("Quem está atrasando a injeção?",`Vencidas: ${v("particular")} de ${t("particular")} no particular e ${v("convenio")} de ${t("convenio")} no convênio.`,"injecoes","Ver injeções")}${ask("O WhatsApp está trazendo retorno?",R.length?`Das ${R.length} mensagens de retorno dos últimos 90 dias, ${ok} ${ok===1?"paciente voltou":"pacientes voltaram"} para a agenda.`:"Ainda não há mensagens de retorno registradas nos últimos 90 dias.","chamar","Chamar pacientes")}</section>
  <section><div class="nv-h"><h2>Quanto cada atendimento deixa para você</h2><button class="linkbtn" data-tab="repasse">Abrir o repasse completo</button></div><p class="nv-nota">Média do repasse por item, ${S.reps.length===1?"no extrato importado":`nos ${S.reps.length} extratos importados`}${rs.length?`, a partir de ${br(rs[0])}`:""}. Poucos itens servem de pista, não de regra.</p>${CT.length?nvTab([["Atendimento"],["Convênio, média",1],["Itens",1],["Particular, média",1],["Itens",1]],CT.map(([k,n])=>[n,md(it[k][0]),it[k][0][1],md(it[k][1]),it[k][1][1]])):`<p class="nv-v">Nenhum extrato importado ainda.</p>`}</section>
  <section><h2>Cirurgias feitas por mês</h2>${nvTab([["Pagamento"],...ms.map(d=>[nvCap(nvMesNome(d,{month:"short"}).replace(".","")),1])],[["Convênio",...ms.map(d=>cm(d,"convenio"))],["Particular",...ms.map(d=>cm(d,"particular"))]],["Total",...ms.map(d=>cm(d))])}</section>`;
}

/* ---------- Ligações ---------- */
document.addEventListener("click",e=>{ const t=e.target.closest("[data-nv]"); if(!t) return; const x=_nvItens[+t.dataset.i]; if(!x) return;
  if(t.dataset.nv==="msg") return nvFolhaMsg(x); if(t.dataset.nv==="adiar") return nvStatus(x,"adiado"); if(t.dataset.nv==="nao"&&confirmar("Tirar este paciente da lista de chamadas?")) return nvStatus(x,"nao_enviar"); });
const NV_TELAS={painel:telaAgendaCheia,whats:telaWhats,chamar:telaChamar,cirurgias:telaCirurgias,injecoes:telaInjecoes,pac:telaPacientes,decisoes:telaDecisoes};
function nvDepois(){ const n=$("#nFila"); if(n){ try{ n.textContent=nvFila().length||""; }catch(e){ console.error(e); } } document.querySelectorAll(".tabs button").forEach(b=>{ if(S.tab==="chamar"&&b.dataset.tab==="whats") b.setAttribute("aria-current","page"); }); }

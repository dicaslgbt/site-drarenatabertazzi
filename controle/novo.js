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
/* ---------- Sr. / Sra. ----------
   Vale a escolha da equipe; sem ela, o primeiro nome. Nome que serve para os dois pede confirmação. Criança (até 14 anos) vai só pelo nome. */
"ALYNNE AVANY CERES CONCEICAO DULCE EDITE ELENI EMMLY EUNICI FRANCIANY FRANCIELI FRANCYELEN GREICY HINGRID IVONETY JAKELINNE JHENNIFER JENNIFER JUDITH JOYCCE JOYCE KARLEANY KEIDY KELY KETELIN KRYSTAL LENY LENIZE LULIANY LUZENI LUZENY MARLIZE MAEVE MEL MICHELI MISLENNE NAZARE ROSELI ROSENY RUTY STEPHANY SUSY THAIS TAIS YHASMIN ZENI RAILANY MARINES INEZ LIGIA MARISTEL".split(" ").forEach(n=>NOMES_F.add(n));
"ANTHONNY ANTHONY GEOVANNY GIOVANNI JOSAFA LUCCA JONATA JONATHA JONATHAN DIOHNATA".split(" ").forEach(n=>NOMES_M.add(n));
const NV_DUV=new Set("ADINAIR ALCIONE ALDEIDE ALDENI ALDINEZ ALZENI ANIEL ARNI ARY AUCIONE BARLYCI CLAUDENI CLEONE CLEONES CORACI CORACY DAG DAGMAR DALCY DALVANY DARLEI DEIBLY DELVANI DEUNI DEUSUETE DINAIR DIULLYAN EDELI EDIMAIR EDINAMAR EDIR EJOGUIMAR ELEM ELIECY ELIEDE ENI ERMES ETIENE EUDE FLEI FRANCIS GENECI GENESI GENI GENIR GLEYS GUIMAR HAYLLAN ILIA IRANI IRISMAR IVANI JACI JANAIR JORDANNY JURACY JURIMAR JUSENY KHRISTYAN LAURECY LAURENI LEOCI LINDAMAR LUCEIR LUCENI LUCIMAR LUCIONE MUSA NADIR NAO NEURACY NEUSENY NIVANIR OSENY OSLEY RENI RN ROSILMAR ROSIMAR SCHIERLEY SILVIENI SUSLEY TRINDADE VALCY VALDECI VALDINEZ VALDY YUNE ZENAIDES ZILMACI".split(" "));
let _nvNs=null;
function nvIdade(nome){ const n=(S.atend||[]).length; if(!_nvNs||_nvNs.n!==n){ _nvNs={n,m:new Map()}; listaContatos().forEach(c=>{ if(c.nasc) _nvNs.m.set(chaveNome(c.nome),c.nasc); }); } const d=_nvNs.m.get(chaveNome(nome)); if(!d) return null; const a=parse(d), h=hoje(); return h.getFullYear()-a.getFullYear()-(h<new Date(h.getFullYear(),a.getMonth(),a.getDate())?1:0); }
function nvSx(nome){ const k=chaveNome(nome), m=exCond(k).some(c=>/^sexo_/.test(c)), i=nvIdade(nome), p=String(nome||"").trim().split(/\s+/)[0].toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g,""); return {sx:sexoDe({k,nome}),crianca:i!==null&&i<15,idade:i,duvida:!m&&(NV_DUV.has(p)||p.length<2)}; }
const nvTrat=x=>{ const t=nvSx(x.nome); return t.crianca?["","você"]:t.sx==="f"?["Sra.","a senhora"]:["Sr.","o senhor"]; };
// Aplica o tratamento em qualquer modelo: {nome} vira "Sr. João" e "você" vira "o senhor"
function nvTratTexto(txt,nome){ const [tr,pr]=nvTrat({nome}), f=pr==="a senhora", n=primeiroNome(nome); let t=String(txt||"").replace(/\{trat\}\s*\{nome\}|\{nome\}/g,(tr?tr+" ":"")+n).replace(/\{trat\}/g,tr).replace(/\{pronome\}/g,pr).replace(/\{Pronome\}/g,nvCap(pr));
  if(tr) t=t.replace(/(^|[\s(])a você(?![a-zà-ú])/g,`$1${f?"à senhora":"ao senhor"}`).replace(/(^|[\s(])A você(?![a-zà-ú])/g,`$1${f?"À senhora":"Ao senhor"}`).replace(/(^|[\s(])de você(?![a-zà-ú])/g,`$1${f?"da senhora":"do senhor"}`).replace(/(^|[\s(])você(?![a-zà-ú])/g,`$1${pr}`).replace(/(^|[\s(])Você(?![a-zà-ú])/g,`$1${nvCap(pr)}`);
  return t; }
// Toda mensagem para paciente termina com a assinatura; não repete se o texto já tiver
const nvAssina=t=>{ t=String(t||"").trim(); return !t||/oftalmologista,? Dra\. Renata Bertazzi\s*\n+\s*(www|@)/i.test(t)?t:t+NV_FIM; };
// Texto do parabéns automático: se houver dúvida entre Sr. e Sra., vai só o nome
const textoParabens=nome=>nvAssina(nvSx(nome).duvida?msgDe("aniversario").replace(/\{nome\}/g,primeiroNome(nome)):nvTratTexto(msgDe("aniversario"),nome));
// Troca o tratamento num texto já escrito, sem perder o que foi editado
function nvTroca(t,f){ const P=f?[[/\bSr\./g,"Sra."],[/\bo senhor\b/g,"a senhora"],[/\bO senhor\b/g,"A senhora"],[/\bao senhor\b/g,"à senhora"],[/\bAo senhor\b/g,"À senhora"],[/\bdo senhor\b/g,"da senhora"]]:[[/\bSra\./g,"Sr."],[/(^|[^A-Za-zÀ-ú])à senhora\b/g,"$1ao senhor"],[/(^|[^A-Za-zÀ-ú])À senhora\b/g,"$1Ao senhor"],[/\bda senhora\b/g,"do senhor"],[/\ba senhora\b/g,"o senhor"],[/\bA senhora\b/g,"O senhor"]]; return P.reduce((x,[a,b])=>x.replace(a,b),t); }
async function nvSalvaSx(nome,f){ const k=chaveNome(nome), v=[...exCond(k).filter(x=>!/^sexo_/.test(x)),f?"sexo_f":"sexo_m"]; const r=await sb.from("paciente_condicoes").upsert({paciente:k,nome,condicoes:v,atualizado_em:new Date().toISOString(),por:S.user?.email||null});
  if(r.error){ let o={}; try{ o=JSON.parse(localStorage.getItem("exConds")||"{}"); }catch(e){} o[k]=v; try{ localStorage.setItem("exConds",JSON.stringify(o)); }catch(e){} toast("Salvo só neste aparelho: "+r.error.message); } else { S.exConds=S.exConds||{}; S.exConds[k]={paciente:k,nome,condicoes:v}; }
  S._exC=S._exT=null; }
const nvBotSx=nome=>{ const t=nvSx(nome); if(t.crianca) return `<p class="nv-nota">Paciente tem ${t.idade} ${t.idade===1?"ano":"anos"}: vai só pelo nome, para o responsável.</p>`; return `<div class="nv-sx ${t.duvida?"duv":""}" role="group" aria-label="Tratamento"><span>${t.duvida?"Confirme o tratamento":"Tratamento"}</span><button type="button" data-sx="m" data-nome="${esc(nome)}" aria-pressed="${t.sx!=="f"}">Sr.</button><button type="button" data-sx="f" data-nome="${esc(nome)}" aria-pressed="${t.sx==="f"}">Sra.</button></div>`; };
const nvBalao=t=>`<div class="nv-zap">${esc(t)}</div>`;
// Prévia dentro da folha de envio: acompanha o que se digita
function nvPrevia(id,nome,extra){ const ta=$(id); if(!ta) return; const d=document.createElement("div"); d.className="nv-prv"; d.innerHTML=`${nvBotSx(nome)}<b>Prévia, como chega no WhatsApp</b><div class="nv-fundo">${extra||""}<div class="nv-zap"></div></div>`; ta.closest("label").before(d);
  const z=d.querySelector(".nv-zap"), at=()=>{ z.textContent=ta.value; z.hidden=!ta.value.trim(); }; ta.addEventListener("input",at); at();
  d.addEventListener("click",async e=>{ const b=e.target.closest("[data-sx]"); if(!b) return; e.stopPropagation(); const f=b.dataset.sx==="f"; ta.value=nvTroca(ta.value,f); at(); d.querySelectorAll("[data-sx]").forEach(x=>x.setAttribute("aria-pressed",x===b)); d.querySelector(".nv-sx").classList.remove("duv"); d.querySelector(".nv-sx span").textContent="Tratamento"; await nvSalvaSx(nome,f); render(); }); return at; }
const nvVer=(nome,t)=>{ const k=chaveNome(nome); return `<details class="nv-pv" data-pv="${esc(k)}" ${S._pv===k?"open":""}><summary>${nvI("olho")}Ver mensagem${nvSx(nome).duvida?nvTag("Confirme: Sr. ou Sra.?","at"):""}<i class="nv-seta">${nvI("seta")}</i></summary><div class="nv-fundo">${nvBalao(t)}</div>${nvBotSx(nome)}</details>`; };
document.addEventListener("toggle",e=>{ const k=e.target.dataset&&e.target.dataset.pv; if(!k) return; if(e.target.open) S._pv=k; else if(S._pv===k) S._pv=null; },true);
document.addEventListener("click",async e=>{ const b=e.target.closest(".nv-pv [data-sx]"); if(!b) return; await nvSalvaSx(b.dataset.nome,b.dataset.sx==="f"); render(); });
function nvFolhaAniv(x){ const tx=nvAssina(nvTratTexto(msgDe("aniversario"),x.nome));
  abrir(`<header><div><h2>${esc(nomeCurto(x.nome))}</h2><div class="sub">${esc(x.why)} · ${esc(nvTel(x.tel))}</div></div><button class="close" data-close aria-label="Fechar">×</button></header><form id="fna" class="form"><label>Mensagem (pode ajustar antes de enviar)<textarea id="naTxt" rows="6">${esc(tx)}</textarea></label><p class="nv-nota">No computador, o cartão é copiado: cole na conversa com Cmd+V.</p><button class="btn okb" type="submit">Abrir WhatsApp e marcar como enviada</button></form>`);
  nvPrevia("#naTxt",x.nome,`<img class="nv-cart" src="${CARTAO_ANIV}" alt="Cartão de feliz aniversário">`);
  $("#fna").addEventListener("submit",e=>{ e.preventDefault(); const t=$("#naTxt").value; fechar(); enviarParabens(x.aniv,t); }); }
const nvMesNome=(d,o)=>d.toLocaleDateString("pt-BR",Object.assign({month:"long"},o||{}));
const nvCap=s=>s.charAt(0).toUpperCase()+s.slice(1);

/* ---------- Histórico por paciente (agenda dos sistemas) ---------- */
// "OE FACO VVPP EL OSI" vira "Catarata + Vitrectomia com óleo, olho esquerdo"
const NV_OLHO={OD:"olho direito",OE:"olho esquerdo",AO:"dois olhos"};
function nvProcTx(t,tipo,olho){ const u=String(t||"").toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g,""), r=[];
  if(/FACO|FACECT|CATARAT/.test(u)) r.push("Catarata"); if(/VVPP|\bVPP\b|VITRECT/.test(u)) r.push("Vitrectomia"+(/\bOSI\b|OLEO|SILIC/.test(u)&&!/RETIRADA/.test(u)?" com óleo":/\bGAS\b|C3F8|SF6/.test(u)?" com gás":"")); if(/PTG|PTERIG/.test(u)) r.push("Pterígio"); if(/PEELING/.test(u)) r.push("Peeling de membrana");
  [["AVASTIN","Avastin"],["EYLIA","Eylia"],["LUCENTIS","Lucentis"],["VABYSMO","Vabysmo"]].forEach(([k,n])=>{ if(u.includes(k)) r.push(n); }); if(/CAPSULOTOMIA|\bYAG\b/.test(u)) r.push("YAG laser"); else if(/FOTOCOAG|PANFOTO/.test(u)) r.push("Fotocoagulação");
  if(!r.length){ const x=String(t||"").replace(/\b(OD|OE|AO)\b:?/gi," ").replace(/\s+/g," ").trim(); r.push(x||TIPO_LABEL[tipo]||"Procedimento"); }
  const o=NV_OLHO[olho]||NV_OLHO[(u.match(/\b(OD|OE|AO)\b/)||[])[1]]; return r.join(" + ")+(o?", "+o:""); }
const nvProcC=c=>nvProcTx(c.procedimento,c.tipo,c.olho);
let _nvI=null;
function nvIdx(){
  const a=S.atend||[], h=hojeISO(); if(_nvI&&_nvI.a===a&&_nvI.p===S.pacientes&&_nvI.h===h) return _nvI.m;
  const m=new Map();
  a.forEach(x=>{ const k=chaveNome(x.paciente); if(!k) return; let P=m.get(k);
    if(!P){ P={k,nome:x.paciente,tel:null,nasc:null,pid:null,vis:[],fut:[],falt:[],pen:[]}; m.set(k,P); }
    if(String(x.paciente).length>P.nome.length) P.nome=x.paciente; if(x.telefone) P.tel=P.tel||x.telefone; if(x.nascimento) P.nasc=P.nasc||x.nascimento; if(x.paciente_id) P.pid=x.paciente_id;
    const st=x.status||""; if(st==="FINISHED"){ if(x.data<=h) P.vis.push(x); } else if(NV_FORA.test(st)){ if(x.data<=h) P.falt.push(x); } else if(x.data>=h) P.fut.push(x); else P.pen.push(x); });
  const cad=new Map(); S.pacientes.forEach(p=>{ const k=chaveNome(p.nome); if(k&&!cad.has(k)) cad.set(k,p); });
  const ord=(x,y)=>x.data.localeCompare(y.data);
  m.forEach(P=>{ P.vis.sort(ord); P.fut.sort(ord); P.falt.sort(ord); P.cad=cad.get(P.k)||null; if(!P.tel&&P.cad) P.tel=P.cad.telefone;
    const u=P.vis.at(-1)||P.fut[0]||P.falt.at(-1); P.ult=P.vis.at(-1)?.data||null; P.local=u?.local||""; P.pag=nvPagPlano(u?.plano); P.plano=u?.plano||""; });
  cad.forEach((p,k)=>{ if(!m.has(k)) m.set(k,{k,nome:p.nome,tel:p.telefone,nasc:null,pid:null,vis:[],fut:[],falt:[],pen:[],cad:p,ult:null,local:"",pag:"",plano:""}); });
  _nvI={a,p:S.pacientes,h,m}; return m;
}
function nvExames(P){ if(P._ex) return P._ex; const a=[...P.vis].reverse().find(x=>nomesExames(x).length); return P._ex=a?{data:a.data,l:[...new Set(P.vis.filter(x=>x.data===a.data).flatMap(nomesExames))]}:{data:null,l:[]}; }
const nvTxEx=P=>{ const e=nvExames(P); return e.data?`${esc(e.l.slice(0,3).join(", "))}${e.l.length>3?` e mais ${e.l.length-3}`:""}, ${br(e.data)}`:"Nenhum registrado"; };
const nvDeCaso=c=>nvIdx().get(chaveNome(pacOf(c).nome))||{k:chaveNome(pacOf(c).nome),nome:pacOf(c).nome,tel:pacOf(c).telefone,vis:[],fut:[],falt:[],pen:[],cad:pacOf(c),pag:"",local:""};
const nvNaoEnviar=P=>!!((P.pid&&prefDe(P.pid)?.nao_enviar)||prefDe("n:"+normNome(P.nome))?.nao_enviar);

/* ---------- Próximos procedimentos: agenda dos sistemas + datas marcadas no portal ---------- */
function nvProx(){
  const out=[], h=hojeISO();
  nvIdx().forEach(P=>P.fut.forEach(a=>{ const t=classeItem(a.itens); if(!TIPO_LABEL[t]) return;
    if(out.some(o=>o.P===P&&o.tipo===t&&o.data===a.data)) return;
    const cs=P.cad?S.casos.filter(c=>c.paciente_id===P.cad.id&&c.tipo===t&&c.etapa!=="desistiu"):[]; const c=cs.find(x=>!["finalizado","realizado","pos_op"].includes(x.etapa))||null;
    out.push({P,k:P.k,nome:P.nome,tel:P.tel,tipo:t,data:a.data,hora:a.inicio?new Date(a.inicio).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit",timeZone:"America/Araguaina"}):"",local:a.local||"",pag:(c&&c.pagamento)||nvPagPlano(a.plano),c,txt:c&&c.procedimento?nvProcC(c):nvItem(a.itens),fonte:/^ICOG/.test(a.local||"")?"Amigo":"EyecareBI"}); }));
  nvSemFiltro(procsAgendados).filter(x=>x.data>=h).forEach(x=>{ const P=nvDeCaso(x.c); if(out.some(o=>o.k===P.k&&o.tipo===x.c.tipo)) return;
    out.push({P,k:P.k,nome:P.nome,tel:P.tel||pacOf(x.c).telefone,tipo:x.c.tipo,data:x.data,hora:"",local:x.c.local||"",pag:x.c.pagamento||"",c:x.c,txt:nvProcC(x.c),fonte:"Portal"}); });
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

/* ---------- Aconteceu? ----------
   Todo procedimento com data passada precisa de resposta: o sistema finalizou (sim), cancelou ou faltou (não), ou a equipe responde aqui. */
const NV_OC=["cirurgia","injecao"], NV_OCT={cirurgia:"Cirurgia",injecao:"Injeção"};
function nvOcorr(dias){ const ini=iso(addDias(hoje(),-(dias||45))), out=[], perto=(a,b)=>Math.abs(diff(parse(a),parse(b)))<=3;
  nvIdx().forEach(P=>{ const tem=(o,t,d)=>o.some(a=>classeItem(a.itens)===t&&perto(a.data,d)); P.pen.forEach(a=>{ const t=classeItem(a.itens); if(!NV_OC.includes(t)||a.data<ini||tem(P.vis,t,a.data)||tem(P.falt,t,a.data)) return; if(out.some(o=>o.k===P.k&&o.tp===t&&o.data===a.data)) return;
    const c=P.cad?S.casos.find(x=>x.paciente_id===P.cad.id&&x.tipo===t&&!["desistiu","finalizado"].includes(x.etapa))||null:null;
    if(c&&((t==="cirurgia"&&c.data_realizado&&perto(c.data_realizado,a.data))||(t!=="cirurgia"&&S.sessoes.some(s=>s.caso_id===c.id&&s.data_realizada&&perto(s.data_realizada,a.data))))) return;
    const sim=nvReg(P.k,"ocorreu_"+t,a.data), nao=nvReg(P.k,"naoocorreu_"+t,a.data), lido=String(a.sincronizado_em||"").slice(0,10)>a.data;
    out.push({P,k:P.k,nome:P.nome,tel:P.tel,tp:t,data:a.data,ref:a.data,local:a.local||"",pag:(c&&c.pagamento)||nvPagPlano(a.plano),c,txt:c&&c.procedimento?nvProcC(c):nvItem(a.itens),res:sim?"sim":nao?"nao":"conferir",reg:sim||nao,lido,fonte:/^ICOG/.test(a.local||"")?"Amigo":"EyecareBI"}); }); });
  return out.sort((a,b)=>b.data.localeCompare(a.data)); }
async function nvDesfaz(x){ if(!x.reg) return; if(S.msgs&&x.reg.id){ const {error}=await sb.from("mensagens").delete().eq("id",x.reg.id); if(error) return toast("Não foi possível desfazer: "+error.message); await nvCarregaLog(); } render(); toast("Desfeito"); }
// Tudo que já teve resposta: sistema, portal ou equipe
function nvResult(dias,tipo){ const ini=iso(addDias(hoje(),-dias)), o=[], p=(k,r)=>{ if(tipo&&r.tp!==tipo) return; if(!o.some(y=>y.k===k&&y.tp===r.tp&&y.data===r.data)) o.push({k,...r}); };
  nvSemFiltro(()=>procsRealizados(dias+1)).forEach(x=>{ const t=tipoDe(x); if(!NV_OC.includes(t)||(x.k==="portal"&&!x.conf)) return; const P=x.k==="portal"?nvDeCaso(x.c):nvIdx().get(chaveNome(x.a.paciente)); if(!P) return; p(P.k,{P,tp:t,data:x.data,local:x.k==="portal"?x.c.local:x.a.local,pag:x.k==="portal"?x.c.pagamento||"":nvPagPlano(x.a.plano),txt:x.k==="portal"?nvProcC(x.c):nvItem(x.a.itens),res:"sim",como:x.k==="pront"||x.pront?"Finalizado no sistema":"Confirmado pela equipe"}); });
  nvIdx().forEach(P=>P.falt.forEach(a=>{ const t=classeItem(a.itens); if(NV_OC.includes(t)&&a.data>=ini) p(P.k,{P,tp:t,data:a.data,local:a.local,pag:nvPagPlano(a.plano),txt:nvItem(a.itens),res:"nao",como:/CANCEL/.test(a.status)?"Cancelado no sistema":"Faltou, pelo sistema"}); }));
  nvOcorr(dias).filter(x=>x.reg).forEach(x=>p(x.k,{P:x.P,tp:x.tp,data:x.data,local:x.local,pag:x.pag,txt:x.txt,res:x.res,como:"Respondido pela equipe",oc:x}));
  return o.sort((a,b)=>b.data.localeCompare(a.data)); }

/* ---------- Quando cada sistema foi lido ---------- */
function nvLeit(){ const a=S.atend||[]; return [["EyecareBI","OA e OPUS",l=>!/^ICOG/.test(l||"")],["Amigo","ICOG",l=>/^ICOG/.test(l||"")]].map(([sis,cl,f])=>{ let em=null,max=""; a.forEach(x=>{ if(!f(x.local)) return; if(x.sincronizado_em&&(!em||x.sincronizado_em>em)) em=x.sincronizado_em; if(x.data>max) max=x.data; });
    const r=(S.syncs||[]).find(x=>x.em===em&&x.ate); let u=0; if(em) for(let d=addDias(new Date(em),1);iso(d)<hojeISO();d=addDias(d,1)) if(d.getDay()%6) u++; return {sis,cl,f,em,ate:(r&&r.ate)||max,velho:!em||u>=1}; }); }
const nvQd=em=>em?new Date(em).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}):"nunca";
const nvAvisoLeit=()=>nvLeit().filter(x=>x.velho).map(x=>`<p class="nv-av nv-lei"><b>${x.sis} (${x.cl}) não é lido desde ${nvQd(x.em)}.</b> O que foi marcado, desmarcado ou feito depois disso não aparece aqui. Entre no ${x.sis} pelo navegador do app Claude, no Mac, e a leitura volta no próximo dia útil, às 13h44.</p>`).join("");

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
    .forEach(({c,st})=>põe("injecao",nvDeCaso(c),{c,st,local:c.local||nvDeCaso(c).local,pag:c.pagamento||"",why:`${ESTI[st.estado]} · ${nvProcC(c)}${st.ultima?` · última em ${br(st.ultima)}`:""}`,ref:st.ultima||c.data_indicacao}));
  S.casos.filter(c=>ABERTAS.includes(c.etapa)||(c.etapa==="fechado"&&!(c.data_agendada>=h))).sort((a,b)=>(b.data_indicacao||"").localeCompare(a.data_indicacao||""))
    .forEach(c=>põe("indicado",nvDeCaso(c),{c,local:c.local||nvDeCaso(c).local,pag:c.pagamento||"",why:`${nvProcC(c)} · ${c.data_indicacao?`indicada em ${br(c.data_indicacao)}`:"sem data de indicação"}`,ref:c.data_indicacao}));
  const lim=iso(addDias(hoje(),-100));
  nvIdx().forEach(P=>{ const f=P.falt.at(-1); if(f&&f.data>=lim&&!(P.ult&&P.ult>=f.data)) põe("faltou",P,{local:f.local||P.local,pag:P.pag||nvPagPlano(f.plano),why:`${/CANCEL/.test(f.status)?"Cancelou":"Faltou"} em ${br(f.data)}`,ref:f.data}); });
  nvOcorr(100).filter(x=>x.res==="nao").forEach(x=>{ if(!(x.P.ult&&x.P.ult>=x.data)) põe("faltou",x.P,{local:x.local,pag:x.pag,why:`${NV_OCT[x.tp]} de ${br(x.data)} não aconteceu`,ref:x.data}); });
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
function nvLido(){ const L=nvLeit(), p=[...L].sort((a,b)=>String(a.em||"").localeCompare(String(b.em||"")))[0]; return {em:p.em,sis:p.sis,velho:p.velho,de:l=>L.find(x=>x.f(l)).ate||""}; }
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
function nvFila(){
  const out=[], h=hojeISO(), ano=anoAtual();
  aniversariantes(0).filter(x=>!prefDe(x.c.k).nao_enviar&&prefDe(x.c.k).aniv_ano!==ano&&telIntl(x.c.tel)).forEach(x=>out.push({t:"aniversario",k:x.c.k,nome:x.c.nome,tel:x.c.tel,local:x.c.local||"",pag:nvIdx().get(chaveNome(x.c.nome))?.pag||"",why:`Faz ${x.idade} anos hoje`,aniv:x.c.k}));
  // Regra do pós: cirurgia no dia 1, na 1ª semana e no 1º mês; injeção só no dia 1 (até 3 dias, por causa do fim de semana); laser não recebe
  const tem=new Set(), pos=(P,tipo,data,o)=>{ if(!P||!NV_OC.includes(tipo)||nvNaoEnviar(P)) return; const d=desde(data), passo=tipo==="injecao"?(d>=1&&d<=3?"dia1":null):d>=1&&d<=6?"dia1":d>=7&&d<=13?"sem1":d>=30&&d<=40?"mes1":null; if(!passo) return;
    const ch=P.k+data+tipo, tp=`${tipo}_${passo}`; if(tem.has(ch)) return; tem.add(ch); if((passo==="dia1"&&o.enviado)||nvReg(P.k,tp,data)) return;
    out.push({t:tipo==="cirurgia"?"pos":"posinj",k:P.k,nome:P.nome,tel:P.tel,local:o.local||P.local,pag:o.pag||P.pag,why:`${o.nome} · feita em ${br(data)}`,tipo:tp,ref:data,passo,proc:tipo,pnome:o.nome,poskey:passo==="dia1"?o.key||null:null}); };
  nvSemFiltro(()=>procsRealizados(46)).forEach(x=>{ if(x.k==="portal"&&!x.conf) return; const p=x.k==="portal";
    pos(p?nvDeCaso(x.c):nvIdx().get(chaveNome(x.a.paciente)),tipoDe(x),x.data,{nome:p?nvProcC(x.c):nvItem(x.a.itens),local:p?x.c.local:x.a.local,pag:p?x.c.pagamento:nvPagPlano(x.a.plano),enviado:x.pos?.whatsapp_em,key:p?`${x.c.id}|${x.ses?x.ses.id:""}`:null}); });
  nvOcorr(46).filter(x=>x.res==="sim").forEach(x=>pos(x.P,x.tp,x.data,{nome:x.txt,local:x.local,pag:x.pag}));
  let lim=addDias(hoje(),1); while(lim.getDay()===0||lim.getDay()===6) lim=addDias(lim,1); const li=iso(lim);
  nvProx().filter(x=>x.data>h&&x.data<=li&&!nvNaoEnviar(x.P)&&!nvReg(x.k,"vespera_"+x.tipo,x.data)).forEach(x=>out.push({t:"vespera",k:x.k,nome:x.nome,tel:x.tel,local:x.local,pag:x.pag,why:`${x.txt} · marcada para ${br(x.data)}${x.hora?" às "+x.hora:""}`,tipo:"vespera_"+x.tipo,ref:x.data,proc:x.tipo,hora:x.hora}));
  nvGrupos().filter(x=>x.est==="chamar"&&((x.g==="injecao"&&["late","lembrar"].includes(x.st.estado))||(x.g==="faltou"&&desde(x.ref)<=30))).forEach(x=>out.push(Object.assign({},x,{t:x.g==="faltou"?"faltou":"proxinj"})));
  return out;
}
function nvTexto(x){
  const [tr,pr]=nvTrat(x), oi=`Olá, ${tr?tr+" ":""}${primeiroNome(x.nome)}. Aqui é da equipe da Dra. Renata Bertazzi.\n\n`;
  const alerta="Se tiver dor forte, piora da visão, olho muito vermelho ou com secreção, fale com a gente na mesma hora.";
  if(x.aniv) return nvAssina(nvTratTexto(msgDe("aniversario"),x.nome));
  if(x.poskey){ const y=achaProc(x.poskey), m=y&&sugMsg(y); return m?nvAssina(preencher(m.texto,y)):oi+"Escolha o modelo ao tocar em Enviar pós."; }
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
  nvPrevia("#nvTxt",x.nome);
  const grava=()=>{ fechar(); nvStatus(x,"enviado"); };
  $("#fnv").addEventListener("submit",e=>{ e.preventDefault(); if(f) window.open(`https://api.whatsapp.com/send?phone=${f}&text=${encodeURIComponent($("#nvTxt").value)}`,"_blank","noopener"); grava(); });
  if($("#nvSo")) $("#nvSo").addEventListener("click",grava);
}
function nvStatus(x,st){ if(x.E) return marcaExame(x.E,st,st==="adiado"?{adiar_ate:iso(addDias(hoje(),30))}:null).then(()=>{ _nvG=null; render(); }); return nvMarca(x,st); }

/* ---------- Peças de tela ---------- */
const nvNum=n=>Number(n).toLocaleString("pt-BR");
const nvSvg=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const NV_IC={agenda:'<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',whats:'<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 10h6M9 13h4"/>',olho:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',inj:'<path d="M18 3l3 3M19.5 4.5l-4 4M13 6l5 5M15 8l-8 8H5v-2l8-8M5 16l-2 4"/>',pac:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c.8-3.4 3.2-5.2 6-5.2s5.2 1.800 6 5.2"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14.800c2.4.2 4.2 1.800 5 4.600"/>',dec:'<path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6"/>',bolo:'<path d="M4 20h16M5 20v-7h14v7M8 13v-3M12 13V9M16 13v-3M8 7V6M12 6V5M16 7V6"/>',sino:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5h4"/>',volta:'<path d="M20 11a8 8 0 0 0-14.3-4.900L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.900L20 16M20 20v-4h-4"/>',ok:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',raio:'<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',filtro:'<path d="M4 6h16M7 12h10M10 18h4"/>',seta:'<path d="M6 9l6 6 6-6"/>',busca:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'};
NV_IC.pag='<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6.5 9.5v5M17.5 9.5v5"/>';
const nvI=k=>nvSvg(NV_IC[k]||"");
const NV_PIC={cirurgia:"olho",injecao:"inj",laser:"raio"};
const nvNome=P=>P.cad?`<button class="nv-nome" data-pac="${P.cad.id}">${esc(nomeTitulo(P.nome))}</button>`:`<b class="nv-nome">${esc(nomeTitulo(P.nome))}</b>`;
const nvTag=(t,c)=>`<span class="nv-tag ${c||""}">${t}</span>`;
const nvPg=p=>`<span class="nv-pg ${p||"nd"}">${nvPagTx[p||""]}</span>`;
const nvBt=(on,attr,t)=>`<button class="nv-f" ${attr} aria-pressed="${!!on}">${t}</button>`;
// Seções que abrem e fecham (o aparelho lembra a escolha)
const nvAb=()=>{ if(!S._nvAb){ try{ S._nvAb=JSON.parse(localStorage.getItem("nvAberto")||"{}"); }catch(e){ S._nvAb={}; } } return S._nvAb; };
const nvAberta=(id,pad)=>nvAb()[id]===undefined?pad:nvAb()[id];
document.addEventListener("toggle",e=>{ const id=e.target.dataset&&e.target.dataset.sec; if(!id) return; nvAb()[id]=e.target.open; try{ localStorage.setItem("nvAberto",JSON.stringify(nvAb())); }catch(x){} },true);
const nvSec=(id,tit,n,corpo,o)=>{ o=o||{}; return `<details class="nv-sec ${o.cls||""}" data-sec="${id}" ${nvAberta(id,o.aberta!==false)?"open":""}><summary>${o.ic?`<i class="nv-ic">${nvI(o.ic)}</i>`:""}<h2>${tit}</h2>${n!=null&&n!==""?`<b class="nv-cont">${n}</b>`:""}${o.sub?`<span>${o.sub}</span>`:""}<i class="nv-seta">${nvI("seta")}</i></summary><div class="nv-cor">${corpo}</div></details>`; };
// Filtros: uma linha só; abre para escolher
function nvFiltros(){ const on=!!S.fLocal||!!S.fPag; return `<details class="nv-filtro" data-sec="filtro" ${nvAberta("filtro",false)?"open":""}><summary><i class="nv-ic">${nvI("filtro")}</i><span>${on?`<b>${esc([S.fLocal,S.fPag?nvPagTx[S.fPag]:""].filter(Boolean).join(", "))}</b>`:"Todas as clínicas, convênio e particular"}</span>${on?`<button class="nv-limpa" data-act="limpa-fi">Limpar</button>`:""}<em>Filtrar</em><i class="nv-seta">${nvI("seta")}</i></summary>
  <div><div role="group" aria-label="Clínica"><small>Clínica</small>${nvBt(!S.fLocal,'data-floc=""',"Todas")}${LOCAIS.map(l=>nvBt(S.fLocal===l,`data-floc="${l}"`,l)).join("")}</div><div role="group" aria-label="Pagamento"><small>Pagamento</small>${nvBt(!S.fPag,'data-fpag=""',"Todos")}${nvBt(S.fPag==="convenio",'data-fpag="convenio"',"Convênio")}${nvBt(S.fPag==="particular",'data-fpag="particular"',"Particular")}</div></div></details>`; }
function nvTopo(ic,t,s,x){ const L=nvLeit(), v=L.some(y=>y.velho); return `<header class="nv-topo"><i class="nv-ico">${nvI(ic)}</i><div><h1>${t}</h1><p>${s}</p></div>${x||""}<div class="nv-sync ${v?"velho":""}"><span>${L.map(y=>`${y.sis}: lido em ${nvQd(y.em)}`).join("<br>")}</span><button data-act="sync">Atualizar</button></div></header>`; }
// Blocos grandes que servem de botão
const nvBloco=(on,attr,ic,n,t,s,cls)=>`<button class="nv-bl ${cls||""} ${n?"":"zero"}" ${attr} aria-pressed="${!!on}"><i class="nv-ic">${nvI(ic)}</i><b>${nvNum(n)}</b><span>${t}</span>${s?`<small>${s}</small>`:""}</button>`;
function nvTab(cols,rows,foot){ const al=i=>cols[i][1]?' class="n"':""; const linha=r=>`<tr>${r.map((c,i)=>i===0?`<th scope="row">${c}</th>`:`<td${al(i)}>${c}</td>`).join("")}</tr>`;
  return `<div class="nv-tw"><table class="nv-t"><thead><tr>${cols.map((c,i)=>`<th scope="col"${al(i)}>${c[0]}</th>`).join("")}</tr></thead><tbody>${rows.map(linha).join("")}</tbody>${foot?`<tfoot>${linha(foot)}</tfoot>`:""}</table></div>`; }
const NV_MAX=25;
function nvLista(id,L,linha,vazio){ const tudo=S.nvTudo===id; return `<div class="nv-l">${(tudo?L:L.slice(0,NV_MAX)).map(linha).join("")||`<p class="nv-v">${vazio}</p>`}</div>${L.length>NV_MAX?`<button class="nv-mais" data-pset="nvTudo=${tudo?"":id}">${tudo?"Mostrar menos":`Mostrar todos os ${L.length}`}</button>`:""}`; }
const nvLinha=(ic,quem,onde,meio,acoes,cls,pe)=>`<div class="nv-r ${cls||""}"><i class="nv-ic">${nvI(ic)}</i><div class="nv-q">${quem}</div><div class="nv-o">${onde}</div><div class="nv-m">${meio||""}</div><div class="nv-ac">${acoes||""}</div>${pe||""}</div>`;
const nvOnde=(l,p)=>`<span>${esc(l||"Local não informado")}</span>${nvPg(p)}`;
const nvZap=(i,t)=>`<button class="nv-b zap" data-nv="msg" data-i="${i}">${nvI("whats")}${t||"WhatsApp"}</button>`;
const nvLigar=t=>telIntl(t)?`<a class="nv-b" href="tel:+${telIntl(t)}">Ligar</a>`:"";
const nvAvisoTab=()=>S.msgs===null?`<p class="nv-av">O registro das mensagens está guardado só neste aparelho. Rode uma vez o arquivo <b>controle/sql/2026-12-16-mensagens.sql</b> no SQL Editor do Vezpa Gestão.</p>`:"";
// Trilha de mensagens: ok enviada, agora enviar, depois data futura, nada sem registro, conf precisa confirmar
const nvTrilha=P=>`<ol class="nv-tr">${P.map(p=>`<li class="${p.st}"><i>${p.st==="ok"?nvI("ok"):""}</i><b>${p.n}</b><span>${p.tx}</span></li>`).join("")}</ol>`;
const nvDuo=(a,b,mx,t)=>`<span class="nv-duo" role="img" aria-label="${t||""} convênio ${a}, particular ${b}">${a?`<i class="cv" style="width:${a/mx*100}%">${a}</i>`:""}${b?`<i class="pt" style="width:${b/mx*100}%">${b}</i>`:""}${a+b?"":"<em>0</em>"}</span>`;
const NV_LEG=`<div class="nv-leg"><span><i class="cv"></i>Convênio</span><span><i class="pt"></i>Particular</span></div>`;

const nvDiaTx=d=>{ const n=diff(parse(d),hoje()); return (n===0?"Hoje, ":n===1?"Amanhã, ":"")+nvCap(parse(d).toLocaleDateString("pt-BR",{weekday:"long",day:"2-digit",month:"2-digit"})); };
function nvProximas(tipo){ const L=nvProx().filter(x=>NV_OC.includes(x.tipo)&&(!tipo||x.tipo===tipo)&&nvLoc(x.local)&&nvPag(x.pag)), D=[...new Set(L.map(x=>x.data))], n=t=>L.filter(x=>x.tipo===t).length;
  const corpo=D.map(d=>`<div class="nv-px"><h3>${nvDiaTx(d)}</h3>${L.filter(x=>x.data===d).map(x=>nvLinha(NV_PIC[x.tipo],`${nvNome(x.P)}<small>${esc(x.txt)}</small>${x.tipo==="cirurgia"?nvLen(x.c):""}`,nvOnde(x.local,x.pag),`<strong class="nv-dt">${x.hora||"Sem horário"}</strong><small>${nvTel(x.tel)}</small>`,`${nvTag(NV_OCT[x.tipo],x.tipo==="cirurgia"?"az":"ok")}${x.fonte==="Portal"?nvTag("Só no portal","at"):""}`)).join("")}</div>`).join("")||`<p class="nv-v">Nenhuma marcada nos sistemas${nvLeit().some(x=>x.velho)?", na última leitura":""}.</p>`;
  return nvSec("px-"+(tipo||"t"),tipo?`Próximas ${tipo==="cirurgia"?"cirurgias":"injeções"}`:"Próximas cirurgias e injeções",L.length,corpo,{ic:"agenda",sub:tipo?"":`${n("cirurgia")} ${n("cirurgia")===1?"cirurgia":"cirurgias"} e ${n("injecao")} ${n("injecao")===1?"injeção":"injeções"}`}); }
// Datas passadas sem resposta: portal + sistemas
function nvPend(tipo){ const A=nvAConfirmar().filter(x=>NV_OC.includes(x.c.tipo)&&(!tipo||x.c.tipo===tipo)&&nvLoc(x.c.local)&&nvPag(x.c.pagamento||"")), B=nvOcorr().filter(x=>x.res==="conferir"&&(!tipo||x.tp===tipo)&&nvLoc(x.local)&&nvPag(x.pag)&&!A.some(a=>nvDeCaso(a.c).k===x.k&&a.c.tipo===x.tp&&Math.abs(diff(parse(a.data),parse(x.data)))<=3));
  return [...A.map(a=>({data:a.data,h:()=>nvLinhaConf(a)})),...B.map(x=>({data:x.data,h:()=>{ const i=nvGuarda(x); return nvLinha(NV_PIC[x.tp],`${nvNome(x.P)}<small>${esc(x.txt)}</small>`,nvOnde(x.local,x.pag),`<strong class="nv-dt">${br(x.data)}</strong><small>${x.lido?`Não foi finalizada no ${x.fonte}`:`${x.fonte} ainda não foi lido depois desta data`}</small>`,`<button class="nv-b sim" data-nv="oc-sim" data-i="${i}">Aconteceu</button><button class="nv-b" data-nv="oc-nao" data-i="${i}">Não aconteceu</button>`); }}))].sort((a,b)=>b.data.localeCompare(a.data)); }
const nvAconteceu=tipo=>{ const L=nvPend(tipo); return nvSec("oc-"+(tipo||"t"),"Já passou a data: aconteceu?",L.length,nvLista("oc"+(tipo||"t"),L,x=>x.h(),"Tudo respondido."),{ic:"ok",cls:L.length?"alerta":"",sub:"sem resposta, o pós não sai"}); };
const nvResultado=tipo=>{ const L=nvResult(30,tipo).filter(x=>nvLoc(x.local)&&nvPag(x.pag)), s=L.filter(x=>x.res==="sim").length; return nvSec("rs-"+(tipo||"t"),"O que aconteceu nos últimos 30 dias",L.length,nvLista("rs"+(tipo||"t"),L,x=>nvLinha(NV_PIC[x.tp],`${nvNome(x.P)}<small>${esc(x.txt)}</small>`,nvOnde(x.local,x.pag),`<strong class="nv-dt">${br(x.data)}</strong><small>${x.como}</small>`,`${nvTag(x.res==="sim"?"Aconteceu":"Não aconteceu",x.res==="sim"?"ok":"ru")}${x.oc?`<button class="nv-b leve" data-nv="oc-desf" data-i="${nvGuarda(x.oc)}">Desfazer</button>`:""}`),"Nada nos últimos 30 dias."),{ic:"dec",aberta:false,sub:`${s} ${s===1?"aconteceu":"aconteceram"}, ${L.length-s} não`}); };

/* ---------- 1. Agenda cheia ---------- */
function nvPorClinica(D,G){ return LOCAIS.map(l=>{ let cap=0,n=0; D.dias.forEach(d=>{ if(!d.passou) d.sl.forEach(s=>{ if(s.l===l){ cap+=s.cap; n+=s.n; } }); }); const c=G.filter(x=>x.local===l).length, v=Math.max(0,cap-n); return {l,cap,n,v,c,f:v-c}; }); }
const nvBarra=x=>{ const t=Math.max(x.cap,x.n,1), a=x.n/t*100, b=Math.min(x.c,x.v)/t*100; return `<div class="nv-cl"><b>${x.l}</b><span class="nv-oc" role="img" aria-label="${x.n} marcados, ${Math.min(x.c,x.v)} cobertos por quem podemos chamar, de ${x.cap} vagas"><i class="m" style="width:${a}%"></i><i class="c" style="width:${b}%"></i></span><span class="nv-cn"><strong>${x.n}</strong> de ${x.cap}</span>${x.f<=0?nvTag("Dá para encher","ok"):nvTag("Faltam "+x.f,"ru")}</div>`; };
function telaAgendaCheia(){
  const D=nvMesDados(), G=nvGrupos().filter(x=>x.est==="chamar"), mes=nvMesNome(D.m0), C=nvPorClinica(D,G), capT=C.reduce((a,x)=>a+x.cap,0), nT=C.reduce((a,x)=>a+x.n,0);
  const F=nvFila(), an=F.filter(x=>x.t==="aniversario").length, pos=F.filter(x=>["pos","posinj"].includes(x.t)).length, inj=nvTrats().filter(x=>x.e==="late").length;
  const sem=[]; let cur=null; D.dias.forEach(d=>{ if(!cur||d.w<=cur.at(-1).w){ cur=[]; sem.push(cur); } cur.push(d); });
  const dia=d=>!d?`<div class="nv-dia fora"></div>`:`<div class="nv-dia ${d.passou?"foi":""} ${d.ds===hojeISO()?"hj":""}"><strong>${d.i}</strong>${d.fer?`<small>Feriado</small>`:d.sl.filter(s=>nvLoc(s.l)).map(s=>{ const p=s.cap?Math.min(1,s.n/s.cap):1, nl=!s.lido&&!s.n; return `<div class="nv-s ${nl?"nl":p>=.8?"ch":p>=.4?"me":"va"}"><b>${s.l}</b><span><i style="width:${nl?0:p*100}%"></i></span><small>${nl?`cabem ${s.cap}`:`${s.n} de ${s.cap||s.n}`}</small></div>`; }).join("")}</div>`;
  const grp=NV_G.map(([g,n,w,hw])=>({g,n,w,hw,q:G.filter(x=>x.g===g&&nvLoc(x.local)&&nvPag(x.pag)).length})), mg=Math.max(1,...grp.map(x=>x.q)), IC={injecao:"inj",indicado:"olho",faltou:"volta",risco:"sino",catarata:"olho",checkup:"agenda"};
  return nvTopo("agenda",`${nvCap(mes)}: ${nvNum(nT)} de ${nvNum(capT)} vagas`,`Há ${nvNum(G.length)} pacientes para chamar. Veja onde falta gente e por quem começar.`)+nvAvisoLeit()
  +`<div class="nv-linha2">${nvFiltros()}<div class="nv-mes" role="group" aria-label="Mês">${nvBt(S.nvMes==="0",'data-pset="nvMes=0"',nvCap(nvMesNome(hoje())))}${nvBt(S.nvMes!=="0",'data-pset="nvMes=1"',nvCap(nvMesNome(new Date(hoje().getFullYear(),hoje().getMonth()+1,1))))}</div></div>
  <div class="nv-bls cinco" aria-label="Para resolver hoje">${nvBloco(0,'data-tab="whats" data-pset="nvT=aniversario"',"bolo",an,"Dar parabéns","aniversários hoje","v")}${nvBloco(0,'data-tab="whats" data-pset="nvT="',"whats",pos,"Enviar pós","cirurgia e injeção","v")}${nvBloco(0,'data-ir="oc-t"',"ok",nvPend().length,"Aconteceu?","cirurgia ou injeção já passou","a")}${nvBloco(0,'data-tab="injecoes" data-pset="nvEi=late"',"inj",inj,"Injeções vencidas","ligar e marcar","r")}${nvBloco(0,'data-tab="cirurgias" data-pset="nvCi=sem"',"olho",nvSemData().length,"Cirurgias sem data","indicadas na planilha","")}</div>`
  +nvProximas()+nvAconteceu()
  +nvSec("ag-cl","Quanto falta para encher cada clínica","",`<div class="nv-leg"><span><i class="m"></i>Já marcados</span><span><i class="c"></i>Podemos chamar dos grupos</span><span><i class="x"></i>Falta paciente novo</span></div>${[...C].filter(x=>nvLoc(x.l)).sort((a,b)=>b.f-a.f).map(nvBarra).join("")}<p class="nv-nota">Vagas pelo movimento de costume dos últimos 100 dias. Nem todos que chamarmos vão marcar.</p>`,{ic:"dec"})
  +nvSec("ag-gr","Quem chamar primeiro",nvNum(grp.reduce((a,x)=>a+x.q,0)),`<div class="nv-grs">${grp.map(x=>`<button data-tab="chamar" data-pset="nvGr=${x.g}"><i class="nv-ic">${nvI(IC[x.g])}</i><span><b>${x.n}</b><small>${x.hw}</small></span><span class="nv-gb"><i style="width:${x.q/mg*100}%"></i></span><strong>${nvNum(x.q)}</strong></button>`).join("")}</div>`,{ic:"whats"})
  +nvSec("ag-cal","Calendário de "+mes,"",`<div class="nv-tw"><div class="nv-cal"><div class="nv-cab"><span>Segunda</span><span>Terça</span><span>Quarta</span><span>Quinta</span><span>Sexta</span></div>${sem.map(s=>`<div class="nv-sem">${[1,2,3,4,5].map(w=>dia(s.find(d=>d.w===w))).join("")}</div>`).join("")}</div></div><div class="nv-leg"><span><i class="va"></i>Vazia</span><span><i class="me"></i>Pela metade</span><span><i class="ch"></i>Cheia</span><span><i class="nl"></i>Ainda não lida nos sistemas</span></div>`,{ic:"agenda"});
}

/* ---------- 2. WhatsApp ---------- */
const NV_TI={aniversario:["bolo","Aniversário"],pos:["olho","Pós-operatório"],posinj:["inj","Pós-injeção"],vespera:["sino","Antes do procedimento"],proxinj:["agenda","Próxima aplicação"],faltou:["volta","Remarcar"]};
function nvAbasW(){ return `<div class="nv-sub" role="group" aria-label="WhatsApp">${nvBt(S.tab!=="chamar",'data-tab="whats"',"Fila de hoje")}${nvBt(S.tab==="chamar",'data-tab="chamar"',"Chamar por grupo")}</div>`; }
function telaWhats(){
  const F=nvFila().filter(x=>nvLoc(x.local)&&nvPag(x.pag)), t=S.nvT||"", O=Object.keys(NV_TI), q=k=>F.filter(x=>x.t===k);
  const linha=x=>{ const i=nvGuarda(x), P=nvIdx().get(chaveNome(x.nome))||{nome:x.nome}, ps=x.passo&&x.proc==="cirurgia"?nvTrilha(["dia1","sem1","mes1"].map((p,k,A)=>({n:{dia1:"Dia 1",sem1:"1ª semana",mes1:"1º mês"}[p],st:p===x.passo?"agora":k<A.indexOf(x.passo)?(nvReg(x.k,x.proc+"_"+p,x.ref)?"ok":"nada"):"depois",tx:p===x.passo?"enviar":""}))):"";
    return nvLinha(NV_TI[x.t][0],`${nvNome(P)}<small>${esc(x.why)}</small>`,nvOnde(x.local,x.pag),ps,x.aniv?`<button class="nv-b zap" data-nv="aniv" data-i="${i}">${nvI("bolo")}Dar parabéns</button>`:x.poskey?`<button class="nv-b zap" data-act="pos-whats" data-key="${x.poskey}">${nvI("whats")}Enviar pós</button>`:nvZap(i,telIntl(x.tel)?"Enviar":"Sem telefone"),"",nvVer(x.nome,nvTexto(x))); };
  const vis=O.filter(k=>(!t||t===k)&&(q(k).length||t===k));
  return nvTopo("whats",F.length?`${F.length} mensagens para hoje`:"Nada para enviar agora","Toque num bloco para ver só aquele tipo. O pós sai para cirurgia (dia 1, 1ª semana e 1º mês) e injeção (dia 1), depois de confirmado que aconteceu.")+nvAvisoTab()+nvAbasW()
  +`<div class="nv-bls seis">${O.map(k=>nvBloco(t===k,`data-pset="nvT=${t===k?"":k}"`,NV_TI[k][0],q(k).length,NV_TI[k][1])).join("")}</div>`+nvFiltros()
  +(vis.map(k=>nvSec("w-"+k,NV_TI[k][1],q(k).length,nvLista("w"+k,q(k),linha,"Ninguém neste tipo hoje."),{ic:NV_TI[k][0]})).join("")||`<p class="nv-v grande">Fila vazia com este filtro.</p>`)
  +`<div class="nv-links"><button class="nv-b" data-act="modelos">Modelos do pós</button><button class="nv-b" data-act="ct-msg" data-tipo="aniversario">Texto do aniversário</button><button class="nv-b" data-tab="cont">Natal e contatos</button></div>`;
}
function telaChamar(){
  const g=S.nvGr||"", e=S.nvEst||"chamar", B=nvGrupos().filter(x=>nvLoc(x.local)&&nvPag(x.pag)), T=B.filter(x=>!g||x.g===g), L=T.filter(x=>x.est===e), n=k=>T.filter(x=>x.est===k).length, I=NV_G.find(x=>x[0]===g), IC={injecao:"inj",indicado:"olho",faltou:"volta",risco:"sino",catarata:"olho",checkup:"agenda"}, CT={injecao:"Injeção e laser",indicado:"Indicado, sem data",faltou:"Faltou ou cancelou",risco:"Retina, diabetes, glaucoma",catarata:"Catarata a reavaliar",checkup:"Checkup anual"};
  return nvTopo("whats",`${B.filter(x=>x.est==="chamar").length} pacientes para chamar`,I?`${I[1]}: ${I[2].toLowerCase()}. ${I[3]}.`:"Escolha um grupo. Quem marca consulta sai da lista quando a agenda é lida.")+nvAvisoTab()+nvAbasW()
  +`<div class="nv-bls seis">${NV_G.map(x=>nvBloco(g===x[0],`data-pset="nvGr=${g===x[0]?"":x[0]}"`,IC[x[0]],B.filter(y=>y.g===x[0]&&y.est===e).length,CT[x[0]])).join("")}</div>${nvFiltros()}
  <div class="nv-seg" role="group" aria-label="Situação">${nvBt(e==="chamar",'data-pset="nvEst=chamar"',`Para chamar (${n("chamar")})`)}${nvBt(e==="enviada",'data-pset="nvEst=enviada"',`Enviadas (${n("enviada")})`)}${nvBt(e==="fora",'data-pset="nvEst=fora"',`Adiados (${n("fora")})`)}</div>
  <section class="nv-corpo">${nvLista("ch",L,x=>{ const i=nvGuarda(x); return nvLinha(IC[x.g],`${nvNome(x.P)}<small>${esc(x.why)}</small>`,nvOnde(x.local,x.pag),`<small>Exames: ${nvTxEx(x.P)}</small>${x.reg?`<small>${x.reg.status==="enviado"?"Enviada":"Registrado"} em ${br(x.reg.em)}</small>`:""}`,`${nvZap(i,e==="enviada"?"Reenviar":"WhatsApp")}${nvLigar(x.tel)}${e==="chamar"?`<button class="nv-b leve" data-nv="adiar" data-i="${i}">Em 30 dias</button><button class="nv-b leve" data-nv="nao" data-i="${i}">Não quer</button>`:""}`,"",nvVer(x.nome,nvTexto(x))+(x.E?`<div class="nv-exa"><button class="nv-b leve" data-act="ex-cond" data-k="${esc(x.E.k)}">Corrigir condições</button>${["catarata","idoso"].includes(x.E.g)?`<button class="nv-b leve" data-act="ex-pseudo" data-k="${esc(x.E.k)}">Já operou catarata</button>`:""}</div>`:"")); },"Ninguém nesta situação com este filtro.")}</section><div class="nv-links"><button class="nv-b" data-act="ex-msg">Textos dos grupos</button></div>`;
}

/* ---------- 3. Cirurgias ---------- */
function nvSemData(){ const com=new Set(nvProx().filter(x=>x.tipo==="cirurgia").map(x=>x.k)), h=hojeISO(); return S.casos.filter(c=>c.tipo==="cirurgia"&&(ABERTAS.includes(c.etapa)||(c.etapa==="fechado"&&!c.data_agendada))&&!(c.data_realizado&&c.data_realizado<=h)&&!com.has(chaveNome(pacOf(c).nome))); }
function nvAConfirmar(){ const h=hojeISO(), v=new Set(), o=[]; nvSemFiltro(()=>procsRealizados(45)).filter(aConfirmar).forEach(x=>{ const k=x.c.id+"|"+x.data; if(!v.has(k)){ v.add(k); o.push({r:1,x,c:x.c,data:x.data}); } });
  nvSemFiltro(procsAgendados).filter(x=>x.data<h).forEach(x=>{ const k=x.c.id+"|"+x.data; if(!v.has(k)){ v.add(k); o.push({r:0,x,c:x.c,data:x.data}); } }); return o.sort((a,b)=>b.data.localeCompare(a.data)); }
function nvLinhaConf({r,x,c,data}){ const P=nvDeCaso(c), key=`${c.id}|${x.ses?x.ses.id:""}`, sid=x.ses?`data-sid="${x.ses.id}"`:""; return nvLinha(NV_PIC[c.tipo],`${nvNome(P)}<small>${esc(nvProcC(c))}</small>`,nvOnde(c.local,c.pagamento),`<strong class="nv-dt">${br(data)}</strong>`,`${r?`<button class="nv-b sim" data-act="pos-confirmar" data-key="${key}">Aconteceu</button>`:`<button class="nv-b sim" data-act="ag-feito" data-id="${c.id}" ${sid} data-data="${data}">Aconteceu</button>`}<button class="nv-b" data-act="ag-nao" data-id="${c.id}" ${sid} data-data="${data}">Não aconteceu</button>`); }
function nvPassos(k,tipo,data,pos,conf){ const D=[["Véspera","vespera_"+tipo,-1,0],["Dia 1",tipo+"_dia1",1,6],["1ª semana",tipo+"_sem1",7,13],["1º mês",tipo+"_mes1",30,40]], h=hojeISO();
  return D.map(([n,tp,a,b],i)=>{ const de=iso(addDias(parse(data),a)), ate=iso(addDias(parse(data),b)), r=nvReg(k,tp,data), ok=r||(i===1&&pos?.whatsapp_em); return ok?{n,st:"ok",tx:dm(r?r.em:pos.whatsapp_em)}:h<de?{n,st:"depois",tx:dm(de)}:i&&!conf?{n,st:"nada",tx:"confirmar"}:h<=ate?{n,st:"agora",tx:"enviar"}:{n,st:"nada",tx:"sem registro"}; }); }
const nvLen=c=>c&&ehFaco(c)?(temLente(c)?`<small>Lente: ${esc(txtLente(c))}${c.lente_conferir?" (conferir)":""}</small>`:`<small class="ruim">Falta a lente</small>`):"";
function telaCirurgias(){
  const ok=x=>nvLoc(x.local)&&nvPag(x.pag), px=nvProx().filter(x=>x.tipo==="cirurgia"&&ok(x)), sd=nvSemData().filter(c=>nvLoc(c.local)&&nvPag(c.pagamento||"")), cf=nvPend("cirurgia");
  const ft=nvSemFiltro(()=>procsRealizados(45)).filter(x=>tipoDe(x)==="cirurgia"&&(x.k==="pront"||x.conf)).map(x=>{ const P=x.k==="portal"?nvDeCaso(x.c):nvIdx().get(chaveNome(x.a.paciente)); return {P,k:P.k,data:x.data,local:x.k==="portal"?x.c.local:x.a.local,pag:x.k==="portal"?x.c.pagamento||"":nvPagPlano(x.a.plano),c:x.c,txt:x.k==="portal"?nvProcC(x.c):nvItem(x.a.itens),pos:x.pos}; }).filter(ok).sort((a,b)=>b.data.localeCompare(a.data));
  const E=[["sem","agenda",sd.length,"Sem data","indicadas na planilha"],["marc","olho",px.length,"Marcadas","nos sistemas"],["conf","ok",cf.length,"Aconteceu?","a data já passou"],["pos","whats",ft.length,"Pós-operatório","últimos 45 dias"]];
  const e=S.nvCi||(px.length?"marc":ft.length?"pos":"sem");
  const lin=(x,conf)=>nvLinha("olho",`${nvNome(x.P)}<small>${esc(x.txt)}</small>${nvLen(x.c)}`,`<strong class="nv-dt">${br(x.data)}${x.hora?" às "+x.hora:""}</strong>${nvOnde(x.local,x.pag)}`,nvTrilha(nvPassos(x.k,"cirurgia",x.data,x.pos,conf)),"","larga");
  const fx=[["Já fechada, falta marcar",c=>c.etapa==="fechado","Marcar primeiro"],["Até 60 dias",c=>c.etapa!=="fechado"&&c.data_indicacao&&desde(c.data_indicacao)<=60,"Ligar esta semana"],["Mais de 60 dias",c=>c.etapa!=="fechado"&&c.data_indicacao&&desde(c.data_indicacao)>60,"Perguntar se já operou fora"],["Sem data de indicação",c=>c.etapa!=="fechado"&&!c.data_indicacao,"Completar na planilha"]];
  const linS=c=>{ const P=nvDeCaso(c), i=nvGuarda({g:"indicado",tipo:"grupo_indicado",k:P.k,nome:P.nome,tel:P.tel,local:c.local||P.local,c,ref:c.data_indicacao||P.ult||null,why:nvProcC(c)}), r=nvReg(P.k,"grupo_indicado",c.data_indicacao||P.ult||null); return nvLinha("olho",`${nvNome(P)}<small>${esc(nvProcC(c))}${c.data_indicacao?" · indicada em "+br(c.data_indicacao):""}</small>`,nvOnde(c.local,c.pagamento),`${nvLen(c)}<small>Exames: ${nvTxEx(P)}</small>${r?`<small>${r.status==="enviado"?"Mensagem enviada":"Registrado"} em ${br(r.em)}</small>`:""}`,nvZap(i)+nvLigar(P.tel)); };
  const corpo=e==="sem"?fx.map(([t,fn,o],i)=>{ const L=sd.filter(fn).sort((a,b)=>(b.data_indicacao||"").localeCompare(a.data_indicacao||"")); return L.length?nvSec("c-sd"+i,t,L.length,nvLista("sd"+i,L,linS,""),{ic:"agenda",sub:o,aberta:i<2}):""; }).join("")||`<p class="nv-v grande">Nenhuma cirurgia sem data com este filtro.</p>`
    :e==="marc"?nvLista("cm",px,x=>lin(x,false),"Nenhuma cirurgia marcada na agenda lida dos sistemas.")
    :e==="conf"?nvLista("cfc",cf,x=>x.h(),"Tudo respondido.")
    :nvLista("cp",ft,x=>lin(x,true),"Nenhuma cirurgia confirmada nos últimos 45 dias.");
  return nvTopo("olho",px.length?`${px.length} ${px.length===1?"cirurgia marcada":"cirurgias marcadas"}`:"Nenhuma cirurgia marcada na agenda","O caminho de cada paciente, da indicação ao pós. Toque numa etapa para abrir.")+nvAvisoLeit()
  +`<div class="nv-cam">${E.map(([k,ic,n,t,s])=>nvBloco(e===k,`data-pset="nvCi=${k}"`,ic,n,t,s)).join("")}</div>${nvFiltros()}<section class="nv-corpo">${corpo}</section>
  <div class="nv-links">${e==="pos"||e==="marc"?`<button class="nv-b" data-tab="whats" data-pset="nvT=pos">Enviar mensagens</button>`:""}<button class="nv-b" data-act="rel-agend">Enviar relatório à equipe</button><button class="nv-b" data-act="novo">Nova indicação</button></div>`+nvResultado("cirurgia");
}

/* ---------- 4. Injeções ---------- */
const NV_EI=[["late","Vencida","Ligar hoje e marcar"],["lembrar","Agendar a próxima","Mandar a data prevista"],["primeira","Primeira sem data","Conferir guia ou orçamento"],["marcada","Já marcada","Mensagem na véspera"],["ok","Em dia","Nada a fazer"],["avaliar","Ciclo completo","Dra. reavalia"],["pausa","Parada há 60 dias","Dra. revisa"]];
function nvTrats(tipo){ const px=nvProx().filter(x=>x.tipo!=="cirurgia"), t=tipo||"injecao"; return S.casos.filter(c=>c.tipo===t&&c.etapa==="em_tratamento").map(c=>{ const P=nvDeCaso(c), st=statusTrat(c), m=px.find(x=>x.k===P.k&&x.tipo===c.tipo); return {c,P,st,m,e:m?"marcada":st.estado==="agendado"?(st.agendada.data_prevista<hojeISO()?"late":"marcada"):st.estado}; }); }
function telaInjecoes(){
  const tp=S.nvTi||"injecao", T=nvTrats(tp).filter(x=>nvLoc(x.c.local)&&nvPag(x.c.pagamento||"")), n=(k,p)=>T.filter(x=>x.e===k&&x.c.pagamento===(p?"convenio":"particular")).length, sp=T.filter(x=>!x.c.pagamento).length, ven=T.filter(x=>x.e==="late").length, e=S.nvEi===undefined?(ven?"late":""):S.nvEi;
  const px=nvProx().filter(x=>x.tipo===tp&&nvLoc(x.local)&&nvPag(x.pag)), ES=NV_EI.map(([k,t,o])=>({k,t,o,a:n(k,true),b:n(k,false)})), mx=Math.max(1,...ES.map(x=>x.a+x.b));
  const L=T.filter(x=>!e||x.e===e).sort((a,b)=>NV_EI.findIndex(i=>i[0]===a.e)-NV_EI.findIndex(i=>i[0]===b.e)||(a.st.ultima||"").localeCompare(b.st.ultima||""));
  const SS=S.sessoes.map(s=>[s,S.casos.find(c=>c.id===s.caso_id)]).filter(([s,c])=>s.data_realizada&&s.data_realizada<=hojeISO()&&c&&c.tipo===tp&&nvLoc(c.local)&&nvPag(c.pagamento||"")), ms=[]; for(let i=5;i>=0;i--){ const d=new Date(hoje().getFullYear(),hoje().getMonth()-i,1), z=SS.filter(([s])=>s.data_realizada.startsWith(iso(d).slice(0,7))); ms.push([nvCap(nvMesNome(d)),z.filter(([,c])=>c.pagamento==="convenio").length,z.filter(([,c])=>c.pagamento==="particular").length]); } const mm=Math.max(1,...ms.map(m=>m[1]+m[2]));
  const bol=x=>`<span class="nv-bol" role="img" aria-label="${x.st.feitas.length} de ${x.st.total} aplicações feitas">${Array.from({length:Math.min(12,Math.max(x.st.total,x.st.feitas.length))},(_,i)=>`<i class="${i<x.st.feitas.length?"f":""}"></i>`).join("")}<em>${x.st.feitas.length} de ${x.st.total}</em></span>`;
  const prox=x=>x.m?nvTag(`${br(x.m.data)}${x.m.hora?" às "+x.m.hora:""}`,"ok"):x.st.agendada?nvTag(br(x.st.agendada.data_prevista),x.e==="late"?"ru":"ok"):["late","lembrar","ok"].includes(x.e)&&x.st.vence?nvTag((x.e==="late"?"Venceu ":"Prevista ")+br(iso(x.st.vence)),x.e==="late"?"ru":"at"):nvTag("Sem data","");
  return nvTopo("inj",tp==="laser"?`${T.length} tratamentos de laser`:ven?`${ven} ${ven===1?"injeção vencida":"injeções vencidas"}`:"Nenhuma injeção vencida",`${px.length} com data marcada nos sistemas. Toque numa barra para ver os pacientes.`)+nvAvisoLeit()
  +`<div class="nv-linha2">${nvFiltros()}<div class="nv-mes" role="group" aria-label="Tipo">${nvBt(tp==="injecao",'data-pset="nvTi=injecao"',"Injeções")}${nvBt(tp==="laser",'data-pset="nvTi=laser"',"Laser")}</div></div>
  <div class="nv-dois"><section class="nv-cx"><h2>Situação dos tratamentos</h2>${NV_LEG}<div class="nv-ests">${ES.map(x=>`<button data-pset="nvEi=${e===x.k?"":x.k}" aria-pressed="${e===x.k}" class="${x.k}"><span><b>${x.t}</b><small>${x.o}</small></span>${nvDuo(x.a,x.b,mx,x.t)}</button>`).join("")}</div>${sp?`<p class="nv-nota">${sp} ${sp===1?"tratamento está":"tratamentos estão"} sem convênio ou particular informado e não ${sp===1?"entra":"entram"} nas barras.</p>`:""}</section>
  <section class="nv-cx"><h2>Próximos agendamentos</h2>${px.length?`<div class="nv-ags">${px.slice(0,12).map(x=>`<div><time><b>${dm(x.data).slice(0,2)}</b>${nvMesNome(parse(x.data),{month:"short"}).replace(".","")}</time><div>${nvNome(x.P)}<small>${esc(x.txt)}${x.hora?" · "+x.hora:""}</small><small>${esc(x.local)} · ${nvPagTx[x.pag||""]}</small></div></div>`).join("")}</div>`:`<p class="nv-v">Nenhum na agenda lida dos sistemas.</p>`}</section></div>`
  +(tp==="injecao"?nvAconteceu("injecao"):"")
  +nvSec("i-l",e?NV_EI.find(x=>x[0]===e)[1]:"Todos os tratamentos",L.length,nvLista("ti",L,x=>{ const i=nvGuarda({g:"injecao",tipo:"grupo_injecao",k:x.P.k,nome:x.P.nome,tel:x.P.tel,local:x.c.local||x.P.local,c:x.c,st:x.st,ref:x.st.ultima||x.c.data_indicacao||null,why:nvProcC(x.c)}); return nvLinha(NV_PIC[tp],`${nvNome(x.P)}<small>${esc(nvProcC(x.c))}</small>`,nvOnde(x.c.local,x.c.pagamento),`${bol(x)}<small>Exames: ${nvTxEx(x.P)}</small>`,prox(x)+(["marcada","ok"].includes(x.e)?"":nvZap(i))); },"Ninguém nesta situação."),{ic:NV_PIC[tp]})
  +nvSec("i-m","Aplicações feitas por mês","",`${NV_LEG}<div class="nv-mss">${ms.map(([m,a,b])=>`<div><span>${m}</span>${nvDuo(a,b,mm,m)}</div>`).join("")}</div>`,{ic:"dec",aberta:false})
  +(tp==="injecao"?nvResultado("injecao"):"");
}

/* ---------- 5. Pacientes ---------- */
function nvPessoas(){
  const R=new Map(), h=hojeISO(), px=nvProx(), O=["Pode operar","Injeção","Já operou"];
  const põe=(c,g,sit,v)=>{ const P=nvDeCaso(c), a=R.get(P.k); const o={P,g,sit,v,c,local:c.local||P.local,pag:c.pagamento||P.pag||""}; if(!a){ o.lente=ehFaco(c)&&temLente(c)?c:null; R.set(P.k,o); } else { if(!a.lente&&ehFaco(c)&&temLente(c)) a.lente=c; if(O.indexOf(g)<O.indexOf(a.g)){ o.lente=a.lente; R.set(P.k,o); } } };
  S.casos.forEach(c=>{ if(c.etapa==="desistiu") return;
    if(c.tipo==="cirurgia"){ if(c.data_realizado&&c.data_realizado<=h) põe(c,"Já operou",`${nvProcC(c)} · ${br(c.data_realizado)}`,iso(addDias(parse(c.data_realizado),180))); else if([...ABERTAS,"fechado","agendado"].includes(c.etapa)) põe(c,"Pode operar",nvProcC(c),h); }
    else if(c.tipo==="injecao"&&c.etapa==="em_tratamento"){ const st=statusTrat(c); põe(c,"Injeção",`${st.feitas.length} de ${st.total} aplicações${st.ultima?" · "+br(st.ultima):""}`,st.vence?iso(st.vence):h); } });
  const L=[...R.values()]; L.forEach(x=>{ const f=x.P.fut[0], p=px.find(y=>y.k===x.P.k); if(p) x.mk=`${TIPO_LABEL[p.tipo]} ${br(p.data)}`,x.v=p.data; else if(f) x.mk=`Consulta ${br(f.data)}`,x.v=f.data;
    else if(x.g==="Já operou"){ const u=x.P.ult, d=parse(x.c.data_realizado); if(u&&desde(x.c.data_realizado)>150&&diff(parse(u),d)>150) x.v=iso(addDias(parse(u),365)); } });
  return L.sort((a,b)=>O.indexOf(a.g)===O.indexOf(b.g)?a.v.localeCompare(b.v):O.indexOf(a.g)-O.indexOf(b.g));
}
function telaPacientes(){
  const q=(S.ctBusca||"").trim(), T=nvPessoas(), g=S.nvPg||"", GR=[["Pode operar","olho","indicação em aberto"],["Injeção","inj","em tratamento"],["Já operou","ok","precisa de retorno"]], h=hojeISO(), idx=nvIdx(), b=q?buscaPaciente(q):null, V=T.filter(x=>nvLoc(x.local)&&nvPag(x.pag)), L=V.filter(x=>!g||x.g===g);
  const lente=x=>x.lente?`${esc(txtLente(x.lente))}${x.lente.lente_conferir?" (conferir)":""}`:ehFaco(x.c)?`<span class="ruim">Não informada</span>`:"Não se aplica";
  const volta=x=>x.mk?nvTag(esc(x.mk),"ok"):x.g==="Pode operar"?nvTag("Marcar data","at"):x.v<h?nvTag("Venceu "+br(x.v),"ru"):nvTag("Voltar até "+br(x.v),"az");
  const ficha=(P,x,tel,nasc,locais)=>`<dl class="nv-fi"><div><dt>Telefone</dt><dd>${esc(nvTel(tel))}</dd></div><div><dt>Últimos exames</dt><dd>${nvTxEx(P)}</dd></div>${x?`<div><dt>Lente</dt><dd>${lente(x)}</dd></div>`:""}<div><dt>Último atendimento</dt><dd>${P.ult?br(P.ult):"Nenhum"}</dd></div><div><dt>Próximo agendamento</dt><dd>${P.fut&&P.fut[0]?br(P.fut[0].data):"Nenhum"}</dd></div>${nasc?`<div><dt>Nascimento</dt><dd>${br(nasc)}</dd></div>`:""}${locais?`<div><dt>Atendido em</dt><dd>${esc(locais)}</dd></div>`:""}</dl><div class="nv-ac">${contato(tel)}${P.cad?`<button class="nv-b" data-pac="${P.cad.id}">Abrir ficha completa</button>`:""}</div>`;
  const card=(P,x,o)=>`<details class="nv-pe" ${o.aberto?"open":""}><summary><i class="nv-ic">${nvI(x?GR.find(y=>y[0]===x.g)[1]:"pac")}</i><span class="nv-q"><b>${esc(nomeTitulo(P.nome))}</b><small>${x?`${x.g} · ${esc(x.sit)}`:"Sem cirurgia ou injeção no portal"}</small></span><span class="nv-o">${x?nvOnde(x.local,x.pag):`<span>${esc(o.locais||"")}</span>`}</span><span class="nv-vt">${x?volta(x):""}</span><i class="nv-seta">${nvI("seta")}</i></summary>${ficha(P,x,o.tel,o.nasc,o.locais)}</details>`;
  const cols=GR.flatMap(x=>[[x[0],"convenio"],[x[0],"particular"]]), cel=(l,a,p)=>T.filter(x=>x.local===l&&x.g===a&&x.pag===p).length, mxc=Math.max(1,...LOCAIS.flatMap(l=>cols.map(([a,p])=>cel(l,a,p))));
  return nvTopo("pac","Quem deve voltar, e quando","Toque no paciente para ver telefone, exames, lente e próximo agendamento.")
  +`<label class="nv-busca">${nvI("busca")}<span>Quem é este número?</span><input id="ctBusca" type="search" placeholder="Digite o telefone ou o nome" value="${esc(S.ctBusca||"")}"></label>`
  +(b?`<section class="nv-corpo"><h2>${b.res.length?`${b.res.length} ${b.res.length>1?"encontrados":"encontrado"}`:"Nenhum paciente encontrado"}</h2><div class="nv-l">${b.res.map(c=>{ const P=idx.get(chaveNome(c.nome))||{nome:c.nome,vis:[],fut:[]}; return card(P,T.find(y=>y.P.k===P.k),{aberto:b.res.length===1,tel:c.tel,nasc:c.nasc,locais:[...c.locais].join(", ")}); }).join("")}</div></section>`:"")
  +`<div class="nv-bls tres">${GR.map(([k,ic,s])=>nvBloco(g===k,`data-pset="nvPg=${g===k?"":k}"`,ic,V.filter(x=>x.g===k).length,k,s)).join("")}</div>${nvFiltros()}`
  +nvSec("p-m","Por clínica e pagamento","",`<div class="nv-tw"><table class="nv-t mapa"><thead><tr><th scope="col">Clínica</th>${cols.map(([a,p])=>`<th scope="col">${a}<small>${p==="convenio"?"convênio":"particular"}</small></th>`).join("")}</tr></thead><tbody>${LOCAIS.map(l=>`<tr><th scope="row">${l}</th>${cols.map(([a,p])=>{ const n=cel(l,a,p), f=n/mxc; return `<td style="background:rgba(11,74,162,${(n?.08+f*.72:0).toFixed(2)});color:${f>.86?"#fff":"inherit"}">${n}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div>`,{ic:"dec",aberta:false})
  +`<section class="nv-corpo"><h2>${g||"Todos"} <b class="nv-cont">${L.length}</b></h2>${nvLista("pa",L,x=>card(x.P,x,{tel:x.P.tel}),"Ninguém com este filtro.")}</section>`;
}

/* ---------- 6. Decisões ---------- */
function telaDecisoes(){
  const D=nvMesDados(), G=nvGrupos().filter(x=>x.est==="chamar"), mes=nvMesNome(D.m0), C=nvPorClinica(D,G).sort((a,b)=>b.f-a.f), fal=C.filter(x=>x.f>0);
  const sd=nvSemData(), nov=sd.filter(c=>c.data_indicacao&&desde(c.data_indicacao)<=60).length, I=nvTrats(), v=p=>I.filter(x=>x.e==="late"&&x.c.pagamento===p).length, t=p=>I.filter(x=>x.c.pagamento===p).length;
  const R=resultadoCampanha(90), ok=R.filter(x=>x.st!=="sem").length, fc=sd.filter(ehFaco), cl=fc.filter(temLente).length;
  const it={}; (S.repItens||[]).forEach(i=>{ const k=catItem(i); if(k==="retorno"||!(Number(i.valor)>0)) return; const p=ehPart(i.convenio)?1:0; it[k]=it[k]||[[0,0],[0,0]]; it[k][p][0]+=Number(i.valor); it[k][p][1]+=Number(i.qtd||1)||1; });
  const CT=[["consulta","Consulta"],["exame","Exame"],["injecao","Injeção"],["laser","Laser"],["cirurgia","Cirurgia"]].filter(([k])=>it[k]), md=x=>x[1]?x[0]/x[1]:0, mr=Math.max(1,...CT.flatMap(([k])=>it[k].map(md)));
  const ms=[]; for(let i=5;i>=0;i--) ms.push(new Date(hoje().getFullYear(),hoje().getMonth()-i,1)); const cm=(d,p)=>S.casos.filter(c=>c.tipo==="cirurgia"&&c.etapa!=="desistiu"&&c.data_realizado&&c.data_realizado<=hojeISO()&&c.data_realizado.startsWith(iso(d).slice(0,7))&&(c.pagamento==="convenio")===p).length, M=ms.map(d=>[nvCap(nvMesNome(d)),cm(d,true),cm(d,false)]), mm=Math.max(1,...M.map(x=>x[1]+x[2]));
  const prop=(a,b,tx)=>`<div class="nv-pp"><span><i style="width:${b?a/b*100:0}%"></i></span><small>${tx}</small></div>`;
  const cx=(q,resp,vis,tab,l,ps)=>`<section class="nv-cx"><h2>${q}</h2><p class="nv-resp">${resp}</p>${vis}<button class="nv-b" data-tab="${tab}" ${ps||""}>${l}</button></section>`;
  const val=(x,c)=>`<div class="nv-vl"><span><i class="${c}" style="width:${md(x)/mr*100}%"></i></span><b>${x[1]?"R$ "+nvNum(Math.round(md(x))):"sem dado"}</b><small>${x[1]} ${x[1]===1?"item":"itens"}</small></div>`;
  return nvTopo("dec","O que decidir este mês","Cada quadro é uma pergunta: a resposta, o gráfico e onde agir.")
  +`<div class="nv-dois">${cx(`Onde vai faltar paciente em ${mes}?`,fal.length?fal.slice(0,2).map(x=>x.l).join(" e ")+".":"Em nenhuma: os grupos cobrem as vagas.",`<div class="nv-cls">${C.map(nvBarra).join("")}</div>`,"painel","Ver agenda")}
  ${cx("Quem atrasa a injeção?",v("particular")+v("convenio")?(v("particular")>v("convenio")?"Mais o particular.":v("particular")<v("convenio")?"Mais o convênio.":"Os dois por igual."):"Ninguém.",prop(v("particular"),t("particular"),`Particular: ${v("particular")} vencidas de ${t("particular")}`)+prop(v("convenio"),t("convenio"),`Convênio: ${v("convenio")} vencidas de ${t("convenio")}`),"injecoes","Ver injeções",'data-pset="nvEi=late"')}
  ${cx("Qual cirurgia destravar primeiro?",nov?`As ${nov} indicadas há até 60 dias.`:"As mais antigas: não há indicação recente.",prop(nov,sd.length,`${nov} recentes de ${sd.length} sem data`)+prop(cl,fc.length,`${cl} de ${fc.length} cataratas já com lente definida`),"cirurgias","Ver cirurgias",'data-pset="nvCi=sem"')}
  ${cx("O WhatsApp traz paciente de volta?",R.length?`${ok} de ${R.length} voltaram nos últimos 90 dias.`:"Ainda não há mensagens de retorno registradas.",prop(ok,R.length,`${R.length?Math.round(ok/R.length*100):0}% de retorno`),"chamar","Chamar pacientes")}</div>`
  +nvSec("d-r","Quanto cada atendimento deixa para você","",CT.length?`${NV_LEG}<div class="nv-vls">${CT.map(([k,n])=>`<div><strong>${n}</strong><div>${val(it[k][0],"cv")}${val(it[k][1],"pt")}</div></div>`).join("")}</div><p class="nv-nota">Média do repasse por item em ${S.reps.length} ${S.reps.length===1?"extrato importado":"extratos importados"}. Poucos itens servem de pista, não de regra.</p><button class="nv-b" data-tab="repasse">Abrir o repasse completo</button>`:`<p class="nv-v">Nenhum extrato importado ainda.</p>`,{ic:"dec"})
  +nvSec("d-c","Cirurgias feitas por mês","",`${NV_LEG}<div class="nv-mss">${M.map(([m,a,b])=>`<div><span>${m}</span>${nvDuo(a,b,mm,m)}</div>`).join("")}</div>`,{ic:"olho"});
}

/* ---------- 7. Pagamentos: soma de cada mês ----------
   Extratos importados (S.reps) e totais lançados à mão (S.repTot, formato "Total", sem pacientes). O mês é o do fechamento do extrato. */
const NV_PG=[["OA Palmas","#17407f","#fff"],["OA Paraíso","#8db8e8","#14233f"],["OPUS","#0c6b78","#fff"],["ICOG","#e0a030","#14233f"],["Cirurgias GoCare","#5a3d9e","#fff"],["Outros","#66758c","#fff"]];
const nvPgG=l=>/^ICOG/.test(l||"")?"ICOG":NV_PG.some(x=>x[0]===l)?l:"Outros";
const nvRS=v=>Number(v||0).toLocaleString("pt-BR",{style:"currency",currency:"BRL"}), nvR0=v=>"R$ "+nvNum(Math.round(v));
const nvMesTx=(m,o)=>nvCap(new Date(+m.slice(0,4),+m.slice(5)-1,1).toLocaleDateString("pt-BR",o||{month:"long"}).replace(".",""));
function nvPagos(){ const R=S.reps||[], cent=v=>Math.round(Number(v)*100)/100;
  const imp=R.map(r=>({r,tot:false,v:r.valor_recebido!=null?cent(r.valor_recebido):r.total_informado!=null?cent(r.total_informado):cent((S.repItens||[]).filter(i=>i.repasse_id===r.id).reduce((a,i)=>a+Number(i.valor||0),0))}));
  const man=(S.repTot||[]).filter(t=>!(t.numero&&R.some(r=>r.local===t.local&&r.numero===t.numero))).map(r=>({r,tot:true,v:cent(r.total_informado)}));
  return [...imp,...man].map(x=>({...x,m:(x.r.periodo_fim||x.r.periodo_ini||"").slice(0,7),g:nvPgG(x.r.local)})).filter(x=>x.m); }
function telaPagamentos(){
  const P=nvPagos(), bts=`<div class="nv-links"><button class="nv-b sim" data-pg="novo">Lançar total do mês</button><button class="nv-b" data-act="rep-import">Importar extrato com pacientes</button><button class="nv-b" data-tab="repasse">Conferir extratos</button></div>`;
  if(!P.length) return nvTopo("pag","Nenhum pagamento lançado","Lance o total que cada clínica pagou no mês.")+bts;
  const ult=P.map(x=>x.m).sort().at(-1), pri=P.map(x=>x.m).sort()[0], ms=[]; for(let d=new Date(+ult.slice(0,4),+ult.slice(5)-1,1);iso(d).slice(0,7)>=pri&&ms.length<24;d=new Date(d.getFullYear(),d.getMonth()-1,1)) ms.push(iso(d).slice(0,7));
  const M=ms.includes(S.nvPm)?S.nvPm:ult, soma=f=>P.filter(f).reduce((a,x)=>a+x.v,0), de=(m,g)=>soma(x=>x.m===m&&(!g||x.g===g)), tem=(m,g)=>P.some(x=>x.m===m&&(!g||x.g===g));
  const gs=NV_PG.filter(g=>P.some(x=>x.g===g[0])), tM=de(M), ant=ms.find(m=>m<M&&tem(m)), com=ant?gs.filter(g=>tem(M,g[0])&&tem(ant,g[0])):[], a=com.reduce((s,g)=>s+de(M,g[0]),0), b=com.reduce((s,g)=>s+de(ant,g[0]),0), dif=a-b;
  const ano=M.slice(0,4), mx=Math.max(1,...ms.map(m=>de(m))), falta=NV_PG.slice(0,4).filter(g=>!tem(M,g[0])).map(g=>g[0]), nAno=ms.filter(m=>m.startsWith(ano)&&tem(m)).length;
  const barra=m=>{ const v=de(m); return `<button class="nv-pgm" data-pset="nvPm=${m}" aria-pressed="${m===M}"><span><b>${nvMesTx(m)}</b><small>${m.slice(0,4)}</small></span><span class="nv-pgb">${v?gs.filter(g=>de(m,g[0])>0).map(g=>`<i style="width:${de(m,g[0])/mx*100}%;background:${g[1]}" title="${g[0]}: ${nvRS(de(m,g[0]))}"></i>`).join(""):`<em>Nada lançado</em>`}</span><strong>${v?nvR0(v):""}</strong></button>`; };
  const lin=P.filter(x=>x.m===M).sort((x,y)=>NV_PG.findIndex(g=>g[0]===x.g)-NV_PG.findIndex(g=>g[0]===y.g)||y.v-x.v).map(x=>{ const r=x.r, per=!x.tot&&r.periodo_ini?`${br(r.periodo_ini)} a ${br(r.periodo_fim)}`:""; return `<div class="nv-pgl"><i style="background:${NV_PG.find(g=>g[0]===x.g)[1]}"></i><div><b>${esc(r.local)}</b><small>${[r.numero?`Extrato ${esc(r.numero)}`:"",per,r.recebido_em?`recebido em ${br(r.recebido_em)}`:"",esc(r.obs||"")].filter(Boolean).join(", ")||"Total lançado"}</small></div><strong>${nvRS(x.v)}</strong>${x.tot?`<button class="nv-b leve" data-pg="excluir" data-id="${r.id}">Excluir</button>`:`<button class="nv-b leve" data-rep="${r.id}" data-pg="abrir">Conferir</button>`}</div>`; }).join("");
  return nvTopo("pag",`${nvMesTx(M)}: ${nvRS(tM)}`,falta.length?`Ainda sem lançamento neste mês: ${falta.join(", ")}.`:"Todas as clínicas lançadas neste mês.")+bts
  +`<div class="nv-pgk"><section><small>Total de ${nvMesTx(M).toLowerCase()}</small><b>${nvR0(tM)}</b></section><section><small>${ant&&com.length?`Contra ${nvMesTx(ant).toLowerCase()}, nas mesmas clínicas`:"Contra o mês anterior"}</small><b class="${com.length?(dif>=0?"bom":"ruim"):""}">${com.length?`${dif>=0?"+":"−"} ${nvR0(Math.abs(dif))}`:"Sem base"}</b>${com.length?`<span>${com.map(g=>g[0]).join(", ")}</span>`:""}</section><section><small>Lançado em ${ano}</small><b>${nvR0(soma(x=>x.m.startsWith(ano)))}</b><span>${nAno} ${nAno===1?"mês":"meses"} com lançamento</span></section></div>`
  +nvSec("pg-ev","Evolução mês a mês","",`<div class="nv-leg">${gs.map(g=>`<span><i style="background:${g[1]}"></i>${g[0]}</span>`).join("")}</div><div class="nv-pgs">${ms.map(barra).join("")}</div><p class="nv-nota">Toque num mês para ver os lançamentos. Mês com clínica faltando parece menor do que foi.</p>`,{ic:"dec"})
  +nvSec("pg-l",`Lançamentos de ${nvMesTx(M).toLowerCase()}`,P.filter(x=>x.m===M).length,lin?`<div>${lin}</div><div class="nv-pgl tot"><i></i><div><b>Total</b></div><strong>${nvRS(tM)}</strong></div>`:`<p class="nv-v">Nada lançado neste mês.</p>`,{ic:"pag"})
  +nvSec("pg-t","O que já está lançado, por clínica","",nvTab([["Mês"],...gs.map(g=>[g[0],1]),["Total",1]],ms.map(m=>[`${nvMesTx(m,{month:"short"})}/${m.slice(2,4)}`,...gs.map(g=>tem(m,g[0])?nvNum(Math.round(de(m,g[0]))):`<span class="nv-fal">sem valor</span>`),tem(m)?`<b>${nvNum(Math.round(de(m)))}</b>`:""])),{ic:"agenda"});
}
function nvFolhaPg(){ const L=["OA Palmas","OA Paraíso","OPUS","ICOG","Cirurgias GoCare"], hj=new Date(), pd=iso(new Date(hj.getFullYear(),hj.getMonth()-1,1)).slice(0,7);
  abrir(`<header><div><h2>Lançar total do mês</h2><div class="sub">Só o valor que a clínica pagou, sem pacientes</div></div><button class="close" data-close aria-label="Fechar">×</button></header>
  <form id="fPg" class="form"><label>Mês<input type="month" id="pgM" value="${S.nvPm||pd}" required></label><fieldset><legend>Origem</legend>${radios("pgL",L.map(l=>[l,l]),"")}</fieldset><label>Valor<input id="pgV" inputmode="decimal" placeholder="0,00" required></label><label>Observação<input id="pgO" placeholder="Opcional: número do extrato, convênio atrasado"></label><label>Recebido em<input type="date" id="pgD"></label><p class="nv-nota" id="pgR"></p><div class="err" id="pgE"></div><button class="btn" type="submit">Salvar</button></form>`);
  // Regra: ICOG conta no mês anterior ao do pagamento; OA e OPUS no próprio mês do extrato
  $("#fPg").addEventListener("change",e=>{ const l=document.querySelector('input[name="pgL"]:checked')?.value, d=$("#pgD").value, ic=l==="ICOG"; if(ic&&d&&(e.target.id==="pgD"||e.target.name==="pgL")) $("#pgM").value=iso(new Date(+d.slice(0,4),+d.slice(5,7)-2,1)).slice(0,7);
    $("#pgR").textContent=!l?"":ic?"ICOG conta no mês anterior ao do pagamento. Ao informar a data, o mês é preenchido sozinho.":/^O/.test(l)?"OA e OPUS contam no próprio mês do extrato.":""; });
  $("#fPg").addEventListener("submit",async e=>{ e.preventDefault(); const l=document.querySelector('input[name="pgL"]:checked')?.value, v=REP.num($("#pgV").value), m=$("#pgM").value; if(!l||!(v>0)||!/^\d{4}-\d{2}$/.test(m)){ $("#pgE").textContent=!l?"Escolha a origem.":!(v>0)?"Informe o valor, por exemplo 1.250,00.":"Informe o mês."; return; }
    const o=$("#pgO").value.trim(), d=$("#pgD").value||null, b=e.target.querySelector("button[type=submit]"); if((S.repTot||[]).some(t=>t.local===l&&t.periodo_fim.startsWith(m)&&Number(t.total_informado)===v)&&!confirmar("Já existe um lançamento igual neste mês. Salvar mesmo assim?")) return; b.disabled=true;
    const {error}=await sb.from("repasses").insert({local:l,periodo_ini:m+"-01",periodo_fim:iso(new Date(+m.slice(0,4),+m.slice(5),0)),total_informado:v,formato:"Total",obs:o||null,recebido_em:d,status:d?"pago":"a conferir",criado_por:S.user?.email||null});
    if(error){ $("#pgE").textContent="Não foi possível salvar: "+error.message; b.disabled=false; return; } S.nvPm=m; fechar(); toast("Lançamento salvo"); await carregar(); render(); }); }
document.addEventListener("click",async e=>{ const t=e.target.closest("[data-pg]"); if(!t) return; const k=t.dataset.pg;
  if(k==="novo") return nvFolhaPg(); if(k==="abrir"){ S.repSel=t.dataset.rep; S.tab="repasse"; render(); window.scrollTo(0,0); return; }
  if(k==="excluir"&&confirmar("Excluir este lançamento?")){ const {error}=await sb.from("repasses").delete().eq("id",t.dataset.id); if(error) return toast("Não foi possível excluir: "+error.message); toast("Lançamento excluído"); await carregar(); render(); } });

/* ---------- Ligações ---------- */
document.addEventListener("click",e=>{ const t=e.target.closest("[data-nv]"); if(!t) return; const x=_nvItens[+t.dataset.i]; if(!x) return;
  if(t.dataset.nv==="aniv") return nvFolhaAniv(x); if(t.dataset.nv==="oc-sim") return nvMarca({k:x.k,nome:x.nome,tipo:"ocorreu_"+x.tp,ref:x.data},"enviado"); if(t.dataset.nv==="oc-nao") return nvMarca({k:x.k,nome:x.nome,tipo:"naoocorreu_"+x.tp,ref:x.data},"enviado"); if(t.dataset.nv==="oc-desf") return nvDesfaz(x); if(t.dataset.nv==="msg") return nvFolhaMsg(x); if(t.dataset.nv==="adiar") return nvStatus(x,"adiado"); if(t.dataset.nv==="nao"&&confirmar("Tirar este paciente da lista de chamadas?")) return nvStatus(x,"nao_enviar"); });
document.addEventListener("click",e=>{ const t=e.target.closest("[data-ir]"); if(!t) return; const d=document.querySelector(`[data-sec="${t.dataset.ir}"]`); if(d){ d.open=true; d.scrollIntoView({behavior:"smooth",block:"start"}); } });
const NV_TELAS={painel:telaAgendaCheia,whats:telaWhats,chamar:telaChamar,cirurgias:telaCirurgias,injecoes:telaInjecoes,pac:telaPacientes,decisoes:telaDecisoes,pagamentos:telaPagamentos};
function nvDepois(){ document.body.dataset.nv=S.tab==="chamar"?"whats":S.tab; const n=$("#nFila"); if(n){ try{ n.textContent=nvFila().length||""; }catch(e){ console.error(e); } } document.querySelectorAll(".tabs button").forEach(b=>{ if(S.tab==="chamar"&&b.dataset.tab==="whats") b.setAttribute("aria-current","page"); }); }

/* Área logada da nutricionista */
(function () {
  'use strict';
  const { route, on, esc, fmt, k, avatar, toast, modal, modalH, closeModal, go, save, render, level, completion } = App;
  const VC = window.VC;
  const S = () => App.S;
  const N = { shell: 'nutri' };

  const pageH = (title, sub, right, crumbs) => `<div class="page-h"><div>${crumbs ? '<div class="crumbs">' + crumbs + '</div>' : ''}<h1>${title}</h1>${sub ? '<p>' + sub + '</p>' : ''}</div>${right || ''}</div>`;
  const banner = (f, text) => `<div class="phase-banner f${f}">${icon(f === 2 ? 'clock' : 'sparkles', 18)}<div><b>Fase ${f} do roadmap.</b> ${text}</div></div>`;
  const ccard = (c) => {
    const read = S().read.includes(c.id); const saved = S().saved.includes(c.id);
    return `<article class="card c-card" data-go="/app/conteudos/${c.id}">
      <div class="thumb ${c.tone}">${icon(c.cat === 'Receitas' ? 'leaf' : c.cat === 'Ciência' ? 'book' : c.cat === 'Produtos' ? 'package' : 'file', 34)}</div>
      <div class="bd"><div class="row-between"><span class="tag ${c.tone === 'sun' ? 'sun' : c.tone === 'leaf' ? 'leaf' : c.tone === 'coral' ? 'coral' : 'teal'}">${c.cat}</span><button class="iconbtn" style="width:30px;height:30px;color:${saved ? 'var(--teal)' : 'var(--muted)'}" data-act="save-content" data-id="${c.id}" aria-label="Salvar">${icon('bookmark', 16)}</button></div>
      <h4>${esc(c.title)}</h4>
      <div class="ft"><span>${icon('clock', 13)} ${c.min} min · ${c.week}</span>${read ? '<span class="tag leaf">' + icon('check', 12) + ' Lido</span>' : '<span class="tag">+' + c.pts + ' pts</span>'}</div></div></article>`;
  };
  const bindSave = () => on('save-content', (el) => { const s = S().saved; const i = s.indexOf(el.dataset.id); if (i >= 0) { s.splice(i, 1); toast('Removido dos salvos', 'bookmark'); } else { s.push(el.dataset.id); toast('Salvo para ler depois', 'bookmark'); } save(); render(); });

  // ------------------------------------------------------------ início
  route('/app', Object.assign({ title: 'Início' }, N), () => {
    const me = S().me; const lv = level(me.lifetime != null ? me.lifetime : me.points); const comp = completion(me);
    const week = S().contents.filter((c) => c.week === 'Semana 48');
    const myEvents = S().events.filter((e) => e.status !== 'rascunho' && (e.uf === me.uf || e.city === 'Online'));
    const seed = S().seeding.find((s) => s.status === 'enviando' || s.status === 'aguardando confirmação');
    bindSave();
    on('confirm-address', () => modal(modalH('Confirmar endereço de entrega', 'Você foi selecionada para receber o Iogurte Grego Proteico antes do lançamento.') + `
      <div class="modal-b stack"><div class="grid2"><div class="field"><label>CEP</label><input class="input" value="37200-000"></div><div class="field"><label>Número</label><input class="input" value="214"></div></div>
      <div class="field"><label>Endereço</label><input class="input" value="Rua Comandante Nelson, Centro · Lavras/MG"></div>
      <label class="check"><input type="checkbox" checked> Concordo em receber o produto sem obrigação de publicação. Se publicar, usarei #EspaçoNutri e a marcação de parceria.</label></div>
      <div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Agora não</button><button class="btn btn-primary" data-act="address-ok">Confirmar endereço</button></div>`));
    on('address-ok', () => { S().seedingAddress = 'ok'; save(); closeModal(); render(); toast('Endereço confirmado. Você será avisada quando o produto for enviado.', 'truck'); });

    return `<div class="page">
      <section class="welcome" data-tour="nutri-home">
        <div style="position:relative;z-index:1"><h1>Olá, ${esc(me.first)}!</h1><p>Esta semana tem ${week.length} conteúdos novos e um desafio valendo 500 pontos.</p>
          <div class="meta"><div><b>${fmt(me.points)}</b><span>pontos</span></div><div><b>${lv.name}</b><span>${lv.next ? 'faltam ' + fmt(lv.toNext) + ' para ' + lv.next : 'nível máximo'}</span></div><div><b>#${App.myRank()}</b><span>no ranking de ${esc(me.uf)}</span></div></div></div>
        <button class="btn btn-leaf" data-go="/app/conteudos/c1" style="position:relative;z-index:1">${icon('book', 16)} Ler conteúdo da semana</button>
      </section>
      <div class="cols" style="margin-top:20px">
        <div class="stack">
          ${comp < 100 ? `<div class="card card-pad row-between" style="flex-wrap:wrap"><div class="row">${icon('user', 20, 'muted')}<div><b>Seu perfil está ${comp}% completo</b><div class="small muted">Complete e ganhe 150 pontos (desafio “Perfil 100%”).</div></div></div><button class="btn btn-soft btn-sm" data-go="/app/perfil">Completar perfil</button></div>` : ''}
          ${S().seeding.some((s) => s.status !== 'concluída' && s.recipients && s.recipients.some && s.recipients.some((r) => r.me)) ? `
          <div class="card card-pad" style="border-color:#bfe3c9;background:var(--leaf-50)" data-tour="nutri-seeding">
            <div class="row-between" style="flex-wrap:wrap"><div class="row"><span class="tag leaf" style="padding:0;width:40px;height:40px;justify-content:center;border-radius:12px">${icon('package', 20)}</span><div><b>Você foi selecionada para receber o Iogurte Grego Proteico</b><div class="small muted">Lançamento Verde Campo · fevereiro/2027 ${App.phase(2)}</div></div></div>
            ${S().seedingAddress ? '<span class="tag leaf">' + icon('check', 13) + ' Endereço confirmado</span>' : '<button class="btn btn-leaf btn-sm" data-act="confirm-address">Confirmar endereço</button>'}</div></div>` : ''}
          <div><div class="row-between" style="margin-bottom:12px"><h3 style="font-size:17px">Novidades da semana</h3><a class="link small" data-go="/app/conteudos">Ver todos ${icon('right', 14)}</a></div>
          <div class="content-grid">${S().contents.slice(0, 3).map(ccard).join('')}</div></div>
          <div class="card"><div class="card-h"><h3>${icon('cap', 17)} Continue sua trilha ${App.phase(2)}</h3><a class="link small" data-go="/app/trilhas">Todas as trilhas</a></div>
            <div class="card-b">${VC.TRAILS.filter((t) => S().trails[t.id] > 0 && S().trails[t.id] < t.lessons.length).slice(0, 2).map((t) => { const p = S().trails[t.id]; return `<div class="row" style="padding:8px 0;gap:14px;cursor:pointer" data-go="/app/trilhas/${t.id}"><div class="thumb ${t.tone}" style="width:56px;height:56px">${icon('cap', 22)}</div><div style="flex:1"><b>${t.title}</b><div class="row small muted" style="margin:4px 0 6px">Próxima aula: ${t.lessons[p]}</div><div class="progress"><i style="width:${p / t.lessons.length * 100}%"></i></div></div><span class="small strong">${p}/${t.lessons.length}</span></div>`; }).join('')}</div></div>
        </div>
        <div class="stack">
          <div class="card card-pad"><div class="row-between"><b class="row">${icon('flame', 17)} Desafio ativo</b>${App.phase(2)}</div>
            <div class="thumb sun" style="height:90px;margin:12px 0">${icon('trophy', 30)}</div>
            <b>Verão com Verde Campo</b><p class="small muted" style="margin:4px 0 12px">Publique um Reels com uma receita de verão e #EspaçoNutriVerão.</p>
            <div class="row-between small"><span class="tag sun">+500 pts</span><span class="muted">1.284 participantes</span></div>
            <button class="btn ${S().joined.includes('d1') ? 'btn-ghost' : 'btn-primary'} btn-block btn-sm" style="margin-top:12px" data-go="/app/desafios">${S().joined.includes('d1') ? 'Ver meu progresso' : 'Participar'}</button></div>
          <div class="card"><div class="card-h"><h3>${icon('calendar', 17)} Na sua região ${App.phase(2)}</h3></div><div class="card-b stack-sm">
            ${myEvents.length ? myEvents.map((e) => `<div class="row" style="cursor:pointer" data-go="/app/eventos"><div style="width:46px;text-align:center;background:var(--teal-50);border-radius:10px;padding:6px 0"><b style="display:block;color:var(--teal)">${e.date.slice(8)}</b><span class="small muted">${['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'][+e.date.slice(5, 7) - 1]}</span></div><div><b style="font-size:13.5px">${esc(e.title)}</b><div class="small muted">${esc(e.city)} · ${e.time}</div></div></div>`).join('') : '<p class="small muted">Nenhum evento na sua região agora. Avisaremos você.</p>'}
          </div></div>
          <div class="card"><div class="card-h"><h3>${icon('trophy', 17)} Ranking de ${esc(me.uf)} ${App.phase(2)}</h3><a class="link small" data-go="/app/ranking">Ver</a></div><div class="card-b">${App.ranking(me.uf).slice(0, 4).map((r) => `<div class="rank-row ${r.me ? 'me' : ''}"><span class="pos">${r.pos}</span><div class="who">${avatar(r.name, 'sm')}<b style="font-size:13px">${esc(r.name)}</b></div><span class="small strong">${fmt(r.points)}</span></div>`).join('')}</div></div>
        </div>
      </div></div>`;
  });

  // ------------------------------------------------------------ conteúdos
  route('/app/conteudos', Object.assign({ title: 'Conteúdos' }, N), (p, q) => {
    const cat = q.cat || 'Todos'; const cats = ['Todos', 'Ciência', 'Receitas', 'Material para pacientes', 'Produtos', 'Salvos'];
    bindSave();
    const term = (q.q || '').toLowerCase();
    const list = S().contents.filter((c) => (!term || (c.title + ' ' + c.summary).toLowerCase().includes(term)) && (cat === 'Todos' || (cat === 'Salvos' ? S().saved.includes(c.id) : c.cat === cat)));
    return `<div class="page">${pageH('Conteúdos', 'Todo o conteúdo semanal do Espaço Nutri, que antes chegava só por e-mail, organizado e pesquisável.')}
      <div class="chips" style="margin-bottom:18px">${cats.map((c) => `<span class="chip ${c === cat ? 'on' : ''}" data-go="/app/conteudos${c === 'Todos' ? '' : '?cat=' + encodeURIComponent(c)}">${c === 'Salvos' ? icon('bookmark', 13) : ''}${c}</span>`).join('')}</div>
      ${list.length ? '<div class="content-grid">' + list.map(ccard).join('') + '</div>' : '<div class="card empty">' + icon('bookmark', 28) + '<p>Nada por aqui ainda.</p></div>'}</div>`;
  });

  route('/app/conteudos/:id', Object.assign({ title: 'Conteúdo' }, N), (p) => {
    const c = S().contents.find((x) => x.id === p.id) || S().contents[0];
    const read = S().read.includes(c.id);
    on('mark-read', () => { if (!S().read.includes(c.id)) { S().read.push(c.id); App.addPoints(c.pts, 'conteúdo lido'); render(); } });
    on('download', () => toast('Material baixado com seu nome e CRN no rodapé', 'download'));
    return `<div class="page"><div class="article">
      <div class="crumbs"><a data-go="/app/conteudos">Conteúdos</a>${icon('right', 12)}<span>${c.cat}</span></div>
      <div class="thumb ${c.tone} cover">${icon('book', 52)}</div>
      <div class="row" style="margin-bottom:10px"><span class="tag teal">${c.cat}</span>${c.exclusive ? '<span class="tag">' + icon('lock', 12) + ' Exclusivo da plataforma</span>' : ''}<span class="small muted">${c.min} min de leitura · ${c.week}</span></div>
      <h1>${esc(c.title)}</h1>
      <p class="muted" style="font-size:17px;margin:12px 0 26px">${esc(c.summary)}</p>
      <div class="body">
        <p>Este é um conteúdo de exemplo para o mockup. Na plataforma, a equipe Verde Campo publica o texto completo, com referências, infográficos e materiais para download, e define se ele também vai por e-mail.</p>
        <h3>Principais pontos</h3>
        <p>• Resumo prático para o consultório, com o que muda na conduta.<br>• Quadro com as evidências mais recentes e o nível de recomendação.<br>• Sugestões de uso dos produtos Verde Campo quando fizer sentido clínico.</p>
        <div class="card card-pad row-between" style="margin:24px 0;flex-wrap:wrap"><div class="row">${icon('file', 22, 'muted')}<div><b>Material para pacientes (PDF)</b><div class="small muted">Sai com seu nome e CRN no rodapé</div></div></div><button class="btn btn-soft btn-sm" data-act="download">${icon('download', 15)} Baixar</button></div>
      </div>
      <div class="card card-pad row-between" style="flex-wrap:wrap" data-tour="read-done"><div><b>${read ? 'Conteúdo concluído' : 'Terminou a leitura?'}</b><div class="small muted">${read ? 'Pontos já creditados.' : 'Marque como lido e ganhe ' + c.pts + ' pontos.'}</div></div>${read ? '<span class="tag leaf">' + icon('check', 13) + ' +' + c.pts + ' pts</span>' : '<button class="btn btn-primary" data-act="mark-read">' + icon('check', 16) + ' Marcar como lido</button>'}</div>
    </div></div>`;
  });

  // ------------------------------------------------------------ trilhas
  route('/app/trilhas', Object.assign({ title: 'Trilhas' }, N), () => `<div class="page">${pageH('Trilhas de conhecimento ' + App.phase(2), 'Minicursos curtos, no seu ritmo, com certificado ao final.')}
    ${banner(2, 'Trilhas entram depois do MVP. Aqui está a experiência proposta para validação.')}
    <div class="content-grid">${VC.TRAILS.map((t) => { const p = S().trails[t.id]; const pct = Math.round(p / t.lessons.length * 100); return `<article class="card c-card" data-go="/app/trilhas/${t.id}"><div class="thumb ${t.tone}">${icon('cap', 34)}</div><div class="bd"><div class="row"><span class="tag">${t.level}</span><span class="small muted">${t.lessons.length} aulas · ${String(t.hours).replace('.', ',')} h</span></div><h4>${t.title}</h4><div class="progress" style="margin-top:4px"><i style="width:${pct}%"></i></div><div class="ft"><span>${pct === 100 ? 'Concluída' : pct ? pct + '% concluído' : 'Não iniciada'}</span>${pct === 100 ? '<span class="tag leaf">' + icon('award', 12) + ' Certificado</span>' : '<span class="link">' + (pct ? 'Continuar' : 'Começar') + '</span>'}</div></div></article>`; }).join('')}</div></div>`);

  route('/app/trilhas/:id', Object.assign({ title: 'Trilha' }, N), (p) => {
    const t = VC.TRAILS.find((x) => x.id === p.id) || VC.TRAILS[0]; const done = S().trails[t.id];
    on('lesson-done', () => { S().trails[t.id] = Math.min(t.lessons.length, done + 1); App.addPoints(30, 'aula concluída'); if (S().trails[t.id] === t.lessons.length) { App.addPoints(200, 'trilha concluída'); certificate(t); } render(); });
    on('cert', () => certificate(t));
    on('cert-pdf', () => { closeModal(); toast('Certificado em PDF baixado', 'download'); });
    const certificate = (tr) => modal(`<div style="padding:30px;text-align:center"><div style="border:2px solid var(--teal-100);border-radius:16px;padding:30px"><img src="assets/logo-espaco-nutri.png" style="height:56px" alt=""><div class="small muted strong" style="letter-spacing:.1em;margin-top:18px">CERTIFICADO DE CONCLUSÃO</div><h2 style="font-family:var(--display);font-size:28px;color:var(--teal-900);margin:10px 0">${esc(S().me.name)}</h2><p class="muted">concluiu a trilha <b style="color:var(--ink)">${tr.title}</b> · ${String(tr.hours).replace('.', ',')} h</p><p class="small muted" style="margin-top:14px">${esc(S().me.crn)} · código de validação EN-${tr.id.toUpperCase()}-48213</p></div></div><div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Fechar</button><button class="btn btn-primary" data-act="cert-pdf">${icon('download', 15)} Baixar PDF</button></div>`, { nofocus: true });
    return `<div class="page">${pageH(t.title, t.level + ' · ' + t.lessons.length + ' aulas · ' + String(t.hours).replace('.', ',') + ' h', done === t.lessons.length ? '<button class="btn btn-leaf" data-act="cert">' + icon('award', 16) + ' Ver certificado</button>' : '', '<a data-go="/app/trilhas">Trilhas</a>' + icon('right', 12))}
      <div class="cols"><div class="card">${t.lessons.map((l, i) => `<div class="lesson ${i < done ? 'done' : i === done ? 'cur' : 'lock'}"><span class="st">${i < done ? icon('check', 14) : i + 1}</span><div style="flex:1"><b>${l}</b><div class="small muted">${i === t.lessons.length - 1 ? 'Questionário · 10 perguntas' : 'Vídeo · ' + (6 + i * 2) + ' min'}</div></div>${i === done ? '<button class="btn btn-primary btn-sm" data-act="lesson-done">' + icon('play', 13) + ' Assistir e concluir</button>' : i < done ? '<span class="small muted">Concluída</span>' : icon('lock', 15, 'muted')}</div>`).join('')}</div>
      <div class="card card-pad"><b>Seu progresso</b><div class="progress" style="margin:12px 0 8px"><i style="width:${done / t.lessons.length * 100}%"></i></div><p class="small muted">${done} de ${t.lessons.length} aulas · cada aula vale 30 pontos e a conclusão vale 200.</p></div></div></div>`;
  });

  // ------------------------------------------------------------ desafios
  route('/app/desafios', Object.assign({ title: 'Desafios' }, N), () => {
    on('join', (el) => { if (!S().joined.includes(el.dataset.id)) { S().joined.push(el.dataset.id); save(); render(); toast('Inscrição confirmada! Publique com a hashtag e a gente identifica automaticamente.', 'flame'); } });
    const comp = completion(S().me);
    return `<div class="page">${pageH('Desafios ' + App.phase(2), 'Participe, publique e acumule pontos para trocar por recompensas.', '<span class="pts">' + icon('star', 15) + ' ' + fmt(S().me.points) + ' pts</span>')}
      ${banner(2, 'Gamificação entra na Fase 2, depois que a base estiver recadastrada.')}
      <div class="stack">${VC.CHALLENGES.map((c) => { const j = S().joined.includes(c.id); const prog = c.id === 'd2' ? comp : c.id === 'd3' ? Math.min(100, S().read.length / 4 * 100) : j ? 33 : 0; return `
        <div class="card ch-card" ${c.id === 'd1' ? 'data-tour="challenge"' : ''}>
          <div class="thumb ${c.tone}" style="border-radius:0;min-height:160px">${icon(c.id === 'd2' ? 'user' : c.id === 'd3' ? 'book' : 'flame', 40)}</div>
          <div class="card-pad"><div class="row-between" style="flex-wrap:wrap"><h3 style="font-size:18px">${c.title}</h3><div class="row"><span class="tag sun">+${c.pts} pts</span><span class="tag">${icon('clock', 12)} ${c.ends === 'contínuo' ? 'contínuo' : 'até ' + c.ends}</span></div></div>
          <p class="muted" style="margin:6px 0 12px">${c.desc}</p>
          ${j ? `<div class="stack-sm">${c.steps.map((s, i) => `<div class="row small"><span style="width:20px;height:20px;border-radius:50%;display:grid;place-items:center;background:${i === 0 || prog >= (i + 1) / c.steps.length * 100 ? 'var(--leaf)' : 'var(--line)'};color:#fff">${icon('check', 11)}</span>${s}</div>`).join('')}</div><div class="progress" style="margin-top:12px"><i style="width:${prog}%"></i></div>`
            : `<div class="row-between"><span class="small muted">${fmt(c.participants)} nutricionistas participando</span><button class="btn btn-primary btn-sm" data-act="join" data-id="${c.id}">Participar</button></div>`}
          </div></div>`; }).join('')}</div></div>`;
  });

  // ------------------------------------------------------------ ranking
  App.ranking = (uf) => {
    const pool = VC.nutris.filter((n) => (!uf || n.uf === uf) && n.points > 0).map((n) => ({ name: n.name, city: n.city + '/' + n.uf, points: n.points }));
    pool.push({ name: S().me.name, city: S().me.city + '/' + S().me.uf, points: S().me.lifetime != null ? S().me.lifetime : S().me.points, me: true });
    pool.sort((a, b) => b.points - a.points); pool.forEach((r, i) => { r.pos = i + 1; });
    return pool;
  };
  App.myRank = () => App.ranking(S().me.uf).find((r) => r.me).pos;
  route('/app/ranking', Object.assign({ title: 'Ranking' }, N), (p, q) => {
    const scope = q.scope || 'uf'; const list = App.ranking(scope === 'uf' ? S().me.uf : null); const me = list.find((r) => r.me);
    const top = list.slice(0, 3);
    return `<div class="page">${pageH('Ranking ' + App.phase(2), 'Pontos de conteúdos lidos, trilhas, desafios e participação em eventos.')}
      <div class="tabs"><button class="${scope === 'uf' ? 'on' : ''}" data-go="/app/ranking">${esc(VC.UF[S().me.uf] ? VC.UF[S().me.uf].n : S().me.uf)}</button><button class="${scope === 'br' ? 'on' : ''}" data-go="/app/ranking?scope=br">Brasil</button></div>
      <div class="cols"><div class="card card-pad">
        <div class="podium">${[top[1], top[0], top[2]].filter(Boolean).map((r) => `<div class="p ${r.pos === 1 ? 'first' : ''}">${avatar(r.name, r.pos === 1 ? 'lg' : '')}<div style="font-weight:800;margin-top:8px">${r.pos}º</div><div class="small strong">${esc(r.name)}</div><div class="small muted">${fmt(r.points)} pts</div></div>`).join('')}</div>
        ${list.slice(3, 12).map((r) => `<div class="rank-row ${r.me ? 'me' : ''}"><span class="pos">${r.pos}</span><div class="who">${avatar(r.name, 'sm')}<div><b>${esc(r.name)}</b><span>${esc(r.city)}</span></div></div><b>${fmt(r.points)}</b></div>`).join('')}
        ${me.pos > 12 ? `<div class="small muted" style="text-align:center;padding:6px">···</div><div class="rank-row me"><span class="pos">${me.pos}</span><div class="who">${avatar(me.name, 'sm')}<div><b>Você</b><span>${esc(me.city)}</span></div></div><b>${fmt(me.points)}</b></div>` : ''}
      </div>
      <div class="card card-pad"><b>Como ganhar pontos</b><div class="stack-sm small" style="margin-top:12px">${[['Ler um conteúdo', '5–10'], ['Concluir aula de trilha', '30'], ['Concluir trilha', '200'], ['Completar perfil', '150'], ['Desafio com publicação', 'até 500'], ['Presença em evento', '100']].map(([a, b]) => `<div class="row-between"><span>${a}</span><span class="tag sun">${b}</span></div>`).join('')}</div></div></div></div>`;
  });

  // ------------------------------------------------------------ recompensas
  route('/app/recompensas', Object.assign({ title: 'Recompensas' }, N), () => {
    on('redeem', (el) => {
      const r = VC.REWARDS.find((x) => x.id === el.dataset.id);
      modal(modalH('Resgatar ' + r.title + '?', 'Serão debitados ' + fmt(r.cost) + ' pontos do seu saldo.') + `<div class="modal-b"><div class="notice">${icon('truck', 18)}<div>Entrega no endereço do seu cadastro (${esc(S().me.city)}/${esc(S().me.uf)}). Prazo estimado de 10 dias úteis.</div></div></div><div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Cancelar</button><button class="btn btn-primary" data-act="redeem-ok" data-id="${r.id}">Confirmar resgate</button></div>`, { nofocus: true });
    });
    on('redeem-ok', (el) => { const r = VC.REWARDS.find((x) => x.id === el.dataset.id); if (S().me.lifetime == null) S().me.lifetime = S().me.points; S().me.points -= r.cost; S().redeemed.push(r.id); save(); closeModal(); render(); toast('Resgate confirmado: ' + r.title, 'gift'); });
    return `<div class="page">${pageH('Recompensas ' + App.phase(2), 'Troque seus pontos por produtos, eventos e experiências Verde Campo.', '<span class="pts">' + icon('star', 15) + ' ' + fmt(S().me.points) + ' pts disponíveis</span>')}
      ${banner(2, 'Catálogo e estoque são gerenciados pela Verde Campo no painel.')}
      <div class="content-grid">${VC.REWARDS.map((r) => { const can = S().me.points >= r.cost; const got = S().redeemed.includes(r.id); return `<div class="card c-card" style="cursor:default"><div class="thumb ${r.cost > 2000 ? 'sun' : r.cost > 1000 ? 'teal' : 'leaf'}">${icon(r.icon, 36)}</div><div class="bd"><h4>${r.title}</h4><p class="small muted">${r.desc}</p><div class="ft"><span class="tag sun">${icon('star', 12)} ${fmt(r.cost)} pts</span><span>${r.stock} disponíveis</span></div>
        ${got ? '<span class="tag leaf" style="justify-content:center;height:32px">' + icon('check', 13) + ' Resgatado</span>' : `<button class="btn ${can ? 'btn-primary' : 'btn-ghost'} btn-sm btn-block" data-act="redeem" data-id="${r.id}" ${can ? '' : 'disabled'}>${can ? 'Resgatar' : 'Faltam ' + fmt(r.cost - S().me.points) + ' pts'}</button>`}</div></div>`; }).join('')}</div></div>`;
  });

  // ------------------------------------------------------------ eventos
  route('/app/eventos', Object.assign({ title: 'Eventos' }, N), () => {
    on('rsvp', (el) => { const id = el.dataset.id; const i = S().rsvps.indexOf(id); if (i >= 0) { S().rsvps.splice(i, 1); toast('Presença cancelada', 'calendar'); } else { S().rsvps.push(id); toast('Presença confirmada! Você receberá o lembrete por e-mail.', 'calendar'); } save(); render(); });
    const list = S().events.filter((e) => e.status !== 'rascunho');
    return `<div class="page">${pageH('Eventos ' + App.phase(2), 'Encontros presenciais na sua região e lives para todo o Brasil.')}
      <div class="stack">${list.map((e) => { const going = S().rsvps.includes(e.id); const d = new Date(e.date + 'T12:00'); return `<div class="card card-pad row" style="gap:18px;flex-wrap:wrap">
        <div style="width:70px;text-align:center;background:var(--teal-50);border-radius:14px;padding:10px 0"><b style="display:block;font-size:24px;color:var(--teal)">${d.getDate()}</b><span class="small muted strong">${d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}</span></div>
        <div style="flex:1;min-width:200px"><div class="row">${e.city === 'Online' ? '<span class="tag violet">Online</span>' : '<span class="tag teal">' + icon('pin', 12) + ' ' + esc(e.city) + '/' + e.uf + '</span>'}${e.uf === S().me.uf ? '<span class="tag leaf">Na sua região</span>' : ''}</div><h3 style="font-size:17px;margin-top:8px">${esc(e.title)}</h3><p class="small muted">${esc(e.place)} · ${e.time}</p></div>
        <button class="btn ${going ? 'btn-ghost' : 'btn-primary'}" data-act="rsvp" data-id="${e.id}">${going ? icon('check', 15) + ' Presença confirmada' : 'Confirmar presença'}</button></div>`; }).join('')}</div></div>`;
  });

  // ------------------------------------------------------------ comunidade
  route('/app/comunidade', Object.assign({ title: 'Comunidade' }, N), (p, q) => {
    const topic = q.t || 'Todos'; const topics = ['Todos', 'Nutrição esportiva', 'Materno-infantil', 'Consultório', 'Redes sociais'];
    on('new-thread', () => modal(modalH('Nova discussão', 'Compartilhe uma dúvida ou experiência com outras nutricionistas.') + `<div class="modal-b stack"><div class="field"><label>Tema</label><select class="select" id="nt-topic">${topics.slice(1).map((t) => '<option>' + t + '</option>').join('')}</select></div><div class="field"><label>Título</label><input class="input" id="nt-title" placeholder="Ex.: Como vocês trabalham lácteos com pacientes intolerantes?"></div><div class="field"><label>Mensagem</label><textarea class="textarea" placeholder="Conte o contexto…"></textarea></div><p class="small muted">${icon('shield', 13)} Discussões são moderadas pela equipe Verde Campo. Não compartilhe dados de pacientes.</p></div><div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Cancelar</button><button class="btn btn-primary" data-act="post-thread">Publicar</button></div>`));
    on('post-thread', () => { const t = document.getElementById('nt-title').value.trim(); if (!t) { document.getElementById('nt-title').classList.add('err'); return; } S().threads.unshift({ id: 'f' + Date.now(), topic: document.getElementById('nt-topic').value, title: t, author: S().me.name, city: S().me.city + '/' + S().me.uf, replies: 0, likes: 0, ago: 'agora' }); save(); closeModal(); App.addPoints(20, 'discussão publicada'); render(); });
    on('like', (el) => { const th = S().threads.find((x) => x.id === el.dataset.id); S().liked = S().liked || []; const i = S().liked.indexOf(th.id); if (i >= 0) { S().liked.splice(i, 1); th.likes--; } else { S().liked.push(th.id); th.likes++; } save(); render(); });
    const list = S().threads.filter((t) => topic === 'Todos' || t.topic === topic);
    return `<div class="page">${pageH('Comunidade ' + App.phase(3), 'Troque experiências com nutricionistas de todo o Brasil.', '<button class="btn btn-primary" data-act="new-thread">' + icon('plus', 16) + ' Nova discussão</button>')}
      ${banner(3, 'Fórum moderado, previsto para a evolução contínua da plataforma.')}
      <div class="chips" style="margin-bottom:16px">${topics.map((t) => `<span class="chip ${t === topic ? 'on' : ''}" data-go="/app/comunidade${t === 'Todos' ? '' : '?t=' + encodeURIComponent(t)}">${t}</span>`).join('')}</div>
      <div class="card">${list.map((t) => `<div class="row" style="padding:16px 20px;border-bottom:1px solid var(--line-2);gap:14px;align-items:flex-start">${avatar(t.author)}<div style="flex:1"><div class="row small muted"><span class="tag">${t.topic}</span>${esc(t.author)} · ${esc(t.city)} · ${t.ago}</div><b style="display:block;font-size:15px;margin-top:6px">${esc(t.title)}</b><div class="row small muted" style="margin-top:8px;gap:16px"><span>${icon('message', 14)} ${t.replies} respostas</span><button class="row small muted" style="gap:4px" data-act="like" data-id="${t.id}">${icon('heart', 14)} ${t.likes}</button></div></div></div>`).join('')}</div></div>`;
  });

  // ------------------------------------------------------------ perfil
  route('/app/perfil', Object.assign({ title: 'Meu perfil' }, N), (p, q) => {
    const me = S().me; const tab = q.tab || 'dados'; const comp = completion(me);
    on('pf', (el) => { me[el.name] = el.value; if (el.name === 'name') me.first = el.value.replace(/^\s*dra?\.?\s+/i, '').split(' ')[0]; save(); });
    on('pf-save', () => { save(); render(); toast('Perfil atualizado e sincronizado com o RD Station', 'refresh'); });
    on('link-ig', () => modal(modalH('Conectar Instagram', 'Conexão oficial via Meta, só com a sua autorização.') + `<div class="modal-b stack"><div class="stack-sm small">${['Ver seus seguidores e alcance', 'Identificar posts com #EspaçoNutri e @verdecampo para os desafios', 'Você pode desconectar quando quiser'].map((x) => '<div class="row">' + icon('check', 15) + ' ' + x + '</div>').join('')}</div><div class="notice sun">${icon('info', 18)}<div>Requer conta profissional (Criador ou Empresa) no Instagram. ${App.phase(2)}</div></div></div><div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Agora não</button><button class="btn btn-primary" data-act="ig-ok">${icon('instagram', 15)} Continuar com Instagram</button></div>`, { nofocus: true }));
    on('ig-ok', () => { me.igLinked = true; save(); closeModal(); render(); toast('Instagram conectado', 'instagram'); });
    on('consent', (el) => { me.consent[el.name] = el.checked; save(); toast('Preferência salva', 'shield'); });
    on('delete-account', () => modal(modalH('Excluir minha conta?', 'Seus dados pessoais e profissionais serão apagados da plataforma e do RD Station em até 15 dias, conforme a LGPD. Pontos e certificados serão perdidos.') + '<div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Cancelar</button><button class="btn btn-danger" data-act="delete-ok">Solicitar exclusão</button></div>', { nofocus: true }));
    on('delete-ok', () => { closeModal(); toast('Pedido de exclusão registrado. Você receberá a confirmação por e-mail.', 'shield'); });
    on('export-data', () => toast('Pedido registrado: você receberá seus dados por e-mail em até 15 dias (LGPD)', 'shield'));
    const f = (key, label, ph) => `<div class="field"><label>${label}</label><input class="input" name="${key}" value="${esc(me[key] || '')}" placeholder="${ph || ''}" data-input="pf"></div>`;
    return `<div class="page">${pageH('Meu perfil', 'Mantenha seus dados atualizados para receber convites e conteúdos certos para você.')}
      <div class="cols"><div>
        <div class="tabs"><button class="${tab === 'dados' ? 'on' : ''}" data-go="/app/perfil">Dados profissionais</button><button class="${tab === 'insta' ? 'on' : ''}" data-go="/app/perfil?tab=insta">Instagram</button><button class="${tab === 'priv' ? 'on' : ''}" data-go="/app/perfil?tab=priv">Privacidade</button></div>
        ${tab === 'dados' ? `<div class="card card-pad stack">${f('name', 'Nome')}<div class="grid2">${f('email', 'E-mail')}${f('phone', 'Celular')}</div><div class="grid2">${f('crn', 'CRN')}${f('workplace', 'Local de atuação')}</div><div class="grid2">${f('city', 'Cidade')}${f('uf', 'UF')}</div><div class="field"><label>Especialidades</label><div class="chips">${me.specialties.map((s) => '<span class="chip on">' + esc(s) + '</span>').join('')}</div></div><div class="row" style="justify-content:flex-end"><button class="btn btn-primary" data-act="pf-save">Salvar alterações</button></div></div>` : ''}
        ${tab === 'insta' ? `<div class="card card-pad stack">${f('ig', 'Usuário do Instagram', '@seuperfil')}
          ${me.igLinked ? `<div class="notice leaf">${icon('checkCircle', 18)}<div><b>Conectado.</b> Seus posts com #EspaçoNutri contam pontos automaticamente.</div></div><div class="grid3">${[['Seguidores', '8,4 mil'], ['Engajamento', '4,9%'], ['Posts com #EspaçoNutri', '3']].map(([a, b]) => '<div class="card card-pad"><div class="small muted strong">' + a + '</div><b style="font-size:20px">' + b + '</b></div>').join('')}</div>` : `<div class="notice">${icon('instagram', 18)}<div>Conecte sua conta para participar dos desafios com validação automática e ser lembrada em lançamentos. ${App.phase(2)}</div></div><div><button class="btn btn-primary" data-act="link-ig">${icon('link', 15)} Conectar Instagram</button></div>`}</div>` : ''}
        ${tab === 'priv' ? `<div class="card card-pad stack">${[['email', 'Receber conteúdo semanal e convites por e-mail'], ['whatsapp', 'Receber avisos de eventos pelo WhatsApp'], ['partners', 'Ser considerada para envios de produto e ações da Verde Campo']].map(([key, l]) => `<label class="check"><input type="checkbox" name="${key}" ${me.consent[key] ? 'checked' : ''} data-change="consent"> ${l}</label>`).join('')}<div class="divider"></div><div class="row" style="flex-wrap:wrap"><button class="btn btn-ghost btn-sm" data-act="export-data">${icon('download', 14)} Baixar meus dados</button><button class="btn btn-danger btn-sm" data-act="delete-account">Excluir minha conta</button></div><p class="small muted">Termos aceitos em ${new Date().toLocaleDateString('pt-BR')} · versão 1.0</p></div>` : ''}
      </div>
      <div class="card card-pad" style="text-align:center">${avatar(me.name, 'lg')}<h3 style="margin-top:10px">${esc(me.name)}</h3><p class="small muted">${esc(me.crn)} · ${esc(me.city)}/${esc(me.uf)}</p>
        <div class="divider" style="margin:14px 0"></div><div class="row-between small"><span class="strong">Perfil completo</span><span>${comp}%</span></div><div class="progress" style="margin:8px 0 14px"><i style="width:${comp}%"></i></div>
        <div class="row-between small"><span class="strong">Nível</span><span>${level(me.lifetime != null ? me.lifetime : me.points).name}</span></div><div class="progress sun" style="margin-top:8px"><i style="width:${level(me.lifetime != null ? me.lifetime : me.points).pct}%"></i></div></div></div></div>`;
  });
})();

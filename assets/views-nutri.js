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
    const week = S().contents.filter((c) => c.week === 'Semana 7');
    const myEvents = S().events.filter((e) => e.status !== 'rascunho' && (e.uf === me.uf || e.city === 'Online'));
    const seed = S().seeding.find((s) => s.status === 'enviando' || s.status === 'aguardando confirmação');
    const mySeed = S().seeding.find((s) => s.status !== 'concluída' && Array.isArray(s.recipients) && s.recipients.some((r) => r.me));
    bindSave();
    on('confirm-address', () => modal(modalH('Confirmar endereço de entrega', 'Você foi selecionada para receber ' + esc(mySeed ? mySeed.product : 'um produto') + ' antes do lançamento.') + `
      <div class="modal-b stack"><div class="grid2"><div class="field"><label>CEP</label><input class="input" value="37200-000"></div><div class="field"><label>Número</label><input class="input" value="214"></div></div>
      <div class="field"><label>Endereço</label><input class="input" value="Rua Comandante Nelson, Centro · Lavras/MG"></div>
      <label class="check"><input type="checkbox" checked> Concordo em receber o produto sem obrigação de publicação. Se publicar, usarei #EspaçoNutri e a marcação de parceria.</label></div>
      <div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Agora não</button><button class="btn btn-primary" data-act="address-ok">Confirmar endereço</button></div>`));
    on('address-ok', () => { if (mySeed) { mySeed.addrOk = true; const me = mySeed.recipients.find((r) => r.me); if (me && me.st === 'aguardando endereço') me.st = 'endereço confirmado'; } save(); closeModal(); render(); toast('Endereço confirmado. Você será avisada quando o produto for enviado.', 'truck'); });

    return `<div class="page">
      <section class="welcome" data-tour="nutri-home">
        <div style="position:relative;z-index:1"><h1>Olá, ${esc(me.first)}!</h1><p>Esta semana tem ${week.length} conteúdos novos e um desafio valendo 500 pontos.</p>
          <div class="meta"><div><b>${fmt(me.points)}</b><span>pontos</span></div><div><b>${lv.name}</b><span>${lv.next ? 'faltam ' + fmt(lv.toNext) + ' para ' + lv.next : 'nível máximo'}</span></div><div><b>#${App.myRank()}</b><span>no ranking de ${esc(me.uf)}</span></div></div></div>
        <button class="btn btn-leaf" data-go="/app/conteudos/c1" style="position:relative;z-index:1">${icon('book', 16)} Ler conteúdo da semana</button>
      </section>
      <div class="cols" style="margin-top:20px">
        <div class="stack">
          ${comp < 100 ? `<div class="card card-pad row-between" style="flex-wrap:wrap"><div class="row">${icon('user', 20, 'muted')}<div><b>Seu perfil está ${comp}% completo</b><div class="small muted">Complete e ganhe 150 pontos (desafio “Perfil 100%”).</div></div></div><button class="btn btn-soft btn-sm" data-go="/app/perfil">Completar perfil</button></div>` : ''}
          ${mySeed ? `
          <div class="card card-pad" style="border-color:#bfe3c9;background:var(--leaf-50)" data-tour="nutri-seeding">
            <div class="row-between" style="flex-wrap:wrap"><div class="row"><span class="tag leaf" style="padding:0;width:40px;height:40px;justify-content:center;border-radius:12px">${icon('package', 20)}</span><div><b>Você foi selecionada para receber ${esc(mySeed.product)}</b><div class="small muted">${esc(mySeed.title)} · ${esc(mySeed.date)} ${App.phase(2)}</div></div></div>
            ${mySeed.addrOk ? '<span class="tag leaf">' + icon('check', 13) + ' Endereço confirmado</span>' : '<button class="btn btn-leaf btn-sm" data-act="confirm-address">Confirmar endereço</button>'}</div></div>` : ''}
          <div><div class="row-between" style="margin-bottom:12px"><h3 style="font-size:17px">Novidades da semana</h3><a class="link small" data-go="/app/conteudos">Ver todos ${icon('right', 14)}</a></div>
          <div class="content-grid">${S().contents.slice(0, 3).map(ccard).join('')}</div></div>
          <div class="card"><div class="card-h"><h3>${icon('cap', 17)} Continue sua trilha ${App.phase(2)}</h3><a class="link small" data-go="/app/trilhas">Todas as trilhas</a></div>
            <div class="card-b">${App.trailsAll().filter((t) => S().trails[t.id] > 0 && S().trails[t.id] < t.lessons.length).slice(0, 2).map((t) => { const p = S().trails[t.id] || 0; return `<div class="row" style="padding:8px 0;gap:14px;cursor:pointer" data-go="/app/trilhas/${t.id}"><div class="thumb ${t.tone}" style="width:56px;height:56px">${icon('cap', 22)}</div><div style="flex:1"><b>${esc(t.title)}</b><div class="row small muted" style="margin:4px 0 6px">Próxima aula: ${esc(t.lessons[p])}</div><div class="progress"><i style="width:${p / t.lessons.length * 100}%"></i></div></div><span class="small strong">${p}/${t.lessons.length}</span></div>`; }).join('')}</div></div>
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
    on('mark-read', () => { if (!S().read.includes(c.id)) { S().read.push(c.id); App.addPoints(Math.min(c.pts, App.rule('Ler conteúdo (máximo por item)', 10)), 'conteúdo lido'); render(); } });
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
    <div class="content-grid">${App.trailsAll().map((t) => { const p = S().trails[t.id] || 0; const pct = Math.round(p / t.lessons.length * 100); return `<article class="card c-card" data-go="/app/trilhas/${t.id}"><div class="thumb ${t.tone}">${icon('cap', 34)}</div><div class="bd"><div class="row"><span class="tag">${t.level}</span><span class="small muted">${t.lessons.length} aulas · ${String(t.hours).replace('.', ',')} h</span></div><h4>${esc(t.title)}</h4><div class="progress" style="margin-top:4px"><i style="width:${pct}%"></i></div><div class="ft"><span>${pct === 100 ? 'Concluída' : pct ? pct + '% concluído' : 'Não iniciada'}</span>${pct === 100 ? '<span class="tag leaf">' + icon('award', 12) + ' Certificado</span>' : '<span class="link">' + (pct ? 'Continuar' : 'Começar') + '</span>'}</div></div></article>`; }).join('')}</div></div>`);

  route('/app/trilhas/:id', Object.assign({ title: 'Trilha' }, N), (p) => {
    const t = App.trailsAll().find((x) => x.id === p.id) || App.trailsAll()[0]; const done = S().trails[t.id] || 0;
    on('lesson-done', () => { S().trails[t.id] = Math.min(t.lessons.length, done + 1); App.addPoints(App.rule('Aula concluída', 30), 'aula concluída'); if (S().trails[t.id] === t.lessons.length) { App.addPoints(App.rule('Trilha concluída', 200), 'trilha concluída'); certificate(t); } render(); });
    on('cert', () => certificate(t));
    on('cert-pdf', () => { closeModal(); toast('Certificado em PDF baixado', 'download'); });
    const certificate = (tr) => modal(`<div style="padding:30px;text-align:center"><div style="border:2px solid var(--teal-100);border-radius:16px;padding:30px"><img src="assets/logo-espaco-nutri.png" style="height:56px" alt=""><div class="small muted strong" style="letter-spacing:.1em;margin-top:18px">CERTIFICADO DE CONCLUSÃO</div><h2 style="font-family:var(--display);font-size:28px;color:var(--teal-900);margin:10px 0">${esc(S().me.name)}</h2><p class="muted">concluiu a trilha <b style="color:var(--ink)">${tr.title}</b> · ${String(tr.hours).replace('.', ',')} h</p><p class="small muted" style="margin-top:14px">${esc(S().me.crn)} · código de validação EN-${tr.id.toUpperCase()}-48213</p></div></div><div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Fechar</button><button class="btn btn-primary" data-act="cert-pdf">${icon('download', 15)} Baixar PDF</button></div>`, { nofocus: true });
    return `<div class="page">${pageH(t.title, t.level + ' · ' + t.lessons.length + ' aulas · ' + String(t.hours).replace('.', ',') + ' h', done === t.lessons.length ? '<button class="btn btn-leaf" data-act="cert">' + icon('award', 16) + ' Ver certificado</button>' : '', '<a data-go="/app/trilhas">Trilhas</a>' + icon('right', 12))}
      <div class="cols"><div class="card">${t.lessons.map((l, i) => `<div class="lesson ${i < done ? 'done' : i === done ? 'cur' : 'lock'}"><span class="st">${i < done ? icon('check', 14) : i + 1}</span><div style="flex:1"><b>${esc(l)}</b><div class="small muted">${i === t.lessons.length - 1 ? 'Questionário · 10 perguntas' : 'Vídeo · ' + (6 + i * 2) + ' min'}</div></div>${i === done ? '<button class="btn btn-primary btn-sm" data-act="lesson-done">' + icon('play', 13) + ' Assistir e concluir</button>' : i < done ? '<span class="small muted">Concluída</span>' : icon('lock', 15, 'muted')}</div>`).join('')}</div>
      <div class="card card-pad"><b>Seu progresso</b><div class="progress" style="margin:12px 0 8px"><i style="width:${done / t.lessons.length * 100}%"></i></div><p class="small muted">${done} de ${t.lessons.length} aulas · cada aula vale 30 pontos e a conclusão vale 200.</p></div></div></div>`;
  });

  // ------------------------------------------------------------ desafios
  route('/app/desafios', Object.assign({ title: 'Desafios' }, N), () => {
    on('join', (el) => { if (!S().joined.includes(el.dataset.id)) { S().joined.push(el.dataset.id); save(); render(); toast('Inscrição confirmada! Publique com a hashtag e a gente identifica automaticamente.', 'flame'); } });
    const comp = completion(S().me);
    return `<div class="page">${pageH('Desafios ' + App.phase(2), 'Participe, publique e acumule pontos para trocar por recompensas.', '<span class="pts">' + icon('star', 15) + ' ' + fmt(S().me.points) + ' pts</span>')}
      ${banner(2, 'Gamificação entra na Fase 2, depois que a base estiver recadastrada.')}
      <div class="stack">${App.challenges().map((c) => { const j = S().joined.includes(c.id); const prog = c.id === 'd2' ? comp : c.id === 'd3' ? Math.min(100, S().read.length / 4 * 100) : j ? 33 : 0; return `
        <div class="card ch-card" ${c.id === 'd1' ? 'data-tour="challenge"' : ''}>
          <div class="thumb ${c.tone}" style="border-radius:0;min-height:160px">${icon(c.id === 'd2' ? 'user' : c.id === 'd3' ? 'book' : 'flame', 40)}</div>
          <div class="card-pad"><div class="row-between" style="flex-wrap:wrap"><h3 style="font-size:18px">${esc(c.title)}</h3><div class="row"><span class="tag sun">+${c.pts} pts</span><span class="tag">${icon('clock', 12)} ${c.ends === 'contínuo' ? 'contínuo' : 'até ' + c.ends}</span></div></div>
          <p class="muted" style="margin:6px 0 12px">${esc(c.desc)}</p>
          ${j ? `<div class="stack-sm">${c.steps.map((s, i) => `<div class="row small"><span style="width:20px;height:20px;border-radius:50%;display:grid;place-items:center;background:${i === 0 || prog >= (i + 1) / c.steps.length * 100 ? 'var(--leaf)' : 'var(--line)'};color:#fff">${icon('check', 11)}</span>${esc(s)}</div>`).join('')}</div><div class="progress" style="margin-top:12px"><i style="width:${prog}%"></i></div>`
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
      <div class="card card-pad"><b>Como ganhar pontos</b><div class="stack-sm small" style="margin-top:12px">${S().pointRules.map(([x, y]) => [x, String(y)]).map(([a, b]) => `<div class="row-between"><span>${a}</span><span class="tag sun">${b}</span></div>`).join('')}</div></div></div></div>`;
  });

  // ------------------------------------------------------------ recompensas
  route('/app/recompensas', Object.assign({ title: 'Recompensas' }, N), () => {
    on('redeem', (el) => {
      const r = App.rewards().find((x) => x.id === el.dataset.id);
      if (r.stock <= 0) { toast('Este item esgotou. A Verde Campo repõe o estoque em breve', 'info'); return; }
      modal(modalH('Resgatar ' + esc(r.title) + '?', 'Serão debitados ' + fmt(r.cost) + ' pontos do seu saldo.') + `<div class="modal-b"><div class="notice">${icon('truck', 18)}<div>Entrega no endereço do seu cadastro (${esc(S().me.city)}/${esc(S().me.uf)}). Prazo estimado de 10 dias úteis.</div></div></div><div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Cancelar</button><button class="btn btn-primary" data-act="redeem-ok" data-id="${r.id}">Confirmar resgate</button></div>`, { nofocus: true });
    });
    on('redeem-ok', (el) => { const r = App.rewards().find((x) => x.id === el.dataset.id); if (S().me.lifetime == null) S().me.lifetime = S().me.points; S().me.points -= r.cost; S().redeemed.push(r.id); S().rewardStock = S().rewardStock || {}; S().rewardStock[r.id] = Math.max(0, r.stock - 1); save(); closeModal(); render(); toast('Resgate confirmado: ' + r.title, 'gift'); });
    return `<div class="page">${pageH('Recompensas ' + App.phase(2), 'Troque seus pontos por produtos, eventos e experiências Verde Campo.', '<span class="pts">' + icon('star', 15) + ' ' + fmt(S().me.points) + ' pts disponíveis</span>')}
      ${banner(2, 'Catálogo e estoque são gerenciados pela Verde Campo no painel.')}
      <div class="content-grid">${App.rewards().map((r) => { const can = S().me.points >= r.cost && r.stock > 0; const got = S().redeemed.includes(r.id); return `<div class="card c-card" style="cursor:default"><div class="thumb ${r.cost > 2000 ? 'sun' : r.cost > 1000 ? 'teal' : 'leaf'}">${icon(r.icon, 36)}</div><div class="bd"><h4>${esc(r.title)}</h4><p class="small muted">${esc(r.desc)}</p><div class="ft"><span class="tag sun">${icon('star', 12)} ${fmt(r.cost)} pts</span><span>${r.stock > 0 ? r.stock + ' disponíveis' : '<b style="color:var(--coral)">Esgotado</b>'}</span></div>
        ${got ? '<span class="tag leaf" style="justify-content:center;height:32px">' + icon('check', 13) + ' Resgatado</span>' : `<button class="btn ${can ? 'btn-primary' : 'btn-ghost'} btn-sm btn-block" data-act="redeem" data-id="${r.id}" ${can ? '' : 'disabled'}>${can ? 'Resgatar' : r.stock <= 0 ? 'Esgotado' : 'Faltam ' + fmt(r.cost - S().me.points) + ' pts'}</button>`}</div></div>`; }).join('')}</div></div>`;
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
  const topicOf = (name) => VC.TOPICS.find((t) => t.name === name) || VC.TOPICS[0];
  const threadRow = (t) => `<div class="th-row" data-go="/app/comunidade/${t.id}" tabindex="0">${avatar(t.author)}<div style="flex:1;min-width:0"><div class="row small muted" style="flex-wrap:wrap">${S().pinned === t.id ? '<span class="tag teal">' + icon('pin', 11) + ' Fixada</span>' : ''}<span class="tag ${topicOf(t.topic).tone}">${esc(t.topic)}</span>${esc(t.author)} · ${esc(t.city)} · ${t.ago}${(t.replies_list || []).some((r) => r.official) ? '<span class="tag teal">' + icon('checkCircle', 12) + ' Resposta oficial</span>' : ''}</div><b class="th-title">${esc(t.title)}</b><div class="row small muted" style="margin-top:8px;gap:16px"><span>${icon('message', 14)} ${t.replies} respostas</span><span>${icon('eye', 14)} ${fmt(t.views || 0)}</span><button class="row small muted" style="gap:4px" data-act="like" data-id="${t.id}">${icon('heart', 14)} ${t.likes}</button></div></div>${icon('right', 18, 'muted')}</div>`;
  const likeThread = (el) => { const th = S().threads.find((x) => x.id === el.dataset.id); if (!th) return; S().liked = S().liked || []; const i = S().liked.indexOf(th.id); if (i >= 0) { S().liked.splice(i, 1); th.likes--; } else { S().liked.push(th.id); th.likes++; } save(); render(); };

  route('/app/comunidade', Object.assign({ title: 'Comunidade' }, N), (p, q) => {
    const topic = q.t || 'Todos'; const topics = ['Todos'].concat(VC.TOPICS.map((t) => t.name));
    const st = S(); st.follow = st.follow || ['Nutrição clínica']; st.groups = st.groups || ['g-mg'];
    on('new-thread', () => modal(modalH('Nova discussão', 'Compartilhe uma dúvida ou experiência com outras nutricionistas.') + `<div class="modal-b stack"><div class="field"><label>Tema</label><select class="select" id="nt-topic">${topics.slice(1).map((t) => '<option' + (t === topic ? ' selected' : '') + '>' + t + '</option>').join('')}</select></div><div class="field"><label>Título</label><input class="input" id="nt-title" placeholder="Ex.: Como vocês trabalham lácteos com pacientes intolerantes?"></div><div class="field"><label>Mensagem</label><textarea class="textarea" id="nt-body" placeholder="Conte o contexto…"></textarea></div><p class="small muted">${icon('shield', 13)} Discussões são moderadas pela equipe Verde Campo. Não compartilhe dados de pacientes.</p></div><div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Cancelar</button><button class="btn btn-primary" data-act="post-thread">Publicar</button></div>`));
    on('post-thread', () => { const t = document.getElementById('nt-title').value.trim(); if (!t) { document.getElementById('nt-title').classList.add('err'); return; } const id = 'f' + Date.now(); S().threads.unshift({ id, topic: document.getElementById('nt-topic').value, title: t, body: document.getElementById('nt-body').value.trim() || t, author: S().me.name, city: S().me.city + '/' + S().me.uf, replies: 0, likes: 0, views: 1, ago: 'agora', replies_list: [], mine: true }); save(); closeModal(); App.addPoints(App.rule('Nova discussão', 20), 'discussão publicada'); go('/app/comunidade/' + id); });
    on('like', likeThread);
    on('follow', (el) => { const f = st.follow; const i = f.indexOf(el.dataset.t); if (i >= 0) f.splice(i, 1); else f.push(el.dataset.t); save(); render(); toast(i >= 0 ? 'Você deixou de seguir ' + el.dataset.t : 'Você vai receber as novidades de ' + el.dataset.t, 'bell'); });
    on('join-group', (el) => { const g = st.groups; const i = g.indexOf(el.dataset.id); if (i >= 0) g.splice(i, 1); else g.push(el.dataset.id); save(); render(); if (i < 0) toast('Você entrou no grupo', 'users'); });
    const list = st.threads.filter((t) => topic === 'Todos' || t.topic === topic).sort((x, y) => (y.id === st.pinned) - (x.id === st.pinned));
    const tp = topic === 'Todos' ? null : topicOf(topic); const following = tp && st.follow.includes(tp.name);
    const header = tp ? `<div class="card topic-hero ${tp.tone}"><div class="thumb ${tp.tone}" style="width:56px;height:56px;flex:none">${icon(tp.icon, 26)}</div><div style="flex:1;min-width:0"><div class="crumbs"><a data-go="/app/comunidade">Comunidade</a> › Tema</div><h2 style="font-size:22px">${esc(tp.name)}</h2><p class="muted" style="margin-top:4px">${esc(tp.desc)}</p><div class="row small muted" style="margin-top:8px;gap:14px;flex-wrap:wrap"><span>${icon('users', 14)} ${fmt(tp.members)} nutricionistas</span><span>${icon('message', 14)} ${list.length} discussões</span><span>${icon('shield', 14)} Moderação: ${esc(tp.mod)}</span></div></div><button class="btn ${following ? 'btn-ghost' : 'btn-primary'}" data-act="follow" data-t="${esc(tp.name)}">${icon(following ? 'check' : 'bell', 16)} ${following ? 'Seguindo' : 'Seguir tema'}</button></div>` : `<div class="grid3 topic-grid">${VC.TOPICS.map((t) => `<div class="card topic-card" data-go="/app/comunidade?t=${encodeURIComponent(t.name)}" tabindex="0"><div class="thumb ${t.tone}" style="width:40px;height:40px">${icon(t.icon, 20)}</div><div style="min-width:0"><b>${esc(t.name)}</b><div class="small muted">${fmt(t.members)} nutris · ${st.threads.filter((x) => x.topic === t.name).length} discussões</div></div>${st.follow.includes(t.name) ? '<span class="tag leaf" style="margin-left:auto">Seguindo</span>' : ''}</div>`).join('')}</div>`;
    return `<div class="page">${pageH('Comunidade ' + App.phase(3), 'Troque experiências com nutricionistas de todo o Brasil, em fóruns por tema e grupos da sua região.', '<button class="btn btn-primary" data-act="new-thread">' + icon('plus', 16) + ' Nova discussão</button>')}
      ${banner(3, 'Fórum moderado no modelo de comunidade de marca (grupos por tema e por região), previsto para a evolução contínua.')}
      ${header}
      <div class="cols" style="margin-top:18px"><div>
        <div class="chips" style="margin-bottom:14px">${topics.map((t) => `<span class="chip ${t === topic ? 'on' : ''}" data-go="/app/comunidade${t === 'Todos' ? '' : '?t=' + encodeURIComponent(t)}">${t}</span>`).join('')}</div>
        <div class="card">${list.length ? list.map(threadRow).join('') : '<div class="empty">' + icon('message', 28) + '<b>Nenhuma discussão neste tema ainda</b><p class="muted small">Que tal abrir a primeira?</p></div>'}</div>
      </div><aside class="stack">
        <div class="card" style="padding:18px"><b>Grupos regionais</b><p class="small muted" style="margin:4px 0 12px">Conecte-se com nutris da sua região e fique sabendo dos eventos locais.</p>${VC.GROUPS.map((g) => { const inG = st.groups.includes(g.id); return `<div class="row" style="padding:10px 0;border-top:1px solid var(--line-2)"><div class="thumb teal" style="width:36px;height:36px;flex:none;font-weight:800;font-size:12px">${g.uf}</div><div style="flex:1;min-width:0"><b class="small" style="display:block">${g.name}</b><span class="small muted">${fmt(g.members)} membros · ${g.next}</span></div><button class="btn btn-sm ${inG ? 'btn-ghost' : 'btn-primary'}" data-act="join-group" data-id="${g.id}">${inG ? 'Membro' : 'Entrar'}</button></div>`; }).join('')}</div>
        <div class="card" style="padding:18px"><b>Regras da comunidade</b><ul class="small muted rules"><li>Sem dados de pacientes ou prescrições individuais.</li><li>Cite fontes ao falar de evidências.</li><li>Parcerias com marcas sempre sinalizadas.</li><li>Respeito entre colegas. Denúncias vão para a moderação.</li></ul><div class="small" style="margin-top:10px">${icon('award', 14)} Melhor resposta vale <b>+${App.rule('Melhor resposta', 50)} pontos</b>; responder vale <b>+${App.rule('Resposta na comunidade', 10)}</b>.</div></div>
      </aside></div></div>`;
  });

  route('/app/comunidade/:id', Object.assign({ title: 'Discussão' }, N), (p) => {
    const st = S(); const th = st.threads.find((x) => x.id === p.id);
    if (!th) return `<div class="page"><div class="empty">${icon('message', 28)}<b>Discussão não encontrada</b><button class="btn btn-primary" data-go="/app/comunidade">Voltar à comunidade</button></div></div>`;
    th.replies_list = th.replies_list || []; const tp = topicOf(th.topic);
    st.rliked = st.rliked || [];
    on('like', likeThread);
    on('reply', () => { const ta = document.getElementById('rp-text'); const t = ta.value.trim(); if (!t) { ta.classList.add('err'); return; } th.replies_list.push({ author: st.me.name, city: st.me.city + '/' + st.me.uf, ago: 'agora', likes: 0, text: t, mine: true }); th.replies++; save(); App.addPoints(App.rule('Resposta na comunidade', 10), 'resposta na comunidade'); render(); });
    on('rlike', (el) => { const key = th.id + ':' + el.dataset.i; const r = th.replies_list[+el.dataset.i]; const i = st.rliked.indexOf(key); if (i >= 0) { st.rliked.splice(i, 1); r.likes--; } else { st.rliked.push(key); r.likes++; } save(); render(); });
    on('best', (el) => { th.replies_list.forEach((r, i) => { r.best = i === +el.dataset.i; }); save(); render(); toast('Resposta marcada como a melhor. A autora ganhou +' + App.rule('Melhor resposta', 50) + ' pontos', 'award'); });
    on('report', () => modal(modalH('Denunciar conteúdo', 'A moderação analisa em até 24 h. A autora não sabe quem denunciou.') + `<div class="modal-b stack">${['Dados de paciente expostos', 'Propaganda não sinalizada', 'Informação sem base científica', 'Desrespeito a colegas'].map((r, i) => `<label class="row" style="gap:8px"><input type="radio" name="rep" ${i ? '' : 'checked'}> ${r}</label>`).join('')}</div><div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Cancelar</button><button class="btn btn-primary" data-act="report-send">Enviar à moderação</button></div>`));
    on('report-send', () => { closeModal(); toast('Denúncia enviada à moderação', 'shield'); });
    on('share-thread', () => toast('Link da discussão copiado', 'link'));
    const isAuthor = th.mine || th.author === st.me.name;
    const sorted = th.replies_list.map((r, i) => Object.assign({ i }, r)).sort((a, b) => (b.best ? 1 : 0) - (a.best ? 1 : 0) || (b.official ? 1 : 0) - (a.official ? 1 : 0));
    const related = st.threads.filter((x) => x.id !== th.id && x.topic === th.topic).concat(st.threads.filter((x) => x.id !== th.id && x.topic !== th.topic)).slice(0, 3);
    const reply = (r) => `<div class="reply ${r.official ? 'official' : ''} ${r.best ? 'best' : ''}">${r.official ? '<span class="avatar" style="background:var(--teal)">' + icon('leaf', 16) + '</span>' : avatar(r.author)}<div style="flex:1;min-width:0"><div class="row small" style="flex-wrap:wrap;gap:8px"><b>${esc(r.author)}</b><span class="muted">${esc(r.city)} · ${r.ago}</span>${r.official ? '<span class="tag teal">' + icon('checkCircle', 12) + ' Oficial</span>' : ''}${r.best ? '<span class="tag leaf">' + icon('award', 12) + ' Melhor resposta</span>' : ''}${r.mine ? '<span class="tag">Você</span>' : ''}</div><p style="margin-top:6px;line-height:1.6">${esc(r.text)}</p><div class="row small muted" style="margin-top:8px;gap:14px"><button class="row small ${st.rliked.includes(th.id + ':' + r.i) ? 'liked' : 'muted'}" style="gap:4px" data-act="rlike" data-i="${r.i}">${icon('heart', 14)} ${r.likes}</button>${isAuthor && !r.best && !r.mine ? '<button class="row small muted" style="gap:4px" data-act="best" data-i="' + r.i + '">' + icon('award', 14) + ' Marcar como melhor</button>' : ''}<button class="row small muted" style="gap:4px" data-act="report">${icon('alert', 14)} Denunciar</button></div></div></div>`;
    return `<div class="page">
      <div class="crumbs" style="margin-bottom:10px"><a data-go="/app/comunidade">Comunidade</a> › <a data-go="/app/comunidade?t=${encodeURIComponent(th.topic)}">${esc(th.topic)}</a></div>
      <div class="cols"><div class="stack">
        <article class="card" style="padding:24px"><div class="row" style="gap:12px">${avatar(th.author)}<div><b>${esc(th.author)}</b><div class="small muted">${esc(th.city)} · ${th.ago}</div></div><span class="row" style="margin-left:auto;gap:6px">${st.pinned === th.id ? '<span class="tag teal">' + icon('pin', 11) + ' Fixada</span>' : ''}<span class="tag ${tp.tone}">${esc(th.topic)}</span></span></div>
          <h1 style="font-size:24px;margin:16px 0 10px;line-height:1.3">${esc(th.title)}</h1>
          <p style="line-height:1.7;color:var(--ink-2)">${esc(th.body || th.title)}</p>
          <div class="row" style="margin-top:18px;gap:8px;flex-wrap:wrap"><button class="btn btn-ghost btn-sm ${(st.liked || []).includes(th.id) ? 'liked' : ''}" data-act="like" data-id="${th.id}">${icon('heart', 15)} ${th.likes} curtidas</button><button class="btn btn-ghost btn-sm" data-act="share-thread">${icon('link', 15)} Copiar link</button><button class="btn btn-ghost btn-sm" data-act="report">${icon('alert', 15)} Denunciar</button><span class="small muted" style="margin-left:auto">${icon('eye', 14)} ${fmt(th.views || 0)} visualizações</span></div>
        </article>
        <div class="row" style="justify-content:space-between"><h3>${th.replies_list.length} ${th.replies_list.length === 1 ? 'resposta' : 'respostas'}${th.replies > th.replies_list.length ? ' <span class="small muted">(mostrando as mais relevantes de ' + th.replies + ')</span>' : ''}</h3></div>
        <div class="card">${sorted.length ? sorted.map(reply).join('') : '<div class="empty">' + icon('message', 26) + '<b>Ainda sem respostas</b><p class="small muted">Seja a primeira a contribuir.</p></div>'}</div>
        <div class="card" style="padding:18px" data-tour="reply-box"><div class="row" style="gap:12px;align-items:flex-start">${avatar(st.me.name)}<div style="flex:1"><textarea class="textarea" id="rp-text" placeholder="Escreva sua resposta. Cite fontes quando falar de evidências."></textarea><div class="row" style="justify-content:space-between;margin-top:10px;flex-wrap:wrap"><span class="small muted">${icon('shield', 13)} Não compartilhe dados de pacientes · +${App.rule('Resposta na comunidade', 10)} pontos</span><button class="btn btn-primary" data-act="reply">${icon('send', 15)} Responder</button></div></div></div></div>
      </div><aside class="stack">
        <div class="card" style="padding:18px"><div class="row" style="gap:10px"><div class="thumb ${tp.tone}" style="width:40px;height:40px;flex:none">${icon(tp.icon, 20)}</div><div><b>${esc(tp.name)}</b><div class="small muted">${fmt(tp.members)} nutricionistas</div></div></div><p class="small muted" style="margin-top:10px">${esc(tp.desc)}</p><div class="small" style="margin-top:8px">${icon('shield', 13)} Moderação: ${esc(tp.mod)}</div><button class="btn btn-ghost btn-sm" style="margin-top:12px;width:100%" data-go="/app/comunidade?t=${encodeURIComponent(tp.name)}">Ver todas do tema</button></div>
        <div class="card" style="padding:18px"><b>Discussões relacionadas</b>${related.map((r) => `<a class="rel" data-go="/app/comunidade/${r.id}"><span class="small muted">${esc(r.topic)} · ${r.replies} respostas</span><span>${esc(r.title)}</span></a>`).join('')}</div>
        <div class="card" style="padding:18px"><b>${icon('book', 15)} Conteúdo relacionado</b><p class="small muted" style="margin:6px 0 10px">Materiais da biblioteca sobre ${esc(tp.name.toLowerCase())}.</p><button class="btn btn-ghost btn-sm" style="width:100%" data-go="/app/conteudos">Abrir conteúdos</button></div>
      </aside></div></div>`;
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
        ${tab === 'priv' ? `<div class="card card-pad stack">${[['email', 'Receber conteúdo semanal e convites por e-mail'], ['whatsapp', 'Receber avisos de eventos pelo WhatsApp'], ['partners', 'Ser considerada para envios de produto e ações da Verde Campo']].map(([key, l]) => `<label class="check"><input type="checkbox" name="${key}" ${me.consent[key] ? 'checked' : ''} data-change="consent"> ${l}</label>`).join('')}<div class="divider"></div><div class="row" style="flex-wrap:wrap"><button class="btn btn-ghost btn-sm" data-act="export-data">${icon('download', 14)} Baixar meus dados</button><button class="btn btn-danger btn-sm" data-act="delete-account">Excluir minha conta</button></div><p class="small muted">Termos aceitos em 14/01/2027 · versão 1.0</p></div>` : ''}
      </div>
      <div class="card card-pad" style="text-align:center">${avatar(me.name, 'lg')}<h3 style="margin-top:10px">${esc(me.name)}</h3><p class="small muted">${esc(me.crn)} · ${esc(me.city)}/${esc(me.uf)}</p>
        <div class="divider" style="margin:14px 0"></div><div class="row-between small"><span class="strong">Perfil completo</span><span>${comp}%</span></div><div class="progress" style="margin:8px 0 14px"><i style="width:${comp}%"></i></div>
        <div class="row-between small"><span class="strong">Nível</span><span>${level(me.lifetime != null ? me.lifetime : me.points).name}</span></div><div class="progress sun" style="margin-top:8px"><i style="width:${level(me.lifetime != null ? me.lifetime : me.points).pct}%"></i></div></div></div></div>`;
  });
})();

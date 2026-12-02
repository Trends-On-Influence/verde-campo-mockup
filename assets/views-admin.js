/* Painel Verde Campo (admin) */
(function () {
  'use strict';
  const { route, on, esc, fmt, k, avatar, toast, modal, modalH, closeModal, drawer, closeDrawer, go, save, render, estimate, parse } = App;
  const VC = window.VC;
  const S = () => App.S;
  const A = { shell: 'admin' };

  const pageH = (title, sub, right, crumbs) => `<div class="page-h"><div>${crumbs ? '<div class="crumbs">' + crumbs + '</div>' : ''}<h1>${title}</h1>${sub ? '<p>' + sub + '</p>' : ''}</div>${right ? '<div class="row" style="flex-wrap:wrap">' + right + '</div>' : ''}</div>`;
  const banner = (f, text) => `<div class="phase-banner f${f}">${icon(f === 2 ? 'clock' : 'sparkles', 18)}<div><b>Fase ${f} do roadmap.</b> ${text}</div></div>`;
  const kpi = (lbl, val, delta, ic, down) => `<div class="card kpi"><div class="lbl">${icon(ic, 15)} ${lbl}</div><div class="val">${val}</div>${delta ? '<div class="delta ' + (down ? 'down' : '') + '">' + delta + '</div>' : ''}</div>`;
  const statusTag = (s) => s === 'recadastrada' ? '<span class="tag leaf">Recadastrada</span>' : s === 'nova' ? '<span class="tag teal">Nova</span>' : '<span class="tag sun">Pendente</span>';
  const igCell = (n) => !n.ig ? '<span class="small muted">—</span>' : `<div><b style="font-size:13px">${esc(n.ig)}</b><div class="small muted">${k(n.followers)} seg. · ${String(n.engagement).replace('.', ',')}% eng. ${n.igLinked ? '<span title="Conta conectada via Meta" style="color:var(--leaf)">●</span>' : ''}</div></div>`;

  // Gráficos simples em SVG
  const bars = (data, opts) => {
    const w = 560; const h = 200; const pad = 26; const max = Math.max(...data.map((d) => d[1])) * 1.1; const bw = (w - pad * 2) / data.length;
    return `<div class="chart"><svg viewBox="0 0 ${w} ${h + 24}" role="img" aria-label="${opts && opts.label || 'gráfico'}">
      ${[0.25, 0.5, 0.75, 1].map((t) => `<line x1="${pad}" x2="${w - pad}" y1="${h - (h - 20) * t}" y2="${h - (h - 20) * t}" stroke="#eef2f1"/>`).join('')}
      ${data.map((d, i) => { const bh = (h - 20) * d[1] / max; const x = pad + i * bw + bw * 0.18; return `<rect x="${x}" y="${h - bh}" width="${bw * 0.64}" height="${bh}" rx="5" fill="${d[2] || 'var(--teal)'}"><title>${d[0]}: ${fmt(d[1])}</title></rect><text class="ax" x="${x + bw * 0.32}" y="${h + 16}" text-anchor="middle">${d[0]}</text>${opts && opts.values ? `<text class="ax" x="${x + bw * 0.32}" y="${h - bh - 6}" text-anchor="middle" style="font-weight:700;fill:var(--ink-2)">${k(d[1])}</text>` : ''}`; }).join('')}
    </svg></div>`;
  };
  const line = (data, color) => {
    const w = 560; const h = 180; const pad = 26; const max = Math.max(...data.map((d) => d[1])) * 1.15; const step = (w - pad * 2) / (data.length - 1);
    const pts = data.map((d, i) => [pad + i * step, h - (h - 20) * d[1] / max]);
    const path = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    return `<div class="chart"><svg viewBox="0 0 ${w} ${h + 24}"><path d="${path} L ${pts[pts.length - 1][0]} ${h} L ${pad} ${h} Z" fill="${color || 'var(--leaf)'}" opacity=".1"/><path d="${path}" fill="none" stroke="${color || 'var(--leaf)'}" stroke-width="2.5" stroke-linejoin="round"/>${pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="#fff" stroke="${color || 'var(--leaf)'}" stroke-width="2"><title>${data[i][0]}: ${fmt(data[i][1])}</title></circle><text class="ax" x="${p[0]}" y="${h + 16}" text-anchor="middle">${data[i][0]}</text>`).join('')}</svg></div>`;
  };

  // ------------------------------------------------------------ filtros da base
  const filterNutris = (q, ignore) => VC.nutris.filter((n) => {
    if (q.uf && ignore !== 'uf' && n.uf !== q.uf) return false;
    if (q.city && ignore !== 'uf' && n.city !== q.city) return false;
    if (q.esp && !n.specialties.includes(q.esp)) return false;
    if (q.ig === 'linked' && !n.igLinked) return false;
    if (q.ig === 'handle' && !n.ig) return false;
    if (q.st && n.status !== q.st) return false;
    if (q.partner && !n.partner) return false;
    if (q.s) { const s = q.s.toLowerCase(); if (![n.name, n.crn, n.city, n.ig || ''].join(' ').toLowerCase().includes(s)) return false; }
    return true;
  });
  const qs = (q) => { const p = new URLSearchParams(); Object.keys(q).forEach((key) => { if (q[key]) p.set(key, q[key]); }); const s = p.toString(); return s ? '?' + s : ''; };
  App.sel = new Set(); App.selAll = false;

  const nutriDrawer = (n) => {
    drawer(`<div class="row-between" style="padding:18px 20px;border-bottom:1px solid var(--line)"><b>Perfil da nutricionista</b><button class="iconbtn" data-act="close-drawer">${icon('x')}</button></div>
      <div style="padding:22px 20px" class="stack">
        <div class="row" style="gap:14px">${avatar(n.name, 'lg')}<div><h2 style="font-size:20px">${esc(n.name)}</h2><div class="small muted">${esc(n.crn)} · ${esc(n.city)}/${n.uf}</div><div class="row" style="margin-top:8px">${statusTag(n.status)}${n.partner ? '<span class="tag violet">' + icon('star', 12) + ' Parceira</span>' : ''}</div></div></div>
        <dl class="kv"><dt>Especialidades</dt><dd>${n.specialties.join(', ')}</dd><dt>Atuação</dt><dd>${esc(n.workplace)} · ${n.years} anos</dd><dt>Atende online</dt><dd>${n.online ? 'Sim' : 'Não'}</dd><dt>E-mail</dt><dd>${esc(n.email)}</dd><dt>Celular</dt><dd>${esc(n.phone)}</dd><dt>Último acesso</dt><dd>${n.lastSeen == null ? 'Ainda não acessou' : n.lastSeen === 0 ? 'Hoje' : 'Há ' + n.lastSeen + ' dias'}</dd><dt>Pontos</dt><dd>${fmt(n.points)}</dd></dl>
        <div class="card card-pad"><div class="row-between"><b class="row">${icon('instagram', 16)} Instagram</b>${n.igLinked ? '<span class="tag leaf">Conectado</span>' : n.ig ? '<span class="tag">Só @ informado</span>' : '<span class="tag">Não informado</span>'}</div>
          ${n.ig ? `<div class="grid3" style="margin-top:12px;gap:8px"><div><div class="small muted">Seguidores</div><b>${k(n.followers)}</b></div><div><div class="small muted">Engajamento</div><b>${String(n.engagement).replace('.', ',')}%</b></div><div><div class="small muted">Posts c/ marca</div><b>${n.igLinked ? Math.round(n.engagement) : '—'}</b></div></div>` : ''}</div>
        <div><b>Histórico</b><div class="stack-sm small" style="margin-top:10px">${n.status === 'pendente' ? '<div class="muted">Convite de recadastro enviado em 03/12 · não aberto</div>' : `<div class="row">${icon('check', 14, 'muted')} Recadastro concluído em 05/12</div><div class="row">${icon('book', 14, 'muted')} ${Math.max(1, Math.round(n.points / 200))} conteúdos lidos</div>${n.partner ? '<div class="row">' + icon('package', 14, 'muted') + ' Recebeu Whey Zero Lactose (out/26) · publicou 2 posts</div>' : ''}`}<div class="row">${icon('plug', 14, 'muted')} Contato sincronizado no RD Station</div></div></div>
        <div class="row" style="flex-wrap:wrap"><button class="btn btn-primary btn-sm" data-act="dr-event" data-id="${n.id}">${icon('calendar', 14)} Convidar para evento</button><button class="btn btn-ghost btn-sm" data-act="dr-seed" data-id="${n.id}">${icon('package', 14)} Incluir em envio</button><button class="btn btn-ghost btn-sm" data-act="dr-partner" data-id="${n.id}">${icon('star', 14)} ${n.partner ? 'Remover parceira' : 'Marcar parceira'}</button></div>
      </div>`);
  };

  // ------------------------------------------------------------ visão geral
  route('/admin', Object.assign({ title: 'Visão geral' }, A), () => {
    const signups = S().rdLog.filter((l) => l.type === 'signup');
    const recad = 6912 + signups.length;
    return `<div class="page">${pageH('Bom dia, Marcel', 'Resumo do Espaço Nutri nesta semana.', '<button class="btn btn-ghost" data-go="/admin/relatorios">' + icon('download', 15) + ' Relatório para diretoria</button>')}
      <div class="kpis" data-tour="admin-kpis">
        ${kpi('Nutricionistas na base', fmt(VC.total), 'importadas do RD Station', 'users')}
        ${kpi('Recadastradas', fmt(recad), Math.round(recad / VC.total * 100) + '% da base · +1.204 na semana', 'refresh')}
        ${kpi('Ativas nos últimos 30 dias', '4.870', '+18% vs. mês anterior', 'trend')}
        ${kpi('Conteúdos lidos na semana', '11.342', '+2.130 vs. semana anterior', 'book')}
      </div>
      <div class="cols">
        <div class="stack">
          <div class="card"><div class="card-h"><h3>${icon('refresh', 17)} Evolução do recadastro</h3><a class="link small" data-go="/admin/recadastro">Detalhes</a></div><div class="card-b">${line([['S1', 820], ['S2', 2140], ['S3', 3380], ['S4', 4510], ['S5', 5708], ['S6', recad]])}</div></div>
          <div class="cols-2">
            <div class="card"><div class="card-h"><h3>${icon('map', 17)} Por região</h3><a class="link small" data-go="/admin/nutricionistas">Abrir mapa</a></div><div class="card-b bars">${['SP', 'MG', 'RJ', 'RS', 'PR', 'BA'].map((u) => `<div class="bar-row" data-go="/admin/nutricionistas?uf=${u}"><span>${VC.UF[u].n}</span><div class="progress teal"><i style="width:${VC.UF[u].total / 7420 * 100}%"></i></div><b>${k(VC.UF[u].total)}</b></div>`).join('')}</div></div>
            <div class="card"><div class="card-h"><h3>${icon('sparkles', 17)} Qualidade dos dados</h3></div><div class="card-b stack-sm small">${[['Com cidade', 41, 100], ['Com especialidade', 23, 100], ['Com Instagram', 0, 72], ['Celular atualizado', 38, 96]].map(([l, a, b]) => `<div><div class="row-between"><span class="strong">${l}</span><span class="muted">${a}% → <b style="color:var(--leaf)">${b}%</b></span></div><div class="progress" style="margin-top:6px"><i style="width:${b}%"></i></div></div>`).join('')}<p class="muted">Antes (RD Station) → depois do recadastro.</p></div></div>
          </div>
        </div>
        <div class="stack">
          <div class="card"><div class="card-h"><h3>O que você quer fazer?</h3></div><div class="card-b stack-sm">
            ${[['map', 'Encontrar nutricionistas de uma cidade', '/admin/nutricionistas'], ['package', 'Escolher quem recebe um lançamento', '/admin/envios'], ['book', 'Publicar o conteúdo da semana', '/admin/conteudos'], ['calendar', 'Convidar para um evento regional', '/admin/eventos']].map(([ic, t, p]) => `<button class="row btn-ghost" style="padding:12px;border-radius:12px;text-align:left;width:100%" data-go="${p}"><span class="tag teal" style="padding:0;width:34px;height:34px;justify-content:center;border-radius:10px">${icon(ic, 16)}</span><b style="flex:1;font-size:13.5px">${t}</b>${icon('right', 16, 'muted')}</button>`).join('')}</div></div>
          <div class="card"><div class="card-h"><h3>Atividade recente</h3></div><div class="card-b stack-sm small">
            ${signups.slice(0, 2).map((l) => `<div class="row" style="align-items:flex-start">${icon('user', 15, 'muted')}<div><b>${esc(l.who)}</b> concluiu o ${l.what.startsWith('Lead atualizado') ? 'recadastro' : 'cadastro'}<div class="muted">agora · enviado ao RD Station</div></div></div>`).join('')}
            <div class="row" style="align-items:flex-start">${icon('flame', 15, 'muted')}<div><b>214 inscrições</b> no desafio Verão com Verde Campo<div class="muted">hoje</div></div></div>
            <div class="row" style="align-items:flex-start">${icon('calendar', 15, 'muted')}<div><b>64 confirmadas</b> no Workshop Lácteos & Esporte (BH)<div class="muted">ontem</div></div></div>
            <div class="row" style="align-items:flex-start">${icon('instagram', 15, 'muted')}<div><b>38 posts</b> com #EspaçoNutriVerão identificados<div class="muted">últimos 7 dias</div></div></div>
          </div></div>
        </div>
      </div></div>`;
  });

  // ------------------------------------------------------------ nutricionistas + mapa
  route('/admin/nutricionistas', Object.assign({ title: 'Nutricionistas e mapa' }, A), (p, q) => {
    if (q.uf && !VC.UF[q.uf]) { q.uf = ''; q.city = ''; }
    const list = filterNutris(q); const est = estimate(list);
    const forMap = filterNutris(q, 'uf');
    const perUf = {}; Object.keys(VC.UF).forEach((u) => { perUf[u] = estimate(forMap.filter((n) => n.uf === u)); });
    const maxUf = Math.max(1, ...Object.values(perUf));
    const shade = (v) => { const t = v / maxUf; if (!v) return ['#eef2f1', '#9aaba7']; if (t > .6) return ['#00413d', '#fff']; if (t > .3) return ['#00615c', '#fff']; if (t > .12) return ['#2f8f86', '#fff']; if (t > .04) return ['#8cc7bf', '#073b37']; return ['#cfe8e4', '#0d4a45']; };
    const sorted = list.slice().sort((a, b) => q.sort === 'pts' ? b.points - a.points : q.sort === 'nome' ? a.name.localeCompare(b.name) : (b.igLinked - a.igLinked) || (b.followers - a.followers));
    const shown = sorted.slice(0, 30);
    const sel = App.sel; const selCount = App.selAll ? Math.max(0, est - (App.selExcl || 0)) : sel.size;
    const setQ = (patch) => { App.sel.clear(); App.selAll = false; go('/admin/nutricionistas' + qs(Object.assign({}, q, patch))); };

    on('flt', (el) => { const patch = {}; patch[el.name] = el.type === 'checkbox' ? (el.checked ? '1' : '') : el.value; if (el.name === 'uf') patch.city = ''; setQ(patch); });
    on('flt-search', (el, e) => { clearTimeout(App._t); App._t = setTimeout(() => setQ({ s: el.value }), 350); });
    on('tile', (el) => setQ({ uf: q.uf === el.dataset.uf ? '' : el.dataset.uf, city: '' }));
    on('city', (el) => setQ({ city: q.city === el.dataset.city ? '' : el.dataset.city }));
    on('clear', () => { App.sel.clear(); App.selAll = false; go('/admin/nutricionistas'); });
    on('pick', (el) => { const id = +el.dataset.id; if (sel.has(id)) { sel.delete(id); if (App.selAll) { App.selExcl = (App.selExcl || 0) + 1; render(); return; } } else sel.add(id); App.selAll = false; App.selExcl = 0; render(); });
    on('pick-all', (el) => { if (el.checked) shown.forEach((n) => sel.add(n.id)); else { sel.clear(); App.selAll = false; } render(); });
    on('sel-all', () => { App.selAll = true; App.selExcl = 0; list.forEach((n) => sel.add(n.id)); render(); });
    on('sel-clear', () => { sel.clear(); App.selAll = false; render(); });
    on('open', (el) => nutriDrawer(VC.nutris.find((n) => n.id === +el.dataset.id)));
    on('dr-partner', (el) => { const n = VC.nutris.find((x) => x.id === +el.dataset.id); n.partner = !n.partner; nutriDrawer(n); render(); toast(n.partner ? 'Marcada como parceira' : 'Parceria removida', 'star'); });
    on('dr-event', (el) => { closeDrawer(); sel.clear(); sel.add(+el.dataset.id); App.selAll = false; App.inviteModal(q, 1); });
    on('dr-seed', (el) => { closeDrawer(); sel.clear(); sel.add(+el.dataset.id); App.seedModal(1); });
    on('bulk-event', () => App.inviteModal(q, selCount));
    on('bulk-seed', () => App.seedModal(selCount));
    on('bulk-rd', () => toast(fmt(selCount) + ' contatos receberam a tag “evento-' + (q.city || q.uf || 'nacional').toLowerCase().replace(/\s/g, '-') + '” no RD Station', 'plug'));
    on('export', () => {
      const rows = [['Nome', 'CRN', 'Cidade', 'UF', 'Especialidades', 'Instagram', 'Seguidores', 'Status', 'E-mail']].concat((sel.size ? list.filter((n) => sel.has(n.id)) : list).map((n) => [n.name, n.crn, n.city, n.uf, n.specialties.join(' / '), n.ig || '', n.followers, n.status, n.email]));
      const csv = '﻿' + rows.map((r) => r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(';')).join('\n');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = 'nutricionistas-' + (q.city || q.uf || 'brasil').toLowerCase().replace(/\s/g, '-') + '.csv'; a.click();
      toast('Planilha exportada (amostra do mockup)', 'download');
    });

    const cities = q.uf ? VC.UF[q.uf].cities.map((c) => { const inUf = forMap.filter((n) => n.uf === q.uf); const cnt = inUf.filter((n) => n.city === c).length; return [c, inUf.length ? Math.round(perUf[q.uf] * cnt / inUf.length) : 0]; }).filter((c) => c[1] > 0).sort((a, b) => b[1] - a[1]) : [];
    const anyFilter = ['uf', 'city', 'esp', 'ig', 'st', 'partner', 's'].some((key) => q[key]);

    return `<div class="page">${pageH('Nutricionistas e mapa', 'Encontre quem atua em cada região, filtre por especialidade e Instagram e aja em lote.', '<button class="btn btn-ghost" data-act="export">' + icon('download', 15) + ' Exportar</button>')}
      <div class="card card-pad" style="margin-bottom:16px" data-tour="filters">
        <div class="row" style="flex-wrap:wrap;gap:10px">
          <div class="input-icon" style="flex:1;min-width:220px">${icon('search', 16)}<input class="input" placeholder="Nome, CRN, cidade ou @instagram" value="${esc(q.s || '')}" data-input="flt-search"></div>
          <select class="select" name="uf" data-change="flt" style="width:auto"><option value="">Todos os estados</option>${Object.keys(VC.UF).sort().map((u) => `<option value="${u}" ${q.uf === u ? 'selected' : ''}>${u} · ${VC.UF[u].n}</option>`).join('')}</select>
          <select class="select" name="city" data-change="flt" style="width:auto" ${q.uf ? '' : 'disabled'}><option value="">${q.uf ? 'Todas as cidades' : 'Cidade'}</option>${q.uf ? VC.UF[q.uf].cities.map((c) => `<option ${q.city === c ? 'selected' : ''}>${c}</option>`).join('') : ''}</select>
          <select class="select" name="esp" data-change="flt" style="width:auto"><option value="">Especialidade</option>${VC.SPECIALTIES.map((s) => `<option ${q.esp === s ? 'selected' : ''}>${s}</option>`).join('')}</select>
          <select class="select" name="ig" data-change="flt" style="width:auto"><option value="">Instagram: todos</option><option value="handle" ${q.ig === 'handle' ? 'selected' : ''}>Com @ informado</option><option value="linked" ${q.ig === 'linked' ? 'selected' : ''}>Conta conectada</option></select>
          <select class="select" name="st" data-change="flt" style="width:auto"><option value="">Status: todos</option><option value="recadastrada" ${q.st === 'recadastrada' ? 'selected' : ''}>Recadastrada</option><option value="pendente" ${q.st === 'pendente' ? 'selected' : ''}>Pendente</option><option value="nova" ${q.st === 'nova' ? 'selected' : ''}>Nova</option></select>
          <label class="check" style="align-items:center"><input type="checkbox" name="partner" ${q.partner ? 'checked' : ''} data-change="flt"> Só parceiras</label>
          ${anyFilter ? '<button class="link small" data-act="clear">Limpar filtros</button>' : ''}
        </div>
      </div>
      <div class="cols cols-map">
        <div class="card" data-tour="map"><div class="card-h"><h3>${icon('map', 17)} Mapa da base</h3><span class="small muted">Clique em um estado</span></div>
          <div class="card-b">
            <div class="tilemap">${Array.from({ length: 8 * 7 }).map((_, i) => { const r = Math.floor(i / 7); const c = i % 7; const uf = Object.keys(VC.GRID).find((u) => VC.GRID[u][0] === r && VC.GRID[u][1] === c); if (!uf) return '<div></div>'; const [bg, fg] = shade(perUf[uf]); return `<button class="tile ${q.uf === uf ? 'on' : ''}" style="background:${bg};color:${fg}" data-act="tile" data-uf="${uf}" title="${VC.UF[uf].n}: ≈ ${fmt(perUf[uf])}">${uf}<small>${k(perUf[uf])}</small></button>`; }).join('')}</div>
            <div class="legend">menos <i style="background:#cfe8e4"></i><i style="background:#8cc7bf"></i><i style="background:#2f8f86"></i><i style="background:#00615c"></i><i style="background:#00413d"></i> mais</div>
            ${q.uf ? `<div class="divider" style="margin:16px 0"></div><b>${VC.UF[q.uf].n} por cidade</b><div class="bars" style="margin-top:8px" data-tour="cities">${cities.map(([c, v]) => `<div class="bar-row" data-act="city" data-city="${esc(c)}" style="${q.city === c ? 'background:var(--teal-50)' : ''}"><span class="strong">${esc(c)}</span><div class="progress teal"><i style="width:${v / cities[0][1] * 100}%"></i></div><b>${fmt(v)}</b></div>`).join('')}</div>` : ''}
          </div></div>
        <div class="card" data-tour="list"><div class="card-h"><h3>${icon('users', 17)} ≈ ${fmt(est)} nutricionistas</h3><select class="select" style="width:auto;height:34px" name="sort" data-change="flt"><option value="">Ordenar: Instagram</option><option value="pts" ${q.sort === 'pts' ? 'selected' : ''}>Pontos</option><option value="nome" ${q.sort === 'nome' ? 'selected' : ''}>Nome</option></select></div>
          ${App.selAll ? `<div class="notice" style="border-radius:0">${icon('checkCircle', 16)} Todas as ≈ ${fmt(est)} nutricionistas deste filtro estão selecionadas. <button class="link" data-act="sel-clear">Limpar</button></div>` : sel.size && sel.size >= shown.length && est > shown.length ? `<div class="notice" style="border-radius:0">${sel.size} selecionadas nesta página. <button class="link" data-act="sel-all">Selecionar todas as ≈ ${fmt(est)} do filtro</button></div>` : ''}
          <div class="table-wrap"><table class="t"><thead><tr><th style="width:36px"><input type="checkbox" data-change="pick-all" ${shown.length && shown.every((n) => sel.has(n.id)) ? 'checked' : ''} aria-label="Selecionar página"></th><th>Nutricionista</th><th>Especialidade</th><th>Instagram</th><th>Status</th></tr></thead><tbody>
          ${shown.length ? shown.map((n) => `<tr class="${sel.has(n.id) ? 'sel' : ''}"><td><input type="checkbox" ${sel.has(n.id) ? 'checked' : ''} data-change="pick" data-id="${n.id}" aria-label="Selecionar ${esc(n.name)}"></td><td><button class="who" data-act="open" data-id="${n.id}" style="text-align:left">${avatar(n.name, 'sm')}<div><b>${esc(n.name)}${n.partner ? ' <span style="color:var(--violet)">★</span>' : ''}</b><span>${esc(n.city)}/${n.uf}</span></div></button></td><td><span class="small">${n.specialties.join(', ')}</span></td><td>${igCell(n)}</td><td>${statusTag(n.status)}</td></tr>`).join('') : `<tr><td colspan="5"><div class="empty">${icon('search', 28)}<p>Ninguém encontrado com esses filtros.</p></div></td></tr>`}
          </tbody></table></div>
          ${est > shown.length ? `<div class="small muted" style="padding:12px 16px">Exibindo ${shown.length} de ≈ ${fmt(est)} (amostra do mockup)</div>` : ''}
        </div>
      </div>
      ${selCount ? `<div class="bulkbar" data-tour="bulk"><b>${fmt(selCount)} selecionada${selCount > 1 ? 's' : ''}</b><span style="width:8px"></span><button class="btn btn-leaf btn-sm" data-act="bulk-event">${icon('calendar', 14)} Convidar para evento</button><button class="btn btn-ghost btn-sm" data-act="bulk-seed">${icon('package', 14)} Incluir em envio de produto</button><button class="btn btn-ghost btn-sm" data-act="bulk-rd">${icon('plug', 14)} Marcar no RD Station</button><button class="btn btn-ghost btn-sm" data-act="export">${icon('download', 14)} Exportar</button><button class="iconbtn" style="color:#fff" data-act="sel-clear" aria-label="Limpar seleção">${icon('x', 16)}</button></div>` : ''}
    </div>`;
  });

  // Modal: convidar para evento (a partir de uma seleção)
  App.inviteModal = (q, count) => {
    const draft = S().events.find((e) => e.status === 'rascunho' && (!q.uf || e.uf === q.uf));
    modal(modalH('Convidar ' + fmt(count) + ' nutricionista' + (count > 1 ? 's' : '') + ' para um evento', 'O convite sai por e-mail (via RD Station), aparece na plataforma e, para quem autorizou, por WhatsApp.') + `
      <div class="modal-b stack">
        <div class="field"><label>Evento</label><select class="select" id="iv-ev">${draft ? `<option value="${draft.id}">${esc(draft.title)} · ${draft.date.split('-').reverse().join('/')} (rascunho)</option>` : ''}${S().events.filter((e) => e !== draft && e.city !== 'Online').map((e) => `<option value="${e.id}">${esc(e.title)}</option>`).join('')}<option value="new">+ Criar novo evento</option></select></div>
        <div class="grid2"><div class="field"><label>Cidade</label><input class="input" id="iv-city" value="${esc(q.city || (draft ? draft.city : ''))}"></div><div class="field"><label>Data</label><input class="input" id="iv-date" type="date" value="${draft ? draft.date : '2027-02-10'}"></div></div>
        <div class="field"><label>Canais</label><div class="chips"><span class="chip on">${icon('mail', 13)} E-mail (RD)</span><span class="chip on">${icon('bell', 13)} Notificação na plataforma</span><span class="chip">WhatsApp (só quem autorizou)</span></div></div>
        <div class="field"><label>Mensagem</label><textarea class="textarea">Olá! Você está convidada para um café da manhã exclusivo com nutricionistas da sua cidade, com degustação da nova linha Verde Campo. Vagas limitadas.</textarea></div>
      </div>
      <div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Cancelar</button><button class="btn btn-primary" data-act="iv-send" data-count="${count}">${icon('send', 15)} Enviar convites</button></div>`, { wide: true, nofocus: true });
    App.on('iv-send', (el) => {
      const id = document.getElementById('iv-ev').value; const n = +el.dataset.count;
      let ev = S().events.find((e) => e.id === id);
      if (!ev) { ev = { id: 'e' + Date.now(), title: 'Encontro Espaço Nutri — ' + (document.getElementById('iv-city').value || 'Regional'), city: document.getElementById('iv-city').value || 'A definir', uf: q.uf || '—', date: document.getElementById('iv-date').value, time: '9h', place: 'A definir', invited: 0, confirmed: 0, capacity: 40 }; S().events.unshift(ev); }
      if (id === 'new' || ev.status === 'rascunho') ev.date = document.getElementById('iv-date').value || ev.date; ev.invited += n; ev.status = 'convites enviados';
      App.sel.clear(); App.selAll = false; save(); closeModal(); toast(fmt(n) + ' convites enviados para ' + ev.title, 'send'); go('/admin/eventos');
    });
  };
  // Modal: incluir em envio de produto
  App.seedModal = (count) => {
    modal(modalH('Incluir em envio de produto', fmt(count) + ' nutricionista' + (count > 1 ? 's' : '') + ' selecionada' + (count > 1 ? 's' : '') + '.') + `<div class="modal-b stack"><div class="field"><label>Campanha</label><select class="select" id="sd-c">${S().seeding.filter((s) => s.status !== 'concluída').map((s) => `<option value="${s.id}">${esc(s.title)} · ${s.date}</option>`).join('')}</select></div><div class="notice">${icon('info', 18)}<div>Elas recebem um pedido para confirmar o endereço na plataforma. Só depois disso o envio é liberado para a logística.</div></div></div><div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Cancelar</button><button class="btn btn-primary" data-act="sd-ok" data-count="${count}">Adicionar à campanha</button></div>`, { nofocus: true });
    App.on('sd-ok', (el) => { const c = S().seeding.find((s) => s.id === document.getElementById('sd-c').value); closeModal(); App.sel.clear(); App.selAll = false; toast(el.dataset.count + ' adicionada(s) a ' + c.title, 'package'); go('/admin/envios/' + c.id); });
  };

  // ------------------------------------------------------------ recadastro
  route('/admin/recadastro', Object.assign({ title: 'Recadastro da base' }, A), () => {
    on('wave', (el) => { toast('Onda ' + el.dataset.w + ' agendada para amanhã às 9h (RD Station)', 'send'); });
    on('resend', () => toast('Lembrete agendado para 7.160 nutricionistas que não abriram o convite', 'mail'));
    const f = [['Base no RD Station', VC.total], ['Convidadas', 18420], ['Abriram o e-mail', 11260], ['Iniciaram cadastro', 7905], ['Concluíram', 6912]];
    return `<div class="page">${pageH('Recadastro da base', 'Migração das nutricionistas do RD Station para a plataforma, em ondas regionais, com o cadastro pré-preenchido.', '<button class="btn btn-ghost" data-act="resend">' + icon('mail', 15) + ' Lembrar quem não abriu</button><button class="btn btn-primary" data-go="/convite">' + icon('eye', 15) + ' Ver e-mail de convite</button>')}
      <div class="card card-pad" style="margin-bottom:18px" data-tour="recad-funnel"><div class="funnel">${f.map(([l, v], i) => `<div class="f" style="${i === 4 ? 'background:var(--leaf-100)' : ''}"><span>${l}</span><b>${fmt(v)}</b><span>${i ? Math.round(v / f[i - 1][1] * 100) + '% da etapa anterior' : '100%'}</span></div>`).join('')}</div></div>
      <div class="cols">
        <div class="card"><div class="card-h"><h3>${icon('send', 17)} Ondas de convite</h3></div><div class="table-wrap"><table class="t"><thead><tr><th>Onda</th><th>Regiões</th><th>Convidadas</th><th>Concluíram</th><th>Status</th><th></th></tr></thead><tbody>
          ${[['1', 'SP, RJ', '10.370', '4.410 (43%)', 'Enviada 03/12', ''], ['2', 'MG, ES, Sul', '8.050', '2.502 (31%)', 'Enviada 10/12', ''], ['3', 'Nordeste', '4.390', '—', 'Agendada 17/12', 'sun'], ['4', 'Centro-Oeste e Norte', '3.770', '—', 'Rascunho', '']].map(([w, r, c, d, s, t]) => `<tr><td><b>Onda ${w}</b></td><td>${r}</td><td>${c}</td><td>${d}</td><td><span class="tag ${t || (s.startsWith('Enviada') ? 'leaf' : '')}">${s}</span></td><td>${s === 'Rascunho' ? '<button class="btn btn-soft btn-sm" data-act="wave" data-w="' + w + '">Agendar</button>' : ''}</td></tr>`).join('')}
        </tbody></table></div></div>
        <div class="card"><div class="card-h"><h3>Incentivos ativos</h3></div><div class="card-b stack-sm small">
          <div class="row">${icon('gift', 16, 'muted')} 150 pontos para quem confirmar até 31/01</div>
          <div class="row">${icon('lock', 16, 'muted')} Conteúdo semanal exclusivo na plataforma a partir de jan/27</div>
          <div class="row">${icon('calendar', 16, 'muted')} Convites de eventos só para cadastro atualizado</div>
          <div class="divider"></div><p class="muted">O e-mail semanal continua saindo pelo RD Station durante a transição, com chamada para a plataforma.</p></div></div>
      </div>
      <div class="card" style="margin-top:18px"><div class="card-h"><h3>${icon('map', 17)} Recadastro por estado</h3></div><div class="card-b bars bars-2col" style="display:grid;grid-template-columns:1fr 1fr;column-gap:30px">${Object.keys(VC.UF).slice(0, 12).map((u, i) => { const pct = [43, 31, 41, 29, 33, 12, 30, 9, 11, 14, 10, 28][i]; return `<div class="bar-row" data-go="/admin/nutricionistas?uf=${u}&st=pendente"><span>${VC.UF[u].n}</span><div class="progress"><i style="width:${pct}%"></i></div><b>${pct}%</b></div>`; }).join('')}</div></div>
    </div>`;
  });

  // ------------------------------------------------------------ conteúdos
  route('/admin/conteudos', Object.assign({ title: 'Conteúdos' }, A), () => {
    on('new-content', () => modal(modalH('Novo conteúdo', 'Publique na plataforma e, se quiser, dispare também por e-mail via RD Station.') + `<div class="modal-b stack">
      <div class="field"><label>Título</label><input class="input" id="nc-title" placeholder="Ex.: Kefir e microbiota: o que recomendar"></div>
      <div class="grid2"><div class="field"><label>Categoria</label><select class="select" id="nc-cat"><option>Ciência</option><option>Receitas</option><option>Material para pacientes</option><option>Produtos</option></select></div><div class="field"><label>Publicação</label><select class="select"><option>Agora</option><option>Agendar para segunda 8h</option></select></div></div>
      <div class="field"><label>Para quem</label><div class="chips"><span class="chip on">Todas</span><span class="chip">Por especialidade</span><span class="chip">Por estado</span></div></div>
      <label class="check"><input type="checkbox" checked> Exclusivo da plataforma (exige login)</label>
      <label class="check"><input type="checkbox" checked> Enviar chamada por e-mail via RD Station</label>
      <label class="check"><input type="checkbox" id="nc-pts" checked> Vale pontos (10) ao marcar como lido</label></div>
      <div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Cancelar</button><button class="btn btn-primary" data-act="nc-ok">Publicar</button></div>`, { wide: true }));
    on('nc-ok', () => { const t = document.getElementById('nc-title'); if (!t.value.trim()) { t.classList.add('err'); return; } S().contents.unshift({ id: 'c' + Date.now(), cat: document.getElementById('nc-cat').value, title: t.value.trim(), min: 5, week: 'Semana 49', tone: 'leaf', exclusive: true, pts: document.getElementById('nc-pts').checked ? 10 : 0, summary: 'Conteúdo publicado agora pelo painel.' }); App.notify({ icon: 'book', tone: 'teal', title: 'Novo conteúdo publicado', text: t.value.trim(), go: '/app/conteudos' }); save(); closeModal(); render(); toast('Publicado. Já aparece para as nutricionistas e a notificação foi enviada.', 'send'); });
    return `<div class="page">${pageH('Conteúdos', 'O conteúdo semanal passa a morar na plataforma. O e-mail vira chamada para o login.', '<button class="btn btn-primary" data-act="new-content" data-tour="new-content">' + icon('plus', 16) + ' Novo conteúdo</button>')}
      <div class="card"><div class="table-wrap"><table class="t"><thead><tr><th>Conteúdo</th><th>Categoria</th><th>Semana</th><th>Acesso</th><th>Leituras</th><th>Status</th></tr></thead><tbody>
      ${S().contents.map((c, i) => `<tr><td><div class="row"><div class="thumb ${c.tone}" style="width:40px;height:40px;border-radius:10px">${icon('book', 16)}</div><b style="font-size:13.5px">${esc(c.title)}</b></div></td><td>${c.cat}</td><td>${c.week}</td><td>${c.exclusive ? '<span class="tag">' + icon('lock', 12) + ' Exclusivo</span>' : '<span class="tag teal">Aberto</span>'}</td><td>${c.week === 'Semana 49' ? '—' : fmt(3200 - i * 290)}</td><td>${c.week === 'Semana 49' ? '<span class="tag sun">Recém-publicado</span>' : '<span class="tag leaf">Publicado</span>'}</td></tr>`).join('')}
      </tbody></table></div></div></div>`;
  });

  // Lógica de seleção para envio (usada pela tela e pelas jornadas guiadas)
  const seedCandidates = () => VC.nutris.filter((n) => n.igLinked && n.engagement >= 4 && n.specialties.some((x) => x === 'Esportiva' || x === 'Funcional'))
    .map((n) => Object.assign({}, n, { fit: Math.min(99, Math.round(n.engagement * 9 + Math.log10(n.followers) * 6 + (n.partner ? 8 : 0))) }))
    .sort((a, b) => b.fit - a.fit);
  const SEED_ORDER = ['aguardando endereço', 'endereço confirmado', 'enviado', 'entregue', 'publicou'];
  App.seedConfirm = (c, pick) => {
    const cands = seedCandidates();
    if (!pick) pick = new Set(cands.slice(0, 30).map((n) => n.id));
    c.recipients = cands.filter((n) => pick.has(n.id)).map((n) => ({ id: n.id, name: n.name, city: n.city + '/' + n.uf, ig: n.ig, followers: n.followers, st: 'aguardando endereço' }));
    c.recipients.unshift({ id: 0, name: S().me.name, city: S().me.city + '/' + S().me.uf, ig: S().me.ig, followers: 8400, st: 'aguardando endereço', me: true });
    c.status = 'aguardando confirmação';
    c.funnel = { selecionadas: c.recipients.length * 4, confirmaram: 0, enviados: 0, entregues: 0, postaram: 0 }; // amostra x escala
    App.notify({ icon: 'package', tone: 'leaf', title: 'Você foi selecionada para um lançamento!', text: 'Confirme seu endereço para receber o Iogurte Grego Proteico', go: '/app' });
    save();
  };
  App.seedAdvance = (c) => {
    c.recipients.forEach((r, i) => { const cur = SEED_ORDER.indexOf(r.st); if (cur < SEED_ORDER.length - 1 && (i % 5 !== 4 || cur < 2)) r.st = SEED_ORDER[cur + 1]; });
    const cnt = (st) => c.recipients.filter((r) => SEED_ORDER.indexOf(r.st) >= SEED_ORDER.indexOf(st)).length * 4;
    c.funnel = { selecionadas: c.recipients.length * 4, confirmaram: cnt('endereço confirmado'), enviados: cnt('enviado'), entregues: cnt('entregue'), postaram: cnt('publicou') };
    if (c.funnel.postaram) c.status = 'em andamento';
    save();
  };

  // ------------------------------------------------------------ envios de produto (seeding)
  route('/admin/envios', Object.assign({ title: 'Envio de produtos' }, A), () => `<div class="page">${pageH('Envio de produtos ' + App.phase(2), 'Escolha quem recebe cada lançamento com base em região, especialidade e desempenho no Instagram, e acompanhe até a publicação.')}
    ${banner(2, 'Depende do Instagram conectado pelas nutricionistas para medir o retorno.')}
    <div class="stack">${S().seeding.map((s) => `<div class="card card-pad" style="cursor:pointer" data-go="/admin/envios/${s.id}" ${s.id === 's1' ? 'data-tour="seed-card"' : ''}>
      <div class="row-between" style="flex-wrap:wrap"><div class="row" style="gap:14px"><div class="thumb ${s.status === 'concluída' ? 'teal' : 'sun'}" style="width:54px;height:54px">${icon('package', 24)}</div><div><h3 style="font-size:17px">${esc(s.title)}</h3><div class="small muted">${esc(s.product)} · ${s.date} · ${esc(s.criteria)}</div></div></div>
      <span class="tag ${s.status === 'concluída' ? 'leaf' : 'sun'}">${s.status}</span></div>
      <div class="funnel" style="margin-top:14px">${Object.entries(s.funnel).map(([l, v]) => `<div class="f"><span>${l}</span><b>${v}</b></div>`).join('')}</div></div>`).join('')}</div></div>`);

  route('/admin/envios/:id', Object.assign({ title: 'Campanha de envio' }, A), (p) => {
    const c = S().seeding.find((s) => s.id === p.id) || S().seeding[0];
    const candidates = seedCandidates();
    if (!App.seedPick || App.seedPick.c !== c.id) App.seedPick = { c: c.id, ids: new Set(candidates.slice(0, 30).map((n) => n.id)) };
    const pick = App.seedPick.ids;
    on('sp', (el) => { const id = +el.dataset.id; if (pick.has(id)) pick.delete(id); else pick.add(id); render(); });
    on('sp-confirm', () => { App.seedConfirm(c, pick); render(); toast(c.funnel.selecionadas + ' nutricionistas notificadas para confirmar endereço', 'send'); });
    on('sp-advance', () => { App.seedAdvance(c); render(); toast('Status atualizado (simulação da logística)', 'truck'); });
    const rec = Array.isArray(c.recipients) ? c.recipients : VC.nutris.filter((n) => n.specialties.includes('Esportiva') && n.followers > 5000).slice(0, 15).map((n, i) => ({ name: n.name, city: n.city + '/' + n.uf, ig: n.ig, followers: n.followers, st: i % 6 === 5 ? 'entregue' : 'publicou' }));
    const stTag = (s) => ({ 'aguardando endereço': 'sun', 'endereço confirmado': 'teal', enviado: 'teal', entregue: 'leaf', publicou: 'violet' }[s] || '');
    return `<div class="page">${pageH(esc(c.title), esc(c.product) + ' · ' + c.date, !Array.isArray(c.recipients) || c.status === 'em seleção' || c.status === 'concluída' ? '' : '<button class="btn btn-ghost" data-act="sp-advance">' + icon('truck', 15) + ' Simular avanço da logística</button>', '<a data-go="/admin/envios">Envio de produtos</a>' + icon('right', 12))}
      <div class="card card-pad" style="margin-bottom:18px"><div class="funnel">${Object.entries(c.funnel).map(([l, v]) => `<div class="f"><span>${l}</span><b>${v}</b></div>`).join('')}</div></div>
      ${c.status === 'em seleção' ? `
        <div class="card" data-tour="seed-pick"><div class="card-h"><div><h3>${icon('sparkles', 17)} Seleção sugerida · ${pick.size} de ${candidates.length} candidatas</h3><div class="small muted" style="margin-top:4px">Critérios: ${esc(c.criteria)}. Ordenadas por aderência (engajamento, alcance e histórico).</div></div><button class="btn btn-primary" data-act="sp-confirm" ${pick.size ? '' : 'disabled'}>${icon('send', 15)} Confirmar e pedir endereços</button></div>
        <div class="table-wrap"><table class="t"><thead><tr><th></th><th>Nutricionista</th><th>Instagram</th><th>Aderência</th></tr></thead><tbody>
        ${candidates.slice(0, 40).map((n) => `<tr class="${pick.has(n.id) ? 'sel' : ''}"><td><input type="checkbox" ${pick.has(n.id) ? 'checked' : ''} data-change="sp" data-id="${n.id}"></td><td><div class="who">${avatar(n.name, 'sm')}<div><b>${esc(n.name)}${n.partner ? ' <span style="color:var(--violet)">★</span>' : ''}</b><span>${esc(n.city)}/${n.uf} · ${n.specialties.join(', ')}</span></div></div></td><td>${igCell(n)}</td><td style="min-width:140px"><div class="row"><div class="progress" style="flex:1"><i style="width:${n.fit}%"></i></div><b class="small">${n.fit}</b></div></td></tr>`).join('')}
        </tbody></table></div></div>` : `
        <div class="card"><div class="card-h"><h3>${icon('users', 17)} Destinatárias</h3><span class="small muted">amostra</span></div><div class="table-wrap"><table class="t"><thead><tr><th>Nutricionista</th><th>Instagram</th><th>Status</th></tr></thead><tbody>
        ${rec.map((r) => `<tr><td><div class="who">${avatar(r.name, 'sm')}<div><b>${esc(r.name)}${r.me ? ' <span class="tag teal">persona da demo</span>' : ''}</b><span>${esc(r.city)}</span></div></div></td><td><b style="font-size:13px">${esc(r.ig || '—')}</b><div class="small muted">${k(r.followers)} seguidores</div></td><td><span class="tag ${stTag(r.st)}">${r.st}</span></td></tr>`).join('')}
        </tbody></table></div></div>`}
    </div>`;
  });

  // ------------------------------------------------------------ eventos
  route('/admin/eventos', Object.assign({ title: 'Eventos regionais' }, A), () => `<div class="page">${pageH('Eventos regionais ' + App.phase(2), 'Convide nutricionistas por região, acompanhe confirmações e presença.', '<button class="btn btn-primary" data-go="/admin/nutricionistas">' + icon('plus', 16) + ' Novo evento a partir do mapa</button>')}
    ${banner(2, 'O convite por região já funciona na Fase 1 via exportação e RD Station. A gestão completa de eventos (RSVP e check-in) entra na Fase 2.')}
    <div class="card" data-tour="events"><div class="table-wrap"><table class="t"><thead><tr><th>Evento</th><th>Local</th><th>Data</th><th>Convidadas</th><th>Confirmadas</th><th>Status</th></tr></thead><tbody>
    ${S().events.map((e) => `<tr><td><b>${esc(e.title)}</b></td><td>${esc(e.city)}${e.uf !== '—' ? '/' + e.uf : ''}<div class="small muted">${esc(e.place)}</div></td><td>${e.date.split('-').reverse().join('/')} · ${e.time}</td><td>${fmt(e.invited)}</td><td><div class="row"><div class="progress" style="width:80px"><i style="width:${Math.min(100, e.confirmed / e.capacity * 100)}%"></i></div><span class="small">${fmt(e.confirmed)}/${fmt(e.capacity)}</span></div></td><td><span class="tag ${e.status === 'rascunho' ? '' : 'leaf'}">${e.status}</span></td></tr>`).join('')}
    </tbody></table></div></div></div>`);

  // ------------------------------------------------------------ instagram
  route('/admin/instagram', Object.assign({ title: 'Instagram' }, A), () => `<div class="page">${pageH('Instagram das nutricionistas ' + App.phase(2), 'Publicações com #EspaçoNutri e @verdecampo de quem conectou a conta, com análise de comentários.')}
    ${banner(2, 'A Meta só libera métricas de contas profissionais que autorizam a conexão. Por isso o monitoramento é opt-in, com incentivo em pontos.')}
    <div class="kpis">${kpi('Contas conectadas', '3.148', 'de 18,7 mil com @ informado', 'link')}${kpi('Posts com a marca (30 dias)', '412', '+96 com #EspaçoNutriVerão', 'instagram')}${kpi('Visualizações', '1,9 mi', 'alcance orgânico estimado', 'eye')}${kpi('Comentários positivos', '73%', '21% neutros · 6% negativos', 'heart')}</div>
    <div class="cols">
      <div class="card"><div class="card-h"><h3>${icon('instagram', 17)} Publicações recentes</h3><div class="chips"><span class="chip on">Todas</span><span class="chip">#EspaçoNutriVerão</span><span class="chip">@verdecampo</span></div></div><div class="card-b"><div class="ig-grid">
        ${VC.IG_POSTS.map((p) => `<div class="card ig-card" style="overflow:hidden"><div class="thumb ${p.tone}">${icon(p.type === 'Reels' ? 'play' : 'instagram', 30)}<span class="tag" style="position:absolute;top:8px;left:8px;background:rgba(0,0,0,.35);color:#fff;z-index:1">${p.type}</span></div><div style="padding:10px 12px" class="stack-sm"><b style="font-size:13px">${esc(p.handle)}</b><span class="small muted">${p.tag}</span><div class="row-between small"><span>${icon('eye', 12)} ${k(p.views)}</span><span>${icon('heart', 12)} ${k(p.likes)}</span><span>${icon('message', 12)} ${p.comments}</span></div>${p.comments ? `<div class="sent"><i style="width:${p.sentiment[0]}%"></i><i style="width:${p.sentiment[1]}%"></i><i style="width:${p.sentiment[2]}%"></i></div>` : '<span class="small muted">Stories: sem comentários públicos</span>'}</div></div>`).join('')}
      </div></div></div>
      <div class="stack">
        <div class="card"><div class="card-h"><h3>Sobre o que comentam ${App.phase(3)}</h3></div><div class="card-b bars">${[['Sabor', 34], ['Sem lactose', 26], ['Onde comprar', 18], ['Receita', 14], ['Preço', 8]].map(([t, v]) => `<div class="bar-row" style="grid-template-columns:100px 1fr 40px"><span>${t}</span><div class="progress teal"><i style="width:${v / 34 * 100}%"></i></div><b>${v}%</b></div>`).join('')}<p class="small muted" style="margin-top:8px">Classificação automática por IA (sentimento e assunto).</p></div></div>
        <div class="card"><div class="card-h"><h3>Mais engajadas no mês</h3></div><div class="card-b">${VC.nutris.filter((n) => n.igLinked).sort((a, b) => b.engagement * Math.log(b.followers) - a.engagement * Math.log(a.followers)).slice(0, 5).map((n, i) => `<div class="rank-row"><span class="pos">${i + 1}</span><div class="who">${avatar(n.name, 'sm')}<div><b style="font-size:13px">${esc(n.ig)}</b><span>${esc(n.city)}/${n.uf}</span></div></div><span class="small strong">${String(n.engagement).replace('.', ',')}%</span></div>`).join('')}</div></div>
      </div>
    </div></div>`);

  // ------------------------------------------------------------ gamificação
  route('/admin/gamificacao', Object.assign({ title: 'Desafios e prêmios' }, A), () => {
    on('new-ch', () => modal(modalH('Novo desafio', 'Defina a regra, os pontos e o período.') + `<div class="modal-b stack"><div class="field"><label>Nome</label><input class="input" placeholder="Ex.: Café da manhã proteico"></div><div class="field"><label>Como a participante cumpre</label><div class="chips"><span class="chip on">Publicar com hashtag</span><span class="chip">Ler conteúdos</span><span class="chip">Concluir trilha</span><span class="chip">Ir a evento</span></div></div><div class="grid3"><div class="field"><label>Hashtag</label><input class="input" value="#EspaçoNutri"></div><div class="field"><label>Pontos</label><input class="input" value="300"></div><div class="field"><label>Termina em</label><input class="input" type="date" value="2027-02-28"></div></div></div><div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Cancelar</button><button class="btn btn-primary" data-act="ch-ok">Criar desafio</button></div>`, { wide: true }));
    on('ch-ok', () => { closeModal(); toast('Desafio criado e anunciado na plataforma', 'flame'); });
    return `<div class="page">${pageH('Desafios e prêmios ' + App.phase(2), 'Regras de pontuação, desafios ativos e catálogo de recompensas.', '<button class="btn btn-primary" data-act="new-ch">' + icon('plus', 16) + ' Novo desafio</button>')}
      ${banner(2, 'Entra após o recadastro, quando há base ativa para engajar.')}
      <div class="cols-2"><div class="card"><div class="card-h"><h3>${icon('flame', 17)} Desafios</h3></div><div class="table-wrap"><table class="t"><thead><tr><th>Desafio</th><th>Participantes</th><th>Concluíram</th><th>Pontos</th></tr></thead><tbody>${VC.CHALLENGES.map((c, i) => `<tr><td><b>${c.title}</b><div class="small muted">${c.ends === 'contínuo' ? 'contínuo' : 'até ' + c.ends}</div></td><td>${fmt(c.participants)}</td><td>${fmt(Math.round(c.participants * [0.29, 0.71, 0.44][i]))}</td><td><span class="tag sun">${c.pts}</span></td></tr>`).join('')}</tbody></table></div></div>
      <div class="card"><div class="card-h"><h3>${icon('gift', 17)} Recompensas</h3></div><div class="table-wrap"><table class="t"><thead><tr><th>Item</th><th>Custo</th><th>Estoque</th><th>Resgates</th></tr></thead><tbody>${VC.REWARDS.map((r, i) => `<tr><td><b>${r.title}</b></td><td>${fmt(r.cost)} pts</td><td>${r.stock}</td><td>${[86, 4, 22, 17][i] + S().redeemed.filter((x) => x === r.id).length}</td></tr>`).join('')}</tbody></table></div></div></div></div>`;
  });

  // ------------------------------------------------------------ relatórios
  route('/admin/relatorios', Object.assign({ title: 'Relatórios' }, A), () => {
    on('print', () => window.print());
    return `<div class="page">${pageH('Relatórios', 'Números consolidados para acompanhar o programa e apresentar à diretoria.', '<button class="btn btn-ghost">' + icon('calendar', 15) + ' Últimos 90 dias</button><button class="btn btn-primary" data-act="print">' + icon('download', 15) + ' Exportar PDF</button>')}
      <div class="kpis">${kpi('Cadastros atualizados', '6.912', '26% da base', 'refresh')}${kpi('Novas nutricionistas', '1.184', 'fora do RD Station', 'users')}${kpi('Taxa de leitura', '38%', 'vs. 14% de abertura no e-mail', 'book')}${kpi('Custo por contato ativo', 'R$ 1,90', 'estimativa', 'chart')}</div>
      <div class="cols-2">
        <div class="card"><div class="card-h"><h3>Cadastros por semana</h3></div><div class="card-b">${bars([['S1', 820], ['S2', 1320], ['S3', 1240], ['S4', 1130], ['S5', 1198], ['S6', 1204]], { values: true })}</div></div>
        <div class="card"><div class="card-h"><h3>Nutricionistas ativas por mês</h3></div><div class="card-b">${line([['Set', 0], ['Out', 0], ['Nov', 1250], ['Dez', 4870], ['Jan', 7900], ['Fev', 9600]], 'var(--teal)')}<p class="small muted">Jan e fev: projeção.</p></div></div>
        <div class="card"><div class="card-h"><h3>Conteúdos mais lidos</h3></div><div class="card-b">${S().contents.slice(0, 5).map((c, i) => `<div class="rank-row"><span class="pos">${i + 1}</span><b style="font-size:13px">${esc(c.title)}</b><span class="small strong">${fmt(3200 - i * 290)}</span></div>`).join('')}</div></div>
        <div class="card"><div class="card-h"><h3>Especialidades na base</h3></div><div class="card-b bars">${VC.SPECIALTIES.map((s) => { const v = estimate(VC.nutris.filter((n) => n.specialties.includes(s))); return [s, v]; }).sort((a, b) => b[1] - a[1]).map(([s, v], i, arr) => `<div class="bar-row" data-go="/admin/nutricionistas?esp=${encodeURIComponent(s)}"><span>${s}</span><div class="progress teal"><i style="width:${v / arr[0][1] * 100}%"></i></div><b>${k(v)}</b></div>`).join('')}</div></div>
      </div></div>`;
  });

  // ------------------------------------------------------------ integrações e LGPD
  route('/admin/integracoes', Object.assign({ title: 'Integrações e LGPD' }, A), () => {
    on('sync', () => { S().rdLog.unshift({ at: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }), type: 'sync', who: 'Sincronização manual', what: '312 contatos atualizados', tags: [] }); save(); render(); toast('Sincronização concluída', 'refresh'); });
    const log = S().rdLog.concat([{ at: '10:42', who: 'Dra. Camila Rocha', what: 'Lead atualizado (recadastro) · 9 campos', tags: ['espaco-nutri', 'ba', 'materno-infantil'] }, { at: '10:37', who: 'Dra. Paula Freitas', what: 'Novo lead criado · 10 campos', tags: ['espaco-nutri', 'pr', 'esportiva'] }, { at: '10:30', who: 'Sincronização automática', what: '1.204 contatos atualizados', tags: [] }]).slice(0, 7);
    return `<div class="page">${pageH('Integrações e LGPD', 'Como a plataforma conversa com as ferramentas da Verde Campo e protege os dados.')}
      <div class="cols">
        <div class="stack">
          <div class="card" data-tour="rd"><div class="card-h"><h3>${icon('plug', 17)} RD Station Marketing</h3><div class="row"><span class="tag leaf">${icon('checkCircle', 12)} Conectado</span><button class="btn btn-soft btn-sm" data-act="sync">${icon('refresh', 14)} Sincronizar agora</button></div></div>
            <div class="card-b stack">
              <p class="small muted">Todo cadastro ou atualização na plataforma cria ou atualiza o contato no RD em tempo real. Segmentações e e-mails continuam no RD, como hoje.</p>
              <div class="table-wrap"><table class="t"><thead><tr><th>Campo na plataforma</th><th></th><th>Campo no RD Station</th></tr></thead><tbody>${[['Nome, e-mail, celular', 'name, email, mobile_phone'], ['CRN', 'cf_crn'], ['Cidade / UF', 'city, state'], ['Especialidades', 'cf_especialidades + tags'], ['Instagram', 'cf_instagram'], ['Pontos e nível', 'cf_pontos, cf_nivel'], ['Consentimentos LGPD', 'legal_bases']].map(([a, b]) => `<tr><td>${a}</td><td>${icon('arrow', 14, 'muted')}</td><td><code>${b}</code></td></tr>`).join('')}</tbody></table></div>
              <div><b class="small">Últimos eventos</b><div class="sync-log" style="margin-top:8px">${log.map((l) => `<div><span class="ok">✓</span> ${l.at} · ${esc(l.who)} · ${esc(l.what)}${l.tags.length ? ' · tags: ' + l.tags.map(esc).join(', ') : ''}</div>`).join('')}</div></div>
            </div></div>
          <div class="card"><div class="card-h"><h3>${icon('instagram', 17)} Meta (Instagram Graph API) ${App.phase(2)}</h3><span class="tag sun">Aprovação do app pendente</span></div><div class="card-b small muted">Conexão por consentimento de cada nutricionista (OAuth). A aprovação do app na Meta leva de 2 a 4 semanas e deve começar junto com a Fase 1.</div></div>
        </div>
        <div class="stack">
          <div class="card"><div class="card-h"><h3>${icon('shield', 17)} LGPD</h3></div><div class="card-b stack-sm small">
            <div class="row-between"><span>Termos de uso e privacidade</span><span class="tag leaf">v1.0 vigente</span></div>
            <div class="row-between"><span>Aceite registrado</span><b>100% dos cadastros</b></div>
            <div class="row-between"><span>Aceitam e-mail</span><b>91%</b></div>
            <div class="row-between"><span>Aceitam WhatsApp</span><b>46%</b></div>
            <div class="row-between"><span>Aceitam envios e ações</span><b>78%</b></div>
            <div class="divider"></div>
            <div class="row-between"><span>Solicitações de titulares (30 dias)</span><b>3</b></div>
            <p class="muted">Base legal, finalidades e textos dos termos precisam ser validados pelo jurídico da Verde Campo antes do lançamento.</p>
          </div></div>
          <div class="card"><div class="card-h"><h3>Acessos ao painel</h3></div><div class="card-b stack-sm small">${[['Marcel H.', 'Administrador · Verde Campo'], ['Equipe de trade', 'Eventos e envios · Verde Campo'], ['TrendsOn', 'Operação e suporte']].map(([a, b]) => `<div class="row">${avatar(a, 'sm')}<div><b>${a}</b><div class="muted">${b}</div></div></div>`).join('')}</div></div>
        </div>
      </div></div>`;
  });
})();

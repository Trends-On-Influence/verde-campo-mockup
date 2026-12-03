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
        <div><b>Histórico</b><div class="stack-sm small" style="margin-top:10px">${n.status === 'pendente' ? '<div class="muted">Convite de recadastro enviado em 11/01 · não aberto</div>' : `<div class="row">${icon('check', 14, 'muted')} Recadastro concluído em 14/01</div><div class="row">${icon('book', 14, 'muted')} ${Math.max(1, Math.round(n.points / 200))} conteúdos lidos</div>${n.partner ? '<div class="row">' + icon('package', 14, 'muted') + ' Recebeu Whey Zero Lactose (jan/27) · publicou 2 posts</div>' : ''}`}<div class="row">${icon('plug', 14, 'muted')} Contato sincronizado no RD Station</div></div></div>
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
    const opView = q.view === 'op'; const evUf = new Set(S().events.filter((e) => e.status !== 'rascunho').map((e) => e.uf));
    const actUf = {}; const oppUf = {}; Object.keys(VC.UF).forEach((u) => { const wave = ['SP', 'RJ'].includes(u) ? 0.24 : ['MG', 'ES', 'PR', 'SC', 'RS'].includes(u) ? 0.14 : 0; const a = Math.min(0.8, 0.08 + ((u.charCodeAt(0) * 7 + u.charCodeAt(1) * 13) % 19) / 100 + wave); actUf[u] = a; oppUf[u] = Math.round(perUf[u] * (1 - a) * (evUf.has(u) ? 0.6 : 1)); });
    const maxOpp = Math.max(1, ...Object.values(oppUf));
    const shadeOp = (v) => { const t = v / maxOpp; if (!v) return ['#f6f1ef', '#b5a39e']; if (t > .6) return ['#b03e36', '#fff']; if (t > .3) return ['#cf4f47', '#fff']; if (t > .12) return ['#ee8a73', '#fff']; return ['#fbd9cf', '#7a2a24']; };
    const topOpp = Object.keys(oppUf).sort((x, y) => oppUf[y] - oppUf[x]).slice(0, 3);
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
        <div class="card" data-tour="map"><div class="card-h"><h3>${icon('map', 17)} ${opView ? 'Mapa de oportunidade' : 'Mapa da base'}</h3><div class="seg-mini"><button class="${opView ? '' : 'on'}" data-go="/admin/nutricionistas${qs(Object.assign({}, q, { view: '' }))}">Quantidade</button><button class="${opView ? 'on' : ''}" data-go="/admin/nutricionistas${qs(Object.assign({}, q, { view: 'op' }))}" data-tour="op-toggle">Oportunidade</button></div></div>
          <div class="card-b">
            <div class="tilemap">${Array.from({ length: 8 * 7 }).map((_, i) => { const r = Math.floor(i / 7); const c = i % 7; const uf = Object.keys(VC.GRID).find((u) => VC.GRID[u][0] === r && VC.GRID[u][1] === c); if (!uf) return '<div></div>'; const [bg, fg] = opView ? shadeOp(oppUf[uf]) : shade(perUf[uf]); return `<button class="tile ${q.uf === uf ? 'on' : ''}" style="background:${bg};color:${fg}" data-act="tile" data-uf="${uf}" title="${VC.UF[uf].n}: ≈ ${fmt(perUf[uf])} nutris, ${Math.round(actUf[uf] * 100)}% ativas${evUf.has(uf) ? ', com evento' : ', sem evento'}">${uf}<small>${opView ? Math.round(actUf[uf] * 100) + '%' : k(perUf[uf])}</small></button>`; }).join('')}</div>
            ${opView ? `<div class="legend">menor <i style="background:#fbd9cf"></i><i style="background:#ee8a73"></i><i style="background:#cf4f47"></i><i style="background:#b03e36"></i> maior oportunidade</div>
            <p class="small muted" style="margin-top:8px;text-align:center">Oportunidade = muitas nutricionistas, pouca ativação (recadastro ou Instagram) e nenhum evento recente. O número no estado é a % ativa.</p>
            <div class="stack-sm" style="margin-top:12px">${topOpp.map((u, i) => `<div class="op-row" data-act="tile" data-uf="${u}"><span class="pos">${i + 1}</span><div style="flex:1"><b>${VC.UF[u].n}</b><div class="small muted">≈ ${fmt(perUf[u])} nutris · ${Math.round(actUf[u] * 100)}% ativas · ${evUf.has(u) ? 'tem evento' : 'sem evento'}</div></div><span class="small strong" style="color:var(--coral)">${k(oppUf[u])} a ativar</span></div>`).join('')}</div>` : `<div class="legend">menos <i style="background:#cfe8e4"></i><i style="background:#8cc7bf"></i><i style="background:#2f8f86"></i><i style="background:#00615c"></i><i style="background:#00413d"></i> mais</div>`}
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
        <div class="grid2"><div class="field"><label>Cidade</label><input class="input" id="iv-city" value="${esc(q.city || (draft ? draft.city : ''))}"></div><div class="field"><label>Data</label><input class="input" id="iv-date" type="date" value="${draft ? draft.date : '2027-03-25'}"></div></div>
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
          ${[['1', 'SP, RJ', '10.370', '4.410 (43%)', 'Enviada 11/01', ''], ['2', 'MG, ES, Sul', '8.050', '2.502 (31%)', 'Enviada 25/01', ''], ['3', 'Nordeste', '4.390', '—', 'Agendada 01/03', 'sun'], ['4', 'Centro-Oeste e Norte', '3.770', '—', 'Rascunho', '']].map(([w, r, c, d, s, t]) => `<tr><td><b>Onda ${w}</b></td><td>${r}</td><td>${c}</td><td>${d}</td><td><span class="tag ${t || (s.startsWith('Enviada') ? 'leaf' : '')}">${s}</span></td><td>${s === 'Rascunho' ? '<button class="btn btn-soft btn-sm" data-act="wave" data-w="' + w + '">Agendar</button>' : ''}</td></tr>`).join('')}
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
    on('seg', () => { const e = document.getElementById('seg-esp').value; const u = document.getElementById('seg-uf').value; const n = estimate(VC.nutris.filter((x) => (!e || x.specialties.includes(e)) && (!u || x.uf === u))); document.getElementById('seg-count').textContent = '≈ ' + fmt(n) + ' nutricionistas recebem'; });
    on('new-content', () => modal(modalH('Novo conteúdo', 'Publique na plataforma e, se quiser, dispare também por e-mail via RD Station.') + `<div class="modal-b stack">
      <div class="field"><label>Título</label><input class="input" id="nc-title" placeholder="Ex.: Kefir e microbiota: o que recomendar"></div>
      <div class="grid2"><div class="field"><label>Categoria</label><select class="select" id="nc-cat"><option>Ciência</option><option>Receitas</option><option>Material para pacientes</option><option>Produtos</option></select></div><div class="field"><label>Publicação</label><select class="select"><option>Agora</option><option>Agendar para segunda 8h</option></select></div></div>
      <div class="field"><label>Para quem</label><div class="grid2"><select class="select" id="seg-esp" data-change="seg"><option value="">Todas as especialidades</option>${VC.SPECIALTIES.map((e) => '<option>' + e + '</option>').join('')}</select><select class="select" id="seg-uf" data-change="seg"><option value="">Todos os estados</option>${Object.keys(VC.UF).sort().map((u) => '<option value="' + u + '">' + VC.UF[u].n + '</option>').join('')}</select></div><div class="small" style="margin-top:6px;color:var(--teal);font-weight:700" id="seg-count">≈ ${fmt(estimate(VC.nutris))} nutricionistas recebem</div></div>
      <label class="check"><input type="checkbox" checked> Exclusivo da plataforma (exige login)</label>
      <label class="check"><input type="checkbox" checked> Enviar chamada por e-mail via RD Station</label>
      <label class="check"><input type="checkbox" id="nc-pts" checked> Vale pontos (10) ao marcar como lido</label></div>
      <div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Cancelar</button><button class="btn btn-primary" data-act="nc-ok">Publicar</button></div>`, { wide: true }));
    on('nc-ok', () => { const t = document.getElementById('nc-title'); if (!t.value.trim()) { t.classList.add('err'); return; } S().contents.unshift({ id: 'c' + Date.now(), cat: document.getElementById('nc-cat').value, title: t.value.trim(), min: 5, week: 'Semana 8', tone: 'leaf', exclusive: true, pts: document.getElementById('nc-pts').checked ? 10 : 0, summary: 'Conteúdo publicado agora pelo painel.' }); App.notify({ icon: 'book', tone: 'teal', title: 'Novo conteúdo publicado', text: t.value.trim(), go: '/app/conteudos' }); save(); closeModal(); render(); toast('Publicado. Já aparece para as nutricionistas e a notificação foi enviada.', 'send'); });
    return `<div class="page">${pageH('Conteúdos', 'O conteúdo semanal passa a morar na plataforma. O e-mail vira chamada para o login.', '<button class="btn btn-primary" data-act="new-content" data-tour="new-content">' + icon('plus', 16) + ' Novo conteúdo</button>')}
      <div class="card"><div class="table-wrap"><table class="t"><thead><tr><th>Conteúdo</th><th>Categoria</th><th>Semana</th><th>Acesso</th><th>Leituras</th><th>Status</th></tr></thead><tbody>
      ${S().contents.map((c, i) => `<tr><td><div class="row"><div class="thumb ${c.tone}" style="width:40px;height:40px;border-radius:10px">${icon('book', 16)}</div><b style="font-size:13.5px">${esc(c.title)}</b></div></td><td>${c.cat}</td><td>${c.week}</td><td>${c.exclusive ? '<span class="tag">' + icon('lock', 12) + ' Exclusivo</span>' : '<span class="tag teal">Aberto</span>'}</td><td>${c.week === 'Semana 8' ? '—' : fmt(3200 - i * 290)}</td><td>${c.week === 'Semana 8' ? '<span class="tag sun">Recém-publicado</span>' : '<span class="tag leaf">Publicado</span>'}</td></tr>`).join('')}
      </tbody></table></div></div></div>`;
  });

  // Lógica de seleção para envio (usada pela tela e pelas jornadas guiadas)
  const DEF_CRIT = { esp: ['Esportiva', 'Funcional'], uf: '', minEng: 4, minFol: 0, partner: false, ig: 'linked' };
  const critText = (c) => [(c.esp.length ? c.esp.join(' ou ') : 'Todas as especialidades'), (c.uf ? (VC.UF[c.uf] ? VC.UF[c.uf].n : c.uf) : 'Brasil'), (c.ig === 'linked' ? 'Instagram conectado' : 'com @ informado'), 'engajamento ≥ ' + c.minEng + '%', c.minFol ? '≥ ' + k(c.minFol) + ' seguidores' : '', c.partner ? 'só parceiras' : ''].filter(Boolean).join(' · ');
  const seedCandidates = (cr) => { const c = cr || DEF_CRIT; return VC.nutris.filter((n) => (c.ig === 'linked' ? n.igLinked : !!n.ig) && n.engagement >= c.minEng && n.followers >= c.minFol && (!c.partner || n.partner) && (!c.uf || n.uf === c.uf) && (!c.esp.length || n.specialties.some((x) => c.esp.includes(x)))); };
  const seedRank = (list) => list
    .map((n) => Object.assign({}, n, { fit: Math.min(99, Math.round(n.engagement * 9 + Math.log10(n.followers) * 6 + (n.partner ? 8 : 0))) }))
    .sort((a, b) => b.fit - a.fit);
  App.critModal = (camp) => {
    const c = Object.assign({}, DEF_CRIT, camp ? camp.crit : {}); c.esp = c.esp.slice(); App.critDraft = c;
    const count = () => Math.round(seedCandidates(App.critDraft).length * VC.scale);
    App.on('cr-esp', (el) => { const e = App.critDraft.esp; const i = e.indexOf(el.dataset.v); if (i >= 0) e.splice(i, 1); else e.push(el.dataset.v); el.classList.toggle('on', i < 0); upd(); });
    App.on('cr-f', (el) => { const d = App.critDraft; if (el.name === 'partner') d.partner = el.checked; else if (el.name === 'uf' || el.name === 'ig') d[el.name] = el.value; else d[el.name] = +el.value || 0; upd(); });
    const upd = () => { const e = document.getElementById('cr-count'); if (e) e.textContent = '≈ ' + fmt(count()) + ' nutricionistas atendem aos critérios'; };
    App.on('cr-ok', () => {
      const d = App.critDraft;
      if (camp) { camp.crit = d; camp.criteria = critText(d); App.seedPick = null; save(); closeModal(); render(); toast('Critérios atualizados. A seleção sugerida foi recalculada', 'sparkles'); return; }
      const t = document.getElementById('cr-title'); if (!t.value.trim()) { t.classList.add('err'); return; }
      const id = 's' + Date.now(); S().seeding.unshift({ id, title: t.value.trim(), product: document.getElementById('cr-prod').value.trim() || 'Produto Verde Campo', date: 'Mar/2027', status: 'em seleção', crit: d, criteria: critText(d), funnel: { selecionadas: 0, confirmaram: 0, enviados: 0, entregues: 0, postaram: 0 }, recipients: [] });
      save(); closeModal(); go('/admin/envios/' + id); toast('Campanha criada. Revise a seleção sugerida', 'package');
    });
    modal(modalH(camp ? 'Critérios da seleção' : 'Nova campanha de envio', 'Defina quem deve receber o produto. A lista sugerida é recalculada com estes critérios.') + `<div class="modal-b stack">
      ${camp ? '' : '<div class="grid2"><div class="field"><label>Nome da campanha</label><input class="input" id="cr-title" placeholder="Ex.: Lançamento Kefir Natural"></div><div class="field"><label>Produto</label><input class="input" id="cr-prod" placeholder="Ex.: Kefir Natural 170g"></div></div>'}
      <div class="field"><label>Especialidades</label><div class="chips">${VC.SPECIALTIES.map((e) => `<span class="chip ${c.esp.includes(e) ? 'on' : ''}" data-act="cr-esp" data-v="${e}">${e}</span>`).join('')}</div></div>
      <div class="grid3"><div class="field"><label>Região</label><select class="select" name="uf" data-change="cr-f"><option value="">Brasil inteiro</option>${Object.keys(VC.UF).sort().map((u) => `<option value="${u}" ${c.uf === u ? 'selected' : ''}>${VC.UF[u].n}</option>`).join('')}</select></div><div class="field"><label>Engajamento mínimo (%)</label><input class="input" type="number" name="minEng" value="${c.minEng}" data-change="cr-f" data-input="cr-f"></div><div class="field"><label>Seguidores mínimos</label><input class="input" type="number" name="minFol" value="${c.minFol}" step="1000" data-change="cr-f" data-input="cr-f"></div></div>
      <div class="field"><label>Instagram</label><select class="select" name="ig" data-change="cr-f"><option value="linked" ${c.ig === 'linked' ? 'selected' : ''}>Só contas conectadas (métricas reais via Meta)</option><option value="handle" ${c.ig === 'handle' ? 'selected' : ''}>Todas com @ informado (métricas públicas estimadas)</option></select></div>
      <label class="row small" style="gap:8px"><input type="checkbox" name="partner" data-change="cr-f" ${c.partner ? 'checked' : ''}> Só nutricionistas parceiras</label>
      <div class="notice leaf">${icon('users', 18)}<b id="cr-count">≈ ${fmt(count())} nutricionistas atendem aos critérios</b></div>
    </div><div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Cancelar</button><button class="btn btn-primary" data-act="cr-ok">${camp ? 'Aplicar critérios' : 'Criar campanha'}</button></div>`, { wide: true });
  };
  const SEED_ORDER = ['aguardando endereço', 'endereço confirmado', 'enviado', 'entregue', 'publicou'];
  App.seedConfirm = (c, pick) => {
    const cands = seedRank(seedCandidates(c.crit));
    if (!pick) pick = new Set(cands.slice(0, 30).map((n) => n.id));
    c.recipients = cands.filter((n) => pick.has(n.id)).map((n) => ({ id: n.id, name: n.name, city: n.city + '/' + n.uf, ig: n.ig, followers: n.followers, st: 'aguardando endereço' }));
    c.recipients.unshift({ id: 0, name: S().me.name, city: S().me.city + '/' + S().me.uf, ig: S().me.ig, followers: 8400, st: 'aguardando endereço', me: true });
    c.status = 'aguardando confirmação';
    c.funnel = { selecionadas: c.recipients.length, confirmaram: 0, enviados: 0, entregues: 0, postaram: 0 }; // amostra x escala
    App.notify({ icon: 'package', tone: 'leaf', title: 'Você foi selecionada para um lançamento!', text: 'Confirme seu endereço para receber: ' + c.product, go: '/app' });
    save();
  };
  App.seedAdvance = (c) => {
    c.recipients.forEach((r, i) => { const cur = SEED_ORDER.indexOf(r.st); if (cur < SEED_ORDER.length - 1 && (i % 5 !== 4 || cur < 2)) r.st = SEED_ORDER[cur + 1]; });
    const cnt = (st) => c.recipients.filter((r) => SEED_ORDER.indexOf(r.st) >= SEED_ORDER.indexOf(st)).length;
    c.funnel = { selecionadas: c.recipients.length, confirmaram: cnt('endereço confirmado'), enviados: cnt('enviado'), entregues: cnt('entregue'), postaram: cnt('publicou') };
    if (c.funnel.postaram) c.status = 'em andamento';
    save();
  };

  // ------------------------------------------------------------ envios de produto (seeding)
  route('/admin/envios', Object.assign({ title: 'Envio de produtos' }, A), () => (on('new-seed', () => App.critModal(null)), `<div class="page">${pageH('Envio de produtos ' + App.phase(2), 'Escolha quem recebe cada lançamento com base em região, especialidade e desempenho no Instagram, e acompanhe até a publicação.', '<button class="btn btn-primary" data-act="new-seed">' + icon('plus', 16) + ' Nova campanha</button>')}
    ${banner(2, 'Depende do Instagram conectado pelas nutricionistas para medir o retorno.')}
    <div class="stack">${S().seeding.map((s) => `<div class="card card-pad" style="cursor:pointer" data-go="/admin/envios/${s.id}" ${s.id === 's1' ? 'data-tour="seed-card"' : ''}>
      <div class="row-between" style="flex-wrap:wrap"><div class="row" style="gap:14px"><div class="thumb ${s.status === 'concluída' ? 'teal' : 'sun'}" style="width:54px;height:54px">${icon('package', 24)}</div><div><h3 style="font-size:17px">${esc(s.title)}</h3><div class="small muted">${esc(s.product)} · ${s.date} · ${esc(s.criteria)}</div></div></div>
      <span class="tag ${s.status === 'concluída' ? 'leaf' : 'sun'}">${s.status}</span></div>
      <div class="funnel" style="margin-top:14px">${Object.entries(s.funnel).map(([l, v]) => `<div class="f"><span>${l}</span><b>${v}</b></div>`).join('')}</div></div>`).join('')}</div></div>`));

  route('/admin/envios/:id', Object.assign({ title: 'Campanha de envio' }, A), (p) => {
    const c = S().seeding.find((s) => s.id === p.id) || S().seeding[0];
    const candidates = seedRank(seedCandidates(c.crit));
    if (!App.seedPick || App.seedPick.c !== c.id) App.seedPick = { c: c.id, ids: new Set(candidates.slice(0, 30).map((n) => n.id)) };
    const pick = App.seedPick.ids;
    on('sp', (el) => { const id = +el.dataset.id; if (pick.has(id)) pick.delete(id); else pick.add(id); render(); });
    on('sp-confirm', () => { App.seedConfirm(c, pick); render(); toast(c.funnel.selecionadas + ' nutricionistas notificadas para confirmar endereço', 'send'); });
    on('sp-crit', () => App.critModal(c));
    on('sp-advance', () => { App.seedAdvance(c); render(); toast('Status atualizado (simulação da logística)', 'truck'); });
    const rec = Array.isArray(c.recipients) ? c.recipients : VC.nutris.filter((n) => n.specialties.includes('Esportiva') && n.followers > 5000).slice(0, 15).map((n, i) => ({ name: n.name, city: n.city + '/' + n.uf, ig: n.ig, followers: n.followers, st: i % 6 === 5 ? 'entregue' : 'publicou' }));
    const stTag = (s) => ({ 'aguardando endereço': 'sun', 'endereço confirmado': 'teal', enviado: 'teal', entregue: 'leaf', publicou: 'violet' }[s] || '');
    return `<div class="page">${pageH(esc(c.title), esc(c.product) + ' · ' + c.date, !Array.isArray(c.recipients) || c.status === 'em seleção' || c.status === 'concluída' ? '' : '<button class="btn btn-ghost" data-act="sp-advance">' + icon('truck', 15) + ' Simular avanço da logística</button>', '<a data-go="/admin/envios">Envio de produtos</a>' + icon('right', 12))}
      <div class="card card-pad" style="margin-bottom:18px"><div class="funnel">${Object.entries(c.funnel).map(([l, v]) => `<div class="f"><span>${l}</span><b>${v}</b></div>`).join('')}</div></div>
      ${c.status === 'em seleção' ? `
        <div class="card" data-tour="seed-pick"><div class="card-h"><div><h3>${icon('sparkles', 17)} Seleção sugerida · ${pick.size} selecionadas de ≈ ${fmt(Math.round(candidates.length * VC.scale))} candidatas</h3><div class="small muted" style="margin-top:4px">Critérios: ${esc(c.criteria)}. Ordenadas por aderência (engajamento, alcance e histórico).</div></div><div class="row" style="gap:8px"><button class="btn btn-ghost" data-act="sp-crit">${icon('filter', 15)} Editar critérios</button><button class="btn btn-primary" data-act="sp-confirm" ${pick.size ? '' : 'disabled'}>${icon('send', 15)} Confirmar e pedir endereços</button></div></div>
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
  route('/admin/instagram', Object.assign({ title: 'Instagram' }, A), (p, q) => {
    const st = S(); const f = q.f || 'all';
    on('ig-fav', (el) => { const i = st.igFav.indexOf(el.dataset.h); if (i >= 0) st.igFav.splice(i, 1); else st.igFav.push(el.dataset.h); save(); render(); });
    on('ig-rights', (el) => modal(modalH('Solicitar direito de uso', 'A nutricionista recebe o pedido na plataforma e aceita com um clique.') + `<div class="modal-b stack"><div class="small muted">Post de <b>${esc(el.dataset.h)}</b></div><div class="field"><label>Período</label><div class="chips"><span class="chip on">30 dias</span><span class="chip">60 dias</span><span class="chip">90 dias</span></div></div><div class="field"><label>Onde a Verde Campo pode usar</label><div class="chips"><span class="chip on">Instagram da marca</span><span class="chip on">Anúncios (impulsionamento)</span><span class="chip">Site e e-commerce</span></div></div><div class="field"><label>Contrapartida</label><select class="select"><option>800 pontos na plataforma</option><option>Kit de produtos Verde Campo</option><option>Pagamento (valor a combinar)</option></select></div></div><div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Cancelar</button><button class="btn btn-primary" data-act="ig-rights-ok" data-h="${esc(el.dataset.h)}">Enviar pedido</button></div>`));
    on('ig-rights-ok', (el) => { if (!st.igRights.includes(el.dataset.h)) st.igRights.push(el.dataset.h); save(); closeModal(); render(); toast('Pedido de direito de uso enviado para ' + el.dataset.h, 'send'); });
    on('ig-boost', (el) => toast(st.igRights.includes(el.dataset.h) ? 'Post enviado para o gerenciador de anúncios da Meta' : 'Para impulsionar, solicite antes o direito de uso', st.igRights.includes(el.dataset.h) ? 'trend' : 'info'));
    const posts = VC.IG_POSTS.filter((x) => f === 'all' || (f === 'fav' ? st.igFav.includes(x.handle) : x.tag === f));
    const chip = (v, l) => `<span class="chip ${f === v ? 'on' : ''}" data-go="/admin/instagram${v === 'all' ? '' : '?f=' + encodeURIComponent(v)}">${l}</span>`;
    return `<div class="page">${pageH('Instagram das nutricionistas ' + App.phase(2), 'Publicações com #EspaçoNutri e @verdecampo de quem conectou a conta, com análise de comentários.')}
    ${banner(2, 'A Meta só libera métricas de contas profissionais que autorizam a conexão. Por isso o monitoramento é opt-in, com incentivo em pontos.')}
    <div class="kpis">${kpi('Contas conectadas', '3.148', 'de 18,7 mil com @ informado', 'link')}${kpi('Posts com a marca (30 dias)', '412', '+96 com #EspaçoNutriVerão', 'instagram')}${kpi('Visualizações', '1,9 mi', 'alcance orgânico estimado', 'eye')}${kpi('Comentários positivos', '73%', '21% neutros · 6% negativos', 'heart')}</div>
    <div class="cols">
      <div class="card"><div class="card-h"><h3>${icon('instagram', 17)} Publicações recentes</h3><div class="chips">${chip('all', 'Todas')}${chip('#EspaçoNutriVerão', '#EspaçoNutriVerão')}${chip('@verdecampo', '@verdecampo')}${chip('fav', icon('star', 12) + ' Favoritos (' + st.igFav.length + ')')}</div></div><div class="card-b"><div class="ig-grid">
        ${posts.length ? '' : '<div class="empty small">Nenhum post nesta seleção.</div>'}${posts.map((p) => `<div class="card ig-card" style="overflow:hidden"><div class="thumb ${p.tone}">${icon(p.type === 'Reels' ? 'play' : 'instagram', 30)}<span class="tag" style="position:absolute;top:8px;left:8px;background:rgba(0,0,0,.35);color:#fff;z-index:1">${p.type}</span></div><div style="padding:10px 12px" class="stack-sm"><b style="font-size:13px">${esc(p.handle)}</b><span class="small muted">${p.tag}</span><div class="row-between small"><span>${icon('eye', 12)} ${k(p.views)}</span><span>${icon('heart', 12)} ${k(p.likes)}</span><span>${icon('message', 12)} ${p.comments}</span></div>${p.comments ? `<div class="sent"><i style="width:${p.sentiment[0]}%"></i><i style="width:${p.sentiment[1]}%"></i><i style="width:${p.sentiment[2]}%"></i></div>` : '<span class="small muted">Stories: sem comentários públicos</span>'}<div class="row ig-acts">${'<button data-act="ig-fav" data-h="' + esc(p.handle) + '" class="' + (st.igFav.includes(p.handle) ? 'on' : '') + '" title="Favoritar">' + icon('star', 14) + '</button>'}${st.igRights.includes(p.handle) ? '<span class="tag teal" style="flex:1;justify-content:center">Direito pedido</span>' : '<button data-act="ig-rights" data-h="' + esc(p.handle) + '" style="flex:1">' + icon('file', 13) + ' Direito de uso</button>'}<button data-act="ig-boost" data-h="${esc(p.handle)}" title="Impulsionar">${icon('trend', 14)}</button></div></div></div>`).join('')}
      </div></div></div>
      <div class="stack">
        <div class="card"><div class="card-h"><h3>Sobre o que comentam ${App.phase(3)}</h3></div><div class="card-b bars">${[['Sabor', 34], ['Sem lactose', 26], ['Onde comprar', 18], ['Receita', 14], ['Preço', 8]].map(([t, v]) => `<div class="bar-row" style="grid-template-columns:100px 1fr 40px"><span>${t}</span><div class="progress teal"><i style="width:${v / 34 * 100}%"></i></div><b>${v}%</b></div>`).join('')}<p class="small muted" style="margin-top:8px">Classificação automática por IA (sentimento e assunto).</p></div></div>
        <div class="card"><div class="card-h"><h3>Mais engajadas no mês</h3></div><div class="card-b">${VC.nutris.filter((n) => n.igLinked).sort((a, b) => b.engagement * Math.log(b.followers) - a.engagement * Math.log(a.followers)).slice(0, 5).map((n, i) => `<div class="rank-row"><span class="pos">${i + 1}</span><div class="who">${avatar(n.name, 'sm')}<div><b style="font-size:13px">${esc(n.ig)}</b><span>${esc(n.city)}/${n.uf}</span></div></div><span class="small strong">${String(n.engagement).replace('.', ',')}%</span></div>`).join('')}</div></div>
      </div>
    </div></div>`;
  });

  // ------------------------------------------------------------ gamificação
  route('/admin/gamificacao', Object.assign({ title: 'Desafios e prêmios' }, A), (p, q) => {
    const st = S(); const tab = q.tab || 'desafios'; st.valDone = st.valDone || {};
    const types = ['Publicar com hashtag', 'Ler conteúdos', 'Concluir trilha', 'Ir a evento'];
    App.chType = App.chType || types[0];
    on('new-ch', () => { App.chType = types[0]; modal(modalH('Novo desafio', 'Defina a regra, os pontos e o período. Ele aparece na hora para as nutricionistas.') + `<div class="modal-b stack"><div class="field"><label>Nome</label><input class="input" id="ch-name" placeholder="Ex.: Café da manhã proteico"></div><div class="field"><label>Descrição</label><input class="input" id="ch-desc" placeholder="Ex.: Publique sua receita de café da manhã com um produto Verde Campo."></div><div class="field"><label>Como a participante cumpre</label><div class="chips" id="ch-types">${types.map((t) => `<span class="chip ${t === App.chType ? 'on' : ''}" data-act="ch-type" data-t="${t}">${t}</span>`).join('')}</div></div><div class="grid3"><div class="field"><label>Hashtag</label><input class="input" id="ch-tag" value="#EspaçoNutri"></div><div class="field"><label>Pontos</label><input class="input" id="ch-pts" type="number" value="300"></div><div class="field"><label>Termina em</label><input class="input" id="ch-end" type="date" value="2027-03-31"></div></div><label class="row small" style="gap:8px"><input type="checkbox" id="ch-notify" checked> Avisar as nutricionistas por notificação e e-mail (RD Station)</label></div><div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Cancelar</button><button class="btn btn-primary" data-act="ch-ok">Criar desafio</button></div>`, { wide: true }); });
    on('ch-type', (el) => { App.chType = el.dataset.t; document.querySelectorAll('#ch-types .chip').forEach((c) => c.classList.toggle('on', c.dataset.t === App.chType)); });
    on('ch-ok', () => {
      const name = document.getElementById('ch-name'); if (!name.value.trim()) { name.classList.add('err'); return; }
      const tag = document.getElementById('ch-tag').value.trim(); const pts = Math.max(10, +document.getElementById('ch-pts').value || 100);
      const end = document.getElementById('ch-end').value.split('-').reverse().slice(0, 2).join('/');
      const steps = App.chType === 'Publicar com hashtag' ? ['Inscreva-se no desafio', 'Publique com ' + tag, 'A equipe valida o post e libera os pontos'] : App.chType === 'Ler conteúdos' ? ['Leia os conteúdos indicados'] : App.chType === 'Concluir trilha' ? ['Conclua a trilha indicada'] : ['Confirme presença e faça check-in no evento'];
      const c = { id: 'dc' + Date.now(), title: name.value.trim(), desc: document.getElementById('ch-desc').value.trim() || App.chType + (App.chType === 'Publicar com hashtag' ? ' ' + tag : ''), pts, ends: end || 'contínuo', participants: 0, tone: ['sun', 'leaf', 'teal', 'coral'][st.customChallenges.length % 4], steps, isNew: true };
      st.customChallenges.unshift(c);
      if (document.getElementById('ch-notify').checked) App.notify({ icon: 'flame', tone: 'sun', title: 'Novo desafio: ' + c.title, text: 'Vale ' + pts + ' pontos', go: '/app/desafios' });
      save(); closeModal(); render(); toast('Desafio criado e publicado na área da nutricionista', 'flame');
    });
    on('ch-del', (el) => { st.customChallenges = st.customChallenges.filter((c) => c.id !== el.dataset.id); save(); render(); toast('Desafio encerrado', 'x'); });
    on('val', (el) => { st.valDone[el.dataset.id] = el.dataset.v; save(); render(); toast(el.dataset.v === 'ok' ? 'Post aprovado: +' + App.rule('Post validado com hashtag', 300) + ' pontos para a nutricionista' : 'Post recusado. A nutricionista recebe o motivo por e-mail', el.dataset.v === 'ok' ? 'checkCircle' : 'x'); });
    on('rule', (el) => { const i = +el.dataset.i; st.pointRules[i][1] = Math.max(0, +el.value || 0); save(); toast('Regra atualizada: ' + st.pointRules[i][0] + ' = ' + st.pointRules[i][1] + ' pts', 'star'); });
    on('stock', (el) => { st.rewardStock = st.rewardStock || {}; const r = App.rewards().find((x) => x.id === el.dataset.id); st.rewardStock[r.id] = Math.max(0, r.stock + (+el.dataset.d)); save(); render(); });
    on('new-rw', () => modal(modalH('Nova recompensa', 'Produto, kit ou experiência que a nutricionista troca por pontos.') + `<div class="modal-b stack"><div class="field"><label>Nome</label><input class="input" id="rw-name" placeholder="Ex.: Kit café da manhã Verde Campo"></div><div class="field"><label>Descrição</label><input class="input" id="rw-desc" placeholder="O que vem no kit e como é entregue"></div><div class="grid2"><div class="field"><label>Custo em pontos</label><input class="input" id="rw-cost" type="number" value="900"></div><div class="field"><label>Estoque</label><input class="input" id="rw-stock" type="number" value="50"></div></div></div><div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Cancelar</button><button class="btn btn-primary" data-act="rw-ok">Adicionar ao catálogo</button></div>`));
    on('rw-ok', () => { const n = document.getElementById('rw-name'); if (!n.value.trim()) { n.classList.add('err'); return; } st.customRewards.push({ id: 'rc' + Date.now(), title: n.value.trim(), desc: document.getElementById('rw-desc').value.trim() || 'Recompensa Verde Campo', cost: Math.max(50, +document.getElementById('rw-cost').value || 500), stock: Math.max(0, +document.getElementById('rw-stock').value || 0), icon: 'gift' }); save(); closeModal(); render(); toast('Recompensa adicionada ao catálogo', 'gift'); });
    const queue = VC.nutris.filter((n) => n.igLinked).slice(0, 7).map((n, i) => ({ id: 'v' + n.id, n, type: ['Reels', 'Carrossel', 'Reels', 'Stories', 'Reels', 'Carrossel', 'Reels'][i], tag: i % 3 === 2 ? '@verdecampo' : '#EspaçoNutriVerão', ago: [1, 2, 3, 5, 6, 8, 9][i] + ' h', tone: ['sun', 'leaf', 'teal', 'coral'][i % 4], ch: 'Verão com Verde Campo' }));
    const pend = queue.filter((v) => !st.valDone[v.id]).length;
    const tabs = [['desafios', 'Desafios'], ['validar', 'Validar posts' + (pend ? ' (' + pend + ')' : '')], ['regras', 'Regras de pontos'], ['recompensas', 'Recompensas']];
    let body = '';
    if (tab === 'desafios') body = `<div class="card"><div class="table-wrap"><table class="t"><thead><tr><th>Desafio</th><th>Como cumpre</th><th>Participantes</th><th>Concluíram</th><th>Pontos</th><th></th></tr></thead><tbody>${App.challenges().map((c, i) => `<tr><td><b>${esc(c.title)}</b>${c.isNew ? ' <span class="tag leaf">Novo</span>' : ''}<div class="small muted">${c.ends === 'contínuo' ? 'contínuo' : 'até ' + c.ends}</div></td><td class="small">${esc(c.steps[1] || c.steps[0])}</td><td>${fmt(c.participants)}</td><td>${c.isNew ? '—' : fmt(Math.round(c.participants * ([0.29, 0.71, 0.44][i - st.customChallenges.length] || 0.3)))}</td><td><span class="tag sun">${c.pts}</span></td><td>${c.isNew ? '<button class="btn btn-ghost btn-sm" data-act="ch-del" data-id="' + c.id + '">Encerrar</button>' : '<button class="btn btn-ghost btn-sm" data-go="/app/desafios">Ver como nutri</button>'}</td></tr>`).join('')}</tbody></table></div></div>`;
    if (tab === 'validar') body = `<p class="small muted" style="margin-bottom:12px">Posts encontrados automaticamente com a hashtag ou a marcação do desafio, de contas conectadas. Aprovar libera os pontos.</p><div class="ig-grid">${queue.map((v) => { const d = st.valDone[v.id]; return `<div class="card ig-card" style="overflow:hidden"><div class="thumb ${v.tone}">${icon(v.type === 'Reels' ? 'play' : 'instagram', 28)}<span class="tag" style="position:absolute;top:8px;left:8px;background:rgba(0,0,0,.35);color:#fff;z-index:1">${v.type}</span></div><div style="padding:10px 12px" class="stack-sm"><b style="font-size:13px">${esc(v.n.ig)}</b><span class="small muted">${esc(v.n.city)}/${v.n.uf} · há ${v.ago}</span><span class="small">${v.tag} · ${v.ch}</span>${d ? `<span class="tag ${d === 'ok' ? 'leaf' : 'coral'}">${d === 'ok' ? 'Aprovado · +' + App.rule('Post validado com hashtag', 300) + ' pts' : 'Recusado'}</span>` : `<div class="row" style="gap:6px"><button class="btn btn-primary btn-sm" style="flex:1" data-act="val" data-id="${v.id}" data-v="ok">${icon('check', 14)} Aprovar</button><button class="btn btn-ghost btn-sm" data-act="val" data-id="${v.id}" data-v="no">Recusar</button></div>`}</div></div>`; }).join('')}</div>`;
    if (tab === 'regras') body = `<div class="cols"><div class="card"><div class="card-h"><h3>${icon('star', 17)} Quanto vale cada ação</h3></div><div class="table-wrap"><table class="t"><thead><tr><th>Ação</th><th style="width:140px">Pontos</th></tr></thead><tbody>${st.pointRules.map(([n, v], i) => `<tr><td>${n}</td><td><input class="input" type="number" min="0" value="${v}" data-change="rule" data-i="${i}" style="height:34px"></td></tr>`).join('')}</tbody></table></div></div>
      <div class="stack"><div class="card card-pad"><b>Níveis</b><div class="stack-sm small" style="margin-top:10px">${App.LEVELS.map(([n, v]) => `<div class="row-between"><span>${icon('leaf', 13)} ${n}</span><b>${fmt(v)} pts</b></div>`).join('')}</div><p class="small muted" style="margin-top:10px">O nível usa os pontos acumulados na vida. Resgatar recompensas não rebaixa o nível.</p></div>
      <div class="notice">${icon('info', 18)}<div>As alterações valem para novas ações a partir de agora. Os pontos já ganhos não mudam.</div></div></div></div>`;
    if (tab === 'recompensas') body = `<div class="card"><div class="card-h"><h3>${icon('gift', 17)} Catálogo de recompensas</h3><button class="btn btn-primary btn-sm" data-act="new-rw">${icon('plus', 14)} Nova recompensa</button></div><div class="table-wrap"><table class="t"><thead><tr><th>Item</th><th>Custo</th><th>Estoque</th><th>Resgates</th></tr></thead><tbody>${App.rewards().map((r, i) => `<tr><td><b>${esc(r.title)}</b><div class="small muted">${esc(r.desc)}</div></td><td>${fmt(r.cost)} pts</td><td><div class="row" style="gap:6px"><button class="btn btn-ghost btn-sm" data-act="stock" data-id="${r.id}" data-d="-1" aria-label="Diminuir estoque">−</button><b style="min-width:32px;text-align:center">${r.stock}</b><button class="btn btn-ghost btn-sm" data-act="stock" data-id="${r.id}" data-d="10" aria-label="Repor estoque">+10</button></div>${r.stock < 5 ? '<span class="small" style="color:var(--coral)">estoque baixo</span>' : ''}</td><td>${([86, 4, 22, 17][i] || 0) + st.redeemed.filter((x) => x === r.id).length}</td></tr>`).join('')}</tbody></table></div></div>`;
    return `<div class="page">${pageH('Desafios e prêmios ' + App.phase(2), 'Crie desafios, valide posts, ajuste as regras de pontos e gerencie o catálogo de recompensas.', '<button class="btn btn-primary" data-act="new-ch">' + icon('plus', 16) + ' Novo desafio</button>')}
      ${banner(2, 'Pode entrar junto do lançamento ou logo após a primeira onda do recadastro, a definir com a Verde Campo.')}
      <div class="tabs">${tabs.map(([k2, l]) => `<button class="${tab === k2 ? 'on' : ''}" data-go="/admin/gamificacao${k2 === 'desafios' ? '' : '?tab=' + k2}">${l}</button>`).join('')}</div>
      ${body}</div>`;
  });

  // ------------------------------------------------------------ trilhas (gestão)
  const TRAIL_STATS = [[2840, 0.41, 'Clínica'], [3920, 0.58, 'Esportiva'], [2210, 0.37, 'Todas'], [1480, 0.22, 'Gerontologia']];
  const CERTS = TRAIL_STATS.reduce((a, t) => a + Math.round(t[0] * t[1]), 0); const CERT_PCT = Math.round(CERTS / TRAIL_STATS.reduce((a, t) => a + t[0], 0) * 100);
  route('/admin/trilhas', Object.assign({ title: 'Trilhas' }, A), () => {
    const st = S();
    on('new-tr', () => modal(modalH('Nova trilha', 'Monte um minicurso com aulas em vídeo ou texto e avaliação final.') + `<div class="modal-b stack"><div class="field"><label>Título</label><input class="input" id="tr-name" placeholder="Ex.: Lácteos e saúde intestinal"></div><div class="grid2"><div class="field"><label>Nível</label><select class="select" id="tr-level"><option>Iniciante</option><option selected>Intermediário</option><option>Avançado</option></select></div><div class="field"><label>Carga horária (h)</label><input class="input" id="tr-hours" type="number" value="2"></div></div><div class="field"><label>Aulas (uma por linha)</label><textarea class="textarea" id="tr-lessons">Introdução e objetivos\nO que diz a evidência\nAplicação no consultório\nAvaliação final</textarea></div><label class="row small" style="gap:8px"><input type="checkbox" id="tr-cert" checked> Emitir certificado ao concluir (com nota mínima de 70%)</label></div><div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Cancelar</button><button class="btn btn-primary" data-act="tr-ok">Publicar trilha</button></div>`, { wide: true }));
    on('tr-ok', () => { const n = document.getElementById('tr-name'); if (!n.value.trim()) { n.classList.add('err'); return; } const lessons = document.getElementById('tr-lessons').value.split('\n').map((x) => x.trim()).filter(Boolean); if (!lessons.length) { document.getElementById('tr-lessons').classList.add('err'); return; } st.customTrails.push({ id: 'tc' + Date.now(), title: n.value.trim(), level: document.getElementById('tr-level').value, hours: Math.max(0.5, +document.getElementById('tr-hours').value || 1), tone: ['violet', 'leaf', 'teal', 'sun'][st.customTrails.length % 4], lessons, isNew: true }); App.notify({ icon: 'cap', tone: 'teal', title: 'Nova trilha disponível', text: n.value.trim(), go: '/app/trilhas' }); save(); closeModal(); render(); toast('Trilha publicada na área da nutricionista', 'cap'); });
    const stats = TRAIL_STATS;
    const rows = App.trailsAll().map((t, i) => { const s2 = stats[i] || [0, 0, '—']; return { t, ins: s2[0], conc: Math.round(s2[0] * s2[1]), pct: Math.round(s2[1] * 100), aud: s2[2] }; });
    const totIns = rows.reduce((a, r) => a + r.ins, 0); const totConc = rows.reduce((a, r) => a + r.conc, 0);
    return `<div class="page">${pageH('Trilhas de conhecimento ' + App.phase(2), 'Minicursos com aulas, avaliação e certificado. Acompanhe inscritas e conclusão.', '<button class="btn btn-primary" data-act="new-tr">' + icon('plus', 16) + ' Nova trilha</button>')}
      <div class="kpis">${kpi('Trilhas publicadas', App.trailsAll().length, st.customTrails.length ? '+' + st.customTrails.length + ' nesta demonstração' : 'catálogo inicial', 'cap')}${kpi('Inscrições', fmt(totIns), 'nutricionistas únicas: ' + fmt(Math.round(totIns * 0.62)), 'users')}${kpi('Certificados emitidos', fmt(totConc), Math.round(totConc / totIns * 100) + '% de conclusão', 'award')}${kpi('Nota média', '8,4', 'nas avaliações finais', 'star')}</div>
      <div class="card"><div class="table-wrap"><table class="t"><thead><tr><th>Trilha</th><th>Público</th><th>Aulas</th><th>Inscritas</th><th>Conclusão</th><th>Certificados</th><th></th></tr></thead><tbody>${rows.map((r) => `<tr><td><b>${esc(r.t.title)}</b>${r.t.isNew ? ' <span class="tag leaf">Nova</span>' : ''}<div class="small muted">${r.t.level} · ${String(r.t.hours).replace('.', ',')} h</div></td><td class="small">${r.aud}</td><td>${r.t.lessons.length}</td><td>${fmt(r.ins)}</td><td style="min-width:140px"><div class="row" style="gap:8px"><div class="progress" style="flex:1"><i style="width:${r.pct}%"></i></div><b class="small">${r.pct}%</b></div></td><td>${fmt(r.conc)}</td><td><button class="btn btn-ghost btn-sm" data-go="/app/trilhas/${r.t.id}">Ver aulas</button></td></tr>`).join('')}</tbody></table></div></div>
      <div class="cols-2" style="margin-top:18px"><div class="card card-pad"><b>Onde as nutricionistas param</b><div class="card-b bars" style="padding:12px 0 0">${[['Aula 1', 100], ['Aula 2', 81], ['Aula 3', 66], ['Aula 4', 58], ['Avaliação', 44]].map(([t, v]) => `<div class="bar-row" style="grid-template-columns:90px 1fr 44px"><span>${t}</span><div class="progress teal"><i style="width:${v}%"></i></div><b>${v}%</b></div>`).join('')}</div><p class="small muted">Média das trilhas. Ajuda a decidir onde encurtar ou reforçar.</p></div>
      <div class="card card-pad"><b>Automação no RD Station</b><div class="stack-sm small" style="margin-top:10px"><div>${icon('mail', 14)} Lembrete para quem parou há 7 dias</div><div>${icon('award', 14)} Certificado enviado por e-mail ao concluir</div><div>${icon('link', 14)} Tag <code>trilha-concluida:&lt;nome&gt;</code> no contato</div></div></div></div></div>`;
  });

  // ------------------------------------------------------------ comunidade (moderação)
  route('/admin/comunidade', Object.assign({ title: 'Comunidade' }, A), (p, q) => {
    const st = S(); const ma = st.modActions; const tab = q.tab || 'fila';
    const reports = [
      { id: 'r1', th: 'f4', who: 'Dra. Helena Dias', reason: 'Propaganda não sinalizada', text: 'Comprem o suplemento X pelo meu link com 20% de desconto!', author: 'Perfil novo · Campinas/SP', ago: '35 min' },
      { id: 'r2', th: 'f3', who: 'Dra. Ana Brandão', reason: 'Dados de paciente expostos', text: 'Minha paciente Maria S., 34 anos, de Itabuna, teve reação…', author: 'Dra. Patrícia Gomes · Itabuna/BA', ago: '2 h' },
      { id: 'r3', th: 'f1', who: 'Dr. Felipe Andrade', reason: 'Informação sem base científica', text: 'Leite causa inflamação em todo mundo, cortem de todos os pacientes.', author: 'Dr. Rafael Costa · Natal/RN', ago: '5 h' },
    ];
    on('mod', (el) => { ma[el.dataset.id] = el.dataset.v; save(); render(); toast({ hide: 'Conteúdo ocultado e autora notificada', keep: 'Denúncia arquivada, conteúdo mantido', warn: 'Advertência enviada à autora' }[el.dataset.v], 'shield'); });
    on('pin', (el) => { st.pinned = st.pinned === el.dataset.id ? null : el.dataset.id; save(); render(); toast(st.pinned ? 'Discussão fixada no topo da comunidade' : 'Discussão desafixada', 'pin'); });
    const open = reports.filter((r) => !ma[r.id]).length;
    const tabs = [['fila', 'Denúncias' + (open ? ' (' + open + ')' : '')], ['discussoes', 'Discussões'], ['temas', 'Temas e grupos']];
    let body = '';
    if (tab === 'fila') body = `<div class="stack">${reports.map((r) => { const d = ma[r.id]; return `<div class="card card-pad"><div class="row" style="flex-wrap:wrap;gap:8px"><span class="tag coral">${icon('alert', 12)} ${r.reason}</span><span class="small muted">Denunciado por ${esc(r.who)} · há ${r.ago} · em “${esc((st.threads.find((t) => t.id === r.th) || {}).title || '')}”</span></div><blockquote class="mod-quote">${esc(r.text)}<div class="small muted" style="margin-top:6px">${esc(r.author)}</div></blockquote>${d ? `<span class="tag ${d === 'keep' ? '' : 'leaf'}">${{ hide: 'Ocultado', keep: 'Mantido', warn: 'Advertida' }[d]}</span>` : `<div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn btn-primary btn-sm" data-act="mod" data-id="${r.id}" data-v="hide">${icon('eye', 14)} Ocultar</button><button class="btn btn-ghost btn-sm" data-act="mod" data-id="${r.id}" data-v="warn">Advertir autora</button><button class="btn btn-ghost btn-sm" data-act="mod" data-id="${r.id}" data-v="keep">Manter</button><button class="btn btn-ghost btn-sm" data-go="/app/comunidade/${r.th}">Ver discussão</button></div>`}</div>`; }).join('')}</div>`;
    if (tab === 'discussoes') body = `<div class="card"><div class="table-wrap"><table class="t"><thead><tr><th>Discussão</th><th>Tema</th><th>Respostas</th><th>Resp. oficial</th><th></th></tr></thead><tbody>${st.threads.map((t) => `<tr><td><b>${esc(t.title)}</b>${st.pinned === t.id ? ' <span class="tag teal">' + icon('pin', 11) + ' Fixada</span>' : ''}<div class="small muted">${esc(t.author)} · ${esc(t.city)} · ${t.ago}</div></td><td class="small">${esc(t.topic)}</td><td>${t.replies}</td><td>${(t.replies_list || []).some((r) => r.official) ? '<span class="tag leaf">Sim</span>' : '<span class="tag sun">Pendente</span>'}</td><td><div class="row" style="gap:6px"><button class="btn btn-ghost btn-sm" data-act="pin" data-id="${t.id}">${st.pinned === t.id ? 'Desafixar' : 'Fixar'}</button><button class="btn btn-ghost btn-sm" data-go="/app/comunidade/${t.id}">Abrir</button></div></td></tr>`).join('')}</tbody></table></div></div>`;
    if (tab === 'temas') body = `<div class="cols-2"><div class="card"><div class="card-h"><h3>Temas</h3></div><div class="table-wrap"><table class="t"><thead><tr><th>Tema</th><th>Membros</th><th>Moderação</th></tr></thead><tbody>${VC.TOPICS.map((t) => `<tr><td><b>${t.name}</b></td><td>${fmt(t.members)}</td><td class="small">${t.mod}</td></tr>`).join('')}</tbody></table></div></div><div class="card"><div class="card-h"><h3>Grupos regionais</h3></div><div class="table-wrap"><table class="t"><thead><tr><th>Grupo</th><th>Membros</th><th>Próximo encontro</th></tr></thead><tbody>${VC.GROUPS.map((g) => `<tr><td><b>${g.name}</b></td><td>${fmt(g.members)}</td><td class="small">${g.next}</td></tr>`).join('')}</tbody></table></div></div></div>`;
    return `<div class="page">${pageH('Comunidade ' + App.phase(3), 'Modere denúncias, responda como Verde Campo e organize temas e grupos regionais.')}
      <div class="kpis">${kpi('Discussões ativas', fmt(st.threads.length * 46), 'últimos 30 dias', 'message')}${kpi('Respostas', '3.912', '62% em até 2 h', 'users')}${kpi('Denúncias abertas', open, 'meta: zero em 24 h', 'shield')}${kpi('Com resposta oficial', '71%', 'das discussões técnicas', 'checkCircle')}</div>
      <div class="tabs">${tabs.map(([k2, l]) => `<button class="${tab === k2 ? 'on' : ''}" data-go="/admin/comunidade${k2 === 'fila' ? '' : '?tab=' + k2}">${l}</button>`).join('')}</div>${body}</div>`;
  });

  // ------------------------------------------------------------ relatórios
  route('/admin/relatorios', Object.assign({ title: 'Relatórios' }, A), (p, q) => {
    const tab = q.tab || 'geral'; const per = q.p || '90';
    const f = per === '30' ? 0.68 : 1; const perLbl = per === '30' ? 'Últimos 30 dias' : 'Desde o lançamento (6 semanas)';
    const n = (v) => fmt(Math.round(v * f));
    const s2 = S().seeding.find((x) => x.id === 's2') || S().seeding[0]; const s2f = s2.funnel;
    on('print', () => window.print());
    on('sched', () => modal(modalH('Relatório periódico', 'Envio automático do resumo por e-mail para a diretoria e o marketing.') + `<div class="modal-b stack"><div class="field"><label>Frequência</label><div class="chips"><span class="chip">Semanal</span><span class="chip on">Mensal</span><span class="chip">Trimestral</span></div></div><div class="field"><label>Destinatários</label><input class="input" value="diretoria@verdecampo.com.br, marketing@verdecampo.com.br"></div><div class="field"><label>Formato</label><div class="chips"><span class="chip on">PDF executivo</span><span class="chip">Planilha completa</span></div></div></div><div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Cancelar</button><button class="btn btn-primary" data-act="sched-ok">Agendar envio</button></div>`));
    on('sched-ok', () => { closeModal(); toast('Relatório mensal agendado para todo dia 1º', 'calendar'); });
    const qsr = (patch) => '/admin/relatorios' + qs(Object.assign({ tab: tab === 'geral' ? '' : tab, p: per === '90' ? '' : per }, patch));
    const right = `<div class="seg-mini">${[['30', '30 dias'], ['90', 'Desde o lançamento']].map(([v, l]) => `<button class="${per === v ? 'on' : ''}" data-go="${qsr({ p: v === '90' ? '' : v })}">${l}</button>`).join('')}</div><button class="btn btn-ghost" data-act="sched">${icon('mail', 15)} Agendar envio</button><button class="btn btn-primary" data-act="print">${icon('download', 15)} Exportar PDF</button>`;
    const tabs = `<div class="tabs no-print"><button class="${tab === 'geral' ? 'on' : ''}" data-go="${qsr({ tab: '' })}">Visão geral</button><button class="${tab === 'exec' ? 'on' : ''}" data-go="${qsr({ tab: 'exec' })}" data-tour="exec-tab">Resumo para a diretoria</button><button class="${tab === 'ativ' ? 'on' : ''}" data-go="${qsr({ tab: 'ativ' })}">Ativação e Instagram</button></div>`;
    let body = '';
    if (tab === 'geral') body = `<div class="kpis">${kpi('Cadastros atualizados', n(6912), Math.round(6912 * f / 26580 * 100) + '% da base', 'refresh')}${kpi('Novas nutricionistas', n(1184), 'fora do RD Station', 'users')}${kpi('Taxa de leitura', '38%', 'vs. 14% de abertura no e-mail', 'book')}${kpi('Custo por contato ativo', 'R$ 1,90', 'estimativa', 'chart')}</div>
      <div class="cols-2">
        <div class="card"><div class="card-h"><h3>Cadastros por semana</h3></div><div class="card-b">${bars([['S1', 820], ['S2', 1320], ['S3', 1240], ['S4', 1130], ['S5', 1198], ['S6', 1204]].slice(per === '30' ? 2 : 0), { values: true })}</div></div>
        <div class="card"><div class="card-h"><h3>Nutricionistas ativas por mês</h3></div><div class="card-b">${line([['Jan', 3100], ['Fev', 6912], ['Mar', 9600], ['Abr', 12400]], 'var(--teal)')}<p class="small muted">Mar e abr: projeção.</p></div></div>
        <div class="card"><div class="card-h"><h3>Conteúdos mais lidos</h3></div><div class="card-b">${S().contents.slice(0, 5).map((c, i) => `<div class="rank-row"><span class="pos">${i + 1}</span><b style="font-size:13px">${esc(c.title)}</b><span class="small strong">${n(3200 - i * 290)}</span></div>`).join('')}</div></div>
        <div class="card"><div class="card-h"><h3>Especialidades na base</h3></div><div class="card-b bars">${VC.SPECIALTIES.map((s2) => { const v = estimate(VC.nutris.filter((x) => x.specialties.includes(s2))); return [s2, v]; }).sort((x, y) => y[1] - x[1]).map(([s2, v], i, arr) => `<div class="bar-row" data-go="/admin/nutricionistas?esp=${encodeURIComponent(s2)}"><span>${s2}</span><div class="progress teal"><i style="width:${v / arr[0][1] * 100}%"></i></div><b>${k(v)}</b></div>`).join('')}</div></div>
      </div>`;
    if (tab === 'exec') body = `<div class="exec">
      <div class="card exec-hero"><div><div class="small" style="opacity:.8">Espaço Nutri · ${perLbl} · cenário simulado</div><h2>O que a plataforma entregou para a Verde Campo</h2><p>Base de nutricionistas viva e segmentada, conteúdo lido de verdade e um canal próprio para ativar lançamentos com quem tem influência.</p></div></div>
      <h3 class="exec-h">1. Antes e depois</h3>
      <div class="card"><div class="table-wrap"><table class="t"><thead><tr><th>Indicador</th><th>Antes (só RD Station)</th><th>Com a plataforma</th></tr></thead><tbody>
        <tr><td>Base com dados atualizados</td><td>26,6 mil contatos defasados</td><td><b>${n(6912)}</b> recadastradas + <b>${n(1184)}</b> novas</td></tr>
        <tr><td>Saber quem atua em cada cidade</td><td>Não</td><td><b>Sim</b>: mapa por estado, cidade e especialidade</td></tr>
        <tr><td>Engajamento com o conteúdo</td><td>14% de abertura do e-mail</td><td><b>38%</b> de leitura na plataforma</td></tr>
        <tr><td>Instagram das nutricionistas</td><td>Sem acompanhamento</td><td><b>${n(3148)}</b> contas conectadas, ${n(412)} posts com a marca</td></tr>
        <tr><td>Escolha de quem recebe produto</td><td>Manual, por indicação</td><td><b>Seleção por dados</b>: região, especialidade, engajamento</td></tr>
      </tbody></table></div></div>
      <h3 class="exec-h">2. Retorno dos envios de produto</h3>
      <div class="kpis">${kpi('Kits enviados', s2f.enviados, esc(s2.product), 'package')}${kpi('Publicaram', s2f.postaram, Math.round(s2f.postaram / s2f.enviados * 100) + '% dos kits', 'instagram')}${kpi('Visualizações orgânicas', '612 mil', 'sem mídia paga', 'eye')}${kpi('Custo por post', 'R$ 44', 'produto + frete ÷ posts', 'chart')}</div>
      <h3 class="exec-h">3. Comunidade ativa</h3>
      <div class="kpis">${kpi('Ativas no mês', fmt(4870), '18% da base total', 'users')}${kpi('Certificados emitidos', fmt(CERTS), 'em ' + App.trailsAll().length + ' trilhas', 'award')}${kpi('Presença em eventos', n(214), 'de ' + n(318) + ' confirmadas', 'calendar')}${kpi('Desafios concluídos', n(2655), '+' + n(412) + ' posts com hashtag', 'flame')}</div>
      <h3 class="exec-h">4. Investimento e próximos passos</h3>
      <div class="cols-2"><div class="card card-pad"><b>Custo por nutricionista ativa</b><div class="val-big">R$ 1,90<span>/mês</span></div><p class="small muted">Mensalidade da plataforma ÷ nutricionistas ativas. Valores finais conforme a proposta comercial.</p></div>
      <div class="card card-pad"><b>Recomendações para o próximo trimestre</b><ol class="small" style="margin:10px 0 0 16px;display:grid;gap:6px"><li>Concluir as ondas 3 e 4 do recadastro (Nordeste, Centro-Oeste e Norte).</li><li>Evento presencial em Salvador com as ${n(42)} nutris mais engajadas da Bahia.</li><li>Lançamento de inverno com seleção por dados e meta de 80% de publicação.</li></ol></div></div>
      <p class="small muted" style="margin-top:14px">${icon('info', 13)} Números ilustrativos do mockup, simulando o programa em fev/2027. Use “Exportar PDF” para levar à reunião.</p></div>`;
    if (tab === 'ativ') body = `<div class="kpis">${kpi('Contas conectadas', n(3148), 'de 18,7 mil com @ informado', 'link')}${kpi('Posts com a marca', n(412), '#EspaçoNutri e @verdecampo', 'instagram')}${kpi('Eventos realizados', per === '30' ? 1 : 3, n(214) + ' presentes', 'calendar')}${kpi('Certificados emitidos', fmt(CERTS), CERT_PCT + '% de conclusão média', 'cap')}</div>
      <div class="cols-2"><div class="card"><div class="card-h"><h3>Funil do último envio · ${esc(s2.product)}</h3></div><div class="card-b bars">${[['Selecionadas', s2f.selecionadas], ['Confirmaram', s2f.confirmaram], ['Entregue', s2f.entregues], ['Publicou', s2f.postaram]].map(([t, v]) => `<div class="bar-row" style="grid-template-columns:150px 1fr 44px"><span>${t}</span><div class="progress leaf"><i style="width:${v / s2f.selecionadas * 100}%"></i></div><b>${v}</b></div>`).join('')}</div></div>
      <div class="card"><div class="card-h"><h3>Posts com a marca por semana</h3></div><div class="card-b">${bars([['S1', 38], ['S2', 52], ['S3', 61], ['S4', 74], ['S5', 92], ['S6', 95]].slice(per === '30' ? 2 : 0), { values: true })}</div></div></div>`;
    return `<div class="page">${pageH('Relatórios', 'Números consolidados para acompanhar o programa e apresentar à diretoria. ' + perLbl + '.', right)}${tabs}${body}</div>`;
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

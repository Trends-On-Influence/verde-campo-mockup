/* Escopo & fases (checklist de entregas) + jornadas guiadas */
(function () {
  'use strict';
  const { route, esc, fmt, save } = App;
  const VC = window.VC;

  // Checklist de entregas mapeado da reunião de 24/11 (fala do cliente entre aspas)
  const SCOPE = [
    { g: 'Acesso e recadastro da base', items: [
      [1, 'Área logada: conteúdo exclusivo atrás do login', '“Seria uma área de login que solucionaria muito nosso problema”', '/'],
      [1, 'Recadastro das 26 mil nutricionistas com convite e cadastro pré-preenchido', '“Às vezes eu consigo recadastrar todas elas por essa plataforma”', '/convite'],
      [1, 'Cadastro em etapas: CRN, especialidade, cidade, interesses, Instagram', 'Modelo Boticário: cadastro manual para coletar mais informações', '/cadastro'],
      [1, 'Login com senha ou link por e-mail', 'Usuária pouco técnica: entrar sem fricção', '/entrar'],
      [1, 'Painel do recadastro: funil, ondas por região e incentivos', 'Base do RD “tá defasada, são poucas pessoas”', '/admin/recadastro'],
    ] },
    { g: 'Integração RD Station', items: [
      [1, 'Cadastro e atualização salvos automaticamente no RD Station', '“Consigo ligar ele com o RD Station para na hora que a pessoa cadastrar já salva para lá?”', '/admin/integracoes'],
      [1, 'Tags de especialidade e região para segmentar e-mails no RD', 'Hoje recebem conteúdo semanal por e-mail', '/admin/integracoes'],
    ] },
    { g: 'Mapeamento regional', items: [
      [1, 'Mapa da base por estado e cidade', '“Tenho um evento em Salvador, preciso falar com uma nutri de Salvador, eu não sei quem é”', '/admin/nutricionistas'],
      [1, 'Filtros por especialidade, Instagram, status e parceiras', 'Nutricionistas parceiras e perfis diferentes', '/admin/nutricionistas'],
      [1, 'Ações em lote: convidar para evento, marcar no RD, exportar planilha', 'Agir sobre a lista encontrada', '/admin/nutricionistas?uf=BA&city=Salvador'],
      [1, 'Ficha completa de cada nutricionista com histórico', 'Saber quem é quem', '/admin/nutricionistas?uf=BA'],
      [1, 'Mapa de oportunidade: regiões com muitas nutris e pouca ativação', 'Microrregiões e nichos com mais potencial', '/admin/nutricionistas?view=op'],
    ] },
    { g: 'Conteúdo', items: [
      [1, 'Biblioteca de conteúdo semanal na plataforma (com salvos e filtros)', '“Elas recebem conteúdo semanalmente no email delas”', '/app/conteudos'],
      [1, 'Publicação pelo painel, com envio da chamada por e-mail', 'Equipe Verde Campo publica sem depender de TI', '/admin/conteudos'],
      [1, 'Materiais para pacientes com nome e CRN da nutricionista', 'Valor prático para o consultório', '/app/conteudos/c3'],
      [2, 'Trilhas de conhecimento com certificado', '“Trilhas de conhecimento, espécie de minicursos”', '/app/trilhas'],
      [2, 'Gestão de trilhas no painel: aulas, inscritas, conclusão e certificados', '“Vai ter desafios, vai ter treinamentos”', '/admin/trilhas'],
    ] },
    { g: 'Lançamentos e Instagram', items: [
      [2, 'Envio de produtos: seleção sugerida por região, especialidade e Instagram', '“Saber para quem que eu vou enviar um produto para divulgar esse lançamento”', '/admin/envios'],
      [2, 'Nova campanha de envio com critérios: região, especialidade, seguidores, parceiras', 'Escolher quem recebe cada lançamento', '/admin/envios'],
      [2, 'Confirmação de endereço pela nutricionista e acompanhamento até a publicação', 'Fechar o ciclo do envio', '/admin/envios/s2'],
      [2, 'Conexão do Instagram (opt-in via Meta) e métricas dos posts com a marca', '“Começar a acompanhar o Instagram delas”', '/admin/instagram'],
      [2, 'Galeria de posts: favoritar e solicitar direito de uso', 'Galeria da plataforma Natura; direito de uso por 30 dias', '/admin/instagram'],
      [3, 'Análise de comentários por IA (sentimento e assunto)', 'Recurso já usado na plataforma Natura', '/admin/instagram'],
    ] },
    { g: 'Engajamento e comunidade', items: [
      [2, 'Desafios com pontos e validação por hashtag', '“Seria essa gamificação, solucionaria”', '/app/desafios'],
      [2, 'Gestão no painel: criar desafio, regras de pontos, validar posts, recompensas', 'Equipe Verde Campo opera a gamificação', '/admin/gamificacao'],
      [2, 'Ranking por estado e Brasil, níveis e pontos', 'Manter a comunidade aquecida', '/app/ranking'],
      [2, 'Recompensas com resgate de pontos (permuta de produtos)', '“Bonificar quem tem o melhor desempenho, com uma permuta”', '/app/recompensas'],
      [2, 'Eventos regionais com convite segmentado e confirmação de presença', 'Evento em Salvador', '/admin/eventos'],
      [3, 'Comunidade / fórum por temas, com grupos regionais', '“Essa do Boticário soluciona mais que a da Natura”', '/app/comunidade'],
      [3, 'Discussão com respostas, resposta oficial e melhor resposta', 'Troca entre nutricionistas com curadoria da marca', '/app/comunidade/f3'],
      [3, 'Moderação no painel: denúncias, fixar e ocultar', 'Fórum seguro para profissionais de saúde', '/admin/comunidade'],
    ] },
    { g: 'Gestão, dados e LGPD', items: [
      [1, 'Visão geral com indicadores do programa', '“Tudo que acontece na plataforma a gente metrifica”', '/admin'],
      [1, 'Relatórios exportáveis, com seletor de período', '“Extrair relatórios, gerar exportáveis periódicos”', '/admin/relatorios'],
      [1, 'Resumo executivo para a diretoria: antes × depois e retorno do investimento', '“A diretoria quer entender o quanto… trouxe de resultado”', '/admin/relatorios?tab=exec'],
      [1, 'Consentimentos LGPD no cadastro, preferências e pedido de exclusão', 'Dados de profissionais de saúde', '/app/perfil?tab=priv'],
      [1, 'Perfis de acesso ao painel (Verde Campo e TrendsOn)', 'Quem opera no dia a dia', '/admin/integracoes'],
      [1, 'Layout responsivo (celular e computador)', 'Nutricionista acessa pelo celular', '/app'],
    ] },
  ];

  const QUESTIONS = [
    'Qual plano do RD Station vocês usam e temos acesso à API?',
    'Quais conteúdos ficam exclusivos na plataforma e quais seguem abertos?',
    'Existem níveis de nutricionista parceira? Como são definidos hoje?',
    'O jurídico da Verde Campo valida os termos de uso e a política de privacidade?',
    'Quem opera o painel no dia a dia: equipe Verde Campo, TrendsOn ou ambos?',
    'Qual a meta de recadastro nos 3 primeiros meses?',
    'Quando vocês dizem “temos um Instagram delas”, já existe uma lista com os @ das nutricionistas?',
    'Gamificação e trilhas entram já no lançamento ou logo após a primeira onda do recadastro?',
    'Há manual de marca atualizado do Espaço Nutri pós-rebranding?',
  ];

  route('/escopo', { shell: 'meta', group: 'meta', title: 'Escopo e fases' }, () => {
    const total = SCOPE.reduce((a, g) => a + g.items.length, 0);
    const byF = [1, 2, 3].map((f) => SCOPE.reduce((a, g) => a + g.items.filter((i) => i[0] === f).length, 0));
    return `<div style="background:var(--bg)"><div class="page" style="margin:0 auto">
      <div class="page-h"><div><div class="crumbs">Espaço Nutri · Plataforma da comunidade de nutricionistas</div><h1>Escopo e fases</h1><p>Tudo o que a Verde Campo pediu na reunião de 24/11, organizado em entregas. Cada item tem uma tela navegável neste mockup.</p></div>
        <div class="row"><button class="btn btn-ghost" data-act="journeys">${icon('route', 15)} Jornadas guiadas</button><button class="btn btn-primary" data-go="/admin">Abrir o painel ${icon('arrow', 15)}</button></div></div>
      <div class="kpis">
        <div class="card kpi"><div class="lbl">${icon('list', 15)} Entregas mapeadas</div><div class="val">${total}</div><div class="delta">${total} com tela no mockup</div></div>
        <div class="card kpi"><div class="lbl"><span class="phase f1">F1</span> MVP · lançamento</div><div class="val">${byF[0]}</div><div class="small muted">acesso, recadastro, RD, mapa, conteúdo, painel</div></div>
        <div class="card kpi"><div class="lbl"><span class="phase f2">F2</span> Ativação</div><div class="val">${byF[1]}</div><div class="small muted">gamificação, trilhas, eventos, envios, Instagram</div></div>
        <div class="card kpi"><div class="lbl"><span class="phase f3">F3</span> Evolução contínua</div><div class="val">${byF[2]}</div><div class="small muted">comunidade e IA de comentários</div></div>
      </div>
      <div class="cols">
        <div class="stack">${SCOPE.map((g) => `<div class="card"><div class="card-h"><h3>${g.g}</h3><span class="small muted">${g.items.length} itens</span></div>
          ${g.items.map(([f, t, src, link]) => `<div class="scope-item"><span class="ck">${icon('check', 14)}</span><div><b>${t}</b><div class="src">${esc(src)}</div></div><span class="phase f${f}" style="display:inline-flex !important">F${f}</span><button class="link small" data-go="${link}">Ver tela ${icon('right', 13)}</button></div>`).join('')}</div>`).join('')}</div>
        <div class="stack">
          <div class="card card-pad"><b>Como ler as fases</b><div class="stack-sm small" style="margin-top:12px">
            <div><span class="phase f1" style="display:inline-flex !important">F1</span> <b>MVP.</b> Resolve as dores centrais: área logada, recadastro, RD Station, mapa regional, conteúdo e painel.</div>
            <div><span class="phase f2" style="display:inline-flex !important">F2</span> <b>Ativação.</b> Com a base recadastrada: desafios, trilhas, eventos, envios de produto e Instagram.</div>
            <div><span class="phase f3" style="display:inline-flex !important">F3</span> <b>Evolução.</b> Comunidade e inteligência sobre comentários.</div>
            <p class="muted">Use a chave “Fases” na barra superior para mostrar ou esconder as etiquetas nas telas.</p></div></div>
          <div class="card card-pad"><b>Para alinhar com a Verde Campo</b><ol class="small" style="margin:12px 0 0;padding-left:18px;display:flex;flex-direction:column;gap:8px">${QUESTIONS.map((x) => '<li>' + esc(x) + '</li>').join('')}</ol></div>
          <div class="card card-pad own-card"><b>${icon('shield', 16)} A plataforma é da Verde Campo</b><ul class="small" style="margin:10px 0 0 16px;display:grid;gap:6px"><li>Construída sob medida e <b>não revendida</b> a outras marcas.</li><li>Base de nutricionistas e dados pertencem à Verde Campo.</li><li>Evolui por fases, a partir do feedback de uso.</li><li>F2 e F3 podem ser antecipadas conforme a verba de 2027.</li></ul></div>
          <div class="card card-pad" data-tour="feedback-list"><div class="row" style="justify-content:space-between"><b>${icon('message', 16)} Comentários nas telas</b><span class="tag">${(S().feedback || []).length}</span></div>${(S().feedback || []).length ? `<div class="stack-sm" style="margin-top:12px">${S().feedback.map((f) => `<div class="fb-item"><div class="small muted">${esc(f.who)} · ${esc(f.at)} · <a data-go="${esc(f.path)}">${esc(f.title || f.path)}</a></div><div class="small">${esc(f.text)}</div></div>`).join('')}</div><a class="btn btn-primary btn-sm" style="margin-top:12px;width:100%" href="mailto:?subject=${encodeURIComponent('Feedback do mockup Espaço Nutri')}&body=${encodeURIComponent(S().feedback.map((f) => '[' + (f.title || f.path) + '] ' + f.who + ': ' + f.text).join('\n\n'))}">${icon('mail', 15)} Enviar comentários por e-mail</a>` : `<p class="small muted" style="margin-top:8px">Use “Comentar tela” na barra superior em qualquer tela. Os comentários ficam salvos neste navegador e listados aqui, prontos para enviar à TrendsOn.</p>`}</div>
          <div class="card card-pad small muted"><b style="color:var(--ink)">Sobre este mockup</b><p style="margin-top:8px">Protótipo navegável para validação de fluxo e interface. Nomes, números e perfis são fictícios; o painel simula o programa em fev/2027, seis semanas após o lançamento.</p></div>
        </div>
      </div></div></div>`;
  });

  // ------------------------------------------------------------ jornadas guiadas
  const S = () => App.S;
  App.journeys = [
    {
      id: 'recad', icon: 'refresh', bg: 'var(--leaf-100)', fg: '#17763a', who: 'Nutricionista + Verde Campo',
      title: 'Recadastro das 26 mil nutricionistas',
      desc: 'Do convite por e-mail ao contato atualizado no RD Station, sem retrabalho.',
      steps: [
        { go: '/admin/recadastro', sel: '[data-tour="recad-funnel"]', title: 'O ponto de partida', text: 'A base de 26 mil contatos do RD Station está defasada. O recadastro acontece em ondas por região, e este funil mostra o avanço em tempo real.' },
        { go: '/convite', sel: '[data-tour="invite-mail"]', title: 'Convite personalizado', text: 'Cada nutricionista recebe um e-mail com link próprio e um incentivo de 150 pontos. Sem link genérico, sem formulário em branco.' },
        { go: '/cadastro', before() { S().signup = { mode: 'recadastro', step: 0, data: { name: 'Renata Alves', email: 'renata.alves@email.com', phone: '(35) 3821-0090', crn: 'CRN-9 31245', uf: 'MG', city: 'Lavras', specialties: [], workplace: '', ig: '', interests: [], password: '' } }; }, sel: '[data-tour="signup-form"]', title: 'Cadastro já preenchido', text: 'Os campos em verde vieram do histórico. Os em amarelo provavelmente estão desatualizados. Ela só confirma e completa o que falta.' },
        { go: '/cadastro', before() { const d = S().signup.data; Object.assign(d, { phone: '(35) 99812-4410', password: 'demo1234', specialties: ['Clínica', 'Esportiva'], workplace: 'Consultório próprio' }); S().signup.step = 2; }, sel: '[data-tour="signup-form"]', title: 'Dados que viram inteligência', text: 'Especialidade, cidade e local de atuação são o que permite, depois, achar “a nutri de Salvador” ou escolher quem recebe um lançamento.' },
        { go: '/cadastro/concluido', before() { const d = S().signup.data; Object.assign(d, { interests: ['Receitas práticas', 'Lançamentos Verde Campo'], ig: '@renata.alves.nutri', terms: true, cEmail: true, cRD: true }); Object.assign(S().me, { name: 'Dra. Renata Alves', ig: d.ig, specialties: d.specialties.slice(), workplace: d.workplace, phone: d.phone }); if (!S().rdLog.length) S().rdLog.unshift({ at: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }), who: 'Dra. Renata Alves', type: 'signup', what: 'Lead atualizado (recadastro) · 9 campos', tags: ['espaco-nutri', 'mg', 'clínica', 'esportiva'] }); S().signup.done = true; if (!S().me.lifetime || S().me.lifetime < 1430) { S().me.points += 150; S().me.lifetime = (S().me.lifetime || 1280) + 150; } }, sel: '[data-tour="signup-done"]', title: 'Pronto em 2 minutos', text: 'Cadastro concluído, pontos creditados e consentimentos LGPD registrados.' },
        { go: '/admin/integracoes', before() { S().signup = null; }, sel: '[data-tour="rd"]', title: 'Já está no RD Station', text: 'O contato foi atualizado no RD na hora, com tags de região e especialidade. A equipe continua usando o RD como hoje, agora com dados confiáveis.' },
      ],
    },
    {
      id: 'salvador', icon: 'pin', bg: 'var(--teal-50)', fg: 'var(--teal)', who: 'Verde Campo',
      title: 'Evento em Salvador: quem convidar?',
      desc: 'Encontrar as nutricionistas de uma cidade e convidar em poucos cliques.',
      steps: [
        { go: '/admin/nutricionistas', before() { App.sel.clear(); App.selAll = false; }, sel: '[data-tour="map"]', title: 'A base inteira no mapa', text: 'Cada estado mostra quantas nutricionistas temos. Os filtros acima mudam o mapa na hora.' },
        { go: '/admin/nutricionistas?uf=BA', sel: '[data-tour="cities"]', title: 'Bahia, cidade por cidade', text: 'Clicando na Bahia, aparece a distribuição por cidade. Salvador concentra a maior parte.' },
        { go: '/admin/nutricionistas?uf=BA&city=Salvador&ig=handle', sel: '[data-tour="list"]', title: 'Salvador, com Instagram', text: 'Filtramos Salvador e quem informou o Instagram, ordenado por alcance. Clique em qualquer nome para ver a ficha completa.' },
        { go: '/admin/nutricionistas?uf=BA&city=Salvador&ig=handle', before() { App.sel.clear(); window.VC.nutris.filter((n) => n.city === 'Salvador' && n.ig).forEach((n) => App.sel.add(n.id)); App.selAll = true; }, sel: '[data-tour="bulk"]', title: 'Ação em lote', text: 'Com a seleção feita, dá para convidar para um evento, marcar no RD Station, incluir num envio de produto ou exportar.' },
        { go: '/admin/eventos', before() { const e = S().events.find((x) => x.id === 'e1'); if (e && e.status === 'rascunho') { e.invited = App.estimate(window.VC.nutris.filter((n) => n.city === 'Salvador' && n.ig)); e.confirmed = 12; e.status = 'convites enviados'; } App.sel.clear(); App.selAll = false; }, sel: '[data-tour="events"]', title: 'Convites enviados', text: 'O Café com Nutris de Salvador já tem convidadas e as primeiras confirmações. O convite sai por e-mail, na plataforma e no WhatsApp de quem autorizou.' },
      ],
    },
    {
      id: 'seeding', icon: 'package', bg: 'var(--sun-100)', fg: '#9a6212', who: 'Verde Campo + Nutricionista',
      title: 'Lançamento: quem recebe o produto',
      desc: 'Seleção por dados, confirmação de endereço e retorno medido no Instagram.',
      steps: [
        { go: '/admin/envios', sel: '[data-tour="seed-card"]', title: 'Campanha de lançamento', text: 'Para o Iogurte Grego Proteico, a Verde Campo define os critérios: especialidade, região e desempenho no Instagram.' },
        { go: '/admin/envios/s1', before() { const c = S().seeding.find((x) => x.id === 's1'); if (c.status !== 'em seleção') { c.status = 'em seleção'; c.recipients = []; c.funnel = { selecionadas: 0, confirmaram: 0, enviados: 0, entregues: 0, postaram: 0 }; } }, sel: '[data-tour="seed-pick"]', title: 'Seleção sugerida', text: 'A plataforma ranqueia as candidatas por aderência. A equipe ajusta à mão e confirma.' },
        { go: '/app', before() { const c = S().seeding.find((x) => x.id === 's1'); if (c.status === 'em seleção') App.seedConfirm(c); S().seedingAddress = null; }, sel: '[data-tour="nutri-seeding"]', title: 'A nutricionista é avisada', text: 'Ela recebe o aviso na plataforma e por e-mail, e confirma o endereço. Nada é enviado sem essa confirmação.' },
        { go: '/admin/envios/s1', before() { S().seedingAddress = 'ok'; const c = S().seeding.find((x) => x.id === 's1'); App.seedAdvance(c); App.seedAdvance(c); App.seedAdvance(c); App.seedAdvance(c); }, sel: null, title: 'Do envio à publicação', text: 'O funil acompanha cada etapa: confirmou, enviado, entregue e publicou. O status de cada destinatária fica na lista.' },
        { go: '/admin/instagram', sel: null, title: 'Retorno medido', text: 'Para quem conectou o Instagram, os posts com a marca são coletados com alcance e análise dos comentários.' },
      ],
    },
    {
      id: 'engaj', icon: 'flame', bg: 'var(--coral-100)', fg: '#b03e36', who: 'Nutricionista',
      title: 'O dia a dia da nutricionista',
      desc: 'Conteúdo, pontos, desafios e recompensas que mantêm a comunidade ativa.',
      steps: [
        { go: '/app', sel: '[data-tour="nutri-home"]', title: 'Uma home feita para ela', text: 'Conteúdo da semana, pontos, nível e posição no ranking do estado, logo na entrada.' },
        { go: '/app/conteudos/c1', sel: '[data-tour="read-done"]', title: 'Conteúdo que vale pontos', text: 'O conteúdo semanal sai do e-mail e passa a morar aqui, com materiais para baixar e pontos por leitura.' },
        { go: '/app/desafios', sel: '[data-tour="challenge"]', title: 'Desafios', text: 'Publicou um Reels com a hashtag? A plataforma identifica e credita os pontos.' },
        { go: '/app/ranking', sel: null, title: 'Ranking', text: 'Ranking por estado e nacional, para estimular a participação contínua.' },
        { go: '/app/recompensas', sel: null, title: 'Recompensas', text: 'Os pontos viram kits, ingressos de congresso e mentorias, com estoque controlado pela Verde Campo.' },
        { go: '/admin', sel: '[data-tour="admin-kpis"]', title: 'E tudo vira dado', text: 'Do lado da Verde Campo, cada interação vira indicador para decidir e apresentar à diretoria.' },
      ],
    },
  ];
})();

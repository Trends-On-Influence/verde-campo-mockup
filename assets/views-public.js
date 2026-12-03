/* Telas públicas: landing, convite de recadastro, cadastro em etapas, login */
(function () {
  'use strict';
  const { route, on, esc, fmt, toast, modal, modalH, closeModal, go, save, render } = App;
  const VC = window.VC;

  const pubNav = () => `
    <header class="pub-nav"><div class="in">
      <a href="#/" data-go="/"><img src="assets/logo-espaco-nutri.png" alt="Espaço Nutri por Verde Campo"></a>
      <nav><a href="#beneficios" data-act="scroll" data-to="beneficios">Benefícios</a><a href="#como" data-act="scroll" data-to="como">Como funciona</a><a href="#conteudos" data-act="scroll" data-to="conteudos">Conteúdos</a></nav>
      <div class="right"><button class="btn btn-ghost" data-go="/entrar">Entrar</button><button class="btn btn-primary" data-act="new-signup" data-tour="cta-signup">Criar conta grátis</button></div>
    </div></header>`;

  // ------------------------------------------------------------ landing
  route('/', { shell: 'public', title: 'Início' }, () => {
    on('scroll', (el) => { const t = document.getElementById(el.dataset.to); if (t) t.scrollIntoView({ behavior: 'smooth' }); });
    on('locked', () => modal(modalH('Conteúdo exclusivo para nutricionistas', 'Os materiais completos ficam na área logada do Espaço Nutri. É gratuito e leva 2 minutos.') +
      `<div class="modal-b"><div class="notice">${icon('shield', 18)}<div>Pedimos seu CRN para garantir que o conteúdo técnico chegue só a profissionais de nutrição.</div></div></div>
       <div class="modal-f"><button class="btn btn-ghost" data-go="/entrar" data-act="close-go" data-to="/entrar">Já tenho conta</button><button class="btn btn-primary" data-act="close-go" data-to="/cadastro">Criar conta grátis</button></div>`, { nofocus: true }));
    on('close-go', (el) => { closeModal(); go(el.dataset.to); });

    const preview = VC.CONTENTS.slice(0, 3);
    return `<div class="landing">${pubNav()}
      <section class="wrap hero">
        <div>
          <span class="eyebrow">${icon('leaf', 14)} Programa gratuito para nutricionistas com CRN ativo</span>
          <h1>Ciência, receitas e <em>comunidade</em> para a sua prática.</h1>
          <p class="lead">O Espaço Nutri agora é uma plataforma: conteúdo exclusivo toda semana, trilhas com certificado, eventos na sua cidade e desafios que viram produtos e experiências Verde Campo.</p>
          <div class="ctas">
            <button class="btn btn-primary btn-lg" data-act="new-signup">Criar minha conta ${icon('arrow', 16)}</button>
            <button class="btn btn-ghost btn-lg" data-go="/convite" data-tour="recad-entry">${icon('refresh', 16)} Já recebo os e-mails: atualizar cadastro</button>
          </div>
          <div class="trust"><span>${icon('checkCircle', 15)} 26 mil+ nutricionistas</span><span>${icon('shield', 15)} Dados protegidos (LGPD)</span><span>${icon('cap', 15)} Certificados nas trilhas</span></div>
        </div>
        <div class="hero-art">
          <div class="hero-card">
            <div class="row-between" style="margin-bottom:14px"><div class="row">${App.avatar('Dra. Renata Alves', 'sm')}<div><b style="font-size:13.5px">Olá, Renata</b><div class="small muted">Nível Broto · 1.280 pts</div></div></div><span class="pts">${icon('star', 13)} 1.280</span></div>
            <div class="thumb teal" style="height:130px;padding:16px;align-items:end;justify-items:start"><div style="position:relative;z-index:1"><span class="tag" style="background:rgba(255,255,255,.2);color:#fff">Conteúdo da semana</span><div style="font-weight:800;font-size:15px;margin-top:6px;max-width:280px">Lactose zero: o que a evidência diz</div></div></div>
            <div style="margin-top:14px" class="stack-sm">
              <div class="row-between small"><span class="strong">Trilha: Lácteos na prática clínica</span><span class="muted">2/6</span></div>
              <div class="progress"><i style="width:33%"></i></div>
            </div>
            <div class="row" style="margin-top:14px;padding:12px;border-radius:12px;background:var(--sun-100)">${icon('flame', 18)}<div class="small"><b>Desafio Verão com Verde Campo</b><div class="muted">+500 pts · termina em 31/03</div></div></div>
          </div>
          <div class="float" style="left:-40px;bottom:-26px"><span class="ico tag leaf" style="padding:0;width:34px;height:34px;justify-content:center">${icon('calendar', 16)}</span><div>Café com Nutris<div class="small muted" style="font-weight:600">Salvador · 18/03</div></div></div>
          <div class="float" style="right:-20px;top:-18px"><span class="ico tag sun" style="padding:0;width:34px;height:34px;justify-content:center">${icon('gift', 16)}</span><div>Kit degustação<div class="small muted" style="font-weight:600">resgatado com pontos</div></div></div>
        </div>
      </section>

      <section class="section" id="beneficios" style="background:#fff"><div class="wrap">
        <span class="eyebrow">O que você encontra</span>
        <h2 class="big" style="margin-top:12px">Tudo o que o Espaço Nutri já oferece, num só lugar.</h2>
        <div class="benefits">
          ${[['book', 'teal', 'Conteúdo exclusivo semanal', 'Artigos com evidência, fichas técnicas e materiais prontos para seus pacientes.'],
             ['cap', 'leaf', 'Trilhas com certificado', 'Minicursos curtos sobre lácteos, nutrição esportiva, envelhecimento e mais.'],
             ['trophy', 'sun', 'Desafios e recompensas', 'Participe, acumule pontos e troque por kits, eventos e mentorias.'],
             ['pin', 'coral', 'Eventos na sua região', 'Encontros presenciais e lives com convite para quem é da sua cidade.']]
            .map(([ic, tone, t, d]) => `<div class="benefit"><div class="ico tag ${tone}" style="padding:0;width:44px;height:44px;justify-content:center;border-radius:12px">${icon(ic, 20)}</div><h3>${t}</h3><p>${d}</p></div>`).join('')}
        </div>
      </div></section>

      <section class="section" id="conteudos"><div class="wrap">
        <div class="row-between" style="flex-wrap:wrap"><div><span class="eyebrow">Esta semana no Espaço Nutri</span><h2 class="big" style="margin-top:12px">Uma prévia do que está lá dentro</h2></div><button class="btn btn-ghost" data-go="/cadastro">Ver todos os conteúdos ${icon('arrow', 15)}</button></div>
        <div class="content-grid" style="margin-top:24px" data-tour="gate">
          ${preview.map((c) => `<article class="card c-card" data-act="locked"><div class="thumb ${c.tone}">${icon(c.cat === 'Receitas' ? 'leaf' : c.cat === 'Ciência' ? 'book' : 'file', 34)}</div>
            <div class="bd"><span class="tag ${c.tone === 'sun' ? 'sun' : 'teal'}">${c.cat}</span><h4>${esc(c.title)}</h4><p class="small muted">${esc(c.summary)}</p>
            <div class="ft"><span>${icon('clock', 13)} ${c.min} min</span><span class="tag">${icon('lock', 12)} Exclusivo</span></div></div></article>`).join('')}
        </div>
      </div></section>

      <section class="section" id="como" style="background:#fff"><div class="wrap">
        <span class="eyebrow">Como funciona</span>
        <h2 class="big" style="margin-top:12px">Comece em 2 minutos</h2>
        <div class="steps3">
          <div class="s"><b class="n">1</b><div><h3 style="font-size:16px">Crie sua conta</h3><p class="muted">Nome, e-mail e CRN. Se você já recebe nossos e-mails, seus dados vêm preenchidos.</p></div></div>
          <div class="s"><b class="n">2</b><div><h3 style="font-size:16px">Conte sobre a sua prática</h3><p class="muted">Especialidade, cidade e interesses para receber o que faz sentido para você.</p></div></div>
          <div class="s"><b class="n">3</b><div><h3 style="font-size:16px">Aproveite e acumule pontos</h3><p class="muted">Leia, faça trilhas, participe de desafios e troque pontos por recompensas.</p></div></div>
        </div>
        <div class="cta-band" style="margin-top:56px">
          <div><h2>Já faz parte do Espaço Nutri por e-mail?</h2><p style="color:#cfe7e2;margin-top:6px">Atualize seus dados e ganhe 150 pontos de boas-vindas.</p></div>
          <button class="btn btn-leaf btn-lg" data-go="/convite">Atualizar meu cadastro ${icon('arrow', 16)}</button>
        </div>
        <footer class="pub-foot"><span>© 2027 Verde Campo · Espaço Nutri</span><span>Termos de uso · Política de privacidade · Preferências de comunicação</span></footer>
      </div></section>
    </div>`;
  });

  // ------------------------------------------------------------ e-mail de convite (recadastro)
  route('/convite', { shell: 'public', title: 'Convite de recadastro' }, () => {
    on('start-recad', () => {
      App.S.signup = { mode: 'recadastro', step: 0, data: { name: 'Renata Alves', email: 'renata.alves@email.com', phone: '(35) 3821-0090', crn: 'CRN-9 31245', uf: 'MG', city: 'Lavras', specialties: [], workplace: '', ig: '', interests: [], password: '' } };
      save(); go('/cadastro');
    });
    return `<div style="background:var(--bg);min-height:calc(100vh - var(--demo-h));padding:1px 16px">
      <div class="notice" style="max-width:760px;margin:24px auto 0">${icon('info', 18)}<div><b>Como as 26 mil nutricionistas chegam à plataforma.</b> A base atual do RD Station recebe este convite em ondas. O link é personalizado: abre o cadastro já preenchido com o que temos, e ela só confirma e completa o que falta.</div></div>
      <div class="mail-client" data-tour="invite-mail">
        <div class="mail-meta"><div><b>Espaço Nutri · Verde Campo</b> &lt;espaconutri@verdecampo.com.br&gt;</div><div>Para: renata.alves@email.com</div><div style="margin-top:6px;color:var(--ink);font-weight:700;font-size:15px">Renata, o Espaço Nutri mudou: confirme seus dados e ganhe 150 pontos</div></div>
        <div class="mail-body"><div class="mail-card">
          <div class="top"><img src="assets/logo-espaco-nutri.png" alt="Espaço Nutri"></div>
          <div class="in">
            <h2>Olá, Renata!</h2>
            <p class="muted" style="font-size:15px;line-height:1.7">O Espaço Nutri agora é uma plataforma exclusiva para nutricionistas. A partir de janeiro, os conteúdos semanais, as trilhas com certificado e os convites para eventos ficam lá dentro.</p>
            <p class="muted" style="font-size:15px;line-height:1.7;margin-top:12px">Já deixamos seu cadastro quase pronto. Leva menos de 2 minutos para confirmar.</p>
            <div style="text-align:center;margin:24px 0"><button class="btn btn-primary btn-lg" data-act="start-recad">Confirmar meus dados ${icon('arrow', 16)}</button></div>
            <div class="row small muted" style="justify-content:center">${icon('gift', 15)} Bônus de 150 pontos para quem confirmar até 31/01</div>
          </div>
        </div></div>
      </div>
    </div>`;
  });

  // ------------------------------------------------------------ cadastro em etapas
  const STEPS = [
    { t: 'Acesso', d: 'Seus dados de contato e senha', req: ['name', 'email', 'phone', 'password'] },
    { t: 'Dados profissionais', d: 'CRN e especialidades', req: ['crn', 'specialties'] },
    { t: 'Onde você atua', d: 'Para convites e eventos na sua região', req: ['uf', 'city', 'workplace'] },
    { t: 'Interesses e Instagram', d: 'Para personalizar sua experiência', req: ['interests'] },
    { t: 'Privacidade', d: 'Consentimentos LGPD', req: ['terms'] },
  ];
  const ensureSignup = () => {
    if (!App.S.signup || App.S.signup.done) App.S.signup = { mode: 'novo', step: 0, data: { name: '', email: '', phone: '', crn: '', uf: '', city: '', specialties: [], workplace: '', ig: '', interests: [], password: '', online: false } };
    return App.S.signup;
  };

  route('/cadastro', { shell: 'public', title: 'Cadastro' }, () => {
    const su = ensureSignup(); const d = su.data; const recad = su.mode === 'recadastro';
    const st = STEPS[su.step];
    const fromRD = recad ? { name: 1, email: 1, crn: 1, uf: 1, city: 1 } : {};
    const outdated = recad ? { phone: 1 } : {};
    const cls = (key) => 'input' + (fromRD[key] ? ' prefilled' : '') + (outdated[key] ? ' outdated' : '');
    const inp = (key, label, ph, type, hint) => `<div class="field"><label for="f-${key}">${label}</label><input id="f-${key}" class="${cls(key)}" type="${type || 'text'}" name="${key}" value="${esc(d[key] || '')}" placeholder="${ph || ''}" data-input="sf">${hint ? '<span class="hint">' + hint + '</span>' : ''}</div>`;
    const chips = (key, opts) => `<div class="chips" data-key="${key}">${opts.map((o) => `<span class="chip ${d[key].includes(o) ? 'on' : ''}" data-act="sf-chip" data-k="${key}" data-v="${esc(o)}" role="checkbox" aria-checked="${d[key].includes(o)}" tabindex="0">${d[key].includes(o) ? icon('check', 13) : ''}${esc(o)}</span>`).join('')}</div>`;

    on('sf-chip', (el) => { const arr = d[el.dataset.k]; const v = el.dataset.v; const i = arr.indexOf(v); if (i >= 0) arr.splice(i, 1); else arr.push(v); save(); render(); });
    on('sf', (el) => { d[el.name] = el.type === 'checkbox' ? el.checked : el.value; el.classList.remove('err'); if (el.name === 'uf') { d.city = ''; save(); render(); } else save(); });
    on('sf-back', () => { if (su.step > 0) { su.step--; save(); render(); } else go(recad ? '/convite' : '/'); });
    on('sf-fill', () => {
      Object.assign(d, { name: d.name || 'Renata Alves', email: d.email || 'renata.alves@email.com', phone: '(35) 99812-4410', password: 'demo1234', crn: d.crn || 'CRN-9 31245', specialties: d.specialties.length ? d.specialties : ['Clínica', 'Esportiva'], uf: d.uf || 'MG', city: d.city || 'Lavras', workplace: d.workplace || 'Consultório próprio', interests: d.interests.length ? d.interests : ['Receitas práticas', 'Evidência científica', 'Lançamentos Verde Campo'], ig: d.ig || '@renata.alves.nutri', terms: true, cEmail: true, cRD: true });
      save(); render(); toast('Exemplo preenchido. É só avançar.', 'sparkles');
    });
    on('sf-next', () => {
      const missing = st.req.filter((key) => Array.isArray(d[key]) ? !d[key].length : !d[key]);
      if (missing.length) {
        missing.forEach((key) => { const el = document.querySelector('[name="' + key + '"]'); if (el) { el.classList.add('err'); if (el.type === 'checkbox') el.closest('.check').classList.add('err'); } });
        toast('Preencha os campos destacados para continuar', 'alert'); return;
      }
      if (su.step < STEPS.length - 1) { su.step++; save(); render(); return; }
      // concluir
      const S = App.S;
      S.me = Object.assign(S.me, { name: 'Dra. ' + d.name.replace(/^\s*dra?\.?\s+/i, ''), first: d.name.replace(/^\s*dra?\.?\s+/i, '').split(' ')[0], email: d.email, phone: d.phone, crn: d.crn, uf: d.uf, city: d.city, specialties: d.specialties.slice(), workplace: d.workplace, ig: d.ig, interests: d.interests.slice(), online: !!d.online, consent: { email: !!d.cEmail, whatsapp: !!d.cWpp, partners: !!d.cRD } });
      S.me.points = recad ? 1280 + 150 : 150; S.me.lifetime = S.me.points;
      if (!recad) { S.read = []; S.saved = []; S.joined = []; S.trails = { t1: 0, t2: 0, t3: 0, t4: 0 }; S.redeemed = []; S.rsvps = []; }
      S.rdLog.unshift({ at: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }), who: S.me.name, type: 'signup', what: recad ? 'Lead atualizado (recadastro) · 9 campos' : 'Novo lead criado · 10 campos', tags: ['espaco-nutri', d.uf.toLowerCase(), ...d.specialties.map((x) => x.toLowerCase())] });
      S.signup.done = true; save(); go('/cadastro/concluido');
    });

    let body = '';
    if (su.step === 0) body = `
      ${recad ? `<div class="notice leaf" style="margin-bottom:20px">${icon('checkCircle', 18)}<div><b>Encontramos seu cadastro no Espaço Nutri.</b> Os campos em verde vieram do nosso histórico. Os campos em amarelo podem estar desatualizados: confira antes de seguir.</div></div>` : ''}
      <div class="stack">${inp('name', 'Nome completo', 'Como está no seu CRN')}
      <div class="grid2">${inp('email', 'E-mail', 'voce@email.com', 'email')}${inp('phone', 'Celular (WhatsApp)', '(00) 00000-0000', 'tel', outdated.phone ? 'Atualizado pela última vez em 2021' : '')}</div>
      ${inp('password', 'Crie uma senha', 'Mínimo de 8 caracteres', 'password', 'Prefere sem senha? Você também pode entrar com um link enviado por e-mail.')}</div>`;
    if (su.step === 1) body = `<div class="stack">
      <div class="grid2">${inp('crn', 'CRN', 'CRN-0 00000', 'text', 'Usado só para confirmar que você é nutricionista.')}<div class="field"><label>Tempo de atuação</label><select class="select" name="years" data-change="sf"><option value="">Selecione</option>${['Até 2 anos', '3 a 5 anos', '6 a 10 anos', 'Mais de 10 anos'].map((o) => `<option ${d.years === o ? 'selected' : ''}>${o}</option>`).join('')}</select></div></div>
      <div class="field"><label>Especialidades <span class="muted" style="font-weight:600">(escolha uma ou mais)</span></label><div name="specialties">${chips('specialties', VC.SPECIALTIES)}</div></div></div>`;
    if (su.step === 2) body = `<div class="stack">
      <div class="grid2"><div class="field"><label for="f-uf">Estado</label><select id="f-uf" class="select ${fromRD.uf ? 'input prefilled' : ''}" name="uf" data-change="sf"><option value="">Selecione</option>${Object.keys(VC.UF).sort().map((u) => `<option value="${u}" ${d.uf === u ? 'selected' : ''}>${VC.UF[u].n}</option>`).join('')}</select></div>
      <div class="field"><label for="f-city">Cidade</label><select id="f-city" class="select ${fromRD.city ? 'input prefilled' : ''}" name="city" data-change="sf" ${d.uf ? '' : 'disabled'}><option value="">${d.uf ? 'Selecione' : 'Escolha o estado primeiro'}</option>${d.uf ? VC.UF[d.uf].cities.concat(d.city && !VC.UF[d.uf].cities.includes(d.city) ? [d.city] : []).map((c) => `<option ${d.city === c ? 'selected' : ''}>${c}</option>`).join('') : ''}</select></div></div>
      <div class="field"><label>Onde você atende principalmente?</label><select class="select" name="workplace" data-change="sf"><option value="">Selecione</option>${VC.WORKPLACES.map((w) => `<option ${d.workplace === w ? 'selected' : ''}>${w}</option>`).join('')}</select></div>
      <label class="check"><input type="checkbox" name="online" ${d.online ? 'checked' : ''} data-change="sf"> Também faço atendimento online</label>
      <div class="notice">${icon('pin', 18)}<div>Sua cidade é usada para convites de eventos e ações na sua região. Ela não aparece publicamente.</div></div></div>`;
    if (su.step === 3) body = `<div class="stack">
      <div class="field"><label>Quais temas mais te interessam?</label><div name="interests">${chips('interests', VC.INTERESTS)}</div></div>
      <div class="field"><label for="f-ig">Seu Instagram profissional <span class="muted" style="font-weight:600">(opcional)</span></label><div class="input-icon">${icon('instagram', 16)}<input id="f-ig" class="input" name="ig" value="${esc(d.ig)}" placeholder="@seuperfil" data-input="sf"></div><span class="hint">Com o Instagram, você pode participar dos desafios e ser convidada para lançamentos e envios de produtos.</span></div></div>`;
    if (su.step === 4) body = `<div class="stack">
      <label class="check"><input type="checkbox" name="terms" ${d.terms ? 'checked' : ''} data-change="sf"> <span>Li e aceito os <a class="link">Termos de uso</a> e a <a class="link">Política de privacidade</a> do Espaço Nutri. <b>(obrigatório)</b></span></label>
      <label class="check"><input type="checkbox" name="cEmail" ${d.cEmail ? 'checked' : ''} data-change="sf"> Quero receber o conteúdo semanal e convites por e-mail.</label>
      <label class="check"><input type="checkbox" name="cWpp" ${d.cWpp ? 'checked' : ''} data-change="sf"> Quero receber avisos de eventos pelo WhatsApp.</label>
      <label class="check"><input type="checkbox" name="cRD" ${d.cRD ? 'checked' : ''} data-change="sf"> Autorizo a Verde Campo a usar meus dados profissionais para me convidar para ações, envios de produto e eventos.</label>
      <div class="notice">${icon('shield', 18)}<div>Você pode mudar essas escolhas ou pedir a exclusão dos seus dados a qualquer momento em <b>Meu perfil → Privacidade</b>.</div></div></div>`;

    return `<div class="auth">
      <aside class="auth-side">
        <img src="assets/logo-espaco-nutri.png" alt="Espaço Nutri">
        <h2>${recad ? 'Confirme seus dados e ganhe 150 pontos.' : 'Faça parte da comunidade de nutricionistas da Verde Campo.'}</h2>
        <div class="auth-steps">${STEPS.map((s, i) => `<div class="st ${i === su.step ? 'on' : i < su.step ? 'done' : ''}"><span class="n">${i < su.step ? icon('check', 14) : i + 1}</span><div>${s.t}<div class="small" style="opacity:.75;font-weight:500">${s.d}</div></div></div>`).join('')}</div>
        <div class="small" style="margin-top:auto;color:#9dbdb7">${icon('plug', 14)} Cada cadastro é salvo automaticamente no RD Station da Verde Campo.</div>
      </aside>
      <main class="auth-main" data-tour="signup-form">
        <div class="row-between"><span class="small muted strong">Etapa ${su.step + 1} de ${STEPS.length}</span><button class="link small" data-act="sf-fill">${icon('sparkles', 14)} Preencher exemplo</button></div>
        <div class="progress" style="margin:10px 0 24px"><i style="width:${(su.step + 1) / STEPS.length * 100}%"></i></div>
        <h1>${st.t}</h1><p class="sub">${st.d}</p>
        ${body}
        <div class="form-foot"><button class="btn btn-ghost" data-act="sf-back">${icon('left', 16)} Voltar</button><button class="btn btn-primary" data-act="sf-next" data-tour="signup-next">${su.step === STEPS.length - 1 ? 'Concluir cadastro' : 'Continuar'} ${icon('right', 16)}</button></div>
        ${su.step === 0 && !recad ? '<p class="small muted" style="margin-top:16px">Já tem conta? <a class="link" data-go="/entrar">Entrar</a></p>' : ''}
      </main>
    </div>`;
  });

  route('/cadastro/concluido', { shell: 'public', title: 'Cadastro concluído' }, () => {
    const S = App.S; const recad = S.signup && S.signup.mode === 'recadastro';
    on('enter-app', () => { S.signup = null; save(); go('/app'); });
    return `<div style="min-height:calc(100vh - var(--demo-h));display:grid;place-items:center;padding:24px;background:var(--cream)">
      <div class="card" style="max-width:520px;width:100%;padding:36px;text-align:center" data-tour="signup-done">
        <div style="width:72px;height:72px;border-radius:50%;background:var(--leaf-100);color:var(--leaf);display:grid;place-items:center;margin:0 auto 16px">${icon('checkCircle', 36)}</div>
        <h1 style="font-size:26px;font-weight:800">${recad ? 'Cadastro atualizado!' : 'Bem-vinda ao Espaço Nutri!'}</h1>
        <p class="muted" style="margin:8px 0 20px">${esc(S.me.name)}, você ganhou <b style="color:var(--ink)">150 pontos</b> de boas-vindas.</p>
        <div class="stack-sm" style="text-align:left;background:var(--bg);border-radius:14px;padding:16px;margin-bottom:22px">
          <div class="row small">${icon('check', 16, 'muted')} Perfil profissional salvo (${esc(S.me.crn)} · ${esc(S.me.city)}/${esc(S.me.uf)})</div>
          <div class="row small">${icon('check', 16, 'muted')} Contato ${recad ? 'atualizado' : 'criado'} no RD Station com as tags de especialidade e região</div>
          <div class="row small">${icon('check', 16, 'muted')} Preferências de comunicação registradas (LGPD)</div>
        </div>
        <button class="btn btn-primary btn-lg btn-block" data-act="enter-app">Entrar na plataforma ${icon('arrow', 16)}</button>
      </div></div>`;
  });

  // ------------------------------------------------------------ login
  route('/entrar', { shell: 'public', title: 'Entrar' }, () => {
    on('login', () => go('/app'));
    on('magic', () => { modal(modalH('Link enviado!', 'Enviamos um link de acesso para o seu e-mail. Ele vale por 15 minutos.') + `<div class="modal-f"><button class="btn btn-primary" data-act="magic-ok">Simular clique no link</button></div>`, { nofocus: true }); });
    on('magic-ok', () => { closeModal(); go('/app'); });
    return `<div style="min-height:calc(100vh - var(--demo-h));display:grid;place-items:center;padding:24px;background:var(--cream)">
      <div class="card" style="max-width:420px;width:100%;padding:32px">
        <img src="assets/logo-espaco-nutri.png" alt="Espaço Nutri" style="height:56px;display:block;margin:0 auto 20px">
        <h1 style="font-size:22px;font-weight:800;text-align:center">Entrar no Espaço Nutri</h1>
        <p class="muted" style="text-align:center;margin:6px 0 22px">Área exclusiva para nutricionistas</p>
        <div class="stack">
          <div class="field"><label>E-mail</label><input class="input" value="renata.alves@email.com"></div>
          <div class="field"><label>Senha</label><input class="input" type="password" value="demo1234"></div>
          <button class="btn btn-primary btn-block" data-act="login">Entrar</button>
          <div class="row" style="gap:10px"><div class="divider" style="flex:1"></div><span class="small muted">ou</span><div class="divider" style="flex:1"></div></div>
          <button class="btn btn-ghost btn-block" data-act="magic">${icon('mail', 16)} Receber link de acesso por e-mail</button>
        </div>
        <p class="small muted" style="text-align:center;margin-top:18px">Ainda não tem conta? <a class="link" data-act="new-signup">Cadastre-se</a></p>
      </div></div>`;
  });
})();

/* ==========================================================================
   Espaço Nutri — dados simulados (determinísticos) do mockup
   Nenhum dado aqui é real: nomes, CRNs e perfis são fictícios.
   ========================================================================== */
(function () {
  'use strict';

  // PRNG determinístico para o mockup sempre mostrar os mesmos dados
  let seed = 20261202;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const int = (a, b) => Math.floor(a + rnd() * (b - a + 1));

  // Distribuição da base (26k+) por UF — simulação proporcional à população
  const UF = {
    SP: { n: 'São Paulo', total: 7420, crn: 3, cities: ['São Paulo', 'Campinas', 'Santos', 'Ribeirão Preto', 'São José dos Campos', 'Sorocaba'] },
    MG: { n: 'Minas Gerais', total: 3880, crn: 9, cities: ['Belo Horizonte', 'Juiz de Fora', 'Uberlândia', 'Montes Claros', 'Lavras', 'Contagem'] },
    RJ: { n: 'Rio de Janeiro', total: 2950, crn: 4, cities: ['Rio de Janeiro', 'Niterói', 'Petrópolis', 'Campos dos Goytacazes'] },
    RS: { n: 'Rio Grande do Sul', total: 1610, crn: 2, cities: ['Porto Alegre', 'Caxias do Sul', 'Pelotas', 'Santa Maria'] },
    PR: { n: 'Paraná', total: 1540, crn: 8, cities: ['Curitiba', 'Londrina', 'Maringá', 'Cascavel'] },
    BA: { n: 'Bahia', total: 1480, crn: 5, cities: ['Salvador', 'Feira de Santana', 'Vitória da Conquista', 'Ilhéus', 'Lauro de Freitas'] },
    SC: { n: 'Santa Catarina', total: 1050, crn: 10, cities: ['Florianópolis', 'Joinville', 'Blumenau', 'Balneário Camboriú'] },
    GO: { n: 'Goiás', total: 820, crn: 1, cities: ['Goiânia', 'Anápolis', 'Aparecida de Goiânia'] },
    PE: { n: 'Pernambuco', total: 790, crn: 6, cities: ['Recife', 'Olinda', 'Caruaru', 'Petrolina'] },
    DF: { n: 'Distrito Federal', total: 760, crn: 1, cities: ['Brasília', 'Taguatinga', 'Águas Claras'] },
    CE: { n: 'Ceará', total: 690, crn: 6, cities: ['Fortaleza', 'Juazeiro do Norte', 'Sobral'] },
    ES: { n: 'Espírito Santo', total: 520, crn: 4, cities: ['Vitória', 'Vila Velha', 'Serra'] },
    PA: { n: 'Pará', total: 450, crn: 7, cities: ['Belém', 'Ananindeua', 'Santarém'] },
    MT: { n: 'Mato Grosso', total: 360, crn: 1, cities: ['Cuiabá', 'Várzea Grande', 'Rondonópolis'] },
    MS: { n: 'Mato Grosso do Sul', total: 340, crn: 3, cities: ['Campo Grande', 'Dourados'] },
    PB: { n: 'Paraíba', total: 300, crn: 6, cities: ['João Pessoa', 'Campina Grande'] },
    RN: { n: 'Rio Grande do Norte', total: 280, crn: 6, cities: ['Natal', 'Mossoró'] },
    AM: { n: 'Amazonas', total: 270, crn: 7, cities: ['Manaus', 'Parintins'] },
    MA: { n: 'Maranhão', total: 260, crn: 6, cities: ['São Luís', 'Imperatriz'] },
    AL: { n: 'Alagoas', total: 210, crn: 6, cities: ['Maceió', 'Arapiraca'] },
    PI: { n: 'Piauí', total: 200, crn: 6, cities: ['Teresina', 'Parnaíba'] },
    SE: { n: 'Sergipe', total: 170, crn: 5, cities: ['Aracaju', 'Itabaiana'] },
    RO: { n: 'Rondônia', total: 120, crn: 7, cities: ['Porto Velho', 'Ji-Paraná'] },
    TO: { n: 'Tocantins', total: 110, crn: 1, cities: ['Palmas', 'Araguaína'] },
    AC: { n: 'Acre', total: 60, crn: 7, cities: ['Rio Branco'] },
    AP: { n: 'Amapá', total: 50, crn: 7, cities: ['Macapá'] },
    RR: { n: 'Roraima', total: 40, crn: 7, cities: ['Boa Vista'] },
  };

  // Grade (cartograma) do Brasil: [linha, coluna]
  const GRID = {
    RR: [0, 2], AP: [0, 4],
    AM: [1, 1], PA: [1, 3], MA: [1, 4], CE: [1, 5], RN: [1, 6],
    AC: [2, 0], RO: [2, 1], MT: [2, 2], TO: [2, 3], PI: [2, 4], PE: [2, 5], PB: [2, 6],
    MS: [3, 2], GO: [3, 3], DF: [3, 4], BA: [3, 5], AL: [3, 6],
    SP: [4, 3], MG: [4, 4], ES: [4, 5], SE: [4, 6],
    PR: [5, 3], RJ: [5, 4],
    SC: [6, 3],
    RS: [7, 2],
  };

  const SPECIALTIES = ['Clínica', 'Esportiva', 'Materno-infantil', 'Funcional', 'Gerontologia', 'Comportamental', 'Oncológica', 'Saúde coletiva'];
  const WORKPLACES = ['Consultório próprio', 'Clínica', 'Hospital', 'Academia / estúdio', 'Atendimento online', 'UBS / saúde pública'];
  const INTERESTS = ['Receitas práticas', 'Evidência científica', 'Materiais para pacientes', 'Lançamentos Verde Campo', 'Eventos e congressos', 'Nutrição esportiva', 'Alimentação infantil', 'Intolerância à lactose'];

  const FIRST = ['Ana', 'Beatriz', 'Camila', 'Daniela', 'Fernanda', 'Gabriela', 'Helena', 'Isabela', 'Juliana', 'Larissa', 'Mariana', 'Natália', 'Paula', 'Rafaela', 'Renata', 'Sabrina', 'Tatiana', 'Vanessa', 'Lívia', 'Carolina', 'Priscila', 'Bruna', 'Letícia', 'Aline', 'Thaís', 'Marcela', 'Patrícia', 'Luana', 'Bruno', 'Felipe', 'Rodrigo', 'Lucas', 'Gustavo', 'Thiago'];
  const LAST = ['Almeida', 'Barbosa', 'Cardoso', 'Costa', 'Dias', 'Ferreira', 'Gomes', 'Lima', 'Martins', 'Melo', 'Moreira', 'Nascimento', 'Oliveira', 'Pereira', 'Ribeiro', 'Rocha', 'Santos', 'Silva', 'Souza', 'Teixeira', 'Vieira', 'Campos', 'Freitas', 'Pires', 'Batista', 'Moura', 'Nogueira', 'Azevedo'];

  const strip = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  // Amostra navegável: ~5 registros por 1.000 da base, mínimo 2 por UF
  const nutris = [];
  let id = 1;
  Object.keys(UF).forEach((uf) => {
    const info = UF[uf];
    const sample = Math.max(2, Math.round(info.total / 190));
    for (let i = 0; i < sample; i++) {
      const male = rnd() < 0.08;
      const first = male ? pick(FIRST.slice(-6)) : pick(FIRST.slice(0, -6));
      const last = pick(LAST);
      const city = i < 2 ? info.cities[0] : (rnd() < 0.5 ? info.cities[0] : pick(info.cities));
      const hasHandle = rnd() < 0.72;
      const igLinked = hasHandle && rnd() < 0.45;
      const followers = hasHandle ? Math.round(Math.pow(rnd(), 2.2) * 85000 + 600) : 0;
      const status = rnd() < 0.38 ? 'recadastrada' : (rnd() < 0.12 ? 'nova' : 'pendente');
      const s1 = pick(SPECIALTIES);
      let s2 = pick(SPECIALTIES); if (s2 === s1) s2 = null;
      nutris.push({
        id: id++,
        name: (male ? 'Dr. ' : 'Dra. ') + first + ' ' + last,
        first, uf, city,
        crn: 'CRN-' + info.crn + ' ' + int(10000, 59999),
        specialties: s2 ? [s1, s2] : [s1],
        workplace: pick(WORKPLACES),
        years: int(1, 22),
        ig: hasHandle ? '@' + strip(first) + '.' + strip(last) + pick(['.nutri', '_nutri', 'nutri', '.nutricionista', '']) : null,
        igLinked,
        followers,
        engagement: hasHandle ? +(1.2 + rnd() * 6.3).toFixed(1) : 0,
        status: status === 'pendente' ? 'pendente' : status,
        partner: rnd() < 0.1,
        points: status === 'pendente' ? 0 : int(80, 4200),
        lastSeen: status === 'pendente' ? null : int(0, 40),
        phone: '(' + int(11, 99) + ') 9' + int(1000, 9999) + '-' + int(1000, 9999),
        email: strip(first) + '.' + strip(last) + int(1, 99) + '@email.com',
        online: rnd() < 0.4,
      });
    }
  });

  // Fixa algumas personas que aparecem nas jornadas
  const salvador = nutris.filter((n) => n.city === 'Salvador');
  if (salvador[0]) Object.assign(salvador[0], { name: 'Dra. Juliana Moura', first: 'Juliana', ig: '@ju.moura.nutri', igLinked: true, followers: 48200, engagement: 5.8, status: 'recadastrada', partner: true, specialties: ['Esportiva', 'Funcional'], points: 3480 });
  if (salvador[1]) Object.assign(salvador[1], { name: 'Dra. Camila Rocha', first: 'Camila', ig: '@camilarocha.nutri', igLinked: true, followers: 21900, engagement: 6.4, status: 'recadastrada', specialties: ['Materno-infantil'], points: 2210 });

  const CONTENTS = [
    { id: 'c1', cat: 'Ciência', title: 'Lactose zero: o que a evidência diz sobre tolerância e adesão', min: 6, week: 'Semana 7', tone: 'teal', exclusive: true, pts: 10, summary: 'Revisão de 14 estudos sobre consumo de lácteos sem lactose e impacto na adesão a planos alimentares.' },
    { id: 'c2', cat: 'Receitas', title: '5 lanches de verão com iogurte natural para levar à academia', min: 4, week: 'Semana 7', tone: 'leaf', exclusive: false, pts: 5, summary: 'Receitas rápidas com macros calculados, prontas para compartilhar com pacientes.' },
    { id: 'c3', cat: 'Material para pacientes', title: 'Guia ilustrado: proteína ao longo do dia para idosos', min: 3, week: 'Semana 6', tone: 'sun', exclusive: true, pts: 10, summary: 'PDF editável com a sua marca e CRN para entregar no consultório.' },
    { id: 'c4', cat: 'Produtos', title: 'Ficha técnica: linha Verde Campo Whey Zero Lactose', min: 2, week: 'Semana 6', tone: 'teal', exclusive: true, pts: 5, summary: 'Composição, aminograma e sugestões de uso clínico.' },
    { id: 'c5', cat: 'Ciência', title: 'Microbiota e fermentados: quando recomendar kefir e iogurte', min: 8, week: 'Semana 5', tone: 'leaf', exclusive: true, pts: 10, summary: 'Quadro-resumo das indicações e contraindicações mais citadas.' },
    { id: 'c6', cat: 'Receitas', title: 'Café da manhã em família em 10 minutos', min: 3, week: 'Semana 5', tone: 'sun', exclusive: false, pts: 5, summary: 'Ideias para rotina com crianças, com versões sem lactose.' },
    { id: 'c7', cat: 'Material para pacientes', title: 'Cartaz de consultório: hidratação no verão', min: 1, week: 'Semana 4', tone: 'coral', exclusive: true, pts: 5, summary: 'Arte em A3 pronta para impressão.' },
    { id: 'c8', cat: 'Ciência', title: 'Sarcopenia: estratégias proteicas com alimentos do dia a dia', min: 7, week: 'Semana 4', tone: 'teal', exclusive: true, pts: 10, summary: 'Como distribuir proteína em refeições acessíveis para o paciente idoso.' },
  ];

  const TRAILS = [
    { id: 't1', title: 'Lácteos na prática clínica', level: 'Intermediário', hours: 3, tone: 'teal', lessons: ['Lactose, caseína e proteínas do soro', 'Intolerância x alergia: como conduzir', 'Lácteos e saúde óssea', 'Rótulos: o que observar', 'Caso clínico guiado', 'Avaliação final'] },
    { id: 't2', title: 'Nutrição esportiva para o dia a dia', level: 'Iniciante', hours: 2, tone: 'leaf', lessons: ['Fome, treino e timing', 'Proteína: quanto e quando', 'Lanches pré e pós-treino', 'Avaliação final'] },
    { id: 't3', title: 'Comunicação nas redes para nutricionistas', level: 'Iniciante', hours: 2.5, tone: 'sun', lessons: ['Seu posicionamento', 'Roteiro de Reels em 30s', 'Ética do CFN nas redes', 'Parcerias com marcas', 'Avaliação final'] },
    { id: 't4', title: 'Nutrição no envelhecimento', level: 'Avançado', hours: 4, tone: 'coral', lessons: ['Fisiologia do envelhecimento', 'Sarcopenia', 'Disfagia e texturas', 'Plano alimentar na prática', 'Avaliação final'] },
  ];

  const CHALLENGES = [
    { id: 'd1', title: 'Verão com Verde Campo', desc: 'Publique um Reels com uma receita de verão usando um produto Verde Campo e a hashtag #EspaçoNutriVerão.', pts: 500, ends: '31/03', participants: 1284, tone: 'sun', steps: ['Inscreva-se no desafio', 'Publique o Reels com #EspaçoNutriVerão', 'A plataforma identifica o post automaticamente', 'Pontos creditados após validação'] },
    { id: 'd2', title: 'Perfil 100% completo', desc: 'Complete o seu cadastro com especialidade, cidade e Instagram.', pts: 150, ends: 'contínuo', participants: 9812, tone: 'teal', steps: ['Preencha os dados profissionais', 'Informe cidade e área de atuação', 'Adicione seu Instagram'] },
    { id: 'd3', title: 'Maratona de conteúdo', desc: 'Leia 4 conteúdos exclusivos em fevereiro.', pts: 120, ends: '28/02', participants: 3410, tone: 'leaf', steps: ['Leia 4 conteúdos marcados como exclusivos'] },
  ];

  const REWARDS = [
    { id: 'r1', title: 'Kit degustação Verde Campo', desc: '6 produtos da linha para provar e apresentar no consultório.', cost: 800, stock: 120, icon: 'package' },
    { id: 'r2', title: 'Inscrição em congresso de nutrição', desc: 'Ingresso para evento parceiro em 2027.', cost: 4000, stock: 15, icon: 'award' },
    { id: 'r3', title: 'Material de consultório personalizado', desc: 'Kit impresso com seu nome e CRN.', cost: 1200, stock: 60, icon: 'file' },
    { id: 'r4', title: 'Mentoria em grupo com nutri convidada', desc: 'Encontro online de 1h com especialista.', cost: 1500, stock: 40, icon: 'users' },
  ];

  const EVENTS = [
    { id: 'e1', title: 'Café com Nutris — Salvador', city: 'Salvador', uf: 'BA', date: '2027-03-18', time: '9h', place: 'Hotel Fasano Salvador', invited: 0, confirmed: 0, capacity: 40, status: 'rascunho', fromJourney: true },
    { id: 'e2', title: 'Workshop Lácteos & Esporte', city: 'Belo Horizonte', uf: 'MG', date: '2027-03-04', time: '19h', place: 'Espaço Savassi', invited: 180, confirmed: 64, capacity: 80, status: 'convites enviados' },
    { id: 'e3', title: 'Live: Proteína no envelhecimento', city: 'Online', uf: '—', date: '2027-02-25', time: '20h', place: 'Transmissão na plataforma', invited: 26000, confirmed: 1890, capacity: 5000, status: 'convites enviados' },
  ];

  const SEEDING = [
    {
      id: 's1', title: 'Lançamento Iogurte Grego Proteico', product: 'Iogurte Grego Proteico 15g', date: 'Fev/2027', status: 'em seleção',
      criteria: 'Esportiva ou Funcional · Instagram vinculado · engajamento ≥ 4%',
      funnel: { selecionadas: 0, confirmaram: 0, enviados: 0, entregues: 0, postaram: 0 }, recipients: [],
    },
    {
      id: 's2', title: 'Linha Whey Zero Lactose', product: 'Whey Zero Lactose 450g', date: 'Jan/2027', status: 'concluída',
      criteria: 'Esportiva · SP, RJ, MG · seguidores ≥ 5 mil',
      funnel: { selecionadas: 60, confirmaram: 54, enviados: 54, entregues: 52, postaram: 41 }, recipients: 'auto',
    },
  ];

  const TOPICS = [
    { id: 'esportiva', name: 'Nutrição esportiva', icon: 'trophy', tone: 'teal', desc: 'Performance, hipertrofia, hidratação e suplementação com base em evidência.', members: 4120, mod: 'Dra. Ana Brandão (CRN-3)' },
    { id: 'materno', name: 'Materno-infantil', icon: 'heart', tone: 'coral', desc: 'Gestação, amamentação, introdução alimentar e alergias na infância.', members: 3380, mod: 'Dra. Camila Rocha (CRN-5)' },
    { id: 'consultorio', name: 'Consultório', icon: 'users', tone: 'leaf', desc: 'Gestão do consultório, adesão do paciente, materiais e precificação.', members: 5210, mod: 'Equipe Verde Campo' },
    { id: 'redes', name: 'Redes sociais', icon: 'instagram', tone: 'violet', desc: 'Conteúdo, ética em parcerias com marcas e crescimento no Instagram.', members: 2870, mod: 'Equipe TrendsOn' },
    { id: 'clinica', name: 'Nutrição clínica', icon: 'shield', tone: 'sun', desc: 'Intolerâncias, doenças crônicas, microbiota e evidências recentes.', members: 3960, mod: 'Dra. Renata Alves (CRN-9)' },
  ];
  const GROUPS = [
    { id: 'g-ba', name: 'Nutris da Bahia', uf: 'BA', members: 612, next: 'Encontro em Salvador · 18/03' },
    { id: 'g-mg', name: 'Nutris de Minas', uf: 'MG', members: 1840, next: 'Live regional · 10/03' },
    { id: 'g-sp', name: 'Nutris de São Paulo', uf: 'SP', members: 4930, next: 'Workshop presencial · 25/03' },
  ];
  const THREADS = [
    { id: 'f5', topic: 'Nutrição clínica', title: 'Intolerância à lactose autodiagnosticada: como vocês conduzem?', author: 'Dra. Renata Alves', city: 'Lavras/MG', replies: 2, likes: 16, ago: '3 h', views: 280, mine: true,
      body: 'Recebo muitos pacientes que cortaram todos os lácteos por conta própria, sem exame. Antes de liberar, faço um teste gradual com versões zero lactose e iogurte. Como vocês estruturam essa reintrodução?',
      replies_list: [
        { author: 'Dra. Larissa Pires', city: 'Recife/PE', ago: '2 h', likes: 7, text: 'Começo por queijos maturados e iogurte, que costumam ser bem tolerados, e registro sintomas por 2 semanas antes de avançar.' },
        { author: 'Dr. Felipe Andrade', city: 'Porto Alegre/RS', ago: '1 h', likes: 3, text: 'Peço o teste de hidrogênio expirado quando o paciente tem sintomas intensos. Para os leves, a reintrodução gradual resolve.' },
      ] },
    { id: 'f1', topic: 'Nutrição esportiva', title: 'Como vocês ajustam proteína para atletas veganos que aceitam lácteos?', author: 'Dra. Paula Freitas', city: 'Curitiba/PR', replies: 18, likes: 42, ago: '2 h', views: 640,
      body: 'Tenho atendido corredores que se dizem "veganos flexíveis": cortaram carne, mas aceitam iogurte e queijo. Estou chegando em 1,6 g/kg com bastante leguminosa e um lácteo proteico por dia. Vocês fracionam diferente? Usam lácteo no pós-treino ou preferem distribuir ao longo do dia?',
      replies_list: [
        { author: 'Dra. Ana Brandão', city: 'Belo Horizonte/MG', ago: '1 h', likes: 24, best: true, text: 'Distribuo em 4 refeições com 0,3–0,4 g/kg cada. O lácteo proteico entra no pós-treino pela leucina; o restante vem de leguminosa + cereal. Para quem treina de manhã cedo, o iogurte antes de dormir ajuda bastante.' },
        { author: 'Equipe Verde Campo', city: 'Nutrição Verde Campo', ago: '58 min', likes: 15, official: true, text: 'Deixamos na biblioteca a tabela de composição dos nossos lácteos proteicos (proteína, leucina e lactose por porção) para facilitar o cálculo. Está em Conteúdos › Esportiva.' },
        { author: 'Dr. Felipe Andrade', city: 'Porto Alegre/RS', ago: '40 min', likes: 6, text: 'Mesmo esquema aqui. Só atenção com quem tem baixa tolerância à lactose: vale optar pelas versões zero lactose.' },
      ] },
    { id: 'f2', topic: 'Consultório', title: 'Materiais impressos ainda funcionam com pacientes mais jovens?', author: 'Dra. Larissa Pires', city: 'Recife/PE', replies: 9, likes: 21, ago: '5 h', views: 310,
      body: 'Percebi que pacientes abaixo dos 30 quase não levam o material impresso. Estou testando mandar o PDF pelo WhatsApp logo após a consulta. Alguém já mediu adesão de um formato vs. outro?',
      replies_list: [
        { author: 'Dra. Beatriz Nogueira', city: 'São Paulo/SP', ago: '4 h', likes: 11, best: true, text: 'Mando o PDF personalizado (com meu nome e CRN) no WhatsApp e imprimo só para quem pede. O retorno na consulta seguinte melhorou bastante.' },
        { author: 'Dra. Helena Dias', city: 'Fortaleza/CE', ago: '3 h', likes: 4, text: 'Os materiais da plataforma já saem com nosso CRN, isso ajudou a parecer menos "propaganda de marca".' },
      ] },
    { id: 'f3', topic: 'Materno-infantil', title: 'Introdução alimentar e iogurte natural: a partir de quando?', author: 'Dra. Camila Rocha', city: 'Salvador/BA', replies: 31, likes: 77, ago: 'ontem', views: 1820,
      body: 'Muitas mães me perguntam sobre iogurte natural antes de 1 ano. Sigo o guia do Ministério da Saúde, mas queria ouvir como vocês orientam na prática, principalmente em famílias com histórico de APLV.',
      replies_list: [
        { author: 'Dra. Juliana Moura', city: 'Salvador/BA', ago: 'ontem', likes: 19, best: true, text: 'Sem histórico de alergia, oriento iogurte natural integral sem açúcar a partir dos 6 meses, como parte das refeições, nunca substituindo o leite materno. Com histórico de APLV, só após avaliação do pediatra.' },
        { author: 'Equipe Verde Campo', city: 'Nutrição Verde Campo', ago: 'ontem', likes: 12, official: true, text: 'Publicamos um material para pais sobre introdução de lácteos, revisado por nutricionista materno-infantil. Você pode baixá-lo com seu nome e CRN em Conteúdos.' },
        { author: 'Dra. Mariana Lima', city: 'Goiânia/GO', ago: '20 h', likes: 3, text: 'Ótima discussão! Alguém tem referência recente sobre exposição precoce e tolerância?' },
      ] },
    { id: 'f4', topic: 'Redes sociais', title: 'Parcerias com marcas: como vocês comunicam isso ao paciente?', author: 'Dra. Beatriz Nogueira', city: 'São Paulo/SP', replies: 14, likes: 38, ago: 'ontem', views: 920,
      body: 'Recebi produtos para testar e quero falar disso no Instagram sem perder credibilidade. Como vocês sinalizam a parceria e o que o CFN permite?',
      replies_list: [
        { author: 'Equipe TrendsOn', city: 'Influência · TrendsOn', ago: 'ontem', likes: 17, official: true, text: 'Use sempre #publi ou "recebido" quando o produto foi enviado, e fale da sua experiência real. O guia de boas práticas (CFN + CONAR) está na trilha "Nutri nas redes".' },
        { author: 'Dra. Paula Freitas', city: 'Curitiba/PR', ago: '22 h', likes: 8, text: 'Eu conto o porquê de indicar o produto (composição, rótulo). Os pacientes gostam da transparência.' },
      ] },
  ];

  const IG_POSTS = [
    { who: 'Dra. Juliana Moura', handle: '@ju.moura.nutri', type: 'Reels', tag: '#EspaçoNutriVerão', views: 38400, likes: 2910, comments: 184, sentiment: [72, 21, 7], tone: 'sun' },
    { who: 'Dra. Camila Rocha', handle: '@camilarocha.nutri', type: 'Carrossel', tag: '@verdecampo', views: 12100, likes: 1480, comments: 96, sentiment: [81, 15, 4], tone: 'leaf' },
    { who: 'Dra. Mariana Lima', handle: '@mari.lima.nutri', type: 'Reels', tag: '#EspaçoNutriVerão', views: 22700, likes: 1720, comments: 132, sentiment: [64, 28, 8], tone: 'teal' },
    { who: 'Dra. Helena Dias', handle: '@helenadias_nutri', type: 'Stories', tag: '@verdecampo', views: 5400, likes: 0, comments: 0, sentiment: [0, 0, 0], tone: 'coral' },
    { who: 'Dra. Fernanda Melo', handle: '@fe.melo.nutri', type: 'Reels', tag: '#EspaçoNutriVerão', views: 9800, likes: 860, comments: 51, sentiment: [70, 24, 6], tone: 'teal' },
    { who: 'Dra. Gabriela Souza', handle: '@gabisouza.nutri', type: 'Carrossel', tag: '@verdecampo', views: 7300, likes: 940, comments: 63, sentiment: [77, 19, 4], tone: 'leaf' },
  ];

  const total = Object.values(UF).reduce((a, u) => a + u.total, 0);

  window.VC = {
    UF, GRID, SPECIALTIES, WORKPLACES, INTERESTS, nutris, total,
    CONTENTS, TRAILS, CHALLENGES, REWARDS, EVENTS, SEEDING, THREADS, TOPICS, GROUPS, IG_POSTS,
    // Quantas nutricionistas a amostra representa (para escalar contagens exibidas)
    scale: total / nutris.length,
  };
})();

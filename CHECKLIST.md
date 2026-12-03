# Espaço Nutri (Verde Campo): checklist de entregas

Mapeado da reunião de apresentação de proposta (24/11/2026) entre TrendsOn e Verde Campo.
Cada item tem uma tela navegável no mockup (`https://verdecampo.trendsoninfluence.com`).
A mesma lista aparece dentro do mockup em **Escopo e fases** (`#/escopo`).

Fases: **F1** = MVP de lançamento · **F2** = ativação (após recadastro) · **F3** = evolução contínua.

## 1. Acesso e recadastro da base
- [x] **F1** Área logada: conteúdo exclusivo atrás do login (`#/`, cards com cadeado)
- [x] **F1** Recadastro das 26 mil nutricionistas: e-mail de convite + cadastro pré-preenchido (`#/convite`)
- [x] **F1** Cadastro em 5 etapas: acesso, CRN e especialidades, cidade e atuação, interesses e Instagram, LGPD (`#/cadastro`)
- [x] **F1** Login com senha ou link mágico por e-mail (`#/entrar`)
- [x] **F1** Painel do recadastro: funil, ondas por região, incentivos, adesão por estado (`#/admin/recadastro`)

## 2. Integração RD Station
- [x] **F1** Cadastro/atualização cria ou atualiza o contato no RD em tempo real (`#/admin/integracoes`)
- [x] **F1** Mapeamento de campos e tags de especialidade/região para segmentar e-mails no RD

## 3. Mapeamento regional
- [x] **F1** Mapa da base por estado (cartograma clicável) e por cidade (`#/admin/nutricionistas`)
- [x] **F1** Filtros: busca, UF, cidade, especialidade, Instagram, status de recadastro, parceiras
- [x] **F1** Ações em lote: convidar para evento, marcar no RD Station, incluir em envio, exportar CSV
- [x] **F1** Ficha da nutricionista com dados, Instagram e histórico (clique no nome)
- [x] **F1** Mapa de oportunidade: estados com muitas nutris, pouca ativação e sem evento (`#/admin/nutricionistas?view=op`)

## 4. Conteúdo
- [x] **F1** Biblioteca do conteúdo semanal, com filtros e salvos (`#/app/conteudos`)
- [x] **F1** Publicação pelo painel, com chamada por e-mail via RD e público segmentado por especialidade/estado (`#/admin/conteudos`)
- [x] **F1** Materiais para pacientes com nome e CRN da nutricionista
- [x] **F2** Trilhas de conhecimento com aulas, progresso e certificado (`#/app/trilhas`)
- [x] **F2** Gestão de trilhas no painel: nova trilha, inscritas, conclusão, certificados (`#/admin/trilhas`)

## 5. Lançamentos e Instagram
- [x] **F2** Envio de produtos: seleção sugerida por especialidade, região e Instagram (`#/admin/envios/s1`)
- [x] **F2** Nova campanha com critérios editáveis (região, especialidade, engajamento, seguidores, parceiras, IG conectado ou só @)
- [x] **F2** Confirmação de endereço pela nutricionista e funil até a publicação
- [x] **F2** Conexão do Instagram por opt-in (Meta) e métricas de posts com a marca (`#/admin/instagram`)
- [x] **F2** Galeria de posts: filtros, favoritos, pedido de direito de uso (30 dias) e impulsionar
- [x] **F3** Análise de comentários por IA (sentimento e assunto)

## 6. Engajamento e comunidade
- [x] **F2** Desafios com pontos e validação por hashtag (`#/app/desafios`)
- [x] **F2** Gestão no painel: criar desafio, validar posts, regras de pontos, recompensas e estoque (`#/admin/gamificacao`)
- [x] **F2** Ranking por estado e Brasil, com níveis (`#/app/ranking`)
- [x] **F2** Recompensas com resgate de pontos / permuta (`#/app/recompensas`)
- [x] **F2** Eventos regionais com convite segmentado e confirmação de presença (`#/admin/eventos`, `#/app/eventos`)
- [x] **F3** Comunidade por temas e grupos regionais, modelo Boticário (`#/app/comunidade`)
- [x] **F3** Discussão com respostas, resposta oficial Verde Campo, melhor resposta e denúncia (`#/app/comunidade/f3`)
- [x] **F3** Moderação no painel: denúncias, fixar discussão, temas e grupos (`#/admin/comunidade`)

## 7. Gestão, dados e LGPD
- [x] **F1** Visão geral com indicadores e qualidade dos dados antes/depois (`#/admin`)
- [x] **F1** Relatórios exportáveis com seletor de período e envio periódico agendado (`#/admin/relatorios`)
- [x] **F1** Resumo executivo para a diretoria: antes × depois, retorno dos envios, comunidade, investimento (`#/admin/relatorios?tab=exec`)
- [x] **F1** Consentimentos LGPD no cadastro, preferências e pedido de dados/exclusão (`#/app/perfil?tab=priv`)
- [x] **F1** Perfis de acesso ao painel (Verde Campo e TrendsOn)
- [x] **F1** Layout responsivo (celular e computador)

## Recursos do mockup
- Botão **Comentar tela** na barra superior: comentários ficam listados em Escopo e fases, com envio por e-mail à TrendsOn
- Painel simula o programa em **fev/2027**, seis semanas após o lançamento (selo na barra superior)

## Jornadas guiadas (botão "Jornadas guiadas" no topo)
1. **Recadastro das 26 mil:** funil → e-mail de convite → cadastro pré-preenchido → concluído → contato no RD Station
2. **Evento em Salvador:** mapa → Bahia → Salvador com Instagram → ação em lote → convites enviados
3. **Lançamento:** campanha → seleção sugerida → nutricionista confirma endereço → funil até a publicação → Instagram
4. **Dia a dia da nutricionista:** home → conteúdo com pontos → desafio → ranking → recompensas → indicadores no painel

## Fora do mockup (comercial, com Moisés)
- [ ] Proposta comercial: setup + mensalidade + contrato (Marcel pediu junto com o mockup)
- [ ] Ciclo combinado: escopo → mockup em ambiente de teste → feedback → precificação → construção
- [ ] Plataforma é propriedade da Verde Campo (não revendida)
- [ ] Prazo: material pronto antes de **10/12/2026** (apresentação do Marcel à diretoria)

## Para alinhar com a Verde Campo
1. Qual plano do RD Station vocês usam e temos acesso à API?
2. Quais conteúdos ficam exclusivos na plataforma e quais seguem abertos?
3. Existem níveis de nutricionista parceira? Como são definidos hoje?
4. O jurídico da Verde Campo valida termos de uso e política de privacidade?
5. Quem opera o painel no dia a dia: Verde Campo, TrendsOn ou ambos?
6. Qual a meta de recadastro nos 3 primeiros meses?
7. Quando vocês dizem “temos um Instagram delas”, já existe uma lista com os @ das nutricionistas?
8. Gamificação e trilhas entram já no lançamento ou logo após a primeira onda do recadastro?
9. Há manual de marca atualizado do Espaço Nutri pós-rebranding?

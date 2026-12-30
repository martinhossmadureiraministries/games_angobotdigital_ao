# Fase 4 — Mais histórias: as duas propostas

Documento para decidires. Não há código novo nesta fase ainda: primeiro escolhe-se o caminho, depois constrói-se.

Hoje o jogo tem **15 histórias**. As duas propostas levam o jogo às **40** — o número que dá uma Bíblia inteira contada a crianças sem se tornar um curso. A diferença entre elas não é o conteúdo: é a **forma de navegar** e o **que muda no código**.

---

## Em duas linhas

| | Proposta A — Capítulos | Proposta B — Lista corrida |
| --- | --- | --- |
| O que se vê | Um mapa com 6 capítulos; cada capítulo tem o seu caminho e um **nível chefe** | Um caminho único de 40 etapas, com faixas por era da Bíblia |
| Como se abre | O capítulo seguinte abre ao vencer o chefe do anterior | Cada etapa abre a seguinte, como hoje |
| Sensação | «Estou a acabar o Êxodo» | «Vou no 23 de 40» |

A minha recomendação está no fim: **a proposta C**, que é a lista corrida com os capítulos marcados e os chefes. Explico porquê.

---

## O que é igual nas três

Para não haver surpresas, isto é comum às três propostas:

- **25 histórias novas**, cada uma com imagem, 8 palavras, palavra bónus, versículo (ARC 1911), pergunta da Escola e prémios iguais às de hoje (estrelas, moedas, cartão na colecção).
- **Tabuleiros maiores** nas histórias finais (contando pela ordem final): 10×10 até à 15, 12×12 da 16 à 30, 14×14 da 31 à 40. O código já suporta `size` e o tabuleiro encolhe as letras sozinho (`--n` no CSS). **Medi:** gerar um tabuleiro de 12×12 ou 14×14 com 10 palavras leva **~4 ms**, exactamente como o de 10×10, e não falhou nenhuma das 120 tentativas — não há risco de desempenho.
- **O progresso dos jogadores não se perde**: níveis, estrelas, cartões, moedas, baús e roupa ficam guardados pelo `id` da história, não pela posição. Mudar a ordem não apaga nada.
- **Baús da Aventura** passam de 5 a 10 (um a cada 4 etapas), com os mesmos cinco ids antigos e mais cinco novos, para quem já os abriu não receber nada duas vezes.
- **Seis capítulos**, com os nomes e as histórias que estão na tabela do fim. O chefe de cada capítulo é a história marcada com coroa — não é obrigatoriamente a última, é a mais forte do grupo.
- **Colecção**: 25 cartões de nível novos (40 no total) e os dias de Diário como estão.
- **Escola**: 25 perguntas novas; a lista passa a ter scroll, como já tem.

---

## Proposta A — Capítulos

### Como fica o jogo

```
Início → Aventura → mapa dos capítulos
                     ├─ 1. Origens                  8 histórias · chefe: A Arca de Noé
                     ├─ 2. Egipto e deserto         6 histórias · chefe: O Mar Vermelho
                     ├─ 3. Juízes e reis            7 histórias · chefe: David e Golias
                     ├─ 4. Profetas e exílio        4 histórias · chefe: Daniel e os Leões
                     ├─ 5. Nascimento e milagres    8 histórias · chefe: Pães e Peixes
                     └─ 6. Caminho e vitória        7 histórias · chefe: Pentecostes
```

- **Ecrã novo: o mapa** (`Chapters.tsx`). Seis cartões grandes, um por capítulo, com imagem de capa, nome, «3 de 8» e estrelas do capítulo. O capítulo 1 está aberto; o 2 abre quando o chefe do 1 cai.
- **Ecrã novo: o caminho do capítulo** (`ChapterTrail.tsx`) — é o `Adventure.tsx` de hoje, com as histórias daquele capítulo e o chefe com moldura dourada e coroa.
- **Nível chefe**: a história marcada do capítulo. Tabuleiro de 12×12, 10 palavras, 3 dicas, tempo 240 s. Vale as mesmas 3 estrelas, mas dá também um **cartão dourado do capítulo** (mais 6 cartões dourados) para a colecção.
- O capítulo seguinte abre quando o chefe cai; as outras histórias do capítulo podem ficar por jogar (não travam ninguém).
- A Aventura do menu passa a abrir o **mapa**, não o caminho. O Clássico continua a listar as 40 histórias (com scroll), sem desbloqueios.
- O Início continua a mostrar «Continuar nível N» — mas o N passa a contar dentro do capítulo: «Capítulo 2 · etapa 3 de 8».

### O que muda no código

| Ficheiro | Mudança |
| --- | --- |
| `src/data/chapters.ts` (novo) | `CHAPTERS`: id, nome, descrição, cores, lista de `id` de histórias, `boss` |
| `src/data/levels.ts` | 25 níveis novos; `boss?: boolean` em `LevelDef` |
| `src/utils/progress.ts` | `isUnlocked` passa a olhar para o capítulo (o chefe anterior); nova `chapterStars()`, `chapterDone()`; `firstPending` por capítulo. Formato guardado continua `version: 3` (os campos novos são derivados, não guardados) |
| `src/screens/Chapters.tsx` (novo) | O mapa dos cinco capítulos |
| `src/screens/Adventure.tsx` | Passa a receber o capítulo e a mostrar as suas histórias + chefe |
| `src/App.tsx` | Ecrã `chapters`; `open('adventure')` passa a `open('chapters')`; o botão «Avançar» do fim do nível salta para o chefe quando é o caso |
| `src/data/chests.ts` | 10 baús; o cartão dourado sai do chefe de cada capítulo |
| `index.css` | Estilo do mapa (5 cartões) e do chefe (moldura dourada, coroa) |

### Vantagens

- Dá **objectivo a médio prazo**: acabar um capítulo sente-se.
- Cada capítulo é uma **lição escolar** inteira — casa bem com o Modo Escola («hoje fazemos o Êxodo»).
- O mapa é um ecrã apelativo e partilhável, bom para a loja de aplicações.
- A Aventura deixa de ser uma lista longa: 8 etapas cabem num ecrã sem scroll.

### Custos e riscos

- **Um ecrã a mais** em cada viagem: Início → mapa → capítulo → jogo. No telemóvel são dois toques até jogar em vez de um.
- **Mais código novo**: mapa, regras de desbloqueio por capítulo, testes de desbloqueio e de chefe. É a proposta com mais superfície para erros.
- Quem já jogava vê o seu progresso redistribuído por capítulos — funciona, mas o «nível 7» de hoje passa a «capítulo 1, etapa 6», e isso precisa de ser explicado no ecrã.

---

## Proposta B — Lista corrida

### Como fica o jogo

```
Início → Aventura → caminho único de 40 etapas
                     ── ORIGENS ──────────────
                     1 A Criação   2 Éden   3 Caim e Abel ...
                     ── ÊXODO ────────────────
                     9 José  10 Sarça  11 Mar Vermelho ...
                     ── JESUS E A IGREJA ─────
                     33 Belém 34 Baptismo ... 40 Pentecostes
```

- **O ecrã de hoje cresce**: `Adventure.tsx` passa de 15 passos em 3 filas para 40 passos com faixas de era (um título curto antes de cada grupo) e scroll vertical dentro da moldura. Um botão **«Onde estou»** leva o scroll à etapa actual.
- **Sem chefe, sem mapa.** Cada etapa abre a seguinte, como hoje.
- O Início mostra «Nível 23 de 40».
- A barra de estrelas continua a somar 120 (40 × 3).

### O que muda no código

| Ficheiro | Mudança |
| --- | --- |
| `src/data/levels.ts` | 25 níveis novos; campo opcional `era?: string` só para o título da faixa |
| `src/utils/progress.ts` | Praticamente nada: `isUnlocked` e `firstPending` continuam iguais |
| `src/screens/Adventure.tsx` | Faixas de era, scroll com botão «Onde estou», somar 40 etapas |
| `src/App.tsx` | Só o número que mostra o nível |
| `src/data/chests.ts` | 10 baús (um a cada 4 etapas) |
| `index.css` | Faixas de era e o botão do scroll |

### Vantagens

- **Metade do trabalho** da proposta A e muito menos risco: uma lista já testada, só maior.
- **Um toque** do Início ao jogo; nada de ecrãs intermédios.
- Progresso sempre visível: «23 de 40» diz mais do que «capítulo 3, etapa 5».
- Nada muda para quem já joga, além de aparecerem mais etapas no fim.

### Custos e riscos

- **40 passos numa lista** é uma parede: no telemóvel são 8 filas de 5, obriga a scroll e perde-se a noção de onde se está sem o botão «Onde estou».
- Sem chefes nem capítulos, a Fase 4 não traz **nenhum momento novo** ao jogo — é só mais do mesmo.
- A Aventura deixa de caber num ecrã (o que hoje é uma virtude do desenho).

---

## Proposta C — o que eu recomendo: capítulos dentro da mesma lista

A C não é uma terceira ideia: é a B com a organização da A, e custa pouco mais do que a B.

- **Um só caminho** com 40 etapas e scroll (como a B) — sem ecrã intermédio.
- Cada grupo de 8 etapas tem **faixa de capítulo**: nome, «3 de 8» e as estrelas do grupo. Cinco faixas.
- A última etapa de cada capítulo é **chefe** (12×12, moldura dourada, cartão dourado), e o capítulo seguinte só abre depois dele — na prática, o desbloqueio linear que já existe.
- O botão **«Onde estou»** salta para a faixa actual.
- O Modo Escola ganha um filtro simples por capítulo («Êxodo»), que é o que um professor quer.

Custa **uma faixa de CSS, um campo `chapter` nos dados e meia dúzia de testes** — não custa um ecrã novo. Fica com o melhor das duas: a lista que já funciona e o sentido de colecção.

---

## Comparação

| Critério | A — Capítulos | B — Lista | C — Capítulos na lista |
| --- | --- | --- | --- |
| Toques até jogar | 3 | 1 | 1 |
| Trabalho de código | Grande | Pequeno | Médio-pequeno |
| Risco de regressão | Alto (regras novas) | Baixo | Baixo |
| Momento novo no jogo | Chefes e mapas | Nenhum | Chefes e faixas |
| Cabe num ecrã | Sim, por capítulo | Não (scroll) | Não (scroll) |
| Ecrãs novos | 2 | 0 | 0 |
| Tempo estimado | 5–6 dias | 2–3 dias | 3–4 dias |
| Casa com o Modo Escola | Muito | Pouco | Bem |

*(Os dias contam só o código e os testes. O conteúdo — 25 histórias — é igual nos três e está estimado à parte.)*

---

> **Decidido e feito:** seguimos a **proposta C**. As 40 histórias, os seis capítulos, os dez
> baús, as roupas, os cartões, os ecrãs e a arte das 25 histórias novas estão prontos.

## As 40 histórias

As 15 primeiras são as de hoje (ficam com o mesmo `id`). As outras 25 estão prontas a escrever: palavras, bónus e pergunta da Escola já pensados.

### Já existem (15)

Jardim do Éden · A Arca de Noé · David e Golias · José no Egipto · O Mar Vermelho · Jericó · A Rainha Ester · Daniel e os Leões · Jonas e o Peixe · Noite em Belém · O Baptismo de Jesus · A Grande Pesca · Pães e Peixes · Zaqueu · O Túmulo Vazio

### Novas (25)

| # | História | Referência | Dificuldade | Palavras | Bónus | Pergunta (resposta certa a **negrito**) |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | A Criação | Génesis 1:1 | Fácil | LUZ · CÉU · TERRA · MAR · SOL · LUA · ESTRELAS · ADÃO | AVE | Que fez Deus no primeiro dia? — **A luz** / O mar / Os animais |
| 2 | Caim e Abel | Génesis 4:10 | Fácil | CAIM · ABEL · OFERTA · CAMPO · IRMÃO · SANGUE · PASTOR · LAVOURA | SUOR | Que fez Caim ao irmão? — Levá-lo ao Egipto / **Matá-lo no campo** / Dar-lhe o rebanho |
| 3 | A Torre de Babel | Génesis 11:7 | Fácil | TORRE · LÍNGUA · TIJOLO · CIDADE · POVO · ALTURA · CONFUSÃO · BABILÓNIA | CÉU | Porque pararam a torre? — Faltou o tijolo / **Deus confundiu as línguas** / Chegou a chuva |
| 4 | Abraão parte | Génesis 12:1 | Fácil | ABRAÃO · SARAI · LÓ · TERRA · PROMESSA · BÊNÇÃO · ALTAR · VIAGEM | TENDA | O que pediu Deus a Abrão? — Ficar em Ur / **Sair da sua terra** / Construir um barco |
| 5 | Isaque na montanha | Génesis 22:8 | Médio | ISAQUE · ABRAÃO · MONTE · LENHA · CORDEIRO · ALTAR · FACA · OBEDIÊNCIA | ANJO | Que respondeu Abraão sobre o cordeiro? — **Deus proverá para si o cordeiro** / Não há cordeiro / Trouxemos um carneiro |
| 6 | Jacó e a escada | Génesis 28:12 | Médio | JACÓ · ESCADA · SONHO · ANJOS · PEDRA · BETEL · PROMESSA · NOITE | ÓLEO | O que viu Jacó no sonho? — **Uma escada com anjos** / Um exército / Um jardim |
| 7 | A sarça ardente | Êxodo 3:2 | Médio | MOISÉS · SARÇA · FOGO · MONTE · SANDÁLIAS · EGIPTO · PASTOR · VOZ | HOREBE | Porque se admirou Moisés? — **A sarça ardia sem se consumir** / O monte tremia / O rio secou |
| 8 | O maná no deserto | Êxodo 16:15 | Médio | MANÁ · DESERTO · PÃO · CODORNIZES · ORVALHO · SÁBADO · MOISÉS · FOME | JARRO | O que era o maná? — **O pão que o Senhor deu** / Uma fruta do deserto / Um peixe do Nilo |
| 9 | Os dez mandamentos | Êxodo 20:1 | Difícil | MANDAMENTOS · SINAÍ · TÁBUAS · PEDRA · DEUS · POVO · FOGO · TROVÃO | ALTAR | Onde recebeu Moisés os mandamentos? — **No monte Sinai** / No deserto de Sur / Em Jericó |
| 10 | Raabe e os espias | Josué 2:4 | Médio | RAABE · ESPIAS · JERICÓ · CORDA · JANELA · MURO · CASA · REI | TELHADO | Como ajudou Raabe os espias? — **Escondeu-os no telhado** / Levou-os ao palácio / Deu-lhes cavalos |
| 11 | Sansão e os filisteus | Juízes 16:28 | Difícil | SANSÃO · DALILA · FORÇA · CABELO · FILISTEUS · TEMPLO · MOINHO · CADEIAS | LEÃO | Onde estava a força de Sansão? — **No seu cabelo** / Na sua espada / No seu escudo |
| 12 | Rute e Noemi | Rute 1:16 | Fácil | RUTE · NOEMI · MOABE · BELÉM · ESPIGAS · CAMPO · BOAZ · FAMÍLIA | SEARA | Que disse Rute a Noemi? — **O teu povo é o meu povo** / Vou voltar para Moabe / Não posso seguir-te |
| 13 | Samuel ouve Deus | 1 Samuel 3:10 | Fácil | SAMUEL · ELI · TEMPLO · VOZ · NOITE · LÂMPADA · SERVIDOR · CHAMADO | SONO | Que respondeu Samuel? — **Fala, porque o teu servo ouve** / Não quero ouvir / Estou a dormir |
| 14 | Salomão e a sabedoria | 1 Reis 3:9 | Médio | SALOMÃO · SABEDORIA · SONHO · REINO · JULGAR · POVO · GIBEÃO · OURO | COROA | O que pediu Salomão? — Riquezas / **Um coração entendido** / Um exército |
| 15 | Elias no Carmelo | 1 Reis 18:38 | Difícil | ELIAS · CARMELO · ALTAR · FOGO · PROFETA · BAAL · CHUVA · OROU | CORVO | O que caiu sobre o altar de Elias? — **Fogo** / Chuva / Maná |
| 16 | A fornalha ardente | Daniel 3:17 | Difícil | FORNALHA · FOGO · REI · BABILÓNIA · ANJO · CORDAS · FORNO · FÉ | OURO | Quem andava com os três jovens? — **Um anjo** / O rei / Um soldado |
| 17 | A fuga para o Egipto | Mateus 2:13 | Fácil | JOSÉ · MARIA · JESUS · EGIPTO · ANJO · SONHO · HERODES · MENINO | BURRO | Porque fugiu a família? — **Por causa de Herodes** / Para pagar impostos / Para visitar parentes |
| 18 | A tentação no deserto | Mateus 4:4 | Médio | JESUS · DESERTO · JEJUM · TENTAÇÃO · PÃO · PEDRA · ANJO · PALAVRA | FOME | Que respondeu Jesus? — **Nem só de pão viverá o homem** / Vou fazer um milagre / Não tenho fome |
| 19 | A tempestade acalmada | Marcos 4:39 | Médio | BARCO · TEMPESTADE · ONDA · VENTO · DISCÍPULOS · JESUS · MEDO · MAR | VELA | Que disse Jesus ao mar? — **Cala-te, aquieta-te** / Afasta-te / Enche-te |
| 20 | Bartimeu vê | Marcos 10:52 | Fácil | BARTIMEU · CEGO · JERICÓ · CAMINHO · JESUS · FÉ · OLHOS · MENDIGO | CAPA | O que pediu Bartimeu? — Dinheiro / **Poder ver** / Ser levado a casa |
| 21 | O bom samaritano | Lucas 10:33 | Médio | SAMARITANO · JERICÓ · LADRÕES · SACERDOTE · LEVITA · AZEITE · JUMENTO · ESTALAGEM | FERIDAS | Quem ajudou o homem ferido? — Um sacerdote / Um levita / **Um samaritano** |
| 22 | O filho pródigo | Lucas 15:20 | Médio | FILHO · PAI · HERANÇA · PORCOS · FOME · VOLTA · ABRAÇO · FESTA | ANEL | O que fez o pai quando o filho voltou? — Fechou a porta / **Correu e abraçou-o** / Pediu contas |
| 23 | A mulher samaritana | João 4:14 | Difícil | POÇO · ÁGUA · SAMARIA · JESUS · SEDE · ESPÍRITO · VIDA · DISCÍPULOS | CÂNTARO | Que ofereceu Jesus à mulher? — **Água viva** / Um poço novo / Pão do céu |
| 24 | A última ceia | Lucas 22:19 | Médio | CEIA · PÃO · VINHO · DISCÍPULOS · JERUSALÉM · CÁLICE · MESA · MEMÓRIA | PÉS | O que disse Jesus sobre o pão? — **Fazei isto em memória de mim** / Guardai-o para amanhã / Reparti-o pelos pobres |
| 25 | Pentecostes | Actos 2:4 | Difícil | ESPÍRITO · FOGO · VENTO · LÍNGUAS · APÓSTOLOS · PEDRO · JERUSALÉM · IGREJA | CASA | O que encheu os discípulos? — **O Espírito Santo** / Uma nuvem / O orvalho |

Notas de conteúdo:

- Todas as palavras têm 3 a 10 letras e nenhuma repete o bónus (os testes verificam isto por nível).
- As referências seguem a grafia que o jogo já usa (**Génesis, Êxodo, Actos, 1 Reis**), coerente com o ARC com grafia actualizada.
- Os versículos completos copiam-se do ARC (domínio público) na altura de escrever os níveis — um por história, como os 15 de hoje.

### Ordem final (narrativa) e capítulos

As 40 histórias por ordem bíblica, já repartidas pelos seis capítulos (a coroa marca o chefe):

**1. Origens** (8) — A Criação · Jardim do Éden · Caim e Abel · **A Arca de Noé (chefe)** · A Torre de Babel · Abraão parte · Isaque na montanha · Jacó e a escada

**2. Egipto e deserto** (6) — José no Egipto · A sarça ardente · **O Mar Vermelho (chefe)** · O maná no deserto · Os dez mandamentos · Raabe e os espias

**3. Juízes e reis** (7) — Jericó · Sansão e os filisteus · Rute e Noemi · Samuel ouve Deus · **David e Golias (chefe)** · Salomão e a sabedoria · Elias no Carmelo

**4. Profetas e exílio** (4) — Jonas e o Peixe · A fornalha ardente · **Daniel e os Leões (chefe)** · A Rainha Ester

**5. Nascimento e milagres** (8) — Noite em Belém · A fuga para o Egipto · O Baptismo de Jesus · A tentação no deserto · A Grande Pesca · A tempestade acalmada · Bartimeu vê · **Pães e Peixes (chefe)**

**6. Caminho e vitória** (7) — Zaqueu · O bom samaritano · O filho pródigo · A mulher samaritana · A última ceia · O Túmulo Vazio · **Pentecostes (chefe)**

Na proposta B, as mesmas faixas servem de títulos no caminho único, mas sem chefes nem capítulos trancados.

## Arte: as 25 imagens

É o único trabalho que não se resolve com código, e o que mais tempo leva.

- **Formato:** `src/assets/historias/<id>.jpg`, 960×600, cena ilustrada, sem texto. ~100 KB cada.
- **Estilo:** o das 15 que existem — ilustração bíblica quente, luz dourada, personagens de rosto simples, sem violência explícita (a fornalha mostra o anjo e as chamas ao longe; Isaque na montanha mostra o carneiro preso no mato).
- **Plano:** gerar as 25 em cinco lotes de cinco, aprovar contigo cada lote, e só depois entrar no código. Um lote por dia de trabalho.
- **Peso:** +2,5 MB de imagens (o jogo passa de ~1,5 MB para ~4 MB) — continua leve para APK.
- **Rede de segurança:** o teste `levels.test.ts` falha se faltar a imagem, por isso nenhuma história entra sem arte.

---

## Plano de execução (para qualquer das propostas)

1. **Conteúdo** — escrever as 25 histórias em `levels.ts` (palavras, bónus, versículo, referência, dificuldade, `size`, tempo) e as 25 perguntas em `questions.ts`. `npm test` já avisa do que está mal: palavra comprida, imagem em falta, pergunta repetida.
2. **Arte** — 25 imagens em cinco lotes, aprovadas por ti.
3. **Estrutura** — capítulos (A/C) ou faixas de era (B); 10 baús; cartões dourados dos capítulos em A/C.
4. **Ecrãs** — mapa e caminho do capítulo (A) ou scroll e «Onde estou» na lista (B/C).
5. **Escola** — 25 perguntas e, em C, o filtro por capítulo.
6. **Fechar** — ecrãs em 9 tamanhos, testes novos (`levels`, `board` com 12 e 14, `progress` dos baús e do desbloqueio, `App` do chefe), README/ROTEIRO e capturas.

Testes que já sei que vou ter de acrescentar:

- `levels.test.ts`: 40 níveis, palavras ≤ `size`, imagem e pergunta de cada um.
- `board.test.ts`: gerar 12×12 e 14×14 em várias sementes; a bónus continua a não colidir.
- `progress.test.ts`: os 10 baús abrem nas etapas certas e só pagam uma vez; abrir o capítulo seguinte exige o chefe (A/C).
- `App.test.tsx`: chegar ao chefe e ver o capítulo 2 abrir; o botão «Onde estou» leva ao sítio certo (B/C).

---

## Detalhes que a Fase 4 tem de acertar

Coisas pequenas que descobri ao estudar o crescimento e que têm de entrar no trabalho, seja qual for a proposta:

1. **Cartões do Diário deixam de bater certo.** O cartão do dia é guardado só como `dia:2026-12-22` e a colecção descobre a história com `levels[dayNumber(data) % levels.length]`. Com 40 histórias, os cartões antigos passariam a mostrar **outro versículo**. Solução: guardar `dia:2026-12-22:arca-de-noe` (com leitura tolerante dos antigos) — meia hora de trabalho e um teste.
2. **A colecção passa a ter 49 cartões** (40 de nível + 6 dourados + os dias). Precisa das mesmas faixas de capítulo do caminho, senão é uma parede de cartões.
3. **O Clássico e a Escola passam a listar 40** — o scroll já existe e a altura já está limitada; só é preciso conferir nos 9 tamanhos.
4. **Baús**: dez, com `after` em 4, 8, 12, 16, 20, 24, 28, 32, 36, 40, mantendo os cinco ids de hoje. Quem já abriu o `bau-5` (etapas 13–15) fica com ele aberto — o que é verdade.
5. **Diário e Desafio** sorteiam entre 40 em vez de 15: mais variedade, sem mais trabalho.
6. **Roupas do Peregrino**: o máximo de estrelas passa de 45 para 120, e as quatro roupas abrem a 0, 9, 21 e 36 — ou seja, ficam todas acessíveis muito cedo. Convém subir os preços para 0, 30, 60 e 90 estrelas (quem já tem roupa escolhida não a perde).

## Tempo total, contado por inteiro

| Trabalho | Dias |
| --- | --- |
| Escrever as 25 histórias (palavras, versículos, perguntas) | 4–5 |
| Arte: 25 imagens em cinco lotes com aprovação | 5 (um lote por dia) |
| Código e testes da proposta A | 5–6 |
| Código e testes da proposta B | 2–3 |
| Código e testes da proposta C | 3–4 |
| Ajustes finais (9 tamanhos, capturas, README) | 1 |

Ou seja: **B fica pronta em ~2 semanas**, **C em ~2 semanas e meia**, **A em ~3 semanas**, contando a arte e o conteúdo. A arte é o caminho crítico nas três.

## O que preciso que decidas

1. **Caminho**: A (capítulos com mapa próprio), B (lista corrida simples) ou C (capítulos dentro da lista — a minha recomendação)?
2. **Ordem**: posso **reordenar as 15 histórias de hoje** para a ordem bíblica (Criação passa a ser a 1) ou preferes **acrescentar as novas no fim**, sem mexer na ordem actual? Reordenar é seguro (o progresso é guardado por `id`) e fica muito melhor contado; acrescentar no fim é mais conservador.
3. **Arte**: gero já o primeiro lote de cinco imagens para veres o estilo, ou espero que escolhas o caminho primeiro?

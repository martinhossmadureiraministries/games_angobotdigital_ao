# Roteiro do Caça-Palavras Bíblico

O plano para crescer o jogo por fases. Cada fase pode ser publicada sozinha: o jogo fica sempre a funcionar no fim de cada uma.

## Fase 1 — Vida no jogo (feita)

- [x] **Quatro modos**: Aventura, Clássico, Desafio e Diário.
- [x] **Peregrino Angobot** com respiração, piscar de olhos e pose de dica.
- [x] **Roupas do Peregrino**: Peregrino (0 estrelas), Pastor (9), Escriba (21) e Em oração (36).
- [x] **Modo sem cronómetro**, nas Opções. As estrelas passam a depender só das dicas.

## Fase 1b — Detalhes que dão vida (feita)

- [x] **Palavra bónus**: uma palavra escondida em cada nível que dá uma dica extra. Não conta para as estrelas nem fecha o nível; fica registada debaixo da lista quando é encontrada.
- [x] **Dica a apontar**: o Peregrino inclina-se para a primeira letra, que fica mais acesa do que a segunda.
- [x] **Som e vibração dele**: um som curto ao encontrar, outro ao errar, com vibração no telemóvel — desligável no interruptor **Vibração** das Opções.

## Fase 2 — Colecção (feita)

- [x] **Cartões de versículo**: um por nível concluído e um por dia no Diário, com a imagem, o versículo e a referência.
- [x] **Ecrã de colecção**: 15 cartões de nível, 3 dourados e os dias de Diário; os que faltam ficam em cinzento.
- [x] **Moedas**: cada estrela nova vale 10 e cada dia do Diário vale 5. Uma dica comprada custa 20 (o botão aparece quando a dica acaba).
- [x] **Baús na Aventura**, a cada três etapas: 15 moedas, 2 dicas para o próximo tabuleiro, cartão dourado «A promessa», 40 moedas e cartão dourado «A vitória».

## Fase 3 — Escola (feita)

- [x] **Modo Escola**: as 15 histórias sempre abertas, sem cronómetro e com uma pergunta de três respostas no fim de cada tabuleiro (em `src/data/questions.ts`).
- [x] **Resumo no fim**: palavras encontradas, dicas usadas e a pergunta certa ou errada, mais o total da aula.
- [x] **Partilhar o resumo** por texto: usa a partilha do telemóvel quando existe e, quando não, copia o texto; o resumo fica sempre à vista para se copiar à mão.

## Fase 4 — Mais histórias (feita: proposta C)

O estudo das três formas de crescer está em **[FASE4.md](FASE4.md)**, com as 40 histórias já escolhidas, as palavras, os bónus e as perguntas da Escola. Ficou a **C — capítulos dentro da mesma lista**.

- [x] **As 40 histórias pela ordem bíblica**, em seis capítulos: Origens, Egipto e deserto, Juízes e reis, Profetas e exílio, Nascimento e milagres, Caminho e vitória.
- [x] **Faixa de capítulo no caminho**, com «3 de 8» e as estrelas do grupo, e o botão **Onde estou**. A última etapa de cada capítulo é chefe, com moldura dourada.
- [x] **Cartão dourado do chefe**: seis cartões novos na colecção, que passa a ter 49 (40 histórias + 9 dourados).
- [x] **Tabuleiros maiores**: 10 casas até à 15.ª etapa, 12 até à 30.ª, 14 nas últimas dez.
- [x] **Dez baús**, um a cada quatro etapas, com os cinco ids antigos mantidos.
- [x] **Roupas** a 0, 30, 60 e 90 estrelas (120 no total).
- [x] **Diário com a história no cartão** (`dia:2026-12-22:arca-de-noe`), a ler também os cartões antigos sem história.
- [x] **Modo Escola com filtro por capítulo** e 40 perguntas.
- [x] **Arte das 25 histórias novas**: as 25 imagens em `src/assets/historias/`, a 960×320, no estilo das primeiras.

## Fase 5 — APK para Android (feita)

- [x] **Projecto Android** em `android/` (Capacitor), com o pacote `ao.angobot.biblico`, ícones e splash próprios.
- [x] **100% offline**: o manifesto não pede permissão de rede e o jogo é servido dos ficheiros empacotados.
- [x] **APK de teste** compilado no GitHub Actions (`.github/workflows/android.yml`), com verificação de permissões e do conteúdo, artefacto em cada push para o `main`.
- [x] **Release** com o APK quando se empurra uma etiqueta `v*`.
- [ ] **Teste no telemóvel do Martinho**: instalar, jogar offline e dizer o que falha.

## Regras que não mudam

- O `id` de um nível nunca muda depois de publicado: é por ele que o progresso é guardado.
- Sem internet, tudo funciona.
- Português de Angola, por «tu», com a grafia anterior ao acordo de 1990.
- Versículos da Almeida Revista e Corrigida de 1911, em domínio público.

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

## Fase 4 — Mais histórias (à tua escolha)

O estudo das duas formas de crescer está em **[FASE4.md](FASE4.md)**, com as 40 histórias já escolhidas, as palavras, os bónus e as perguntas da Escola.

- **A — Capítulos**: um mapa com seis capítulos, cada um com o seu caminho e um nível chefe.
- **B — Lista corrida**: as 40 etapas no mesmo caminho, sem chefes.
- **C — Capítulos dentro da lista (recomendada)**: o caminho único da B com as faixas e os chefes da A.

As três trazem 25 histórias novas, tabuleiros de 12×12 e 14×14 e dez baús. Falta escolher o caminho e dizer se as 15 histórias de hoje podem ser reordenadas pela ordem bíblica.

## Regras que não mudam

- O `id` de um nível nunca muda depois de publicado: é por ele que o progresso é guardado.
- Sem internet, tudo funciona.
- Português de Angola, por «tu», com a grafia anterior ao acordo de 1990.
- Versículos da Almeida Revista e Corrigida de 1911, em domínio público.

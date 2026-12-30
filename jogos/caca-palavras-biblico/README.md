# Caça-Palavras Bíblico

Quarenta histórias da Bíblia, da Criação a Pentecostes, num caça-palavras com cronómetro, cinco modos de jogo e um mascote que ajuda. Funciona **100% sem internet** — e o APK nem pede permissão de rede.

![Ecrã do jogo](arte/ecra-do-jogo.jpg)

## Correr o jogo

Precisas do [Node](https://nodejs.org) 22.12 ou mais recente.

```bash
cd jogos/caca-palavras-biblico
npm ci
npm run dev        # abre em http://localhost:5173
```

| Comando | O que faz |
| --- | --- |
| `npm test` | Corre os testes |
| `npm run build` | Verifica os tipos e cria a versão final em `dist/` |
| `npm run preview` | Abre a versão final. O `dist/index.html` não funciona com dois cliques |

## APK para Android

O jogo instala-se como uma aplicação normal: abre no ecrã inteiro, sem barra de
endereço e sem internet. Chama-se **Caça-Palavras Bíblico**, o pacote é
`ao.angobot.biblico` e a versão vai em `package.json` e em
`android/app/build.gradle` (`versionCode` e `versionName`).

### Instalar no telemóvel

1. Descarrega o `app-debug.apk` da última corrida em **Actions → APK Android**
   (ou da Release, quando houver etiqueta `v*`).
2. No telemóvel, abre o ficheiro descarregado e aceita instalar de «origens
   desconhecidas» para o navegador ou para a app de ficheiros. É o aviso normal
   do Android para apps que não vêm da Play Store.
3. Se o Play Protect avisar, escolhe «Instalar mesmo assim»: o APK é assinado
   com a chave de teste do Android (build *debug*), que serve para testar.

Para actualizar, instala o APK novo por cima: os dados do jogo (progresso,
estrelas, cartões) ficam guardados.

### 100% offline

- Não há uma única chamada de rede no código: as imagens, os tipos de letra e os
  versículos vão dentro do APK.
- O `AndroidManifest.xml` **não pede a permissão de internet** (nem
  `ACCESS_NETWORK_STATE`), por isso o Android impede qualquer ligação, mesmo que
  um dia entrasse uma dependência distraída.
- O Capacitor serve o jogo a partir dos ficheiros empacotados
  (`WebViewLocalServer`), por isso nada precisa de sair do telemóvel.
- O `npm run apk:verificar` e o workflow confirmam que o APK não pede rede e que
  leva o jogo e as 40 imagens lá dentro.

### Compilar à mão

Precisas de Node 24 (o Capacitor CLI exige-o), JDK 21 e o Android SDK.

```bash
npm ci
npm run apk:debug        # build + cap sync + gradlew assembleDebug
npm run apk:verificar    # confere conteúdo, permissões e sha256
```

O APK fica em `android/app/build/outputs/apk/debug/app-debug.apk`.

O workflow `.github/workflows/android.yml` faz o mesmo em cada push para o
`main`: corre os testes, compila, verifica que não há permissões de rede e
guarda o APK como artefacto.

## Modos de jogo

| Modo | Como funciona |
| --- | --- |
| **Aventura** | As 40 etapas por ordem bíblica, em seis capítulos com faixa e chefe. Cada etapa ganha de 1 a 3 estrelas e abre a seguinte. |
| **Clássico** | As mesmas histórias, à escolha, sem pressa de subir. |
| **Desafio** | Um minuto por tabuleiro, com uma história sorteada. A melhor pontuação fica guardada. |
| **Diário** | Um tabuleiro por dia, igual para todos, escolhido pela data. Conta os dias seguidos. |
| **Escola** | As histórias todas abertas, sem cronómetro. Cada tabuleiro acaba com uma pergunta e um resumo para o professor. |

Nas Opções há um interruptor para jogar **sem cronómetro**: o tempo não conta, não há «acabou o tempo» e as estrelas passam a depender só das dicas. O plano das próximas ideias está no [ROTEIRO.md](ROTEIRO.md).

### Modo Escola

Feito para uma aula: não há cronómetro e as histórias não estão trancadas. No fim de cada tabuleiro aparece uma pergunta de três respostas, uma delas certa (em `src/data/questions.ts`). Depois vem o resumo da aula — palavras, dicas e perguntas certas — com o botão **Partilhar com o professor**: no telemóvel abre a partilha do sistema; no computador copia o texto.

### Moedas, cartões e baús

Cada **estrela nova** vale 10 moedas e cada dia de Diário vale 5. Quando a dica acaba, o botão ao lado deixa comprar outra por 20 moedas.

A **colecção** (botão no menu) guarda um cartão por história concluída — agrupados pelos mesmos capítulos do caminho —, um por dia de Diário e nove dourados (três dos baús, seis dos chefes de capítulo): os que faltam aparecem em cinzento, com a imagem e a referência.

Na Aventura, por baixo do caminho, há **dez baús**, um a cada quatro etapas. Abrem sozinhos quando as quatro etapas daquele grupo estão concluídas: dão moedas, dicas para o próximo tabuleiro novo ou um cartão dourado. Estão em `src/data/chests.ts` e o prémio de cada um é uma linha só.

Em cada nível há também uma **palavra bónus**, escondida fora do caminho das outras: não está na lista, não conta para as estrelas e não fecha o nível — dá **uma dica extra**. Quando a encontras, o jogo mostra-a debaixo da lista («Palavra bónus: RIOS»). Está no campo `bonus` de cada nível em `src/data/levels.ts`.

As estrelas da Aventura: três sem gastar dicas e com metade do tempo de sobra, duas se gastou só uma dica ou acabou com pouco tempo, uma por concluir. Nunca descem.

O Desafio e o Diário não mexem no progresso dos níveis: são tabuleiros à parte, montados na hora. O Diário usa uma semente tirada da data (`src/utils/day.ts`), por isso o mesmo dia dá sempre o mesmo tabuleiro.

## O mascote

O Peregrino Angobot é o robô da AngoBot em roupas de tempos bíblicos. Respira, pisca de vez em quando, fica contente quando encontras uma palavra e inclina-se para a primeira letra quando pedes uma dica. No telemóvel, o jogo vibra ao acertar e ao errar (desliga-se no interruptor **Vibração** das Opções). Aparece ao lado do menu (a partir de 900 px de largura) e espreita por cima da lista das palavras, dentro da faixa da história.

São duas imagens do mesmo tamanho, uma com os olhos abertos e outra fechada, trocadas de 3 a 7 segundos:

| Ficheiro | Para quê |
| --- | --- |
| `src/assets/peregrino.webp` | Olhos abertos |
| `src/assets/peregrino-pisca.webp` | Olhos fechados, só aparece 110 ms |

Com «movimento reduzido» no sistema, fica parado e não pisca.

As roupas abrem com as estrelas da Aventura (120 no total): Peregrino a 0, Pastor a 30, Escriba a 60 e Em oração a 90. Escolhem-se no botão **Peregrino** do menu e ficam guardadas. Cada roupa é um par de imagens do mesmo tamanho; para acrescentar outra, usa os recortes de `arte/mascote/recortes/`, gera o par e junta-a a `src/data/outfits.ts`.

## Juntar um nível

1. Põe a imagem em `src/assets/historias/<id>.jpg`, deitada e com cerca de 960 px de largura.
2. Junta o nível à lista em `src/data/levels.ts`, no sítio que quiseres, com a sua palavra `bonus` (fora da lista `words` e com 3 a 7 letras, para caber).
3. Corre `npm test`: avisa se faltar a imagem, se o `id` se repetir ou se uma palavra não couber.

Cada palavra tem pelo menos 3 letras e, no máximo, o tamanho do tabuleiro. O tabuleiro cresce com a história: **10 casas** nas 15 primeiras etapas, **12** da 16.ª à 30.ª e **14** nas últimas dez. A regra está em `sizeAt` (`src/data/levels.ts`); um nível pode pedir outro tamanho com `size`, como Os dez mandamentos, que precisa de 12 para «MANDAMENTOS».

**Depois de publicar o jogo, não mudes o `id` de um nível.** É por ele que o progresso de cada jogador fica guardado. O resto pode mudar: se mudares as palavras, quem tinha esse nível a meio recebe um tabuleiro novo e não perde o que já concluiu.

## Onde está cada coisa

| Pasta | Conteúdo |
| --- | --- |
| `src/screens` | Um ficheiro por ecrã |
| `src/components` | Cabeçalho, tabuleiro, mascote e diálogos |
| `src/hooks` | Cronómetro e botão Voltar |
| `src/data/levels.ts` | Níveis, dificuldades e tempos |
| `src/data/modes.ts` | Os cinco modos, com o nome e a descrição que o menu mostra |
| `src/utils/board.ts` | Gera o tabuleiro e reconhece as palavras |
| `src/utils/blocklist.ts` | Palavras impróprias que não podem aparecer entre as letras soltas |
| `src/data/chests.ts` | Os dez baús da Aventura e os cartões dourados |
| `src/data/chapters.ts` | Os seis capítulos da Aventura, com o chefe de cada um |
| `src/data/questions.ts` | A pergunta de cada história, no Modo Escola |
| `src/utils/progress.ts` | Guarda e lê o progresso, as estrelas, as moedas, os cartões e o Diário |
| `src/utils/day.ts` | Data do Diário e a semente que dá sempre o mesmo tabuleiro |
| `android/` | Projecto Android do APK (ícones, splash, manifesto sem rede) |
| `capacitor.config.ts` | Nome, pacote e pasta web que o APK usa |
| `arte/` | Imagens originais. Não vão dentro do jogo |

## Regras de escrita

- Português de Angola, por «tu», com a grafia anterior ao acordo de 1990: Baptismo, Egipto, ceptro, direcção.
- Versículos da Almeida Revista e Corrigida de 1911, em domínio público. A tradução aparece junto da referência.

# XETMON — São Paulo

Jogo de navegador (HTML/CSS/JavaScript, sem build nem dependências) estilo RPG portátil: o Cid Cidoso anda por São Paulo com a action cam caçando os XETMON — os nomes do chat, o XET — e guardando cada um na XETDEX. Projeto independente de fã, sem afiliação com a Twitch ou com o streamer.

## Jogar localmente

```bash
python3 -m http.server 8790 --bind 127.0.0.1 --directory dist
```

Depois abra `http://localhost:8790/`. (A mesma configuração está em `.claude/launch.json` como `xetmon`.) Abrir o `index.html` direto do disco não funciona: a trilha precisa ser servida por HTTP pra passar pela mixagem.

## Publicar (Vercel)

O jogo tem um projeto Vercel próprio, `xetmon` (https://xetmon.vercel.app), com Root Directory `portfolio_claude/xetmon` e saída `dist/`. Todo push na `main` do repositório publica o jogo. O site do portfólio não publica esta pasta (`/xetmon/` está no `.vercelignore` dele).

O `middleware.js` é um portão de senha que roda no servidor: nada de `dist/` sai sem o cookie de acesso. Os segredos ficam só nas variáveis de ambiente do projeto (o repositório é público):

- `XETMON_PASSWORD_SHA256`: sha256 em hex da senha.
- `XETMON_TOKEN`: valor aleatório do cookie de acesso. Trocar desloga todo mundo.

Sem essas duas variáveis o portão fica fechado para todos. Para trocar a senha (digite a nova quando o terminal pedir; ela não fica no histórico):

```bash
read -rs SENHA && printf %s "$SENHA" | shasum -a 256 | cut -d' ' -f1 | npx vercel env add XETMON_PASSWORD_SHA256 production --force --sensitive --yes; unset SENHA
```

Depois publique de novo (push na `main`, ou `npx vercel redeploy https://xetmon.vercel.app`), porque variáveis novas só valem a partir do próximo deploy.

## Controles

- WASD / setas: andar (movimento em grade). Shift: correr. Celular: direcional + botões A (filmar) e B (correr).
- E / Espaço / A: filmar o XET à frente ou ler placas e monumentos.
- X: ir para a XETDEX.
- Na gravação: FILMAR abre o visor — aperte de novo quando a agulha estiver na faixa roxa (ela acende quando a agulha está dentro). O miolo branco é foco PERFEITO. ZOAR alarga a faixa, SALVE deixa a agulha mais lenta, VAZAR foge.
- Grama alta do Ibirapuera: encontros com XETMON selvagem.
- Chat: `!onde` (rastreia o XETMON mais perto com seta amarela), `!vapo`, `!xetdex`, `!som`. Clicar numa região da barra lateral também rastreia.

## XETMON fujão

Quando o Cid chega perto, o XETMON sai correndo de costas apontando pra ele, com balão de fala "CALOTEIRO!", "CARECA!" ou só uma risadinha (🤭😂🤣). Cada fuga cansa: ele para pra respirar (😮‍💨) e corre menos na próxima. Encostar nele abre a gravação ("Alcançou!"). Os XETMON nascem espalhados pela cidade, a pelo menos 5 tiles uns dos outros.

## Pontos, foco perfeito e sequência

Cada XETMON filmado vale +100 ◆. Acertar o miolo branco da faixa (30% do centro) dá +50 ◆ e o carimbo "PERFEITO!"; errar por pouco mostra "QUASE!", errar feio "DESFOCOU!". Filmar vários seguidos sem deixar ninguém fugir monta uma sequência (🔥 no topo do player): da segunda captura em diante, +25 ◆ por nível, até +100. A sequência zera se o XETMON fugir ou se o Cid VAZAR. A sequência vale só para a sessão; os pontos ficam salvos.

## Sensação de jogo

- "!" de RPG em cima do XETMON quando ele percebe o Cid.
- Câmera com leve atraso e espiada na direção em que o Cid anda.
- Poeira ao correr, folhas voando na grama alta, confete e "+pontos" no lugar da captura, tremidinha de tela na festa.
- Pisca-pisca de encontro antes da gravação abrir; a cena treme quando o foco erra.
- Vibração curta no celular (Android) em encontro, erro e captura.
- O loop do jogo pausa quando o player sai da tela (rolando a XETDEX, por exemplo).

Com `prefers-reduced-motion`, não há partículas, tremida, pisca-pisca nem espiada da câmera, e os textos de pontos aparecem parados.

## Tutorial

Na primeira live aparece um tutorial em 7 etapas logo abaixo do player (andar, correr, ler monumentos, rastrear, perseguir, filmar, XETDEX). Cada etapa conclui sozinha quando você faz a ação. Dá pra pular, e refazer em "Como jogar".

## O que tem no mapa

Mapa de 112×76 tiles. Av. Paulista (MASP com vão livre, Torre de TV, prédio-pirâmide, Conjunto Nacional, ciclovia), Parque Trianon, Beco do Batman, Catedral da Sé com Marco Zero, Copan, Theatro Municipal, calçadão de pedra portuguesa com o mapa do estado de SP, Banespão, Estação da Luz, feira com pastel e caldo de cana, Ibirapuera (Obelisco, Oca, Auditório, lago com patos, ipês), Marginal Pinheiros, Ponte Estaiada, campo de várzea, quebrada colorida, Liberdade (torii e lanternas), Mercadão, Rua Augusta, 25 de Março com camelôs, Estádio do Pacaembu, Ponte Cidade Jardim, baile funk com paredão, Bar do Zé, Av. dos Bandeirantes, autódromo de Interlagos, bares da Vila Madalena, Zoológico (capivaras, macacos, girafa, flamingos) e a prainha da represa. Trânsito, motoboy, ciclista e pombos que voam quando o Cid chega perto.

## Nomes do XET

A lista padrão tem 105 nomes divididos em categorias (Lore do Cid, Calvície, Absurdo, Rango duvidoso, Bicho, Máquina, Quinta série). Em "Editar XET" dá pra trocar a lista: um nome por linha, até 200 nomes de 32 caracteres. Cada nome ganha automaticamente emoji, fonte e cor de chat.

A lista e as capturas ficam salvas no localStorage deste navegador (chave `xet-hunt-v2`; capturas da versão anterior são importadas).

## Som

Trilha: `dist/audio/trilha-8bit.mp3` (8bit VR, instrumental, convertida do WAV para MP3 192 kbps), em loop; acelera levemente durante a gravação. Efeitos (passos, grama, captura, foco perfeito, erro, buzina, miados) são sintetizados com Web Audio. O som pausa quando a aba fica oculta.

Mixagem (tudo em Web Audio): trilha → compressor → filtro → duck → ganho da música; efeitos → ganho dos efeitos → filtro lo-fi; os dois vão para um limitador antes da saída. O MP3 vem masterizado muito alto (cerca de −10 LUFS, com muita variação), então o compressor segura os picos e o ganho padrão deixa a trilha cerca de 10 dB abaixo do que era. Os efeitos de jogo ficam alguns dB acima dela, e os de ambiente (passo, digitação, grama) bem abaixo. Os níveis foram medidos renderizando cada efeito num `OfflineAudioContext`.

- A trilha abaixa sozinha (duck) durante encontro, captura, alerta e a voz do XetBot.
- Na mira, a trilha fica abafada (filtro passa-baixa) até o disparo.
- O botão de sliders ao lado de "Som" abre o volume de Música (padrão 50%) e Efeitos (padrão 80%, inclui a voz). Fica salvo no localStorage, chave `xet-hunt-audio`.

## Arquivos

`dist/index.html`, `dist/style.css`, `dist/game.js`. Fontes via Google Fonts, com alternativas locais.

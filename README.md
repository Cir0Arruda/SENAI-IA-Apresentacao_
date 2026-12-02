# IA na Prática · SENAI Iracemápolis

Apresentação interativa sobre Inteligência Artificial, feita em HTML para o GitHub Pages.

**Ver online:** https://cir0arruda.github.io/SENAI-IA-Apresentacao_/

## Vídeo ou 3D ao vivo (rede do SENAI)

A rede do SENAI bloqueia muito JavaScript, e os computadores da sala nem sempre aguentam o 3D ao vivo. Por isso:

- **Por padrão, as cenas pesadas passam como vídeo**: a galáxia da abertura (`assets/video/galaxia.mp4`, em loop) e o final "Do Big Bang ao SENAI" (`assets/video/bigbang.mp4`, 1min18, só a imagem: sem legendas, rótulos nem selo; o único texto é o "Obrigado!" que a própria cena 3D desenha no fim). Rodam lisos em qualquer computador.
- **Botão "Explorar em 3D"** (na abertura) ou **"Explorar a escola em 3D"** (no fim do Big Bang): carrega a versão interativa ao vivo. Também abre direto com `?3d` no endereço.
- **Nada vem de CDN**: o three.js (r170), o decodificador Draco e as texturas da Terra ficam no próprio site (`assets/vendor/three`, `assets/tex/terra`).
- **Com o JavaScript desligado**, a página ainda funciona: os slides aparecem um embaixo do outro e **cada demonstração animada vira um vídeo** que toca sozinho (`assets/video/slides/*.mp4`, 19 slides: tradução, chatbot, resumo, montador de prompt, agentes, Excel, terminal, estúdio de vídeo…). O quiz abre as respostas com um clique (`<details>`, sem JavaScript). As regras ficam em `assets/css/nojs.css`.
- **Se a rede bloquear só os arquivos `.js`** (e não o JavaScript todo), um script curto logo depois do `main.js` percebe que ele não carregou e liga o mesmo modo: slides empilhados e demonstrações em vídeo.
- **Como as demonstrações são gravadas** (`tools/gravar-slides.mjs`): cada slide é aberto com o relógio virtual (inclusive `setTimeout`) e a animação automática dele é filmada quadro a quadro, a 24 quadros/s. Para regravar depois de mudar um slide: `node tools/gravar-slides.mjs chatbot prompt` (ou sem nomes, para todos).
- A cena 3D do estúdio também tem vídeo (`assets/video/estudio-3d.mp4`), usado quando o navegador não tem WebGL.

**Como os vídeos são gravados** (`tools/gravar-videos.mjs`): o site é aberto num Chrome automático com o relógio trocado por um relógio virtual. A cada passo o tempo anda exatamente 1/30 s e a tela é fotografada, então o vídeo sai fluido mesmo num computador sem placa de vídeo, que leva segundos por quadro. O Big Bang é gravado no GitHub Actions (`.github/workflows/gravar-videos.yml`), em 6 trechos ao mesmo tempo, porque lá a internet baixa as imagens de satélite durante a gravação. Para gravar de novo depois de mudar a cena: aba **Actions → Gravar vídeo do Big Bang → Run workflow**. A galáxia e o estúdio: `node tools/gravar-videos.mjs galaxia` e `node tools/gravar-videos.mjs estudio`.

## Abertura: a galáxia feita por IA

Ao abrir o site aparece uma galáxia 3D, escrita com o Claude Code, como exemplo do que a IA pode fazer:

- **Galáxia espiral barrada volumétrica**, vista inclinada, desenhada a partir de fotos reais do Hubble (M51, M74 e NGC 1300): um bojo oval dourado com uma barra curta, e dois braços que nascem nas pontas da barra, abraçam o centro e vão se abrindo para fora (o ângulo de abertura passa de ~10° para ~18°, como nas galáxias reais). Cada braço tem o perfil de uma onda de densidade: a faixa de poeira fica na borda de dentro, logo depois vêm as regiões HII rosadas e os aglomerados de estrelas azuis, e o brilho azul se espalha para fora, com esporas de poeira atravessando o braço. Entre os braços há a luz fraca das estrelas velhas, como numa foto de verdade.
  - Um mapa da galáxia vista de cima é calculado uma vez na placa de vídeo.
  - A cada quadro, cada raio de luz atravessa o disco (*raymarching*): soma o brilho do gás e perde luz na poeira.
  - **150 mil estrelas** são sorteadas a partir do mesmo mapa e ficam mais escuras quando há poeira entre elas e a câmera. As estrelas fogem do cursor.
- **Clique num braço da galáxia** (ou no marcador "Sistema dos temas"): um único voo de câmera, sem cortes, como nos documentários:
  1. sobrevoa o braço e mergulha no disco;
  2. atravessa uma **nebulosa volumétrica**, e cada viagem mostra um dos **7 tipos**, com cores das linhas de emissão reais (hidrogênio vermelho, oxigênio verde-azulado, enxofre laranja): emissão (como Órion, com a cavidade aberta pelas estrelas), reflexão (como as Plêiades), planetária (como a do Anel), pilares de poeira (como os Pilares da Criação), remanescente de supernova (como o Véu), nebulosa escura (como a Cabeça de Cavalo) e bipolar (como a Formiga);
  3. chega a um **sistema planetário** com o braço da galáxia ao fundo: estrelas, nebulosas e poeira, com o brilho do centro suavizado.
  - Legendas no estilo de documentário explicam cada trecho. A volta faz o caminho inverso até ver a galáxia inteira.
- **8 planetas**, um por tema da apresentação, girando em volta de um sol com coroa, com cinturão de asteroides, atmosferas, nuvens, anéis com divisões e luas. Clique num planeta (ou na lista do painel) para ver o resumo e ir direto para o slide dele.
- **Buraco negro no centro**, calculado raio por raio (cada pixel é um raio de luz curvado pela gravidade), com disco de acreção em faixas, cor pela temperatura e anel de fótons. Clique em **Entrar no buraco negro**: a câmera se aproxima e a imagem passa para a vista de dentro com uma transição suave, sem clarão:
  - horizonte de eventos, esfera de fótons, disco de acreção, lente gravitacional e efeito Doppler, cada um com destaque e explicação;
  - controles para ligar ou desligar a curvatura da luz, o disco e o Doppler, e um controle de distância;
  - o botão **Mergulhar** leva a câmera até perto do horizonte;
  - **rótulos no próprio desenho**: sombra, anel de fótons, parte de trás do disco curvada pela gravidade e qual lado do disco vem até você (calculado pela posição da câmera);
  - **painel da nave com física de Schwarzschild ao vivo**: distância (em rs e km), quanto vale 1 hora sua lá longe (dilatação do tempo), velocidade de uma órbita circular, velocidade de escape e a maré no seu corpo. Dá para trocar entre Sagitário A* (4,3 milhões de sóis) e um buraco negro estelar (10 sóis);
  - **sonda em queda livre**: o relógio dela anda cada vez mais devagar visto de longe, ela fica vermelha, "congela" no horizonte e, no buraco negro estelar, vira espaguete;
  - **6 missões com XP** (ficam salvas no navegador), do anel de fótons à espaguetificação.
- A entrada no buraco negro desce até a altura do disco durante o voo, então a imagem de fora e a de dentro coincidem na troca, e o brilho do bojo diminui de perto.
- Arraste para girar e use a roda do mouse para aproximar.
- O botão **Iniciar**, no canto inferior direito (ou `Enter`), abre a apresentação. O ícone de espiral no menu lateral volta para a galáxia.
- Endereços com slide (`…/#5`) pulam a abertura. Em computadores sem WebGL, a apresentação abre normalmente.
- A imagem volumétrica é suavizada para não ficar granulada, e a qualidade se ajusta sozinha ao computador para manter a animação fluida.
- **Exposição como numa câmera**: a luz forte é comprimida aos poucos pelo canal de cor mais forte, então nada estoura em branco, nem de perto, no mergulho no braço.
- Cada tipo de nebulosa é um shader separado, compilado em segundo plano enquanto a abertura está na tela: a viagem não trava no primeiro uso.

**Fotorrealista (nov/2026): a galáxia é feita a partir de uma foto real.** A base é a NGC 1232 fotografada pelo telescópio VLT, do ESO ([eso9845d](https://www.eso.org/public/images/eso9845d/), CC BY 4.0), escolhida entre fotos da M74, M101, M51, NGC 1300, M83 e NGC 1232 porque aparece inteira, vista de frente e com o fundo escuro. **De longe, a galáxia é a própria fotografia, mas em 3D, com volume**: a foto é dividida em 49 camadas empilhadas (27 em PCs fracos), num disco grosso com bojo quase redondo e borda que se abre. A luz de cada pixel se espalha na vertical conforme o tipo de estrela: as jovens (azuis) ficam num disco fino, as velhas (amarelas) num disco grosso, e o centro vira o bojo, quase redondo. Vista de cima, a soma das camadas é exatamente a foto; inclinada, aparece a espessura do disco e o bojo estufado. Para não aparecerem listras nem "cortinas", só a camada do meio guarda os detalhes nítidos da foto (as outras levam a luz difusa), cada pixel lê a camada numa altura sorteada dentro da faixa dela, seguindo o raio de visão (as faixas viram um granulado fino), e as camadas longe do plano e as vistas de lado usam a foto mais borrada (a luz ali é mais espalhada). **De perto, a galáxia tem camadas de verdade:** as 150 mil estrelas ficam em alturas diferentes (as jovens perto do plano, as velhas num disco grosso, algumas no halo) e, chegando perto, aparecem soltas e nítidas na frente e atrás umas das outras; algumas são bem mais brilhantes. Centenas de nebulosas em 3D (nuvens rosadas de hidrogênio e algumas verde-azuladas) nascem nos nós brilhantes da própria foto, um pouco acima ou abaixo do disco. De longe, tudo isso se mistura e volta a ser a foto. **Tudo se mexe:** a galáxia gira; cada estrela orbita o centro na própria velocidade (as de dentro dão a volta mais depressa e atravessam os braços, como numa galáxia de verdade); as estrelas cintilam; e, parada, a câmera gira em volta e "respira", subindo e descendo devagar num ciclo de 24 s, para mostrar o volume. A fotografia fica na tela durante a viagem até a câmera chegar ao braço (no meio do mergulho, 97% da luz ainda vem da foto); o volume 3D feito a partir dela só aparece nos últimos instantes e perto do buraco negro. **De dentro do braço, o céu também é uma foto real**: a Via Láctea inteira em 360°, do ESO ([eso0932a](https://www.eso.org/public/images/eso0932a/), S. Brunier, CC BY 4.0), com o centro galáctico na direção do centro da galáxia 3D. O teste mede o fotorrealismo: de longe, 99% da luz da galáxia na tela vem da foto, e o brilho da tela confere com a foto ponto a ponto (correlação 0,96 em mais de 4 mil pontos). A foto vira o mapa da galáxia vista de cima: dela vêm a luz e as cores; a poeira é onde a foto é mais escura que a vizinhança; as 150 mil estrelas são sorteadas onde a foto tem luz; o disco é fino e a luz atravessa raio por raio, então dá para girar, inclinar e mergulhar num braço em 3D. Onde a foto original termina (um pedaço do lado direito), entra o lado oposto da galáxia, girado 180° (as espirais são quase simétricas). Uma estrela da nossa galáxia e uma galáxia de fundo que estavam na frente da foto foram apagadas. Como a foto do VLT usa filtros que quase não mostram o hidrogênio, parte dos nós de estrelas novas ganha o brilho rosado das nebulosas de Hα, como nas fotos do Hubble. O clique num braço usa os braços da foto. Sem a foto, a galáxia é desenhada só com código (o modelo abaixo).

**Antes da foto (modelo desenhado com código):** o bojo segue o perfil de Sérsic das galáxias reais, com um núcleo brilhante; entre os braços há a luz das estrelas velhas (não um vazio); os braços são menos regulares, se quebram em pedaços na borda (como na M101 e na M74) e têm mais nebulosas rosadas (a M101 tem mais de mil regiões HII catalogadas); a poeira é mais fina; as cores seguem as fotos do Hubble (núcleo amarelado de estrelas velhas, braços azul-claros). Como numa foto de telescópio, o buraco negro só aparece quando a câmera chega perto, e há estrelas da nossa galáxia na frente, com as cruzes de difração, e galáxias distantes ao fundo. Referências: [M101 pelo Hubble (ESA)](https://www.esa.int/ESA_Multimedia/Images/2006/03/Hubble_view_of_Spiral_Galaxy_M101), [M101 no catálogo Messier do Hubble (NASA)](https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-101/), [M74 pelo Webb e pelo Hubble (ESA)](https://esahubble.org/images/potw2235b/), [renderizador de galáxias espirais (Beltoforion)](https://beltoforion.de/en/spiral_galaxy_renderer/spiral-galaxy-renderer.html).

**Referências da galáxia e da nebulosa:** [M74 pelo Hubble (ESA/Hubble)](https://esahubble.org/news/heic0719/), [ondas de densidade (Beltoforion)](https://beltoforion.de/en/spiral_galaxy_renderer/), [galáxias procedurais do Gaia Sky](https://gaia.ari.uni-heidelberg.de/gaiasky/docs/master/Procedural-galaxies.html), [nebulosas e auroras volumétricas (Toni Sagristà)](https://tonisagrista.com/blog/2024/rendering-aurorae-nebulae/), [Gaia Sky: nebulosas volumétricas](https://gaiasky.space/news/2024/2024-03-01-volumetric-nebulae/), [poeira cósmica volumétrica (Godot Shaders)](https://godotshaders.com/shader/volumetric-cosmic-dust/), [Volumetric Rendering (wallisc)](https://github.com/wallisc/VolumetricRendering), fotos da [M51 pelo Hubble (ESA/Hubble)](https://esahubble.org/images/heic0506a/) e as animações de aproximação do [ESO (Órion, Carina)](https://www.eso.org/public/videos/).

**Referências do buraco negro e das estrelas:** [javascript-blackhole](https://github.com/flightlesstux/javascript-blackhole), [Gargantua em three.js](https://discourse.threejs.org/t/gargantua-a-ray-traced-black-hole-in-my-portfolio-webgl-one-draw-call/94960), [oseiskar/black-hole](https://github.com/oseiskar/black-hole), [Galaxy Generator (Three.js Journey)](https://www.threejs-journey.com/lessons/galaxy-generator), [Particles Galaxy (Codrops)](https://tympanus.net/codrops/2022/06/21/creating-a-particles-galaxy-with-three-js).

## Conteúdo (34 slides)

| Tema | Exemplo interativo |
|---|---|
| O que é IA | Círculos IA → aprendizado de máquina → deep learning → IA generativa; regras × aprendizado |
| Como funciona hoje | Passo a passo de um LLM: tokens, vetores, atenção, probabilidades e próximo token |
| A matemática | Neurônio artificial com controles (pesos, bias e sigmoide) que decide se vai chover |
| Treinamento | Descida do gradiente animada, com taxa de aprendizado baixa, ideal e alta demais |
| 1.1 Tradução automática | Interface de tradutor mostrando tokens, vetores e alinhamento; aba "Sua frase" com Gemini |
| *Laboratórios* (1.1 a 1.6) | Um jogo rápido por tópico, com pontos, sequência de acertos, medalha e recorde: falsos amigos na tradução, adivinhe a intenção do assistente, confiar ou conferir a resposta do chatbot, ache o erro no resumo e qual prompt é melhor. No 1.4, um simulador de **temperatura** mostra as probabilidades da próxima palavra e sorteia 10 vezes |
| *Saiba mais* (1.1 a 1.6) | Painel com 4 abas animadas em cada tópico: linha do tempo, números com fonte, como funciona por dentro e uso no trabalho |
| 1.2 Assistentes virtuais | As 5 etapas de um comando de voz, com a intenção em JSON |
| 1.3 Chatbots | Bot de regras × bot com IA × **Gemini ao vivo** |
| 1.4 Geração de conteúdo | Imagem "nascendo" do ruído, como num modelo de difusão |
| 1.5 Resumo de texto | Resumo extrativo × abstrativo, e resumo real com o Gemini |
| 1.6 Elaboração de prompts | Montador de prompt com medidor de qualidade e teste real no Gemini |
| 1.7 A receita de um prompt completo | Um pedido real colorido nas 7 partes (papel, contexto, tarefa, formato, exemplo, restrições, critério de pronto) e um modelo para copiar |
| 1.8 8 técnicas | Exemplos, raciocínio passo a passo, deixar a IA perguntar, dividir em etapas, separar as partes, definir a saída, autocrítica e pedir a incerteza, cada uma com um prompt de exemplo |
| 1.9 Converse até ficar bom | O ciclo pedir → ler → ajustar → conferir, uma conversa real de ajuste e frases prontas para melhorar a resposta |
| 1.10 Prompts prontos | 6 prompts para copiar: estudar para a prova, relatório de aula prática, entender um erro no código, revisar texto, plano de estudos e treinar entrevista de estágio |
| 1.11 Crie um jogo com o Gemini | Passo a passo com o Gemini (conta de estudante do SENAI, Gemini Plus) e o Canvas, o prompt completo do jogo "Oficina Maluca" e o vídeo do jogo pronto |
| 1.12 Publique no GitHub Pages | Os 6 passos para pôr o jogo na internet de graça, como fica o link e o que conferir se não funcionar |
| Extra: agentes | Ciclo pensar → agir → observar → repetir |
| Extra: Claude + Excel | Animação do Claude criando fórmulas, formatação e gráfico numa planilha |
| Extra: Claude Code e Codex | Terminal animado criando esta apresentação |
| Extra: skills | Exemplo de `SKILL.md` |
| Automação de dados · planilha → relatório | Script Python (pandas + openpyxl) limpa a planilha, marca o que falta sem inventar e salva o relatório com gráfico |
| Automação de dados · workflow | O Agendador do Windows chama o Claude Code (`claude -p`) toda segunda; relatório, resumo e e-mail em rascunho esperam a aprovação de uma pessoa |
| Estúdio de vídeo · início | Editor de vídeo simulado (HyperFrames) com edição por chat |
| Estúdio · fluxo completo | Um computador simulado mostra as 6 etapas: pedido no Claude Code, código, prévia, revisão (`check`), render e entrega |
| Estúdio · 5 níveis | Do simples ao complexo: título animado, legendas, gráfico animado, cena 3D e vídeo completo em 4 cenas, cada um com prévia, pedido e código |
| Estúdio · cena 3D | Planeta em three.js controlado pela linha do tempo: o mesmo instante gera sempre a mesma imagem, como no render |
| Estúdio · mão na massa | 4 desafios para fazer em aula, com o pedido pronto para copiar |
| Ética, Quiz e Fontes | Checklist, quiz de 6 perguntas e 41 referências |
| **Final: do Big Bang ao SENAI** | 1min18 num plano-sequência só, sem cortes nem transições: do ponto inicial até o pátio da escola, com relógio cósmico, capítulos clicáveis e câmera livre no fim |

## Jogo de exemplo: Oficina Maluca

`jogo/index.html` é o jogo do slide 1.11, feito com IA a partir do mesmo prompt mostrado no slide: um arquivo só, com HTML, CSS e JavaScript, sem bibliotecas nem imagens. Como o site está no GitHub Pages, ele já está publicado em https://cir0arruda.github.io/SENAI-IA-Apresentacao_/jogo/ (exatamente o que o slide 1.12 ensina a fazer). Setas ou A/D para mover; no celular, toque nos lados da tela. Com `?demo` no endereço, o robô joga sozinho (é assim que o vídeo `assets/video/jogo.mp4` foi gravado, com `node tools/gravar-slides.mjs jogo`).

## Final: do Big Bang ao SENAI Iracemápolis

Arquivo `assets/js/cosmos.js`. Tudo é three.js, sem vídeo pronto: cada quadro é calculado ao vivo, com código escrito com IA (o selo "Feito com IA" no canto mostra quantas partículas e quadros por segundo).

**Um plano-sequência só (1min18).** Não existe corte, fade nem troca de cena: a mesma câmera vai do ponto inicial até o SENAI, sempre girando devagar para o mesmo lado, e tudo evolui na frente dela:

1. **Big Bang** (0 s): um ponto pulsando, o clarão com raio anamórfico e tremor de câmera, e a bola de fogo da inflação engole a câmera.
2. **Sopa de quarks → núcleos** (4 s): as mesmas partículas ganham as três "cores" dos quarks, se prendem de três em três (prótons e nêutrons) e o hidrogênio/hélio aparece no contador.
3. **Primeira luz** (13 s): a névoa de 3.000 °C clareia e, atrás dela, surge o céu do satélite Planck.
4. **Trevas e primeiras estrelas** (18,5 s): o céu escurece e a gravidade puxa cada pedaço de gás para os fios da teia; estrelas azuis acendem nos fios.
5. **Teia cósmica** (25 s): a câmera abre e mostra a teia; depois mergulha num nó.
6. **Via Láctea** (31 s): a galáxia nasce dentro desse nó; a câmera desce até o braço do Sol.
7. **Sistema Solar** (37,5 s): no ponto do Sol, a nuvem colapsa, o Sol acende, o disco abre lacunas e os planetas se formam.
8. **Terra** (46 s): a câmera chega na Terra pelo lado do dia; a lava esfria e vira oceano, nuvens e atmosfera.
9. **Brasil → Iracemápolis** (53 s): descida de 10 mil km até 750 m olhando para baixo, com imagens cada vez mais detalhadas.
10. **SENAI** (64 s): a câmera inclina como um drone e dá a volta na escola; "Obrigado!" sobe atrás dela e a câmera fica livre.

**Como fica contínuo:** são três níveis encaixados, como numa "potência de dez": a Via Láctea mora num nó da teia, o Sistema Solar mora no ponto do Sol e a Terra (em km) mora no planetinha do disco, girada para receber a luz do mesmo Sol. A cada quadro a cena é montada a partir do nível onde a câmera está (*rebase*), então os números ficam pequenos e nada treme. Quando a câmera passa de um nível para o outro, a pose é só convertida de um sistema de coordenadas para o outro (a imagem é a mesma) e o movimento anterior continua enquanto o novo começa, sem tranco. A Terra é desenhada por cima da cena do espaço: o fundo dela é o espaço de verdade. Tudo é função do tempo, então a linha do tempo e os capítulos pulam para qualquer instante.

- **Universo**: as mesmas 48 mil partículas fazem tudo, calculadas na placa de vídeo: fagulhas → quarks → prótons e nêutrons → gás escuro → teia cósmica (filamentos como nas simulações Millennium e IllustrisTNG).
- **Terra**: textura NASA Blue Marble com luzes das cidades no lado da noite, brilho do Sol nos oceanos, nuvens, atmosfera e Lua.
- **Mergulho**: por cima do globo entram imagens cada vez mais detalhadas: NASA GIBS (América do Sul) e Sentinel-2 cloudless 2023 da EOX (níveis 9 a 15; a resolução real do Sentinel-2 é de 10 m).
- **SENAI**: o modelo novo da escola vem do Blender, no arquivo `assets/models/senai.glb` (veja abaixo). O distrito em volta vem de `assets/data/senai-iracemapolis.json` (65 ruas do OpenStreetMap e 42 prédios medidos sobre imagem de satélite). **As alturas são estimadas** (não existe dado público de altura). No fim, arraste para girar e clique num prédio para ver o que funciona nele.
- **Sobre o Google Maps**: as imagens e o 3D do Google não podem ser copiados para um site (termos de uso e chave de API), então não foram usados. Tudo aqui vem de fontes abertas, com crédito na tela.

### Modelo 3D da escola (Blender → site)

O site carrega `assets/models/senai.glb` (comprimido com Draco) e, quando ele existe, **não monta mais a escola antiga** de `campus.json` (só os volumes invisíveis do clique e os ônibus da rua continuam). Sem o arquivo, a escola antiga aparece como reserva.

Para gerar o arquivo a partir do `.blend` (coleções `SENAI` e `Veiculos`):

```powershell
& "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -b "C:\Users\ciroe\Documents\SENAI-Iracemapolis-3D\distrito-industrial-senai.blend" -P tools\exportar-senai-glb.py -- assets\models\senai.glb
git add assets/models/senai.glb
git commit -m "Modelo novo do SENAI"
git push
```

As coordenadas são as do gerador (x = leste, y = norte, z = altura, em metros). O site aplica as texturas reais pelo nome do material (`c_parede`, `c_piso_concreto`, `c_telha_...`, `c_bloquete`...).

### Referências das aberturas cinematográficas

Pesquisadas para refazer o final como um plano-sequência:

1. [100,000 Stars (Google Data Arts, three.js)](https://web.dev/case-studies/100000stars): zoom contínuo da galáxia até o Sol; a sensação de escala vem do desfoque e do brilho, não de cortes.
2. [Powers of Ten (WebGL)](https://pete-6z3.pages.dev/lab/skala/powers): sessenta ordens de grandeza num túnel contínuo, com cada escala desenhada por código; daqui veio a ideia de níveis encaixados.
3. [Powers of Ten Celestial Zoomer (Matt Montag, three.js)](https://www.mattmontag.com/?p=10162): explorador de escalas do universo em three.js.
4. [Fórum do three.js: "infinite zoom" story](https://discourse.threejs.org/t/advice-on-infinite-zoom-story/64035): reescalar o modelo e reposicionar a origem para não perder precisão (o *rebase* usado aqui).
5. [Codrops: voo de câmera com Theatre.js](https://tympanus.net/codrops/2023/02/14/animate-a-camera-fly-through-on-scroll-using-theatre-js-and-react-three-fiber/): uma câmera só, com posição e rotação em quadros-chave, atravessando a cena.
6. [Codrops: caminho de câmera feito no Blender](https://tympanus.net/codrops/?p=117076): trajetória contínua desenhada no Blender e tocada no three.js.
7. [Igloo Inc (Abeto), Site do Ano Awwwards 2024](https://www.awwwards.com/sites/igloo-inc): three.js com narrativa 3D contínua, sem trocar de página.
8. [NASA Eyes on the Solar System (WebGL)](https://eyes.nasa.gov/apps/solar-system/): Sistema Solar em tempo real no navegador, com controle do tempo.
9. [The Long Way Home (three.js, GLSL, GSAP)](https://buildsbyluke-website.pages.dev/work/cinematic-website): uma viagem só pelo espaço profundo, em seis "movimentos", com a câmera sem cortes.
10. [three.js camera path tool (cjgammon)](https://github.com/cjgammon/three.js-camera-path-tool): ferramenta para montar o caminho de câmera de uma cena three.js ponto a ponto, a base de um voo contínuo.

**Ritmo e mensagem.** A versão anterior tinha 12 capítulos encadeados e durava 2min03 (123 s). A atual tem 11 trechos que se fundem num só, em 1min18 (78 s), 37% mais curta e sem cortes. Os valores 123 e 78 foram lidos de `IACosmos.total` nas duas versões rodando no navegador. Durante toda a sequência, um selo mostra "Feito com IA · N mil partículas calculadas ao vivo · N quadros/s · nenhum vídeo". O último capítulo fecha com "cada quadro é calculado ao vivo pela placa de vídeo, com código escrito por IA".

## Ligar o Gemini ao vivo

A chave de API **não fica no código**: o repositório é público, e qualquer pessoa poderia copiá-la.

1. Crie ou copie sua chave em [Google AI Studio](https://aistudio.google.com/apikey).
2. No site, clique em **Gemini** (no topo), cole a chave e clique em **Salvar e testar**.
3. A chave fica salva só naquele navegador (`localStorage`). Para apagar, use **Remover chave**.

Com o Gemini ligado, funcionam: a aba "Sua frase" do tradutor, o modo "Gemini ao vivo" do chatbot, o resumo real, o teste do prompt e o botão **Pergunte ao Gemini** da barra de baixo, que conhece o conteúdo do slide atual.

**Recomendado:** no [Google Cloud Console](https://console.cloud.google.com/apis/credentials), restrinja a chave a *referenciadores HTTP* `https://cir0arruda.github.io/*` e à *Generative Language API*.

## Como apresentar

- `Enter` na galáxia: começa a apresentação
- `←` `→`, `Espaço` ou deslizar o dedo: troca de slide
- `F`: tela cheia
- `Home` / `End`: primeiro / último slide
- `S` nos tópicos 1.1 a 1.6: abre o *Saiba mais* (as setas trocam a aba)
- `Esc`: fecha o *Saiba mais* ou o painel do Gemini
- Cada slide tem endereço próprio: `…/#5` abre direto no slide 5

## Rodar no computador

Abra o `index.html` no navegador ou use um servidor simples:

```bash
npx http-server . -p 5173
```

## Testes automatizados

Os testes abrem o site num Chrome automático, clicam como uma pessoa e conferem, no computador e no celular:

- `galaxy.test.mjs` (49 verificações): nada estoura em branco na abertura nem no mergulho no braço; 7 tipos de nebulosa; centro brilhante, dois braços, contraste e cores medidos nos pixels; o voo atravessa um tipo diferente de nebulosa a cada viagem, sem cortes; o fundo do sistema mostra o braço sem a faixa estourada; o buraco negro entra com transição suave; planetas, botão Iniciar e volta pela barra lateral;
- `slides.test.mjs` (53 verificações): os 34 slides pelo teclado, nada saindo da tela, o *Saiba mais* dos tópicos 1.1 a 1.6 (abas, números, teclado, fechar), atalhos da barra lateral e da barra de baixo, a automação de dados separada do vídeo, todas as demos do estúdio (etapas, níveis, 3D, botões de copiar) e o console sem erros.

- `viagem-60fps.test.mjs` (7 verificações): a viagem galáxia → sistema → galáxia com o relógio virtual a 60 quadros/s exatos. As medidas de "sem corte" do `galaxy.test.mjs` dependem dos quadros por segundo e ficam instáveis num computador sem placa de vídeo (1 a 20 quadros/s); aqui valem em qualquer computador (velocidade ×0,85 na ida e ×1,01 na volta).

- `nojs.test.mjs`: abre a apresentação com o JavaScript desligado e, depois, só com os arquivos `.js` bloqueados; confere que todos os slides aparecem, que cada demonstração animada vira um vídeo que toca sozinho, que o quiz abre as respostas e que os vídeos são leves.

```bash
npm i -D puppeteer
node tests/nojs.test.mjs
node tests/galaxy.test.mjs
node tests/slides.test.mjs
node tests/viagem-60fps.test.mjs
```

Opções: `--so-desktop`, `--so-celular` e `--headful` (mostra o navegador).

Com o endereço terminando em `?teste`, o site expõe `IAGalaxy.test` para o teste ler o estado da cena.

## Publicar no GitHub Pages

Em **Settings → Pages**, escolha **Deploy from a branch**, branch `main`, pasta `/ (root)`.

---

Feito com [Claude Code](https://claude.com/claude-code).

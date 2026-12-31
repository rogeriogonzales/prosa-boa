# Prosa Boa

Uma edição por dia de música, notícia boa, astros, saúde, casa, jardim, tricô, piada, jogos, exercício, brincadeira, experiência, engenharia e curiosidade, com letra grande. Sem cadastro, sem propaganda, sem contador.

- `robo/coleta.py` lê fontes abertas (RSS), aplica as palavras barradas e grava `dados/hoje.json`. Só biblioteca padrão do Python.
- A rotina em `.github/workflows` roda todo dia de madrugada.
- O GitHub Pages precisa estar em "Deploy from a branch" (`main`, raiz): a rotina pede a publicação depois de gravar a edição.
- Cada item mostra título, fonte, imagem de capa e link para a página original. Os vídeos tocam pelo tocador oficial do YouTube.
- `robo/piadas.txt` e `robo/lembrancas.txt` (anos 80 e 90): uma por dia, na ordem do arquivo.
- `robo/exercicios.txt`, `netos.txt`, `experiencias.txt`, `historias.txt` e `engenharia.txt`: um por dia, em rodízio. O robô junta tudo em `dados/almanaque.json`.
- Cartões de ano-novo (12) e cartões por assunto: `extras.js`. O de ano-novo aparece de 26/12 a 10/01.
- Música de fundo: toca as gravações do jogo de Paciência (`../paciencia/musica/`), que precisa estar publicado no mesmo endereço. Créditos no `CREDITOS.md` de lá.
- Palavra cruzada: `cruzada.html`. O banco fica em `robo/cruzada-palavras.txt`; `python robo/cruzadas.py` refaz os 60 tabuleiros.
- O curso de tricô segue a ordem das linhas `trico` em `robo/acervo.txt`.
- Créditos e licenças das fotos dos cartões: `robo/prosa.json`.

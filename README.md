# Banco de Dados · Especialização em Análise de Dados e IA

Site da disciplina de Banco de Dados, organizado em **7 aulas**. Cada aula tem partes, e cada parte tem até quatro abas:

| Aba | O que tem |
|---|---|
| **Conceitos** | Tópicos que abrem e fecham, com diagramas E-R que podem ser arrastados e blocos de SQL com palavras-chave clicáveis |
| **Laboratório** | Simuladores, consoles SQL embutidos e diagramas para experimentar |
| **Prática** | Atividades de arrastar e soltar, ordenar, cartões de revisão, checklists e exercícios com resposta |
| **Autoavaliação** | Questões de múltipla escolha com explicação |

## As aulas

1. **Introdução a banco de dados**: BD, SGBD, ACID e um estudo de caso (Loja Bella)
2. **Modelagem entidade-relacionamento**: conceitos, prática guiada (Biblioteca) e prática (Locadora e Hospital)
3. **Modelo relacional, DDL e DCL**: modelo relacional, mapeamento E-R → relacional, DDL, usuários e permissões, exercício integrado
4. **SQL: manipulação e consultas simples**: DML, SELECT básico e prática no banco do streaming
5. **SQL: agregação e junções**: GROUP BY, HAVING, junções, conjuntos, exercícios e álgebra relacional (opcional)
6. **Subconsultas, normalização e Python**: subconsultas, normalização e desnormalização, integração com Python
7. **Mini projeto e tira-dúvidas**: uma tabela no MySQL com interface em Streamlit e revisão geral

Material complementar: **SQL procedural** (views, procedures, functions e triggers).

## Ferramentas do site

- **Console SQL** (`#/console`): roda SQL no navegador sobre a base `streaming`, usando o sql.js (SQLite em WebAssembly), carregado do cdnjs na primeira vez. Blocos de SQL que usam as tabelas do streaming ganham o botão **Executar**, que abre a consulta no console.
- **Prancheta E-R** (`#/prancheta`): desenha diagramas entidade-relacionamento e baixa em SVG.
- **Comandos SQL** (`#/comandos`): glossário dos comandos. A mesma definição abre ao clicar numa palavra-chave sublinhada em qualquer bloco de SQL.
- **Busca** com `Ctrl` + `K` (ou `/`).

## Estrutura

```
index.html               página única do site
css/style.css            estilos (tema claro e escuro, cores por aula no início do arquivo)
js/lib.js                blocos de conteúdo, diagramas E-R arrastáveis, atividades
js/glossario.js          definições dos comandos SQL
js/console.js            console SQL no navegador
js/prancheta.js          prancheta E-R
js/aulas.js              ORGANIZAÇÃO DAS 7 AULAS (o que entra em cada parte)
js/app.js                navegação, busca, paleta de comandos
js/modulos/              conteúdo original, um arquivo por tema
js/novos/                conteúdo novo da especialização
  streaming_db.js        base de dados da disciplina (script e diagrama)
  n_aula1.js … n_aula7.js, n_python.js
assets/gifs/             animações das consultas SQL
assets/projeto/          arquivos para baixar: streaming.sql, criar_banco.sql, app.py
```

## Como editar

- **Mudar o que entra em cada aula:** edite `js/aulas.js`. Cada parte lista referências no formato `['id_do_modulo', índice]`, com atalhos `ALL('id', 'topics')` e `R('id', inicio, fim)`.
- **Texto de um tópico, exercício ou questão:** edite o arquivo do módulo em `js/modulos/` ou `js/novos/`. Cada módulo tem as listas `topics`, `examples`, `activities` e `challenges`.
- **Nova questão:** acrescente em `challenges` um item com `stem` (enunciado), `opts` (alternativas), `c` (índice da correta, começando em 0) e `e` (explicação).
- **Tipos de atividade:** `classify` (arrastar para categorias), `order` (ordenar), `cards` (cartões), `check` (checklist) e `qa` (exercício com resposta).
- **Novo comando no glossário:** `js/glossario.js`.

## Liberar o conteúdo para os alunos

O arquivo `js/config.js` controla o que os alunos veem. Os títulos das aulas e das partes aparecem sempre; o conteúdo só abre para o que estiver liberado. A **Preparação do ambiente** fica sempre aberta.

```js
const LIBERACAO = {
  aulas: [],            // ex.: [1] libera a Aula 1; [1, 2] libera as Aulas 1 e 2
  complementar: false,  // SQL procedural
  ferramentas: false,   // Console SQL, Prancheta E-R e Comandos SQL
};
```

Para liberar uma aula: no GitHub, abra `js/config.js`, clique no lápis (Edit), mude a lista e clique em **Commit changes**. O site atualiza em um ou dois minutos.

**Modo professora:** acrescente `#/modo-professor` ao endereço do site para ver todo o conteúdo naquele navegador. Uma faixa verde no topo indica o modo; o botão **Sair** volta à visão dos alunos.

> O bloqueio é só na interface. Os arquivos do conteúdo continuam no repositório público, e quem souber procurar no código consegue lê-los.

## Publicar no GitHub Pages

1. Envie todos os arquivos para a raiz do repositório.
2. Em **Settings → Pages**, escolha **Deploy from a branch**, branch `main`, pasta `/ (root)`.
3. O site fica em `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

Testar localmente: na pasta do projeto, `python3 -m http.server 8000` e abrir http://localhost:8000.

## Observações

- O progresso (partes vistas, respostas, desenho da prancheta, histórico do console) fica salvo no navegador de cada aluno (localStorage).
- O console SQL precisa de internet na primeira carga, para baixar o sql.js do cdnjs.

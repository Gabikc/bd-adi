'use strict';
/* Aula 6: integração do banco de dados com Python */
(function () {
  const CONN = `import mysql.connector

con = mysql.connector.connect(
    host="localhost",
    port=3306,
    user="analista",
    password="Analise#2025",
    database="streaming",
)
cur = con.cursor()
cur.execute("SELECT nome, plano FROM usuario WHERE plano = %s", ("premium",))

for nome, plano in cur.fetchall():
    print(nome, plano)

cur.close()
con.close()`;
  const ENGINE = `import pandas as pd
from sqlalchemy import create_engine, text
from sqlalchemy.engine import URL

url = URL.create(
    "mysql+mysqlconnector",
    username="analista",
    password="Analise#2025",   # URL.create cuida dos caracteres especiais
    host="localhost",
    port=3306,
    database="streaming",
)
engine = create_engine(url)

consulta = text("""
    SELECT u.plano, COUNT(*) AS reproducoes
    FROM reproducao r
    JOIN usuario u ON r.id_usuario = u.id_usuario
    GROUP BY u.plano
""")
df = pd.read_sql(consulta, engine)
print(df)`;
  const PIPE = [
    ['db', 'MySQL', 'Os dados', 'O banco streaming guarda as reproduções. Aqui valem as chaves, as restrições e as permissões: o Python entra com o usuário <code>analista</code>, que só pode fazer SELECT.', sql('SELECT COUNT(*) FROM reproducao;')],
    ['con', 'Conector', 'mysql-connector · SQLAlchemy', 'A biblioteca abre a conexão, envia o SQL e traz o resultado. O SQLAlchemy cria um “engine” que o pandas sabe usar.', py(`from sqlalchemy import create_engine
from sqlalchemy.engine import URL

engine = create_engine(URL.create(
    "mysql+mysqlconnector", username="analista",
    password="Analise#2025", host="localhost", database="streaming"))`)],
    ['df', 'DataFrame', 'pandas', 'O resultado da consulta vira uma tabela em memória, com linhas e colunas, pronta para análise.', py(`import pandas as pd
from sqlalchemy import text

df = pd.read_sql(text("SELECT * FROM vw_reproducao"), engine,
                 parse_dates=["data_hora"])
df.head()`)],
    ['viz', 'Análise', 'pandas · matplotlib', 'Agrupamentos, estatísticas e gráficos sobre o DataFrame.', py(`import matplotlib.pyplot as plt

df["hora"] = df["data_hora"].dt.hour
df.groupby("hora").size().plot(kind="bar", title="Reproduções por hora")
plt.show()`)],
    ['ml', 'Modelo', 'scikit-learn', 'A tabela de features (uma linha por usuário) alimenta um modelo, por exemplo para prever quem tende a assinar o premium.', py(`from sklearn.linear_model import LogisticRegression

X = features[["reproducoes", "minutos", "artistas_distintos"]]
y = (features["plano"] != "gratuito").astype(int)
modelo = LogisticRegression().fit(X, y)`)],
    ['app', 'Interface', 'Streamlit', 'Uma página web simples para consultar e cadastrar dados, sem HTML. É o caminho do mini projeto da Aula 7.', py(`import streamlit as st

st.title("Reproduções por plano")
st.bar_chart(df, x="plano", y="reproducoes")`)],
  ];
  const ROSETTA = [
    ['Selecionar colunas', 'SELECT titulo, duracao_seg\nFROM musica;', 'musica[["titulo", "duracao_seg"]]'],
    ['Filtrar linhas', "SELECT *\nFROM artista\nWHERE pais <> 'Brasil';", 'artista[artista["pais"] != "Brasil"]'],
    ['Ordenar e limitar', 'SELECT titulo, duracao_seg\nFROM musica\nORDER BY duracao_seg DESC\nLIMIT 3;', 'musica.sort_values("duracao_seg", ascending=False).head(3)'],
    ['Valores distintos', 'SELECT DISTINCT plano\nFROM usuario;', 'usuario["plano"].drop_duplicates()'],
    ['Nulos', 'SELECT nome\nFROM usuario\nWHERE email IS NULL;', 'usuario.loc[usuario["email"].isna(), "nome"]'],
    ['Coluna calculada', 'SELECT titulo,\n       duracao_seg / 60 AS duracao_min\nFROM musica;', 'musica.assign(duracao_min=musica["duracao_seg"] / 60)'],
    ['Agrupar e contar', 'SELECT plano, COUNT(*) AS qtd\nFROM usuario\nGROUP BY plano;', 'usuario.groupby("plano").size().reset_index(name="qtd")'],
    ['Filtrar grupos', 'SELECT plano, COUNT(*) AS qtd\nFROM usuario\nGROUP BY plano\nHAVING COUNT(*) > 1;', 'qtd = usuario.groupby("plano").size()\nqtd[qtd > 1]'],
    ['Junção', 'SELECT al.titulo, ar.nome\nFROM album al\nJOIN artista ar\n  ON al.id_artista = ar.id_artista;', 'album.merge(artista, on="id_artista")[["titulo", "nome"]]'],
    ['Junção externa', 'SELECT u.nome, COUNT(r.id_reproducao) AS vezes\nFROM usuario u\nLEFT JOIN reproducao r\n  ON r.id_usuario = u.id_usuario\nGROUP BY u.id_usuario, u.nome;', '(usuario.merge(reproducao, on="id_usuario", how="left")\n        .groupby(["id_usuario", "nome"])["id_reproducao"]\n        .count()\n        .reset_index(name="vezes"))'],
  ];

  MODULES.push({
    id: 'n6py', acc: 'a6', short: 'Integração com Python',
    title: 'Integração com Python',
    topics: [
      { g: 'Banco de dados e Python', t: 'SQL e Python: quem faz o quê', h:
        `<p>Em projetos de dados, SQL e Python trabalham juntos. O banco é ótimo para filtrar, juntar e agregar grandes volumes perto de onde os dados estão. O Python é ótimo para estatística, gráficos, modelos e interfaces.</p>` +
        boxes([['No SQL', 'Filtrar o período, juntar as tabelas, agregar e devolver só as colunas necessárias.'], ['No Python', 'Explorar, visualizar, treinar modelos, automatizar e publicar resultados.']]) +
        tip('Regra prática: traga para o Python só as linhas e colunas de que você precisa. Filtrar 10 milhões de linhas no pandas é muito mais lento do que pedir ao banco as 10 mil que importam.') },
      { t: 'Preparando o ambiente', h:
        `<p>No terminal do VS Code, com o interpretador do projeto selecionado:</p>` +
        sh('python -m pip install mysql-connector-python pandas sqlalchemy matplotlib streamlit\n# teste rápido\npython -c "import mysql.connector, pandas, sqlalchemy; print(\'Tudo certo!\')"') +
        note('Use <code>python -m pip</code> em vez de só <code>pip</code>: assim a instalação vai para o mesmo Python que roda o seu código. É a causa mais comum do erro <i>No module named mysql</i>.') },
      { t: 'Conectando com mysql-connector', h:
        py(CONN) +
        ul(['<code>connect</code> abre a conexão com os mesmos dados usados no DBeaver.', 'O <b>cursor</b> envia comandos e percorre o resultado.', '<code>fetchall()</code> traz todas as linhas como uma lista de tuplas; <code>fetchone()</code> traz uma por vez.', 'O <code>%s</code> marca um parâmetro, preenchido com segurança pelo conector.']) +
        trap('Nunca monte SQL juntando texto, como em <code>f"... WHERE nome = \'{nome}\'"</code>. Se alguém digitar <code>x\' OR \'1\'=\'1</code>, a consulta passa a devolver todas as linhas. Isso é <b>SQL injection</b>. Os parâmetros (<code>%s</code>) impedem o ataque.') },
      { t: 'Gravando no banco: commit', h:
        py(`con = mysql.connector.connect(host="localhost", user="app_streaming",
                              password="App#2025", database="streaming")
cur = con.cursor()

sql = "INSERT INTO reproducao (id_usuario, id_musica, data_hora) VALUES (%s, %s, NOW())"
cur.execute(sql, (1003, 105))
con.commit()                     # sem o commit, nada é gravado
print("id gerado:", cur.lastrowid)

# várias linhas de uma vez
cur.executemany(sql, [(1000, 102), (1004, 106)])
con.commit()
cur.close(); con.close()`) +
        note('O mysql-connector começa com o auto-commit desligado. Se a conexão fechar sem <code>commit()</code>, as alterações são desfeitas. Repare também no usuário: <code>app_streaming</code> tem INSERT em reproducao; o <code>analista</code> não teria.') },
      { t: 'Do banco para o pandas', h:
        py(ENGINE) +
        `<p>Com parâmetros, use nomes precedidos de dois-pontos:</p>` +
        py(`df = pd.read_sql(text("SELECT * FROM usuario WHERE plano = :plano"),
                 engine, params={"plano": "premium"})`) +
        note('O pandas aceita uma conexão do SQLAlchemy (o engine). Passar a conexão do mysql-connector direto também funciona, mas gera um aviso (<i>UserWarning</i>) e não é o caminho recomendado.') },
      { t: 'Do pandas para o banco', h:
        py(`resumo = df.groupby("plano", as_index=False)["reproducoes"].sum()
resumo.to_sql("resumo_plano", engine, if_exists="replace", index=False)`) +
        T(['if_exists', 'O que acontece se a tabela já existe'], [['"fail"', 'Erro (padrão)'], ['"replace"', 'Apaga e recria a tabela'], ['"append"', 'Acrescenta as linhas']]) +
        trap('Com o usuário <code>analista</code>, esse comando falha com o erro 1142: ele só tem SELECT. Gravar exige um usuário com CREATE e INSERT. É a DCL da Aula 3 em ação.') },
      { t: 'Uma análise completa', h:
        py(`import pandas as pd
import matplotlib.pyplot as plt
from sqlalchemy import text

consulta = text("""
    SELECT r.data_hora, ar.nome AS artista, m.duracao_seg
    FROM reproducao r
    JOIN musica m   ON r.id_musica = m.id_musica
    JOIN album al   ON m.id_album = al.id_album
    JOIN artista ar ON al.id_artista = ar.id_artista
""")
df = pd.read_sql(consulta, engine, parse_dates=["data_hora"])

# minutos ouvidos por artista
por_artista = (df.groupby("artista")["duracao_seg"].sum() / 60).sort_values()
por_artista.plot(kind="barh", title="Minutos ouvidos por artista")
plt.tight_layout()
plt.show()`) },
      { t: 'Problemas comuns', h:
        T(['Mensagem', 'Causa provável', 'Solução'], [
          ["ModuleNotFoundError: No module named 'mysql'", 'Biblioteca não instalada nesse Python', 'python -m pip install mysql-connector-python e conferir o interpretador do VS Code'],
          ['1045 Access denied', 'Usuário ou senha errados', 'Testar o mesmo login no DBeaver'],
          ["2003 Can't connect to MySQL server", 'Servidor parado', 'Iniciar o serviço MySQL (no Windows, em Serviços: MySQL84, MySQL97…)'],
          ["1049 Unknown database 'streaming'", 'O banco não foi criado', 'Rodar o script da Aula 3 no DBeaver'],
          ['1142 … command denied', 'Usuário sem privilégio', 'Usar outro usuário ou pedir o GRANT'],
          ['UserWarning: pandas only supports SQLAlchemy…', 'Conexão do mysql-connector passada ao pandas', 'Usar create_engine do SQLAlchemy'],
        ]) },
    ],
    examples: [
      { t: 'O caminho dos dados: do MySQL à interface', d: 'Clique em cada etapa para ver o que acontece nela e o código correspondente.', mount(el) {
        let cur = 0;
        const draw = () => {
          el.innerHTML = `<div class="pipe">${PIPE.map((p, i) => `${i ? `<span class="pipe-ar">${ic('right', 16)}</span>` : ''}<button class="pipe-n ${i === cur ? 'on' : ''}" data-i="${i}"><b>${p[1]}</b><small>${p[2]}</small></button>`).join('')}</div><div class="pipe-d"><h4>${PIPE[cur][1]} <span class="muted">· ${PIPE[cur][2]}</span></h4><p>${PIPE[cur][3]}</p>${PIPE[cur][4]}</div>`;
          $$('.pipe-n', el).forEach((b) => b.onclick = () => { cur = +b.dataset.i; draw(); });
        };
        draw();
      } },
      { t: 'Tradutor SQL ⇄ pandas', d: 'Escolha uma operação para ver a consulta SQL, o equivalente em pandas e o resultado, calculado ao vivo sobre a base streaming.', mount(el) {
        let cur = 0;
        const draw = () => {
          const r = ROSETTA[cur];
          el.innerHTML = `<div class="op-tabs">${ROSETTA.map((x, i) => `<button aria-pressed="${i === cur}" data-i="${i}">${x[0]}</button>`).join('')}</div>
            <div class="grid2 rosetta"><div><div class="mini-h">${ic('db', 14)} SQL</div>${sql(r[1], { run: true })}</div><div><div class="mini-h">${ic('python', 14)} pandas</div>${py(r[2])}</div></div>
            <div class="ros-out"><div class="muted">Calculando o resultado…</div></div>
            <p class="muted" style="font-size:.85rem;margin:8px 0 0">No pandas, cada tabela foi carregada antes com <code>pd.read_sql("SELECT * FROM nome_da_tabela", engine)</code>.</p>`;
          $$('[data-i]', $('.op-tabs', el)).forEach((b) => b.onclick = () => { cur = +b.dataset.i; draw(); });
          execSQL(r[1]).then((res) => { $('.ros-out', el).innerHTML = blocksHTML(res); }).catch(() => { $('.ros-out', el).innerHTML = '<div class="muted">O resultado ao vivo precisa de internet para carregar o motor SQL.</div>'; });
        };
        draw();
      } },
    ],
    activities: [
      { kind: 'order', t: 'Os passos de uma consulta com mysql-connector', cfg: {
        items: ['import mysql.connector', 'con = mysql.connector.connect(...)', 'cur = con.cursor()', 'cur.execute(sql, parâmetros)', 'linhas = cur.fetchall()', 'cur.close() e con.close()'],
        why: 'Para INSERT, UPDATE e DELETE, entra um passo a mais antes de fechar: con.commit().' } },
      { kind: 'classify', t: 'Melhor no SQL ou no Python?', d: 'Arraste cada tarefa para onde ela costuma ser feita com mais eficiência.', cfg: {
        choices: ['No banco (SQL)', 'No Python'],
        items: [
          { t: 'Filtrar, numa tabela de 50 milhões de linhas, só as reproduções do último mês.', a: 0, why: 'O banco filtra perto dos dados e pode usar índices; só o necessário trafega.' },
          { t: 'Juntar reproducao, musica e artista antes de exportar.', a: 0, why: 'Junções são o ponto forte do SGBD.' },
          { t: 'Calcular a correlação entre minutos ouvidos e número de artistas.', a: 1, why: 'Estatística é mais natural no pandas.' },
          { t: 'Desenhar um gráfico de barras dos artistas mais ouvidos.', a: 1, why: 'Visualização: matplotlib, Streamlit.' },
          { t: 'Treinar um modelo de classificação.', a: 1, why: 'scikit-learn e afins.' },
          { t: 'Somar os minutos ouvidos por usuário.', a: 0, why: 'Agregação simples: o banco devolve 1 linha por usuário em vez de todas as reproduções.' },
          { t: 'Garantir que o analista só consiga ler os dados.', a: 0, why: 'Permissões são DCL, no banco.' },
        ] } },
      { kind: 'qa', t: 'Análise do streaming em Python', d: 'Faça em um notebook (Jupyter ou VS Code) ou em um arquivo .py. Use o engine mostrado nos Conceitos.', items: [
        ['1. Carregue a tabela musica em um DataFrame e calcule a duração média em minutos.', py(`musica = pd.read_sql(text("SELECT * FROM musica"), engine)
print(round(musica["duracao_seg"].mean() / 60, 2))   # 3.63`)],
        ['2. Conte as reproduções por plano de duas formas: agregando no SQL e agregando no pandas. Os resultados batem?', py(`# no SQL
a = pd.read_sql(text("""SELECT u.plano, COUNT(*) AS n FROM reproducao r
                        JOIN usuario u ON r.id_usuario = u.id_usuario
                        GROUP BY u.plano"""), engine)

# no pandas
rep = pd.read_sql(text("SELECT * FROM reproducao"), engine)
usu = pd.read_sql(text("SELECT * FROM usuario"), engine)
b = rep.merge(usu, on="id_usuario").groupby("plano").size()`) + '<p>Batem: premium 6, gratuito 4, família 2. A diferença é quantas linhas viajaram do banco para o Python: 3 no primeiro caso, 12 + 5 no segundo.</p>'],
        ['3. Faça um gráfico de barras dos artistas por número de reproduções.', py(`top = pd.read_sql(text("""
    SELECT ar.nome, COUNT(*) AS vezes
    FROM reproducao r
    JOIN musica m   ON r.id_musica = m.id_musica
    JOIN album al   ON m.id_album = al.id_album
    JOIN artista ar ON al.id_artista = ar.id_artista
    GROUP BY ar.nome ORDER BY vezes DESC"""), engine)
top.plot(kind="bar", x="nome", y="vezes", legend=False)
plt.show()`)],
        ['4. Leia a tabela de features por usuário (Aula 6, desnormalização) e mostre quem ouviu mais minutos.', py(`features = pd.read_sql(text(open("features.sql").read()), engine)
features.sort_values("minutos", ascending=False).head()`) + '<p>Guardar a consulta num arquivo .sql separado deixa o código Python mais limpo e facilita testar o SQL no DBeaver.</p>'],
        ['5. Registre uma reprodução nova pelo Python, com o usuário app_streaming.', py(`con = mysql.connector.connect(host="localhost", user="app_streaming",
                              password="App#2025", database="streaming")
cur = con.cursor()
cur.execute("INSERT INTO reproducao (id_usuario, id_musica, data_hora) "
            "VALUES (%s, %s, NOW())", (1001, 100))
con.commit()
cur.close(); con.close()`)],
        ['6. Tente gravar um DataFrame com to_sql usando o usuário analista. O que acontece?', '<p>O MySQL recusa com o erro <b>1142</b> (CREATE command denied). O analista só tem SELECT. Para gravar, use um usuário com os privilégios necessários, de preferência num banco ou schema separado para resultados de análise.</p>'],
      ] },
    ],
    challenges: [
      { stem: 'Qual é a forma segura de buscar um usuário pelo nome digitado em um formulário?',
        opts: ['cur.execute(f"SELECT * FROM usuario WHERE nome = \'{nome}\'")', 'cur.execute("SELECT * FROM usuario WHERE nome = \'" + nome + "\'")', 'cur.execute("SELECT * FROM usuario WHERE nome = %s", (nome,))', 'cur.execute("SELECT * FROM usuario").filter(nome)', 'cur.execute("SELECT * FROM usuario WHERE nome = nome")'],
        c: 2, e: 'Com parâmetros, o conector envia o valor separado do comando, e um texto malicioso nunca vira SQL. As duas primeiras opções abrem a porta para SQL injection.' },
      { stem: 'Um script faz cur.execute("INSERT INTO ...") e fecha a conexão. No DBeaver, a linha nova não aparece. O que faltou?',
        opts: ['cur.fetchall()', 'con.commit()', 'import pandas', 'Um SELECT antes do INSERT', 'Reiniciar o MySQL'],
        c: 1, e: 'O mysql-connector trabalha com auto-commit desligado. Sem commit, a transação é desfeita quando a conexão fecha.' },
      { stem: 'Você precisa do total de minutos por usuário, numa tabela com 50 milhões de reproduções. Qual abordagem é mais eficiente?',
        opts: ['Ler toda a tabela com pd.read_sql e agrupar no pandas.', 'Agregar no SQL (GROUP BY) e ler só o resultado, uma linha por usuário.', 'Exportar a tabela para Excel e somar lá.', 'Ler linha por linha com fetchone e somar num laço.', 'Criar um índice e ler tudo para o pandas.'],
        c: 1, e: 'O banco agrega perto dos dados e devolve poucas linhas. Trazer 50 milhões de linhas para a memória do Python é lento e pode nem caber.' },
      { stem: 'Em df.to_sql("resumo", engine, if_exists="append"), o que acontece se a tabela resumo já existir?',
        opts: ['Dá erro.', 'A tabela é apagada e recriada.', 'As linhas do DataFrame são acrescentadas à tabela.', 'Nada acontece.', 'O pandas cria a tabela resumo_2.'],
        c: 2, e: '"append" acrescenta; "replace" apaga e recria; "fail", o padrão, gera erro.' },
    ],
  });
})();

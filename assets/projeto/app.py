"""
Projeto exemplo: catálogo de filmes com UMA tabela (MySQL + Streamlit)

Antes de rodar:
    1. Execute o criar_banco.sql no DBeaver (cria o banco aula_bd e a tabela filmes)
    2. Ajuste usuário e senha em CONFIG, logo abaixo
    3. No terminal:
         pip install streamlit pandas mysql-connector-python
         streamlit run app.py
"""
import mysql.connector
import pandas as pd
import streamlit as st

# ---------------------------------------------------------------
# CONFIGURAÇÃO DA CONEXÃO (os mesmos dados usados no DBeaver)
# ---------------------------------------------------------------
CONFIG = {
    "host": "localhost",
    "port": 3306,
    "user": "root",
    "password": "SUA_SENHA_AQUI",
    "database": "aula_bd",
}

GENEROS = ["Ação", "Animação", "Comédia", "Drama", "Ficção", "Terror"]


def executar(sql, params=()):
    """Para INSERT, UPDATE e DELETE: executa e confirma (commit)."""
    con = mysql.connector.connect(**CONFIG)
    cur = con.cursor()
    cur.execute(sql, params)
    con.commit()  # sem o commit, a alteração NÃO é gravada
    cur.close()
    con.close()


def consultar(sql, params=()):
    """Para SELECT: devolve o resultado como DataFrame do pandas."""
    con = mysql.connector.connect(**CONFIG)
    cur = con.cursor(dictionary=True)
    cur.execute(sql, params)
    linhas = cur.fetchall()
    cur.close()
    con.close()
    return pd.DataFrame(linhas)


st.title("🎬 Meu catálogo de filmes")

# ---------------------------------------------------------------
# 1. CREATE: formulário de cadastro (INSERT)
# ---------------------------------------------------------------
st.header("Cadastrar filme")
with st.form("cadastro", clear_on_submit=True):
    titulo = st.text_input("Título")
    genero = st.selectbox("Gênero", GENEROS)
    ano = st.number_input("Ano", min_value=1900, max_value=2030, value=2020, step=1)
    nota = st.slider("Nota", 0.0, 10.0, 7.0, 0.5)

    if st.form_submit_button("Salvar"):
        if titulo.strip():
            # Os %s são preenchidos pelo conector (protege contra SQL injection)
            executar(
                "INSERT INTO filmes (titulo, genero, ano, nota) VALUES (%s, %s, %s, %s)",
                (titulo.strip(), genero, int(ano), nota),
            )
            st.success(f"'{titulo}' cadastrado! Atualize a tabela no DBeaver (F5) para conferir.")
        else:
            st.error("Informe o título.")

# ---------------------------------------------------------------
# 2. READ: listar com filtro (SELECT ... WHERE ... ORDER BY)
# ---------------------------------------------------------------
st.header("Filmes cadastrados")
filtro = st.selectbox("Filtrar por gênero", ["Todos"] + GENEROS)

if filtro == "Todos":
    sql, params = "SELECT * FROM filmes ORDER BY nota DESC", ()
else:
    sql, params = "SELECT * FROM filmes WHERE genero = %s ORDER BY nota DESC", (filtro,)

st.caption("SQL executado:")
st.code(sql, language="sql")  # mostra aos alunos o SQL por trás da tela

df = consultar(sql, params)
st.dataframe(df, hide_index=True)

# ---------------------------------------------------------------
# 3. ANÁLISE: média por gênero (GROUP BY + AVG)
# ---------------------------------------------------------------
st.header("Média de nota por gênero")
medias = consultar(
    "SELECT genero, ROUND(AVG(nota), 1) AS media FROM filmes GROUP BY genero"
)
if medias.empty:
    st.info("Cadastre alguns filmes para ver o gráfico.")
else:
    medias["media"] = medias["media"].astype(float)  # DECIMAL do MySQL -> número
    st.bar_chart(medias, x="genero", y="media")

# ---------------------------------------------------------------
# 4. DELETE: excluir um filme
# ---------------------------------------------------------------
st.header("Excluir filme")
if not df.empty:
    escolhido = st.selectbox(
        "Escolha o filme",
        df["id"],
        format_func=lambda i: df.loc[df["id"] == i, "titulo"].iloc[0],
    )
    if st.button("Excluir"):
        executar("DELETE FROM filmes WHERE id = %s", (int(escolhido),))
        st.rerun()

# ---------------------------------------------------------------
# DESAFIO PARA OS ALUNOS: implementar a edição da nota (UPDATE)
# ---------------------------------------------------------------

'use strict';
/* =====================================================================
   LIBERAÇÃO DO CONTEÚDO PARA OS ALUNOS
   ---------------------------------------------------------------------
   Os alunos sempre veem os títulos das aulas e das partes.
   O conteúdo só abre para o que estiver liberado aqui.

   Para liberar uma aula, coloque o número dela na lista. Exemplos:
     aulas: [1]          → libera só a Aula 1
     aulas: [1, 2, 3]    → libera as Aulas 1, 2 e 3

   A Preparação do ambiente fica sempre aberta.

   Modo professora: abra o site com  #/modo-professor  no fim do endereço
   (por exemplo, https://gabikc.github.io/bd-adi/#/modo-professor) para ver
   tudo neste navegador. Para sair, use o botão “Sair” na faixa do topo.
   ===================================================================== */
const LIBERACAO = {
  aulas: [],            // números das aulas liberadas
  complementar: false,  // material complementar (SQL procedural)
  ferramentas: false,   // Console SQL, Prancheta E-R e Comandos SQL
};

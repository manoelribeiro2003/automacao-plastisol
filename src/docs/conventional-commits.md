# Guia de Conventional Commits

Referência rápida para padronizar mensagens de commit em projetos.

## 1. Estrutura

``` text
<tipo>(<escopo>): <descrição>
```

-   **tipo**: natureza da alteração.
-   **escopo**: módulo, componente ou área afetada (opcional).
-   **descrição**: resumo curto e objetivo da alteração.

Exemplos:

``` text
feat(sharepoint): adiciona consulta de listas via Graph API
fix(auth): corrige tratamento de token expirado
refactor(graph): separa autenticação das requisições HTTP
docs(readme): documenta configuração das variáveis de ambiente
```

O escopo é opcional. Portanto, também são válidos:

``` text
feat: adiciona autenticação OAuth
docs: atualiza documentação
```

## 2. Tipos de commit

  -------------------------------------------------------------------------------------------------
  Tipo                    Quando utilizar         Exemplo
  ----------------------- ----------------------- -------------------------------------------------
  `feat`                  Adicionar uma nova      `feat: adiciona autenticação OAuth`
                          funcionalidade          

  `fix`                   Corrigir um bug ou      `fix: corrige renovação do token`
                          comportamento incorreto 

  `refactor`              Reorganizar ou melhorar `refactor: simplifica serviço Graph`
                          o código sem alterar    
                          seu comportamento       
                          externo                 

  `perf`                  Melhorar o desempenho   `perf: otimiza consulta de registros`

  `docs`                  Criar ou atualizar      `docs: atualiza README`
                          documentação            

  `style`                 Alterações de           `style: ajusta indentação`
                          formatação que não      
                          modificam a lógica      

  `test`                  Adicionar, corrigir ou  `test: adiciona testes de autenticação`
                          atualizar testes        

  `build`                 Alterar ferramentas de  `build: atualiza configuração do TypeScript`
                          build ou dependências   
                          que afetam o processo   
                          de compilação           

  `ci`                    Alterar configuração de `ci: configura pipeline de testes`
                          integração ou entrega   
                          contínua                

  `chore`                 Tarefas gerais de       `chore: atualiza dependências`
                          manutenção que não se   
                          encaixam nos demais     
                          tipos                   

  `revert`                Reverter um commit      `revert: reverte implementação da autenticação`
                          anterior                
  -------------------------------------------------------------------------------------------------

### Como diferenciar alguns tipos

-   `feat`: o sistema passa a fazer algo novo.
-   `fix`: algo que deveria funcionar não estava funcionando.
-   `refactor`: o código muda internamente, mas o comportamento esperado
    permanece igual.
-   `perf`: a alteração tem como objetivo principal melhorar desempenho.
-   `style`: apenas formatação, espaços, quebras de linha ou estilo; não
    confundir com mudanças visuais de uma interface, que podem ser
    `feat` ou `fix`.
-   `chore`: manutenção geral que não representa uma funcionalidade,
    correção ou refatoração.

## 3. Escopos

O escopo identifica a parte do projeto afetada. Não existe uma lista
universal: escolha nomes que façam sentido na estrutura do projeto e
mantenha-os consistentes.

Exemplos de escopos:

  Escopo         Área
  -------------- ------------------------------------------
  `auth`         Autenticação e autorização
  `api`          Endpoints e contratos da API
  `sharepoint`   Integração com SharePoint
  `graph`        Integração com Microsoft Graph
  `database`     Banco de dados
  `validation`   Validação de dados
  `config`       Configurações
  `ui`           Interface
  `deps`         Dependências
  `tests`        Infraestrutura ou organização dos testes

Exemplos:

``` text
feat(auth): implementa autenticação com Azure
fix(sharepoint): corrige paginação dos registros
refactor(services): separa serviços de autenticação e consulta
build(deps): atualiza dependências do projeto
```

## 4. Breaking Changes

Use `!` depois do tipo ou do escopo quando o commit introduzir uma
alteração incompatível com versões anteriores.

``` text
feat(api)!: altera estrutura da resposta
```

Também é possível explicar a quebra no corpo do commit, usando
`BREAKING CHANGE:`:

``` text
feat(api): altera estrutura da resposta

BREAKING CHANGE: o campo "data" agora é retornado
dentro da propriedade "result".
```

O marcador `!` e o rodapé `BREAKING CHANGE:` podem ser utilizados
juntos. Uma breaking change pode acompanhar diferentes tipos de commit,
não apenas `feat`.

## 5. Exemplos práticos

  --------------------------------------------------------------------------------------------
  Situação                            Mensagem
  ----------------------------------- --------------------------------------------------------
  Criar autenticação Azure            `feat(auth): implementa autenticação com Azure`

  Adicionar consulta de listas        `feat(sharepoint): implementa consulta de listas`

  Corrigir paginação                  `fix(sharepoint): corrige paginação dos registros`

  Adicionar validação com Zod         `feat(validation): adiciona validação com Zod`

  Separar responsabilidades           `refactor(services): separa autenticação e SharePoint`

  Atualizar dependências              `chore(deps): atualiza dependências`

  Criar testes unitários              `test(auth): adiciona testes de autenticação`

  Documentar instalação               `docs: documenta instalação e configuração`

  Melhorar tempo de resposta          `perf(sharepoint): reduz chamadas à API`

  Ajustar pipeline                    `ci: executa testes no pipeline`
  --------------------------------------------------------------------------------------------

## 6. Boas práticas

1.  **Seja objetivo:** descreva a mudança principal, sem transformar a
    mensagem em um relatório.
2.  **Use o imperativo ou uma frase verbal consistente:** por exemplo,
    `adiciona`, `corrige`, `remove`, `implementa`.
3.  **Comece a descrição com letra minúscula**, mantendo um padrão
    uniforme.
4.  **Não termine a descrição com ponto final.**
5.  **Prefira um commit por alteração lógica:** evite misturar
    funcionalidades independentes.
6.  **Use escopos consistentes:** não alterne entre nomes diferentes
    para a mesma área.
7.  **Explique mudanças complexas no corpo do commit:** a primeira linha
    deve continuar curta.
8.  **Não use `feat` para toda alteração:** escolha o tipo que melhor
    representa a intenção do commit.

## 7. Modelo para copiar

``` text
<tipo>(<escopo>): <descrição curta>

[Contexto ou motivação, se necessário]

[Detalhes relevantes da implementação, se necessário]

[Rodapé: referências de issue ou BREAKING CHANGE]
```

Exemplo:

``` text
feat(sharepoint): adiciona consulta paginada de itens

Implementa a leitura de todas as páginas retornadas pela
Microsoft Graph API, seguindo o campo @odata.nextLink.
```

## 8. Cola rápida

``` text
feat      → Nova funcionalidade
fix       → Correção de erro
refactor  → Refatoração sem mudança de comportamento
perf      → Melhoria de desempenho
docs      → Documentação
style     → Formatação sem mudança de lógica
test      → Testes
build     → Build e dependências
ci        → Integração e entrega contínua
chore     → Manutenção geral
revert    → Reversão de commit
```

## 9. Ferramentas úteis

-   **Commitlint:** valida se as mensagens seguem uma convenção
    definida.
-   **Husky:** permite executar verificações automaticamente em hooks do
    Git.
-   **Changesets:** ajuda a organizar mudanças e versões, especialmente
    em projetos com pacotes.
-   **Semantic Release:** automatiza versões e changelogs com base nos
    commits.

Essas ferramentas são opcionais. É possível adotar Conventional Commits
manualmente desde o início.

## Referência oficial

[Conventional Commits 1.0.0 --- documentação em
português](https://www.conventionalcommits.org/pt-br/v1.0.0/).

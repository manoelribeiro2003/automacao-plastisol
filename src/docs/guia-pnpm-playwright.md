# Guia de pnpm e Playwright

Referência prática para projetos Node.js e TypeScript que utilizam
**pnpm** como gerenciador de pacotes e **Playwright** para automação e
testes de navegadores.

-   [1. pnpm](#1-pnpm)
-   [2. Playwright](#2-playwright)
-   [3. Fluxo de trabalho sugerido](#3-fluxo-de-trabalho-sugerido)
-   [4. Referências oficiais](#4-referências-oficiais)

------------------------------------------------------------------------

# 1. pnpm

O **pnpm** é um gerenciador de pacotes para projetos
JavaScript/TypeScript. Ele instala dependências, executa scripts e
administra versões de pacotes, assim como npm e Yarn.

## 1.1. Instalação e informações

  Comando                       Finalidade
  ----------------------------- -------------------------------------------------
  `npm install --global pnpm`   Instala o pnpm globalmente usando npm
  `pnpm --version`              Exibe a versão instalada
  `pnpm help`                   Exibe a ajuda
  `pnpm setup`                  Configura o ambiente do pnpm, quando necessário

Em instalações recentes do Node.js, também é possível utilizar Corepack,
conforme a versão e a distribuição do Node.

## 1.2. Criar e configurar um projeto

  -------------------------------------------------------------------------------------
  Comando                            Finalidade              Equivalente npm
  ---------------------------------- ----------------------- --------------------------
  `pnpm init`                        Cria um `package.json`  `npm init`

  `pnpm init` e responder às         Inicializa o projeto    `npm init`
  perguntas                                                  

  `pnpm install`                     Instala as dependências `npm install`
                                     declaradas              

  `pnpm install --frozen-lockfile`   Instala sem alterar o   `npm ci`
                                     lockfile                

  `pnpm install --prod`              Instala somente         `npm install --omit=dev`
                                     dependências de         
                                     produção                
  -------------------------------------------------------------------------------------

O arquivo `pnpm-lock.yaml` registra as versões resolvidas das
dependências. Ele deve ser versionado no Git.

Em ambientes de CI, prefira:

``` bash
pnpm install --frozen-lockfile
```

Esse comando falha se o `package.json` e o lockfile estiverem
inconsistentes, evitando alterações inesperadas durante a instalação.

## 1.3. Adicionar dependências

  -----------------------------------------------------------------------------------------
  Comando                    Finalidade              Equivalente npm
  -------------------------- ----------------------- --------------------------------------
  `pnpm add pacote`          Adiciona dependência de `npm install pacote`
                             produção                

  `pnpm add -D pacote`       Adiciona dependência de `npm install -D pacote`
                             desenvolvimento         

  `pnpm add -O pacote`       Adiciona dependência    `npm install --save-optional pacote`
                             opcional                

  `pnpm add -g pacote`       Instala pacote          `npm install -g pacote`
                             globalmente             

  `pnpm add pacote@versao`   Instala uma versão      `npm install pacote@versao`
                             específica              

  `pnpm add pacote@latest`   Instala a versão mais   `npm install pacote@latest`
                             recente                 
  -----------------------------------------------------------------------------------------

Exemplos:

``` bash
pnpm add dotenv zod
pnpm add -D typescript tsx @types/node
pnpm add @playwright/test
```

### Dependências de produção e desenvolvimento

-   **Dependências de produção (`dependencies`):** necessárias para
    executar a aplicação.
-   **Dependências de desenvolvimento (`devDependencies`):** necessárias
    durante desenvolvimento, testes, compilação ou ferramentas de
    qualidade.

Exemplo:

``` bash
pnpm add @azure/identity
pnpm add -D typescript tsx
```

## 1.4. Remover e atualizar dependências

  -------------------------------------------------------------------------
  Comando                  Finalidade              Equivalente npm
  ------------------------ ----------------------- ------------------------
  `pnpm remove pacote`     Remove uma dependência  `npm uninstall pacote`

  `pnpm update`            Atualiza dependências   `npm update`
                           respeitando as faixas   
                           do `package.json`       

  `pnpm update pacote`     Atualiza um pacote      `npm update pacote`
                           específico              

  `pnpm outdated`          Lista dependências      `npm outdated`
                           desatualizadas          

  `pnpm update --latest`   Atualiza para versões   Não há equivalente
                           mais recentes, podendo  direto simples
                           ultrapassar faixas      
                           declaradas              
  -------------------------------------------------------------------------

Antes de atualizar em projetos importantes, revise as mudanças de versão
e execute os testes.

## 1.5. Executar comandos e scripts

  -----------------------------------------------------------------------
  Comando                             Finalidade
  ----------------------------------- -----------------------------------
  `pnpm run`                          Lista os scripts disponíveis

  `pnpm run nome`                     Executa um script do `package.json`

  `pnpm nome`                         Forma abreviada para executar
                                      scripts reconhecidos

  `pnpm exec comando`                 Executa um binário instalado nas
                                      dependências do projeto

  `pnpm dlx pacote`                   Baixa e executa um pacote sem
                                      adicioná-lo às dependências do
                                      projeto
  -----------------------------------------------------------------------

Exemplo de `package.json`:

``` json
{
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js",
    "test": "vitest"
  }
}
```

Execução:

``` bash
pnpm dev
pnpm build
pnpm start
pnpm test
```

### Diferença entre `pnpm exec` e `pnpm dlx`

-   `pnpm exec`: executa um binário que já está instalado no projeto.
-   `pnpm dlx`: baixa temporariamente um pacote e executa seu binário,
    sem adicioná-lo como dependência do projeto.

Exemplos:

``` bash
pnpm exec tsc --version
pnpm dlx create-vite@latest
```

## 1.6. Consultar dependências

  Comando                 Finalidade
  ----------------------- ------------------------------------------------
  `pnpm list`             Lista dependências instaladas
  `pnpm list --depth 0`   Lista somente dependências diretas
  `pnpm why pacote`       Mostra por que um pacote está instalado
  `pnpm info pacote`      Exibe informações de um pacote
  `pnpm store path`       Exibe o caminho do armazenamento do pnpm
  `pnpm store prune`      Remove pacotes não utilizados do armazenamento

Exemplos:

``` bash
pnpm list --depth 0
pnpm why playwright
pnpm info zod
```

## 1.7. Arquivos importantes

  Arquivo            Função
  ------------------ ------------------------------------------------
  `package.json`     Metadados, dependências e scripts do projeto
  `pnpm-lock.yaml`   Registra a resolução exata das dependências
  `.npmrc`           Configura opções do npm e do pnpm
  `node_modules/`    Estrutura de acesso às dependências instaladas

**Boas práticas com pnpm:**

1.  Utilize apenas um gerenciador de pacotes por projeto.
2.  Versione `pnpm-lock.yaml`.
3.  Não versione `node_modules/`.
4.  Utilize `pnpm install --frozen-lockfile` no CI.
5.  Prefira instalar ferramentas utilizadas pelo projeto como
    dependências locais.
6.  Use `pnpm dlx` para ferramentas pontuais que não precisam ficar no
    projeto.

------------------------------------------------------------------------

# 2. Playwright

O **Playwright** é uma ferramenta de automação de navegadores. Permite
controlar Chromium, Firefox e WebKit por código, realizar testes
automatizados, interagir com páginas e validar aplicações web.

Pode ser utilizado tanto para testes E2E quanto para automações de
processos que envolvem navegadores.

## 2.1. Pacotes principais

  -----------------------------------------------------------------------
  Pacote                              Finalidade
  ----------------------------------- -----------------------------------
  `playwright`                        API de automação dos navegadores

  `@playwright/test`                  Test runner, assertions, fixtures,
                                      relatórios e execução paralela

  `playwright-core`                   Núcleo da automação, sem instalação
                                      automática dos navegadores
  -----------------------------------------------------------------------

Para projetos de testes automatizados, normalmente utilize:

``` bash
pnpm add -D @playwright/test
```

Para scripts de automação sem o test runner:

``` bash
pnpm add playwright
```

Evite instalar `playwright` e `@playwright/test` sem necessidade:
escolha de acordo com o tipo de projeto.

## 2.2. Instalar os navegadores

Após instalar o Playwright:

``` bash
pnpm exec playwright install
```

Instalar apenas Chromium:

``` bash
pnpm exec playwright install chromium
```

Instalar os três navegadores:

``` bash
pnpm exec playwright install chromium firefox webkit
```

Em distribuições Linux, para instalar também as dependências de sistema
necessárias:

``` bash
pnpm exec playwright install --with-deps
```

Esse último comando pode exigir permissões administrativas, dependendo
do sistema.

## 2.3. Criar um projeto de testes

Para iniciar a configuração do Playwright Test:

``` bash
pnpm create playwright
```

O assistente permite escolher linguagem, diretório de testes e
configuração inicial.

Para executar os testes:

``` bash
pnpm exec playwright test
```

Para abrir a interface interativa:

``` bash
pnpm exec playwright test --ui
```

Para executar com navegador visível:

``` bash
pnpm exec playwright test --headed
```

Para executar em um navegador específico:

``` bash
pnpm exec playwright test --project=chromium
```

## 2.4. Comandos úteis do Playwright

  ------------------------------------------------------------------------------------
  Comando                                          Finalidade
  ------------------------------------------------ -----------------------------------
  `pnpm exec playwright test`                      Executa os testes

  `pnpm exec playwright test --ui`                 Abre a interface de testes

  `pnpm exec playwright test --headed`             Executa com navegador visível

  `pnpm exec playwright test --debug`              Executa em modo de depuração

  `pnpm exec playwright test --project=chromium`   Executa no Chromium

  `pnpm exec playwright test arquivo.spec.ts`      Executa um arquivo específico

  `pnpm exec playwright test -g "texto"`           Executa testes cujo título
                                                   corresponde ao texto

  `pnpm exec playwright show-report`               Abre o relatório HTML

  `pnpm exec playwright codegen URL`               Abre o gravador de ações

  `pnpm exec playwright install`                   Instala navegadores

  `pnpm exec playwright install chromium`          Instala somente Chromium
  ------------------------------------------------------------------------------------

Se o Playwright estiver instalado no projeto, você também pode criar
scripts no `package.json`:

``` json
{
  "scripts": {
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "test:e2e:debug": "playwright test --debug",
    "test:e2e:report": "playwright show-report",
    "test:e2e:codegen": "playwright codegen"
  }
}
```

Assim, basta executar:

``` bash
pnpm test:e2e
pnpm test:e2e:ui
pnpm test:e2e:debug
```

## 2.5. Codegen: gravar ações no navegador

O Codegen abre um navegador e registra as interações realizadas, gerando
código Playwright.

``` bash
pnpm exec playwright codegen https://example.com
```

Também é possível indicar o navegador:

``` bash
pnpm exec playwright codegen --browser chromium https://example.com
```

É útil para:

-   Descobrir seletores.
-   Gravar cliques e preenchimento de campos.
-   Gerar uma primeira versão de uma automação.
-   Aprender a API do Playwright.

O código gerado deve ser revisado antes de ser utilizado em produção.
Prefira seletores estáveis, como `getByRole`, `getByLabel` e
`getByTestId`.

## 2.6. Conceitos fundamentais da API

  Conceito                          Responsabilidade
  --------------------------------- --------------------------------------------------------
  `chromium`, `firefox`, `webkit`   Motores de navegador
  `browser`                         Instância do navegador
  `context`                         Contexto isolado, com cookies e armazenamento próprios
  `page`                            Aba ou página do navegador
  `locator`                         Referência a elementos da página
  `frameLocator`                    Acesso a elementos dentro de frames
  `expect`                          Verificação de condições nos testes

### Exemplo de automação com TypeScript

``` typescript
import { chromium } from "playwright";

async function main() {
  const browser = await chromium.launch({
    headless: false,
  });

  const page = await browser.newPage();

  await page.goto("https://example.com");

  const titulo = await page.title();

  console.log(titulo);

  await browser.close();
}

main().catch(console.error);
```

Execute com um executor TypeScript, como `tsx`:

``` bash
pnpm add -D tsx typescript
pnpm exec tsx src/index.ts
```

### Exemplo de teste com Playwright Test

Arquivo `tests/exemplo.spec.ts`:

``` typescript
import { test, expect } from "@playwright/test";

test("deve carregar a página inicial", async ({ page }) => {
  await page.goto("https://example.com");

  await expect(page).toHaveTitle(/Example Domain/);
});
```

Execute:

``` bash
pnpm exec playwright test
```

## 2.7. Localizadores (Locators)

Prefira localizar elementos por sua função ou significado, em vez de
depender de seletores CSS frágeis.

  Método                 Utilização
  ---------------------- -----------------------------------------------------
  `getByRole()`          Localiza pelo papel acessível, como botão ou tabela
  `getByText()`          Localiza pelo texto
  `getByLabel()`         Localiza campos pelo rótulo
  `getByPlaceholder()`   Localiza pelo placeholder
  `getByTestId()`        Localiza por atributo de teste
  `locator()`            Utiliza seletores CSS ou XPath e outras estratégias

Exemplos:

``` typescript
page.getByRole("button", { name: "Salvar" });
page.getByText("Aprovação concluída");
page.getByLabel("E-mail");
page.getByPlaceholder("Digite seu nome");
page.getByTestId("tabela-resultados");
page.locator("table tbody tr");
```

Os métodos acima retornam locators. Para interagir, utilize operações
como:

``` typescript
await page.getByRole("button", { name: "Salvar" }).click();

await page.getByLabel("E-mail").fill("usuario@empresa.com");

const texto = await page.getByRole("heading").textContent();
```

## 2.8. Frames e iframes

Para páginas que possuem `iframe` ou `frame`, utilize `frameLocator()`.

``` typescript
const frame = page.frameLocator('iframe[name="conteudo"]');

await frame.getByRole("button", { name: "Consultar" }).click();
```

O `frameLocator` permite localizar elementos dentro do frame sem
precisar obter manualmente o objeto `Frame`.

Para inspecionar ou trabalhar com frames de forma mais específica,
também existem APIs como `page.frames()` e `page.frame()`.

## 2.9. Esperas e sincronização

Playwright possui auto-waiting em diversas operações. Por exemplo, antes
de clicar, ele aguarda que o elemento esteja em condições de receber a
interação.

Prefira:

``` typescript
await page.getByRole("button", { name: "Enviar" }).click();
```

Em vez de:

``` typescript
await page.waitForTimeout(5000);
await page.getByRole("button", { name: "Enviar" }).click();
```

Quando precisar aguardar uma condição específica:

``` typescript
await page.waitForURL("**/resultado");
await page.getByText("Concluído").waitFor();
```

Para testes, utilize assertions com espera automática:

``` typescript
await expect(page.getByText("Concluído")).toBeVisible();
```

Use `waitForTimeout()` apenas quando houver uma necessidade real de
espera fixa, não como estratégia padrão de sincronização.

## 2.10. Capturas de tela e depuração

Capturar uma página:

``` typescript
await page.screenshot({
  path: "screenshot.png",
  fullPage: true,
});
```

Capturar um elemento:

``` typescript
await page.locator("table").screenshot({
  path: "tabela.png",
});
```

Abrir o navegador com ferramentas de depuração:

``` bash
pnpm exec playwright test --debug
```

Para inspecionar ações durante a automação:

``` typescript
await page.pause();
```

`page.pause()` é especialmente útil durante o desenvolvimento e a
investigação de seletores.

## 2.11. Relatórios e rastreamento

Para gerar relatório HTML:

``` bash
pnpm exec playwright test --reporter=html
```

Para abrir o relatório:

``` bash
pnpm exec playwright show-report
```

Para gravar rastreamentos durante falhas, configure no
`playwright.config.ts`:

``` typescript
import { defineConfig } from "@playwright/test";

export default defineConfig({
  use: {
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
});
```

O trace permite inspecionar ações, snapshots da página, requisições e
outros detalhes da execução.

## 2.12. Configuração básica do Playwright Test

Exemplo de `playwright.config.ts`:

``` typescript
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",

  fullyParallel: true,

  retries: process.env.CI ? 2 : 0,

  reporter: "html",

  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
  },

  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
```

O `baseURL` permite navegar utilizando caminhos relativos:

``` typescript
await page.goto("/login");
```

Se o projeto exigir um servidor local, o Playwright Test também oferece
a configuração `webServer` para iniciá-lo antes dos testes.

------------------------------------------------------------------------

# 3. Fluxo de trabalho sugerido

## 3.1. Iniciar um projeto Node.js com TypeScript

``` bash
mkdir automacao
cd automacao

pnpm init

pnpm add -D typescript tsx @types/node

pnpm exec tsc --init
```

## 3.2. Adicionar Playwright

Para automação de navegador sem o test runner:

``` bash
pnpm add playwright
pnpm exec playwright install chromium
```

Para testes automatizados:

``` bash
pnpm add -D @playwright/test
pnpm exec playwright install chromium
```

## 3.3. Executar e validar

``` bash
pnpm install
pnpm exec playwright test
pnpm exec playwright show-report
```

## 3.4. Antes de versionar

Verifique se o projeto não está enviando arquivos desnecessários:

``` gitignore
node_modules/
dist/
.env
.env.*
!.env.example
playwright-report/
test-results/
```

O arquivo `.env.example` pode ser versionado desde que contenha apenas
nomes de variáveis e valores fictícios, nunca segredos reais.

------------------------------------------------------------------------

# 4. Referências oficiais

## pnpm

-   [Documentação oficial](https://pnpm.io/)
-   [CLI do pnpm](https://pnpm.io/cli)
-   [Instalação](https://pnpm.io/installation)
-   [Configuração](https://pnpm.io/settings)

## Playwright

-   [Documentação oficial](https://playwright.dev/docs/intro)
-   [Instalação](https://playwright.dev/docs/intro#installing-playwright)
-   [API Reference](https://playwright.dev/docs/api/class-playwright)
-   [Locators](https://playwright.dev/docs/locators)
-   [Codegen](https://playwright.dev/docs/codegen)
-   [Frames](https://playwright.dev/docs/frames)
-   [Auto-waiting](https://playwright.dev/docs/actionability)
-   [Debugging](https://playwright.dev/docs/debug)
-   [Trace Viewer](https://playwright.dev/docs/trace-viewer)

------------------------------------------------------------------------

**Dica:** consulte a documentação oficial quando precisar confirmar
opções de comandos ou APIs, pois versões novas do pnpm e do Playwright
podem introduzir mudanças.

import type { Page } from "playwright";
import { env } from "../../../configs/env.js";
import { Runner } from "../../implementacao-runner.js";

export type registro = {
  modelo: string;
  componente: string;
  descricao: string;
  tamanho: string;
};

export class TotvsRunner extends Runner {
  private homePageTotvs?: Page;

  async run() {
    const url: string = env.LOGIN_TOTVS_URL;

    try {
      this.homePageTotvs = await this.context.newPage();
      await this.homePageTotvs.goto(url);

      await this.homePageTotvs
        .getByRole("textbox", { name: "Usuário:" })
        .fill(this.credenciais.user);
      await this.homePageTotvs
        .getByRole("textbox", { name: "Senha: Domínio:" })
        .fill(this.credenciais.password);
      await this.homePageTotvs
        .locator("#txtDomain")
        .selectOption(this.credenciais.domain);
      await this.homePageTotvs.getByRole("button", { name: "Entrar" }).click();

      return this.homePageTotvs;
    } catch (error) {
      console.log("Erro na automação: ", error);
    }
  }

  async getRelatorio(relatorio: string) {}

  /**
   * Função para obter componentes por referencia de matriz para automação de cadastro do plastisol
   * @returns
   */
  async getComponentesPorRefMatriz(
    relatorioRefMatrix: string,
    refMatrix: string,
  ) {
    const tabelaComponentes: registro[] = [];

    if (!this.homePageTotvs) {
      throw new Error("homePageTotvs não está criada!");
    }

    await this.homePageTotvs
      .getByRole("textbox", { name: "Pesquisar" })
      .fill(relatorioRefMatrix);
    await this.homePageTotvs.locator(".btn.btn-default").first().click();
    const page1Promise = this.homePageTotvs.waitForEvent("popup");
    await this.homePageTotvs
      .getByRole("cell", { name: "Onde-se-usa Refer. Matriz" })
      .dblclick();

    const pageRefMatriz = await page1Promise;

    await pageRefMatriz
      .locator('frame[name="Fr_work"]')
      .contentFrame()
      .getByRole("textbox")
      .click();
    await pageRefMatriz
      .locator('frame[name="Fr_work"]')
      .contentFrame()
      .getByRole("textbox")
      .fill(refMatrix);
    await pageRefMatriz
      .locator('frame[name="Fr_work"]')
      .contentFrame()
      .getByRole("button", { name: "Submit" })
      .click();

    const frame = pageRefMatriz.locator('frame[name="Fr_work"]').contentFrame();
    const tabela = frame.locator("table").filter({ hasText: "Componente" });
    await tabela.waitFor({ state: "visible" });

    const dados = await tabela.locator("tr").evaluateAll((linhas) => {
      return linhas.slice(1).map((linha) => {
        return Array.from(linha.querySelectorAll("td")).map(
          (celula) => celula.textContent?.trim() ?? "",
        );
      });
    });

    dados.forEach((linha) => {
      const componente = linha[1];
      const modelo = componente
        .slice(0, -2)
        .replace(/[A-Z]/gi, (letra) =>
          String(letra.toUpperCase().charCodeAt(0) - 64),
        )
        .padStart(5, "0");
      const registro: registro = {
        modelo,
        componente,
        descricao: linha[2],
        tamanho: linha[3],
      };
      tabelaComponentes.push(registro);
    });

    return tabelaComponentes;
  }
}

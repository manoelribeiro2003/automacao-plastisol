import type { Page } from "playwright";
import { env } from "../../../configs/env.js";
import { ResultApiEstSimp } from "../types/api/est-simp-response.js";
import { mkdir, writeFile } from "node:fs/promises";
import fs from "node:fs/promises";
import path from "node:path";
import { Runner } from "../../implementacao-runner.js";

interface Componente {
  codificacao: string;
  [key: string]: unknown;
}

export class MatrixRunner extends Runner {
  private matrixContext?: Page;
  private popupContext?: Page;

  async run() {
    const url: string = env.LOGIN_MATRIX_URL;

    try {
      this.matrixContext = await this.context.newPage();
      await this.matrixContext.goto(url);

      const form = this.matrixContext.locator('form[name="loginForm"]');
      await form
        .locator('input[name="j_username"]')
        .fill(this.credenciais.user);
      await form
        .locator('input[name="j_password"]')
        .fill(this.credenciais.password);
      await form.locator('input[name="enter"]').click();
      await this.context.storageState({
        path: "session.json",
      });

      return this.matrixContext;
    } catch (error) {
      console.log("Erro na automação: ", error);
    }
  }

  async runOffiline(offline = false) {
    if (offline) {
      this.matrixContext = await this.context.newPage();

      if (!this.matrixContext) {
        throw new Error(
          "[ERRO] Instância de matrixContext não foi inicializada",
        );
      }

      await this.matrixContext.goto(
        `file://${path.resolve("offline/pagina-completa.mhtml")}`,
      );
    }

    // Inicialização normal do Matrix
  }

  async clicarAcoes() {
    if (!this.matrixContext) {
      throw new Error("matrixContext não está criada!");
    }

    const frame = this.matrixContext.frame({
      name: "formViewHeader",
    });

    if (!frame) {
      throw new Error("Frame formViewHeader não encontrado!");
    }

    const acoes = frame.locator('td[title="Ações"]');

    await acoes.waitFor({
      state: "visible",
      timeout: 15000,
    });

    console.log("URL do frame:", frame.url());

    console.log("HTML:", await acoes.evaluate((el) => el.outerHTML));

    console.log(
      "Documento:",
      await acoes.evaluate((el) => ({
        url: el.ownerDocument.URL,
        readyState: el.ownerDocument.readyState,
        frameName: el.ownerDocument.defaultView?.name,
        parentTag: el.parentElement?.tagName,
      })),
    );

    const raiz = await acoes.evaluate((el) => {
      const root = el.getRootNode();

      return {
        tipo: root.constructor.name,
        nome: root.nodeName,
        ehShadowRoot: root instanceof ShadowRoot,
        host: root instanceof ShadowRoot ? root.host.outerHTML : null,
        documento: el.ownerDocument.URL,
      };
    });

    console.log("Raiz do elemento:", raiz);

    // Clica no botão Ações
    await acoes.click();

    await this.matrixContext.waitForTimeout(500);

    console.log("Itens do menu:", await frame.locator("tr.menu-item").count());

    // ==================================================
    // SALVAR PÁGINAS PARA TESTES OFFLINE
    // ==================================================

    const pasta = path.resolve("offline");

    await fs.mkdir(pasta, { recursive: true });

    const frames = this.matrixContext.frames();

    for (let i = 0; i < frames.length; i++) {
      const frameAtual = frames[i];

      try {
        const html = await frameAtual.content();

        const nomeFrame =
          frameAtual.name().replace(/[^a-zA-Z0-9_-]/g, "_") || `frame_${i}`;

        const arquivo = path.join(pasta, `${i}_${nomeFrame}.html`);

        await fs.writeFile(arquivo, html, "utf-8");

        console.log(`[SALVO] ${arquivo}`);
        console.log(`[URL] ${frameAtual.url()}`);
      } catch (error) {
        console.error(`[ERRO] Não foi possível salvar o frame ${i}:`, error);
      }
    }

    console.log("[FINALIZADO] Captura offline concluída.");
  }

  async abrirProcessoPlastisol(itemID: string) {
    const verItemUrl: string = env.VIEW_ITEM_MATRIX_URL;
    if (!this.matrixContext) {
      throw new Error("homePageMatrix não está criada!");
    }
    await this.matrixContext.goto(`${verItemUrl}${itemID}`);
  }

  extrairComponentes(object: ResultApiEstSimp) {
    const componentes: any = [];

    function iterateObject(objeto: unknown): void {
      if (Array.isArray(objeto)) {
        objeto.forEach(iterateObject);
        return;
      }
      if (objeto === null || typeof objeto !== "object") {
        return;
      }
      for (const [chave, valor] of Object.entries(objeto)) {
        if (chave === "componentes" && Array.isArray(valor)) {
          for (const componente of valor) {
            if (
              componente === null ||
              typeof componente !== "object" ||
              Array.isArray(componente)
            ) {
              continue;
            }

            const { componentes: internos, ...componentePrincipal } =
              componente;
            componentes.push(componentePrincipal);

            iterateObject(componente);
          }
        } else {
          iterateObject(valor);
        }
      }
    }

    iterateObject(object);
    return componentes;
  }

  async salvarEstruturaModelo(
    modelo: string,
    estruturas: ResultApiEstSimp[],
    componentes: Componente[],
  ): Promise<void> {
    const pastaModelo = path.join("data", modelo);
    const pastaComponentes = path.join(pastaModelo, "componentes");

    await mkdir(pastaComponentes, { recursive: true });

    // Salva todas as estruturas do modelo
    await writeFile(
      path.join(pastaModelo, "modelo.json"),
      JSON.stringify(estruturas, null, 2),
      "utf-8",
    );

    // Salva os componentes Plastisol individualmente
    await Promise.all(
      componentes.map(async (componente) => {
        const arquivo = path.join(
          pastaComponentes,
          `${componente.codificacao}.json`,
        );

        await writeFile(arquivo, JSON.stringify(componente, null, 2), "utf-8");
      }),
    );
  }
}

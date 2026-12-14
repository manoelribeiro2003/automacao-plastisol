import { env } from "./configs/env.js";
import { BrowserManager } from "./modules/browser-manager.js";
import { credenciaisUsuario } from "./modules/implementacao-runner.js";
import { MatrixRunner } from "./modules/matrix/automation/matrix-runner.js";
import { MatrixService } from "./modules/matrix/service/matrix-service.js";
import { dominioTotvs } from "./modules/matrix/types/api/dominio-totvs.js";
import { TotvsRunner } from "./modules/totvs/automation/totvs-runner.js";

// ============================================================
// Interfaces
// ============================================================

interface ProcessoMatrix {
  id: string;
  idEngPro: string;
  descricao: string;
  sequencia: number;
  desconsideraTempoCiclo: string;
  eventos: unknown[];
}

interface ComponenteMatrix {
  id: string;
  codificacao: string;
  processos: ProcessoMatrix[];
  [key: string]: unknown;
}

// ============================================================
// Funções auxiliares
// ============================================================

function normalizarCodigo(codigo: string): string {
  return String(codigo)
    .replace(/[A-Z]/gi, (letra) =>
      String(letra.toUpperCase().charCodeAt(0) - 64),
    )
    .padStart(7, "0");
}

function filtrarProcessosPlastisol(
  componente: ComponenteMatrix,
): ComponenteMatrix {
  const processos = componente.processos.filter(
    (processo) =>
      processo.sequencia === 10 &&
      String(processo.desconsideraTempoCiclo).toUpperCase() === "FALSE",
  );
  return {
    ...componente,
    processos,
  };
}

// ============================================================
// Execução principal
// ============================================================

async function main(): Promise<void> {
  const browserManager = new BrowserManager();
  const credenciais: credenciaisUsuario = {
    user: env.USER,
    password: env.PASSWORD,
    domain: dominioTotvs.GSA,
  };

  try {
    // 1. Inicializa o navegador
    const context = await browserManager.start();

    // 2. Inicializa o TOTVS
    const totvsRunner = new TotvsRunner(context, credenciais);
    await totvsRunner.run();

    // 3. Obtém os componentes Plastisol do TOTVS
    const componentesTotvs = await totvsRunner.getComponentesPorRefMatriz(
      "wgen017",
      "2899P",
    );

    if (componentesTotvs.length === 0) {
      console.log("[INFO] Nenhum componente encontrado no TOTVS.");
      return;
    }

    // 4. Inicializa o Matrix
    const matrixRunner = new MatrixRunner(context, credenciais);
    await matrixRunner.run();

    // 5. Consulta as estruturas na API Matrix
    const mtxService = new MatrixService();
    const metadadosApi = await mtxService.getEstruturasSimplificadas([
      componentesTotvs[0],
    ]);

    // 6. Processa os 3 primeiros componentes do TOTVS
    // const limite = Math.min(3, componentesTotvs.length);
    const limite = Math.min(1, componentesTotvs.length);

    for (let index = 0; index < limite; index++) {
      const itemTotvs = componentesTotvs[index];
      const codigo = normalizarCodigo(itemTotvs.componente);
      const resultado = metadadosApi[index];

      // Verifica se a consulta foi bem-sucedida
      if (!resultado || resultado.status === "rejected") {
        console.error(`[ERRO] Falha ao consultar componente ${codigo}.`);
        continue;
      }

      // 7. Extrai os componentes retornados pelo Matrix
      console.log("[RUN] Extraindo componentes plastisol...");
      const componentesExtraidos: ComponenteMatrix[] =
        matrixRunner.extrairComponentes(resultado.value);

      // 8. Localiza o componente Plastisol correspondente ao TOTVS
      console.log("[RUN] Localizando componentes plastisol do TOTVS...");
      const componentePlastisol = componentesExtraidos.find(
        (componente) => normalizarCodigo(componente.codificacao) === codigo,
      );

      if (!componentePlastisol) {
        console.warn(`[AVISO] Componente ${codigo} não encontrado no Matrix.`);
        continue;
      }

      // 9. Mantém somente o processo de fabricação de etiqueta
      console.log("[RUN] Filtrando processos plastisol...");
      const componenteFiltrado = filtrarProcessosPlastisol(componentePlastisol);

      // 10. Obtém o processo de fabricação de etiqueta
      const processoEtiqueta = componenteFiltrado.processos[0];
      if (!processoEtiqueta) {
        console.warn(
          `[AVISO] Componente ${codigo} não possui processo de fabricação de etiqueta válido.`,
        );
        continue;
      }

      // 11. Exibe as informações
      // console.log({
      //   modelo: itemTotvs.modelo,
      //   componente: itemTotvs.componente,
      //   idComponente: componenteFiltrado.id,
      //   idProcesso: processoEtiqueta.id,
      //   descricaoProcesso: processoEtiqueta.descricao,
      //   sequencia: processoEtiqueta.sequencia,
      // });

      // 12. Abre o processo de fabricação de etiqueta no Matrix
      await matrixRunner.abrirProcessoPlastisol(String(processoEtiqueta.id));
      await matrixRunner.clicarAcoes();
    }

    console.log("[FINALIZADO] Processamento concluído.");
  } catch (error) {
    console.error("[ERRO] Falha na execução:", error);
  } finally {
    // await browserManager.close();
  }
}

async function mainOffiline(): Promise<void> {
  const browserManager = new BrowserManager();
  const credenciais: credenciaisUsuario = {
    user: env.USER,
    password: env.PASSWORD,
    domain: dominioTotvs.GSA,
  };

  try {
    // 1. Inicializa o navegador
    const context = await browserManager.start();

    // 4. Inicializa o Matrix
    const matrixRunner = new MatrixRunner(context, credenciais);

    await matrixRunner.runOffiline(true);

    // await matrixRunner.clicarAcoes();

    console.log("[FINALIZADO] Processamento concluído.");
  } catch (error) {
    console.error("[ERRO] Falha na execução:", error);
  } finally {
    // await browserManager.close();
  }
}

mainOffiline();

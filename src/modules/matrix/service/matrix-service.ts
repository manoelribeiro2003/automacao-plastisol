import pLimit from "p-limit";
import { mkdir, writeFile } from "node:fs/promises";
import { v4 } from "uuid";
import { buildUrl } from "../../../utils/url.js";
import { env } from "../../../configs/env.js";
import { httpMethods } from "../types/api/http-methods.js";
import { registro } from "../../totvs/automation/totvs-runner.js";
import { join } from "node:path";

export interface EstSimplificadaBody {
  codigoModelo: string;
  eventos: string;
}

const jsonFolderPath: string = "src/assets/json/";

export class MatrixService {
  private readonly baseUrl = env.BASE_URL_MATRIX;
  private readonly estSimpEndpoint = env.ESTRUTURA_SIMPLIFICADA_ENDPOINT;

  private normalizeRespose(response: string) {
    const secondObjetStart = response.indexOf("}{");
    if (secondObjetStart === -1) {
      throw new Error("[ERRO] Segundo objeto JSON não encontrado.");
    }
    const formatedText = response.slice(secondObjetStart + 1);
    return formatedText;
  }
  /**
   * Salva um objeto javascript em um arquivo JSON
   * @param content Conteúdo a ser salvo em arquivo JSON.
   * @param name Se não for passado nome, por padrão será um codigo uuid.
   * @param path Se não for passado o caminho, por padrão será salvo em 'src/assets/json/'.
   */
  async saveJson(
    content: unknown,
    name: string = v4(),
    path: string = jsonFolderPath,
  ): Promise<void> {
    await mkdir(path, { recursive: true });

    const fullPath = join(path, `${name}.json`);

    const formattedText = JSON.stringify(content, null, 2);

    await writeFile(fullPath, formattedText, "utf-8");

    console.log(`[OK] Resposta da API salva: ${fullPath}`);
  }

  private async _getEstruturaSimplificada(
    body: EstSimplificadaBody,
    method: httpMethods = httpMethods.POST,
    headers = { "Content-Type": "application/json" },
  ) {
    const url = buildUrl(this.baseUrl, this.estSimpEndpoint);
    const response = await fetch(url, {
      method: method,
      headers: headers,
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      throw new Error(
        `Erro ao consultar Matrix: ${response.status} ${response.statusText}`,
      );
    }

    const responseText = await response.text();
    const normalizedText = this.normalizeRespose(responseText);

    // retorna o objeto ja normalizado
    return JSON.parse(normalizedText);
  }

  async getEstruturasSimplificadas(modelos: registro[], concurrency = 5) {
    const limit = pLimit(concurrency);

    return Promise.allSettled(
      modelos.map((modelo) =>
        limit(() =>
          this._getEstruturaSimplificada({
            codigoModelo: modelo.modelo,
            eventos: "",
          }),
        ),
      ),
    );
  }
}

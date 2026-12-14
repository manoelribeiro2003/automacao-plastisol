import { BrowserContext, Page } from "playwright";
import { dominioTotvs } from "./matrix/types/api/dominio-totvs.js";

export type credenciaisUsuario = {
  user: string;
  password: string;
  domain: dominioTotvs
};

export abstract class Runner {
  constructor(
    protected readonly context: BrowserContext,
    protected readonly credenciais: credenciaisUsuario,
  ) {}

  abstract run(homePageUrl: string): Promise<Page | undefined>;
}

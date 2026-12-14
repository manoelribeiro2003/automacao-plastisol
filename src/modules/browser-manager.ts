import { chromium, type Browser, type BrowserContext } from "playwright";

export class BrowserManager {
  private browser?: Browser;
  private context?: BrowserContext;

  async start(): Promise<BrowserContext> {
    this.browser = await chromium.launch({
      channel: "msedge",
      headless: false,
    });

    this.context = await this.browser.newContext();

    return this.context;
  }

  getContext(): BrowserContext {
    if (!this.context) {
      throw new Error("O navegador ainda não foi iniciado.");
    }

    return this.context;
  }

  async close(): Promise<void> {
    await this.browser?.close();

    this.browser = undefined;
    this.context = undefined;
  }
}

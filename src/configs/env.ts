import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  //Credenciais
  USER: z.string(),
  PASSWORD: z.string(),

  // TOTVS
  LOGIN_TOTVS_URL: z.string().url(),

  // MATRIX
  LOGIN_MATRIX_URL: z.string().url(),
  VIEW_ITEM_MATRIX_URL: z.string().url(),

  // API
  BASE_URL_MATRIX: z.string().url(),
  ESTRUTURA_SIMPLIFICADA_ENDPOINT: z.string().min(1, "O endpoint não pode estar vazio"),

  // Playwright
  // BROWSER_HEADLESS: z
  //   .enum(["true", "false"])
  //   .default("true")
  //   .transform((value) => value === "true"),

  // BROWSER_TIMEOUT: z.coerce.number().int().positive().default(15000),

  // Aplicação
  // NODE_ENV: z
  //   .enum(["development", "production", "test"])
  //   .default("development"),

  // PORT: z.coerce.number().int().min(1).max(65535).default(3000),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error("\nErro nas variáveis de ambiente:\n");
  for (const issue of result.error.issues) {
    console.error(`- ${issue.path.join(".")}: ${issue.message}`);
  }
  process.exit(1);
}

export const env = result.data;

export type Env = z.infer<typeof envSchema>;

import "dotenv/config";

import { randomBytes, timingSafeEqual } from "node:crypto";
import { createServer } from "node:http";

const clientId = process.env.GOOGLE_DRIVE_CLIENT_ID;
const clientSecret = process.env.GOOGLE_DRIVE_CLIENT_SECRET;
const port = Number(process.env.GOOGLE_DRIVE_OAUTH_PORT || 53682);
if (!clientId || !clientSecret) {
  console.error("Configure GOOGLE_DRIVE_CLIENT_ID e GOOGLE_DRIVE_CLIENT_SECRET antes de continuar.");
  process.exit(1);
}

const redirectUri = `http://localhost:${port}/oauth2callback`;
const state = randomBytes(24).toString("hex");
const authorizationUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
authorizationUrl.search = new URLSearchParams({
  client_id: clientId,
  redirect_uri: redirectUri,
  response_type: "code",
  access_type: "offline",
  prompt: "consent",
  scope: "https://www.googleapis.com/auth/drive",
  state,
}).toString();

console.log("Abra a URL abaixo no navegador e autorize a conta dedicada ao armazenamento dos anexos:\n");
console.log(authorizationUrl.toString());
console.log(`\nAguardando o retorno em ${redirectUri} ...`);

const server = createServer(async (request, response) => {
  const url = new URL(request.url || "/", redirectUri);
  if (url.pathname !== "/oauth2callback") {
    response.writeHead(404).end("Not found");
    return;
  }
  const returnedState = url.searchParams.get("state") || "";
  const validState =
    returnedState.length === state.length && timingSafeEqual(Buffer.from(returnedState), Buffer.from(state));
  const code = url.searchParams.get("code");
  if (!validState || !code) {
    response.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" }).end("Autorização inválida.");
    server.close();
    process.exitCode = 1;
    return;
  }

  try {
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        grant_type: "authorization_code",
        redirect_uri: redirectUri,
      }),
      signal: AbortSignal.timeout(15_000),
    });
    const token = await tokenResponse.json();
    if (!tokenResponse.ok || !token.refresh_token) throw new Error("O Google não retornou um refresh token.");
    response
      .writeHead(200, { "Content-Type": "text/plain; charset=utf-8" })
      .end("Autorização concluída. Retorne ao terminal.");
    console.log("\nAdicione o valor abaixo ao arquivo .env e não o compartilhe:\n");
    console.log(`GOOGLE_DRIVE_REFRESH_TOKEN=${token.refresh_token}`);
  } catch (error) {
    response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" }).end("Falha ao gerar credencial.");
    console.error(error instanceof Error ? error.message : "Falha ao gerar credencial.");
    process.exitCode = 1;
  } finally {
    server.close();
  }
});

server.listen(port, "127.0.0.1");

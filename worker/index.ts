import { schedule } from "./reminders";
import { accounts, type Env } from "./accounts";
export default {
  async scheduled(_event: unknown, env: Env) {
    await schedule(env);
  },
  fetch(request: Request, env: Env = {}) {
    if (
      new URL(request.url).pathname === "/api/health" &&
      request.method === "GET"
    )
      return Response.json({
        ok: true,
        mode: env.DB && env.GOOGLE_CLIENT_ID ? "accounts" : "guest",
      });
    if (
      /^\/api\/(session|auth\/challenge|auth\/google|logout|account|sync|reminders)$/.test(
        new URL(request.url).pathname,
      )
    )
      return accounts(request, env).catch(() =>
        Response.json(
          { error: "Service unavailable" },
          { status: 503, headers: { "Cache-Control": "no-store" } },
        ),
      );
    return new Response("Unknown endpoint", { status: 404 });
  },
};

export default {
  fetch(request: Request) {
    if (
      new URL(request.url).pathname === "/api/health" &&
      request.method === "GET"
    )
      return Response.json({ ok: true, mode: "guest" });
    return new Response("Unknown endpoint", { status: 404 });
  },
};

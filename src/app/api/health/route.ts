import { database } from "../../../server/db";
export const dynamic = "force-dynamic";
export async function GET() {
  let ready = false;
  try {
    await database().foundationProbe.findFirst({ select: { id: true } });
    ready = true;
  } catch {
    // Never include driver or configuration errors in a public response.
  }
  return Response.json(
    { app: "ok", database: ready ? "ok" : "unavailable" },
    { status: ready ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
}

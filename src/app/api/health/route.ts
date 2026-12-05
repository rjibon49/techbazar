import { NextResponse } from "next/server";
import { connection } from "next/server";

import "@/config/env";

export async function GET() {
  await connection();

  return NextResponse.json(
    {
      status: "ok",
      service: "techbazar-storefront",
      timestamp: new Date().toISOString(),
    },
    {
      status: 200,

      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    },
  );
}
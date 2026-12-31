import { NextRequest, NextResponse } from "next/server";
export function middleware(req: NextRequest) {
  const headers = new Headers(req.headers);
  headers.set("x-method", req.method);
  return NextResponse.next({ request: { headers } });
}

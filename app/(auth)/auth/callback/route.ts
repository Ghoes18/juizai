import { NextResponse } from "next/server";

export async function GET() {
  // Placeholder callback: in backend phase, verify token and set cookie
  return NextResponse.redirect(new URL("/dashboard", "http://localhost"));
}



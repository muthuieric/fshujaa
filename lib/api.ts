import { NextResponse } from "next/server";

/** Runs an API handler, turning an unexpected failure into a plain error response. */
export async function handle(name: string, action: () => Promise<Response>) {
  try {
    return await action();
  } catch (err) {
    console.log(`[${name}]`, err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

export const refuse = (message: string, status: number) => new NextResponse(message, { status });

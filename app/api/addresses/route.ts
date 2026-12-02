import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    Bitcoin: process.env.ADDR_BTC || "bc1q28253054sh2qdcz3rtsd0mwh4h0e0255znx77v",
    "ERC-20": process.env.ADDR_ETH || "0xA4f62026afcB081F6df70CD6DDE4fF4F0f30cC6e",
    "TRC-20": process.env.ADDR_TRC20 || "THQK5bsmwpuMEAYAgeKzhDUuHrGvEXJRjd",
    "BEP20": process.env.ADDR_BEP20 || "0xA4f62026afcB081F6df70CD6DDE4fF4F0f30cC6e",
  });
}

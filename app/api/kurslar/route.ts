import { NextResponse } from "next/server";
import { yedekKurslar } from "@/app/kurslar/veri";

export async function GET() {
  return NextResponse.json({ success: true, data: yedekKurslar });
}
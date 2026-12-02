import { ImageResponse } from "next/og";
import { SocialCard } from "@/components/social-card";

export const runtime = "nodejs";
export const size = { width: 1200, height: 600 };
export const contentType = "image/png";
export default function TwitterImage() {
  return new ImageResponse(<SocialCard />, size);
}

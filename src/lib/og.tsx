/* eslint-disable @next/next/no-img-element */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { OG_IMAGE_SIZE } from "@/lib/seo";

export interface BrandedOgCardOptions {
  imagePublicPath: string;
  title: string;
  eyebrow?: string;
  subtitle?: string;
  badge?: string;
  badgeTone?: "emerald" | "amber" | "neutral";
  footerRight?: string;
}

async function loadImageAsDataUri(
  publicPath: string,
  options: { width?: number; height?: number; format: "jpeg" | "png" },
): Promise<string> {
  const cleanRel = publicPath.replace(/^\/+/, "");
  const absPath = path.join(process.cwd(), "public", cleanRel);
  const raw = await readFile(absPath);

  let pipeline = sharp(raw);
  if (options.width && options.height) {
    pipeline = pipeline.resize(options.width, options.height, {
      fit: "cover",
      position: "centre",
    });
  } else if (options.width) {
    pipeline = pipeline.resize(options.width);
  }

  const buffer =
    options.format === "jpeg"
      ? await pipeline.jpeg({ quality: 86, mozjpeg: true }).toBuffer()
      : await pipeline.png().toBuffer();

  return `data:image/${options.format};base64,${buffer.toString("base64")}`;
}

export async function renderBrandedOgImage({
  imagePublicPath,
  title,
  eyebrow,
  subtitle,
  badge,
  badgeTone = "emerald",
  footerRight = "yumn.sa",
}: BrandedOgCardOptions): Promise<ImageResponse> {
  const [bgUri, logoUri] = await Promise.all([
    loadImageAsDataUri(imagePublicPath, {
      width: OG_IMAGE_SIZE.width,
      height: OG_IMAGE_SIZE.height,
      format: "jpeg",
    }),
    loadImageAsDataUri("/images/logo_yumn_white.webp", {
      width: 240,
      format: "png",
    }),
  ]);

  const badgeColors =
    badgeTone === "emerald"
      ? { bg: "#245f4e", border: "#4d917c", text: "#ffffff" }
      : badgeTone === "amber"
        ? { bg: "#c29959", border: "#dfc08d", text: "#ffffff" }
        : { bg: "rgba(255,255,255,0.16)", border: "rgba(255,255,255,0.35)", text: "#ffffff" };

  return new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#090c0b",
          color: "#ffffff",
          fontFamily: "sans-serif",
          overflow: "hidden",
        }}
      >
        {/* Background Photo */}
        <img
          src={bgUri}
          alt=""
          width={OG_IMAGE_SIZE.width}
          height={OG_IMAGE_SIZE.height}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />

        {/* Editorial Scrim */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: OG_IMAGE_SIZE.width,
            height: OG_IMAGE_SIZE.height,
            display: "flex",
            background:
              "linear-gradient(180deg, rgba(9,12,11,0.68) 0%, rgba(9,12,11,0.22) 32%, rgba(9,12,11,0.74) 60%, rgba(9,12,11,0.95) 100%)",
          }}
        />

        {/* Top Bar */}
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "40px 54px 0 54px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "10px 18px",
              backgroundColor: "rgba(9,12,11,0.72)",
              border: "1px solid rgba(255,255,255,0.16)",
            }}
          >
            <img
              src={logoUri}
              alt="Yumn Investment"
              width={186}
              height={62}
              style={{ objectFit: "contain" }}
            />
          </div>

          {badge ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                padding: "10px 20px",
                backgroundColor: badgeColors.bg,
                border: `1px solid ${badgeColors.border}`,
                color: badgeColors.text,
                fontSize: 20,
                fontWeight: 600,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
              }}
            >
              {badge}
            </div>
          ) : (
            <div style={{ display: "flex" }} />
          )}
        </div>

        {/* Bottom Content */}
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            gap: 14,
            padding: "0 54px 48px 54px",
          }}
        >
          {eyebrow ? (
            <div
              style={{
                display: "flex",
                fontSize: 20,
                fontWeight: 600,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "#cfe3d6",
              }}
            >
              {eyebrow}
            </div>
          ) : null}

          <div
            style={{
              display: "flex",
              fontSize: 54,
              fontWeight: 700,
              lineHeight: 1.12,
              letterSpacing: "-0.02em",
              color: "#ffffff",
              maxWidth: 980,
            }}
          >
            {title}
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginTop: 6,
              paddingTop: 18,
              borderTop: "1px solid rgba(255,255,255,0.22)",
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: 24,
                fontWeight: 400,
                color: "#e6e2da",
              }}
            >
              {subtitle ?? "Architectural Real Estate in Riyadh"}
            </div>
            <div
              style={{
                display: "flex",
                fontSize: 22,
                fontWeight: 600,
                color: "#ffffff",
                letterSpacing: "0.04em",
              }}
            >
              {footerRight}
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...OG_IMAGE_SIZE,
    },
  );
}

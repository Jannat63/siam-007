import { existsSync } from "node:fs";
import path from "node:path";
import Image from "next/image";

const FILE = "siam-samin.jpg";

/**
 * Shows the real portrait once `public/images/siam-samin.jpg` exists.
 * Until then it renders a monogram, so no stock or AI-generated face is ever shown as Siam.
 */
export function Portrait({ className = "" }: { className?: string }) {
  const hasPhoto = existsSync(path.join(process.cwd(), "public", "images", FILE));

  return (
    <div className={`relative aspect-[4/5] overflow-hidden rounded-lg bg-deep ${className}`}>
      {hasPhoto ? (
        <Image
          src={`/images/${FILE}`}
          alt="Siam Samin, SEO, AEO and GEO consultant"
          fill
          sizes="(min-width: 1024px) 28rem, 90vw"
          className="object-cover"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-4 text-paper" role="img" aria-label="Siam Samin">
          <span className="text-8xl font-bold tracking-tight">SS</span>
          <span className="h-3 w-24 bg-mark" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}

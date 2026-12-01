import Link from "next/link";
import type { Metadata } from "next";
import credits from "@/lib/curated-photo-credits.json";

export const metadata: Metadata = {
  title: "Nguồn ảnh demo | Lumora",
  description: "Tác giả, nguồn và giấy phép của các bộ ảnh minh họa trong bản demo Lumora.",
  robots: { index: false, follow: true },
};

export default function PhotoCreditsPage() {
  const albums = Object.groupBy(credits, (photo) => photo.album);
  return (
    <main className="lm-site lm-surface flex-1 px-5 py-16 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <Link href="/portfolio" className="text-sm text-[#8e6126] hover:underline">
          ← Về thư viện ảnh
        </Link>
        <h1 className="lm-display mt-8 text-5xl text-[#2f2117] sm:text-6xl">
          Nguồn ảnh demo
        </h1>
        <p className="mt-5 max-w-2xl text-sm leading-7 text-[#2f2117]/70">
          Các ảnh dưới đây do nhiếp ảnh gia bên ngoài thực hiện và được dùng làm
          dữ liệu minh họa cho đồ án Lumora. Ảnh đã được chuyển sang WebP và thay
          đổi kích thước. Ảnh Creative Commons giữ giấy phép gốc, gồm cả điều
          khoản chia sẻ tương tự của CC BY-SA. Lumora không nhận là tác giả hoặc
          studio thực hiện.
        </p>
        {Object.entries(albums).map(([album, photos]) => (
          <section key={album} className="mt-12 border-t border-[#ded3bf] pt-8">
            <h2 className="lm-display text-3xl text-[#2f2117]">
              {album === "package-covers" ? "Ảnh bìa gói chụp" : album}
            </h2>
            <p className="mt-2 text-sm text-[#2f2117]/65">
              {album === "package-covers" ? "Nhiếp ảnh gia Việt Nam" : photos?.[0]?.author} · {photos?.[0]?.license} · {photos?.length} ảnh
            </p>
            <a
              href={photos?.[0]?.licenseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-block text-sm text-[#8e6126] underline"
            >
              Xem điều khoản giấy phép
            </a>
            <ol className="mt-5 grid grid-cols-2 gap-x-8 gap-y-2 text-sm sm:grid-cols-4">
              {photos?.map((photo, index) => (
                <li key={photo.id}>
                  <a
                    href={photo.source}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#8e6126] hover:underline"
                  >
                    {album === "package-covers" ? photo.author : `Ảnh ${index + 1}`} ↗
                  </a>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </main>
  );
}

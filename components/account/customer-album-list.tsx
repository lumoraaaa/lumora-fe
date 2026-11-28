"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Images, Search } from "lucide-react";
import { api } from "@/lib/api";
import { albumStatusText, type CustomerAlbumPage } from "@/lib/albums";
import { formatDate } from "@/lib/workspace";
import { AccountHeader } from "@/components/account/account-ui";
import { ErrorState, LoadingState, StateBlock } from "@/components/workspace/states";
import { Input } from "@/components/ui/input";

const PER_PAGE = 12;

export function CustomerAlbumList() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const page = Math.max(1, Number(params.get("page")) || 1);
  const [search, setSearch] = useState(params.get("q") ?? "");
  const [result, setResult] = useState<CustomerAlbumPage | null>(null);
  const [error, setError] = useState("");
  const [loadedKey, setLoadedKey] = useState("");
  const [retry, setRetry] = useState(0);
  const key = `${params.toString()}#${retry}`;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (search.trim() === (params.get("q") ?? "")) return;
      const next = new URLSearchParams(params.toString());
      if (search.trim()) next.set("q", search.trim());
      else next.delete("q");
      next.delete("page");
      router.replace(`${pathname}?${next.toString()}`, { scroll: false });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search, params, pathname, router]);

  useEffect(() => {
    const controller = new AbortController();
    const query = new URLSearchParams({ page: String(page), perPage: String(PER_PAGE) });
    if (params.get("q")) query.set("q", params.get("q")!);
    void api<CustomerAlbumPage>(`/me/albums?${query.toString()}`, { signal: controller.signal })
      .then((value) => { setResult(value); setError(""); })
      .catch((cause) => {
        if (!controller.signal.aborted)
          setError(cause instanceof Error ? cause.message : "Không tải được album.");
      })
      .finally(() => { if (!controller.signal.aborted) setLoadedKey(key); });
    return () => controller.abort();
  }, [key, page, params]);

  const totalPages = Math.max(1, Math.ceil((result?.total ?? 0) / PER_PAGE));
  const pageHref = (nextPage: number) => {
    const query = new URLSearchParams(params.toString());
    query.set("page", String(nextPage));
    return `${pathname}?${query.toString()}`;
  };
  return (
    <div className="space-y-6">
      <AccountHeader
        eyebrow="Thư viện riêng"
        title={<>Album <em>của tôi</em></>}
        description="Xem ảnh preview, chọn ảnh hậu kỳ và tải ảnh thành phẩm từ các buổi chụp của bạn."
      />
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#2f2117]/45" aria-hidden />
        <Input
          aria-label="Tìm album theo mã đơn hoặc tên gói"
          placeholder="Tìm theo mã đơn hoặc tên gói…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="h-11 rounded-xl border-[#ded3bf] bg-[#fffaf0] pl-10"
        />
      </div>
      {error && <ErrorState message={error} onRetry={() => setRetry((value) => value + 1)} />}
      {loadedKey !== key && <LoadingState variant="grid" />}
      {loadedKey === key && !error && result?.rows.length === 0 && (
        <StateBlock
          icon={Images}
          title={params.get("q") ? "Không tìm thấy album" : "Chưa có album nào"}
          description={params.get("q")
            ? "Thử tìm bằng mã đơn hoặc tên gói khác."
            : "Sau buổi chụp, album của bạn sẽ xuất hiện ở đây."}
        />
      )}
      {loadedKey === key && !error && !!result?.rows.length && (
        <>
          <ul className="grid gap-5 sm:grid-cols-2">
            {result.rows.map((album) => (
              <li key={album.id}>
                <Link
                  href={`/account/albums/${album.id}`}
                  className="group block overflow-hidden rounded-[20px] border border-[#ded3bf] bg-[#fffaf0] transition hover:-translate-y-0.5 hover:border-[#ba9e69] hover:shadow-lg"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#f3ecdc]">
                    {album.coverUrl ? (
                      <Image src={album.coverUrl} alt="Ảnh bìa album" fill unoptimized sizes="(min-width:768px) 420px, 90vw" className="object-cover transition duration-300 group-hover:scale-[1.03]" />
                    ) : (
                      <div className="grid h-full place-items-center text-[#8e6126]/60"><Images className="size-12" aria-hidden /></div>
                    )}
                    <span className="absolute bottom-3 left-3 rounded-full bg-[#fffaf0]/95 px-3 py-1 text-xs font-medium text-[#2f2117]">
                      {albumStatusText(album)}
                    </span>
                  </div>
                  <div className="space-y-2 p-4 sm:p-5">
                    <p className="text-xs uppercase tracking-wider text-[#8e6126]">{album.code ?? "Buổi chụp"} · {formatDate(album.startAt)}</p>
                    <div className="flex items-center justify-between gap-3">
                      <h2 className="truncate text-lg font-semibold">{album.packageNameSnapshot ?? "Album buổi chụp"}</h2>
                      <ArrowRight className="size-4 shrink-0 text-[#8e6126] transition group-hover:translate-x-1" aria-hidden />
                    </div>
                    <p className="text-sm text-[#2f2117]/65">
                      {album.previewCount} ảnh preview · {album.finalCount} ảnh thành phẩm
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
          {totalPages > 1 && (
            <nav aria-label="Phân trang album" className="flex items-center justify-center gap-3 text-sm">
              {page > 1 && <Link href={pageHref(page - 1)} className="rounded-full border border-[#ded3bf] px-4 py-2 hover:bg-[#f3ecdc]">Trước</Link>}
              <span>Trang {page}/{totalPages}</span>
              {page < totalPages && <Link href={pageHref(page + 1)} className="rounded-full border border-[#ded3bf] px-4 py-2 hover:bg-[#f3ecdc]">Sau</Link>}
            </nav>
          )}
        </>
      )}
    </div>
  );
}

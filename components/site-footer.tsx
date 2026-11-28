"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Category, Studio } from "@/lib/types";
import { LumoraLogo } from "@/components/site-header";

const explore = [
  ["Tất cả gói chụp", "/services"],
  ["Thư viện ảnh", "/portfolio"],
  ["Câu chuyện & bài viết", "/blog"],
  ["Đặt lịch chụp", "/booking"],
  ["Đơn của tôi", "/account/bookings"],
] as const;

const policies = [
  ["Bảng giá", "/services"],
  ["Cam kết dịch vụ", "/#cam-ket"],
  ["Liên hệ studio", "/#lien-he"],
] as const;

const heading =
  "text-sm font-semibold uppercase tracking-[0.05em] text-[#ba9e69]";
const link = "text-sm text-[#f9f7f1]/70 transition hover:text-[#f9f7f1]";

export function SiteFooter() {
  const pathname = usePathname();
  const [studio, setStudio] = useState<Studio | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    void api<Studio>("/studio")
      .then(setStudio)
      .catch(() => undefined);
    void api<Category[]>("/categories")
      .then(setCategories)
      .catch(() => undefined);
  }, []);

  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/staff") ||
    pathname.startsWith("/pay/")
  )
    return null;

  return (
    <footer className="mt-auto bg-[#2f2117] px-5 pb-10 pt-20 font-[family-name:var(--font-manrope)] text-[#f9f7f1] sm:px-8">
      <div className="mx-auto grid max-w-[1320px] gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <LumoraLogo light />
          <p className="lm-display mt-8 max-w-sm text-3xl text-[#ba9e69]">
            <em className="text-[#ba9e69]">Giữ lại những điều đáng nhớ</em>
          </p>
          <p className="mt-5 max-w-sm text-sm leading-6 text-[#f9f7f1]/65">
            {studio?.introduction ||
              "Những bức ảnh chân dung và gia đình được tạo nên từ ánh sáng, sự gần gũi và những khoảnh khắc rất riêng."}
          </p>
          <Link
            href="/booking"
            className="mt-6 inline-flex text-sm font-medium text-[#ba9e69] hover:text-[#f9f7f1]"
          >
            Chọn ngày chụp →
          </Link>
        </div>
        <div>
          <h3 className={heading}>Dịch vụ</h3>
          <ul className="mt-5 space-y-3">
            {(categories.length
              ? categories
                  .slice(0, 7)
                  .map((item) => [item.name, `/services?category=${item.slug}`])
              : [["Xem tất cả gói chụp", "/services"]]
            ).map(([label, href]) => (
              <li key={href}>
                <Link href={href} className={link}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className={heading}>Khám phá</h3>
          <ul className="mt-5 space-y-3">
            {explore.map(([label, href]) => (
              <li key={href}>
                <Link href={href} className={link}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <h3 className={`${heading} mt-10`}>Chính sách</h3>
          <ul className="mt-5 space-y-3">
            {policies.map(([label, href]) => (
              <li key={href}>
                <Link href={href} className={link}>
                  {label}
                </Link>
              </li>
            ))}
            {(studio?.cancellationPolicy || studio?.reschedulePolicy) && (
              <li>
                <Link href="/#chinh-sach" className={link}>
                  Đổi lịch & hủy lịch
                </Link>
              </li>
            )}
          </ul>
        </div>
        <div>
          <h3 className={heading}>
            {studio?.address || studio?.contactPhone || studio?.contactEmail
              ? "Liên hệ"
              : "Đặt lịch"}
          </h3>
          <ul className="mt-5 space-y-4 text-sm leading-6 text-[#f9f7f1]/70">
            {studio?.address && <li>{studio.address}</li>}
            {studio?.contactPhone && (
              <li>
                <a
                  href={`tel:${studio.contactPhone}`}
                  className="hover:text-[#f9f7f1]"
                >
                  {studio.contactPhone}
                </a>
              </li>
            )}
            {studio?.contactEmail && (
              <li>
                <a
                  href={`mailto:${studio.contactEmail}`}
                  className="hover:text-[#f9f7f1]"
                >
                  {studio.contactEmail}
                </a>
              </li>
            )}
            {!studio?.address &&
              !studio?.contactPhone &&
              !studio?.contactEmail && (
                <li>
                  <Link href="/booking" className="hover:text-[#f9f7f1]">
                    Chọn thời gian chụp phù hợp →
                  </Link>
                </li>
              )}
          </ul>
        </div>
      </div>
      <div className="mx-auto mt-16 flex max-w-[1320px] flex-wrap items-center justify-between gap-4 border-t border-[#f9f7f1]/12 pt-8 text-xs text-[#f9f7f1]/50">
        <p>
          © {new Date().getFullYear()} {studio?.name || "Lumora"} Studio
        </p>
        <p>Ảnh kể câu chuyện của bạn.</p>
      </div>
    </footer>
  );
}

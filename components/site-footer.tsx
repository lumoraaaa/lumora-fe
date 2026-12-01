"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Category, Studio } from "@/lib/types";
import type { WebsiteGlobal } from "@/lib/website";
import { LumoraLogo } from "@/components/site-header";

const heading =
  "text-sm font-semibold uppercase tracking-[0.05em] text-[#ba9e69]";
const link = "text-sm text-[#f9f7f1]/70 transition hover:text-[#f9f7f1]";

export function SiteFooter({
  previewGlobal,
}: { previewGlobal?: WebsiteGlobal } = {}) {
  const pathname = usePathname();
  const [studio, setStudio] = useState<Studio | null>(null);
  const [fetchedGlobal, setGlobal] = useState<WebsiteGlobal | null>(null);
  const global = previewGlobal ?? fetchedGlobal;
  const [categories, setCategories] = useState<Category[]>([]);
  const primaryAddress = global?.address || studio?.address;
  const branches = studio?.branches ?? [];

  useEffect(() => {
    void api<Studio>("/studio")
      .then(setStudio)
      .catch(() => undefined);
    if (!previewGlobal) {
      void api<WebsiteGlobal>("/website/pages/global/settings")
        .then(setGlobal)
        .catch(() => undefined);
    }
    void api<Category[]>("/categories")
      .then(setCategories)
      .catch(() => undefined);
  }, [previewGlobal]);

  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/staff") ||
    (pathname.startsWith("/website-preview") && !previewGlobal) ||
    pathname.startsWith("/pay/")
  )
    return null;

  return (
    <footer className="mt-auto bg-[#2f2117] px-5 pb-10 pt-20 font-[family-name:var(--font-manrope)] text-[#f9f7f1] sm:px-8">
      <div className="mx-auto grid max-w-[1320px] gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <LumoraLogo
            light
            logoUrl={global?.resolvedLogoUrl}
            studioName={global?.studioName}
          />
          <p className="lm-display mt-8 max-w-sm text-3xl text-[#ba9e69]">
            <em className="text-[#ba9e69]">{global?.footerTagline}</em>
          </p>
          <p className="mt-5 max-w-sm text-sm leading-6 text-[#f9f7f1]/65">
            {global?.introduction || studio?.introduction}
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
            {(global?.footerLinks.explore ?? []).map(({ label, href }) => (
              <li key={href}>
                <Link href={href} className={link}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <h3 className={`${heading} mt-10`}>Chính sách</h3>
          <ul className="mt-5 space-y-3">
            {(global?.footerLinks.policies ?? []).map(({ label, href }) => (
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
            {primaryAddress ||
            branches.length ||
            global?.contactPhone ||
            global?.contactEmail ||
            studio?.contactPhone ||
            studio?.contactEmail
              ? "Liên hệ"
              : "Đặt lịch"}
          </h3>
          <ul className="mt-5 space-y-4 text-sm leading-6 text-[#f9f7f1]/70">
            {primaryAddress && (
              <li>
                <span className="font-medium text-[#f9f7f1]">Cơ sở chính</span>
                <span className="block">{primaryAddress}</span>
              </li>
            )}
            {branches.map((branch) => (
              <li key={branch.id}>
                <span className="font-medium text-[#f9f7f1]">{branch.name}</span>
                <span className="block">{branch.address}</span>
              </li>
            ))}
            {(global?.contactPhone || studio?.contactPhone) && (
              <li>
                <a
                  href={`tel:${global?.contactPhone || studio?.contactPhone}`}
                  className="hover:text-[#f9f7f1]"
                >
                  {global?.contactPhone || studio?.contactPhone}
                </a>
              </li>
            )}
            {(global?.contactEmail || studio?.contactEmail) && (
              <li>
                <a
                  href={`mailto:${global?.contactEmail || studio?.contactEmail}`}
                  className="hover:text-[#f9f7f1]"
                >
                  {global?.contactEmail || studio?.contactEmail}
                </a>
              </li>
            )}
            {(global?.footerLinks.social ?? []).map(({ label, href }) => (
              <li key={href}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#f9f7f1]"
                >
                  {label} ↗
                </a>
              </li>
            ))}
            {!primaryAddress &&
              branches.length === 0 &&
              !global?.contactPhone &&
              !global?.contactEmail &&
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
          © {new Date().getFullYear()}{" "}
          {global?.studioName || studio?.name || "Lumora"} Studio
        </p>
        <p>{global?.footerNote}</p>
        <Link href="/photo-credits" className="hover:text-[#f9f7f1]">
          Nguồn ảnh demo
        </Link>
      </div>
    </footer>
  );
}

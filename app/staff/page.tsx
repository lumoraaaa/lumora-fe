"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Photographer } from "@/lib/types";
import {
  PrivateArea,
  panelClass,
  fieldClass,
  actionClass,
  FormMessage,
} from "@/components/private-area";

export default function StaffPage() {
  const [profile, setProfile] = useState<Photographer | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    api<Photographer>("/staff/profile")
      .then(setProfile)
      .catch(() => setError("Không tải được hồ sơ."));
  }, []);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile) return;
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const updated = await api<Photographer>("/staff/profile", {
        method: "PATCH",
        body: JSON.stringify({
          displayName: profile.displayName,
          bio: profile.bio ?? "",
          styles: profile.styles,
          experienceYears: profile.experienceYears,
          isAvailable: profile.isAvailable,
        }),
      });
      setProfile(updated);
      setSuccess("Đã lưu hồ sơ.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không thể lưu hồ sơ.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <PrivateArea role="PHOTOGRAPHER" title="Hồ sơ nhiếp ảnh gia">
      <Link
        href="/staff/portfolio"
        className="mb-5 inline-flex rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium hover:bg-stone-100"
      >
        Quản lý portfolio →
      </Link>
      <section className={`${panelClass} max-w-2xl`}>
        {!profile && !error && <p>Đang tải hồ sơ…</p>}
        {profile && (
          <form onSubmit={save} className="space-y-5">
            <label className="block text-sm">
              Tên hiển thị
              <input
                required
                minLength={2}
                maxLength={100}
                className={fieldClass}
                value={profile.displayName}
                onChange={(e) =>
                  setProfile({ ...profile, displayName: e.target.value })
                }
              />
            </label>
            <label className="block text-sm">
              Giới thiệu
              <textarea
                maxLength={2000}
                rows={4}
                className={fieldClass}
                value={profile.bio ?? ""}
                onChange={(e) =>
                  setProfile({ ...profile, bio: e.target.value })
                }
              />
            </label>
            <label className="block text-sm">
              Phong cách chụp (cách nhau bằng dấu phẩy)
              <input
                className={fieldClass}
                value={profile.styles.join(", ")}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    styles: e.target.value
                      .split(",")
                      .map((v) => v.trim())
                      .filter(Boolean),
                  })
                }
              />
            </label>
            <label className="block text-sm">
              Số năm kinh nghiệm
              <input
                type="number"
                min={0}
                max={60}
                className={fieldClass}
                value={profile.experienceYears}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    experienceYears: Number(e.target.value),
                  })
                }
              />
            </label>
            <label className="flex items-center gap-3 text-sm">
              <input
                type="checkbox"
                checked={profile.isAvailable}
                onChange={(e) =>
                  setProfile({ ...profile, isAvailable: e.target.checked })
                }
              />
              Sẵn sàng nhận lịch chụp
            </label>
            <FormMessage error={error} success={success} />
            <button disabled={saving} className={actionClass}>
              {saving ? "Đang lưu…" : "Lưu hồ sơ"}
            </button>
          </form>
        )}
        {!profile && <FormMessage error={error} />}
      </section>
    </PrivateArea>
  );
}

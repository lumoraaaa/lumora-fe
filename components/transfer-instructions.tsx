"use client";

import Image from "next/image";
import { useState } from "react";
import { vnd } from "@/lib/api";
import type { TransferInstructions as Transfer } from "@/lib/payments";

function CopyValue({
  label,
  value,
  display,
}: {
  label: string;
  value: string;
  display?: string;
}) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <dt className="text-stone-500">{label}</dt>
      <dd className="flex items-center gap-2 text-right font-medium">
        <span className="break-all">{display ?? value}</span>
        <button
          type="button"
          onClick={() => {
            void navigator.clipboard?.writeText(value).then(() => {
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1500);
            });
          }}
          className="shrink-0 rounded border border-stone-300 px-2 py-0.5 text-xs text-stone-700 hover:bg-stone-100"
          aria-label={`Sao chép ${label.toLowerCase()}`}
        >
          {copied ? "Đã chép" : "Chép"}
        </button>
      </dd>
    </div>
  );
}

/**
 * VietQR + bank details. The QR already contains amount and content, so a
 * banking app scan fills everything; manual entry must keep the content exact.
 */
export function TransferInstructions({
  transfer,
  title,
  note,
}: {
  transfer: Transfer;
  title: string;
  note?: string;
}) {
  return (
    <div className="flex flex-wrap items-start gap-5 rounded-xl border border-stone-200 bg-white p-4">
      <Image
        src={transfer.qrImageUrl}
        alt={`Mã VietQR chuyển ${vnd(transfer.amountVnd)} với nội dung ${transfer.content}`}
        width={200}
        height={200}
        unoptimized
        className="rounded-lg border border-stone-100"
      />
      <div className="min-w-60 flex-1 text-sm">
        <p className="font-medium">{title}</p>
        <dl className="mt-2 divide-y divide-stone-100">
          <div className="flex justify-between gap-3 py-2">
            <dt className="text-stone-500">Ngân hàng</dt>
            <dd className="font-medium">
              {transfer.bankName ?? transfer.bankCode}
            </dd>
          </div>
          <CopyValue label="Số tài khoản" value={transfer.accountNumber} />
          {transfer.accountName && (
            <div className="flex justify-between gap-3 py-2">
              <dt className="text-stone-500">Chủ tài khoản</dt>
              <dd className="font-medium">{transfer.accountName}</dd>
            </div>
          )}
          <CopyValue
            label="Số tiền"
            value={String(transfer.amountVnd)}
            display={vnd(transfer.amountVnd)}
          />
          <CopyValue label="Nội dung" value={transfer.content} />
        </dl>
        {note && <p className="mt-3 text-stone-600">{note}</p>}
      </div>
    </div>
  );
}

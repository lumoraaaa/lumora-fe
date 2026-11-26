"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { RefundAccount } from "@/lib/payments";

type Bank = { code: string; name: string };
let bankCache: Promise<Bank[]> | null = null;

export function loadBanks() {
  bankCache ??= api<Bank[]>("/payments/banks").catch((error) => {
    bankCache = null;
    throw error;
  });
  return bankCache;
}

export const emptyRefundAccount: RefundAccount = {
  bankCode: "",
  accountNumber: "",
  accountName: "",
};

export function isRefundAccountComplete(account: RefundAccount) {
  return (
    !!account.bankCode &&
    /^[0-9A-Za-z ]{4,40}$/.test(account.accountNumber.trim()) &&
    account.accountName.trim().length >= 2
  );
}

const inputClass =
  "mt-1 block w-full rounded-xl border border-[#ded3bf] bg-[#fffdf8] px-3 py-2 text-sm";

export function RefundAccountFields({
  value,
  onChange,
  idPrefix,
}: {
  value: RefundAccount;
  onChange: (value: RefundAccount) => void;
  idPrefix: string;
}) {
  const [banks, setBanks] = useState<Bank[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    void loadBanks()
      .then((list) => active && setBanks(list))
      .catch(() => active && setError("Không tải được danh sách ngân hàng."));
    return () => {
      active = false;
    };
  }, []);
  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-medium">Tài khoản nhận hoàn tiền</legend>
      <div>
        <label
          htmlFor={`${idPrefix}-bank`}
          className="text-sm text-[#2f2117]/70"
        >
          Ngân hàng
        </label>
        <select
          id={`${idPrefix}-bank`}
          value={value.bankCode}
          onChange={(event) =>
            onChange({ ...value, bankCode: event.target.value })
          }
          className={inputClass}
        >
          <option value="">Chọn ngân hàng</option>
          {banks.map((bank) => (
            <option key={bank.code} value={bank.code}>
              {bank.name}
            </option>
          ))}
        </select>
        {error && <p className="mt-1 text-xs text-[#b42318]">{error}</p>}
      </div>
      <div>
        <label
          htmlFor={`${idPrefix}-number`}
          className="text-sm text-[#2f2117]/70"
        >
          Số tài khoản
        </label>
        <input
          id={`${idPrefix}-number`}
          inputMode="numeric"
          autoComplete="off"
          maxLength={40}
          value={value.accountNumber}
          onChange={(event) =>
            onChange({ ...value, accountNumber: event.target.value })
          }
          className={inputClass}
        />
      </div>
      <div>
        <label
          htmlFor={`${idPrefix}-name`}
          className="text-sm text-[#2f2117]/70"
        >
          Tên chủ tài khoản
        </label>
        <input
          id={`${idPrefix}-name`}
          autoComplete="name"
          maxLength={100}
          value={value.accountName}
          onChange={(event) =>
            onChange({ ...value, accountName: event.target.value })
          }
          className={`${inputClass} uppercase`}
          placeholder="NGUYEN VAN A"
        />
      </div>
    </fieldset>
  );
}

import Link from "next/link";
import { PrivateArea, panelClass } from "@/components/private-area";

export default function AccountPage() {
  return (
    <PrivateArea role="CUSTOMER" title="Tài khoản của tôi">
      <section className={panelClass}>
        <h2 className="text-xl font-medium">Chào mừng bạn đến Lumora</h2>
        <p className="mt-3 text-stone-600">
          Khám phá các gói chụp và chọn phong cách phù hợp với câu chuyện của
          bạn.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/account/bookings"
            className="rounded-lg bg-stone-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-stone-700"
          >
            Đơn đặt lịch của tôi
          </Link>
          <Link
            href="/services"
            className="rounded-lg border border-stone-300 px-5 py-2.5 text-sm hover:border-stone-500"
          >
            Khám phá dịch vụ
          </Link>
        </div>
      </section>
    </PrivateArea>
  );
}

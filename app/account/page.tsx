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
        <Link
          href="/services"
          className="mt-6 inline-block text-amber-800 underline"
        >
          Khám phá dịch vụ
        </Link>
      </section>
    </PrivateArea>
  );
}

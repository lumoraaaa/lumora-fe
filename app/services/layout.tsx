import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dịch vụ | Lumora Studio",
  description:
    "Khám phá các dịch vụ chụp ảnh, sản xuất video, livestream và studio tại Lumora.",
};

export default function ServicesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

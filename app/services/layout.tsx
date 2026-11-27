import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dịch vụ | Lumora Studio",
  description:
    "Khám phá các gói chụp đang mở tại Lumora: thời lượng, số ảnh và chi phí được thể hiện rõ trong từng gói.",
};

export default function ServicesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

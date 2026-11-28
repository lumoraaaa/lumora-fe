import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Thư viện ảnh | Lumora Studio",
  description:
    "Một góc nhìn về ánh sáng, con người và những cảm xúc được kể bằng hình ảnh tại Lumora.",
};

export default function PortfolioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

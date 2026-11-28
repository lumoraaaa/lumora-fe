import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Câu chuyện | Lumora Studio",
  description:
    "Những góc nhìn về nhiếp ảnh, con người và cảm xúc đằng sau mỗi khung hình.",
};

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

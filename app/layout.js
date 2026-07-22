import "./globals.css";

export const metadata = {
  title: "6초전 — 미래의 이미지를 느껴보세요",
  description: "6초 뒤 결정될 이미지의 정서적 성격을 미리 느껴보는 개인 선행 감응 실험",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "6초전",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#08090C",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}

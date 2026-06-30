'use client';

import { WalletProvider } from "@/lib/WalletContext";

export default function ClientLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <WalletProvider>{children}</WalletProvider>;
}

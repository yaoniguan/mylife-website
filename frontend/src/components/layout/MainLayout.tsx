import { ReactNode } from "react";
import { Header } from "./Header";

export function MainLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main className="container page">{children}</main>
    </>
  );
}

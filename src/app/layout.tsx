
import type { Metadata } from "next";
import { DM_Sans, Merriweather } from "next/font/google";
import "./globals.css";

import { ProvedorAutenticacao } from "@/contexts/ContextoAutenticacao";

const fontePrincipal = DM_Sans({
  subsets: ["latin"],
  variable: "--fonte-principal",
  display: "swap",
});

const fonteTitulos = Merriweather({
  subsets: ["latin"],
  variable: "--fonte-titulos",
  weight: ["400", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Gestão Comunitária",
  description: "Sistema de gestão de missões e casas comunitárias",
};

export default function LayoutPrincipal({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className={`${fontePrincipal.variable} ${fonteTitulos.variable}`}>
        <ProvedorAutenticacao>
          {children}
        </ProvedorAutenticacao>
      </body>
    </html>
  );
}

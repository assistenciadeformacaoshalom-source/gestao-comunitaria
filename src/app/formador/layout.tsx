import { AreaComPerfil } from "@/components/AreaComPerfil";

export default function LayoutFormador({ children }: { children: React.ReactNode }) {
  return <AreaComPerfil perfilPermitido="formador_comunitario">{children}</AreaComPerfil>;
}

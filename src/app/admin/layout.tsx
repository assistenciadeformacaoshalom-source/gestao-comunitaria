import { AreaComPerfil } from "@/components/AreaComPerfil";

export default function LayoutAdministrador({ children }: { children: React.ReactNode }) {
  return <AreaComPerfil perfilPermitido="administrador">{children}</AreaComPerfil>;
}

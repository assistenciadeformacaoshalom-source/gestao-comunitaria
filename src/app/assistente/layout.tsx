import { AreaComPerfil } from "@/components/AreaComPerfil";

export default function LayoutAssistente({ children }: { children: React.ReactNode }) {
  return <AreaComPerfil perfilPermitido="assistente_formacao">{children}</AreaComPerfil>;
}

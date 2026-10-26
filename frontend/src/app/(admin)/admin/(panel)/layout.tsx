import { AdminShell } from '@/components/organisms/AdminShell';

/**
 * Layout das páginas internas do CMS.
 *
 * Envolve todas as rotas do painel (exceto o login, que vive fora deste grupo)
 * com o {@link AdminShell}, aplicando a proteção de acesso e a navegação.
 *
 * @param props.children - Página administrativa ativa.
 */
export default function PanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminShell>{children}</AdminShell>;
}

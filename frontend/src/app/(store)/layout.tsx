import { StoreClientProviders } from '@/components/organisms/StoreClientProviders';
import { TemplateProvider } from '@/contexts/template-context';
import { AnnouncementBar } from '@/components/organisms/AnnouncementBar';
import { Footer } from '@/components/organisms/Footer';
import { Header } from '@/components/organisms/Header';
import { serverGet } from '@/lib/server-api';
import {
  buildTemplateStyle,
  getTemplate,
  TEMPLATE_SETTING_KEY,
} from '@/lib/templates';

interface Setting {
  key: string;
  value: unknown;
}

/**
 * Layout da vitrine pública.
 *
 * Busca o template visual ativo nas settings do tenant, injeta as sobrescritas
 * de CSS em `:root` e distribui o template via {@link TemplateProvider}.
 * Providers de estado cliente (carrinho, autenticação) são encapsulados em
 * {@link StoreClientProviders} para evitar duplicação com a página de prévia.
 */
export default async function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let templateId: string | undefined;
  try {
    const settings = await serverGet<Setting[]>('/settings', {
      revalidate: 300,
    });
    templateId = settings?.find((s) => s.key === TEMPLATE_SETTING_KEY)
      ?.value as string | undefined;
  } catch {
    /** API indisponível — vitrine continua com o template padrão (Essencial). */
  }
  const themeStyle = buildTemplateStyle(getTemplate(templateId));

  return (
    <TemplateProvider templateId={templateId}>
      <StoreClientProviders>
        {themeStyle && <style>{themeStyle}</style>}
        <AnnouncementBar />
        <Header />
        <main>{children}</main>
        <Footer />
      </StoreClientProviders>
    </TemplateProvider>
  );
}

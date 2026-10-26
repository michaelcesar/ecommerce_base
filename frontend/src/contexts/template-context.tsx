'use client';

import { createContext, useContext } from 'react';

import { getTemplate, type StoreTemplate } from '@/lib/templates';

const TemplateContext = createContext<StoreTemplate>(getTemplate(undefined));

/**
 * Provedor do template ativo da vitrine.
 *
 * Recebe o `templateId` resolvido no servidor (settings do tenant) e
 * distribui o objeto {@link StoreTemplate} para todos os componentes filhos
 * via contexto, sem re-fetch no cliente.
 *
 * @param props.templateId - ID do template vindo das settings do tenant.
 */
export function TemplateProvider({
  templateId,
  children,
}: {
  templateId: string | undefined;
  children: React.ReactNode;
}) {
  return (
    <TemplateContext.Provider value={getTemplate(templateId)}>
      {children}
    </TemplateContext.Provider>
  );
}

/**
 * Retorna o template ativo da vitrine.
 *
 * Deve ser usado apenas em componentes dentro de {@link TemplateProvider}.
 */
export function useTemplate(): StoreTemplate {
  return useContext(TemplateContext);
}

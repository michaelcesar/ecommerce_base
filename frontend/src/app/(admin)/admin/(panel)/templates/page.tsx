'use client';

import {
  Check,
  Maximize2,
  Monitor,
  Palette,
  Smartphone,
  Tablet,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAdminSettings, useUpsertSetting } from '@/hooks/useAdminSettings';
import {
  STORE_TEMPLATES,
  TEMPLATE_SETTING_KEY,
  type StoreTemplate,
} from '@/lib/templates';

/**
 * Prévia em miniatura de como a vitrine ficaria com um template.
 *
 * Renderiza um mock escalado de header + hero + cards usando as CSS vars e as
 * variantes de layout de cada template. Sem iframe para caber no card de
 * seleção sem latência de rede.
 */
function TemplatePreviewMock({ template }: { template: StoreTemplate }) {
  const r = (key: string, fallback: string) =>
    template.cssVars[key] ?? fallback;

  const bg = r('--color-background', '#ffffff');
  const fg = r('--color-foreground', '#1a1a1a');
  const primary = r('--color-primary', '#1a1a1a');
  const primaryFg = r('--color-primary-foreground', '#ffffff');
  const paper = r('--color-paper', '#fafafa');
  const surface = r('--color-surface', '#f5f5f5');
  const border = r('--color-border', '#e8e8e8');
  const mutedFg = r('--color-muted-foreground', '#7c7c7c');
  const radius = r('--radius', '0.25rem');

  const heroLayout = template.layout.hero;
  const cardLayout = template.layout.productCard;
  const headerVariant = template.layout.header;

  const navWeight =
    headerVariant === 'bold' ? 800 : headerVariant === 'elegant' ? 300 : 500;
  const navTracking =
    headerVariant === 'bold'
      ? '0.2em'
      : headerVariant === 'elegant'
        ? '0.22em'
        : '0.12em';
  const headerH = headerVariant === 'elegant' ? '40px' : '48px';

  const cards = [
    { label: 'Produto Exemplo 1', price: 'R$ 129' },
    { label: 'Produto Exemplo 2', price: 'R$ 249' },
    { label: 'Produto Exemplo 3', price: 'R$ 389' },
  ];

  return (
    <div
      className="relative overflow-hidden rounded border"
      style={{ height: '200px', background: bg }}
    >
      <div
        style={{
          transform: 'scale(0.32)',
          transformOrigin: 'top left',
          width: '313%',
          height: '313%',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            background: bg,
            minHeight: '640px',
            fontFamily: 'system-ui, sans-serif',
          }}
        >
          <div
            style={{
              background: primary,
              color: primaryFg,
              height: headerH,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0 32px',
            }}
          >
            <span
              style={{
                fontWeight: navWeight,
                fontSize: '15px',
                letterSpacing: '0.1em',
              }}
            >
              E-COMMERCE
            </span>
            <div
              style={{
                display: 'flex',
                gap: '24px',
                fontSize: '11px',
                letterSpacing: navTracking,
                opacity: 0.85,
              }}
            >
              <span>Produtos</span>
              <span>Coleções</span>
              <span>Marcas</span>
            </div>
          </div>

          {heroLayout === 'split' && (
            <div
              style={{
                background: paper,
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                minHeight: '260px',
              }}
            >
              <div
                style={{
                  padding: '48px 40px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                }}
              >
                <p
                  style={{
                    fontSize: '9px',
                    color: mutedFg,
                    letterSpacing: '0.14em',
                    marginBottom: '10px',
                  }}
                >
                  NOVA COLEÇÃO
                </p>
                <h2
                  style={{
                    fontSize: '40px',
                    fontWeight: 600,
                    color: fg,
                    lineHeight: 1.05,
                    marginBottom: '20px',
                  }}
                >
                  O essencial
                  <br />
                  elevado.
                </h2>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <div
                    style={{
                      background: primary,
                      color: primaryFg,
                      padding: '8px 20px',
                      fontSize: '10px',
                      borderRadius: radius,
                      fontWeight: 600,
                    }}
                  >
                    Explorar
                  </div>
                  <div
                    style={{
                      border: `1px solid ${border}`,
                      color: fg,
                      padding: '8px 20px',
                      fontSize: '10px',
                      borderRadius: radius,
                    }}
                  >
                    Ver coleção
                  </div>
                </div>
              </div>
              <div style={{ background: surface }} />
            </div>
          )}

          {heroLayout === 'fullscreen' && (
            <div
              style={{
                background: surface,
                position: 'relative',
                minHeight: '260px',
                display: 'flex',
                alignItems: 'flex-end',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background:
                    'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.1) 60%, transparent 100%)',
                }}
              />
              <div
                style={{
                  position: 'relative',
                  padding: '32px 40px',
                  color: '#ffffff',
                }}
              >
                <p
                  style={{
                    fontSize: '9px',
                    letterSpacing: '0.22em',
                    opacity: 0.5,
                    marginBottom: '8px',
                  }}
                >
                  NOVA COLEÇÃO · 2026
                </p>
                <h2
                  style={{
                    fontSize: '48px',
                    fontWeight: 900,
                    lineHeight: 0.92,
                    marginBottom: '18px',
                    textTransform: 'uppercase',
                  }}
                >
                  LOJA
                  <br />
                  ONLINE
                </h2>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <div
                    style={{
                      background: '#ffffff',
                      color: '#000',
                      padding: '8px 20px',
                      fontSize: '10px',
                      fontWeight: 700,
                    }}
                  >
                    Explorar
                  </div>
                  <div
                    style={{
                      border: '1px solid rgba(255,255,255,0.4)',
                      color: '#fff',
                      padding: '8px 20px',
                      fontSize: '10px',
                    }}
                  >
                    Ver categorias
                  </div>
                </div>
              </div>
            </div>
          )}

          {heroLayout === 'centered' && (
            <div
              style={{
                background: paper,
                minHeight: '260px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                padding: '48px 32px',
              }}
            >
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '12px',
                    marginBottom: '20px',
                  }}
                >
                  <span
                    style={{
                      height: '1px',
                      width: '32px',
                      background: border,
                      display: 'block',
                    }}
                  />
                  <p
                    style={{
                      fontSize: '9px',
                      color: mutedFg,
                      letterSpacing: '0.18em',
                    }}
                  >
                    NOVA COLEÇÃO
                  </p>
                  <span
                    style={{
                      height: '1px',
                      width: '32px',
                      background: border,
                      display: 'block',
                    }}
                  />
                </div>
                <h2
                  style={{
                    fontSize: '38px',
                    fontWeight: 300,
                    color: fg,
                    lineHeight: 1.15,
                    marginBottom: '20px',
                  }}
                >
                  O essencial,
                  <br />
                  <em style={{ fontStyle: 'normal', fontWeight: 600 }}>
                    elevado ao premium.
                  </em>
                </h2>
                <div
                  style={{
                    display: 'flex',
                    gap: '10px',
                    justifyContent: 'center',
                  }}
                >
                  <div
                    style={{
                      background: primary,
                      color: primaryFg,
                      padding: '8px 24px',
                      fontSize: '10px',
                      borderRadius: radius,
                      fontWeight: 500,
                    }}
                  >
                    Explorar
                  </div>
                  <div
                    style={{ color: fg, padding: '8px 20px', fontSize: '10px' }}
                  >
                    Ver categorias →
                  </div>
                </div>
              </div>
            </div>
          )}

          <div style={{ background: bg, padding: '32px 40px' }}>
            <p
              style={{
                fontSize: '9px',
                color: mutedFg,
                letterSpacing: '0.14em',
                marginBottom: '16px',
              }}
            >
              MAIS VENDIDOS
            </p>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr',
                gap: '12px',
              }}
            >
              {cards.map((card) => (
                <div
                  key={card.label}
                  style={{
                    border:
                      cardLayout !== 'overlay' ? `1px solid ${border}` : 'none',
                    borderRadius: radius,
                    overflow: 'hidden',
                    position: 'relative',
                  }}
                >
                  <div
                    style={{
                      background: surface,
                      aspectRatio:
                        cardLayout === 'square'
                          ? '1/1'
                          : cardLayout === 'overlay'
                            ? '2/3'
                            : '3/4',
                      position: 'relative',
                    }}
                  >
                    {cardLayout === 'overlay' && (
                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          background:
                            'linear-gradient(to top, rgba(0,0,0,0.65) 0%, transparent 55%)',
                        }}
                      >
                        <div
                          style={{
                            position: 'absolute',
                            bottom: 0,
                            left: 0,
                            right: 0,
                            padding: '10px 12px',
                            color: '#fff',
                          }}
                        >
                          <p
                            style={{
                              fontSize: '9px',
                              letterSpacing: '0.1em',
                              opacity: 0.6,
                            }}
                          >
                            {card.label.split(' ')[0].toUpperCase()}
                          </p>
                          <p
                            style={{
                              fontSize: '11px',
                              fontWeight: 700,
                              textTransform: 'uppercase',
                            }}
                          >
                            {card.label}
                          </p>
                          <p style={{ fontSize: '10px', marginTop: '2px' }}>
                            {card.price}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                  {cardLayout !== 'overlay' && (
                    <div style={{ padding: '8px 10px' }}>
                      <p style={{ fontSize: '11px', color: fg }}>
                        {card.label}
                      </p>
                      <p style={{ fontSize: '10px', color: mutedFg }}>
                        {card.price}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

type Viewport = 'desktop' | 'tablet' | 'mobile';

/** Skeleton para um card de template. */
function TemplateCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-lg border">
      <Skeleton className="h-80 w-full" />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-center justify-between">
          <div className="flex-1 space-y-1">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-40" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="size-4 rounded-full" />
            <Skeleton className="size-4 rounded-full" />
            <Skeleton className="size-4 rounded-full" />
          </div>
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-9 flex-1 rounded-md" />
          <Skeleton className="h-9 w-20 rounded-md" />
        </div>
      </div>
    </div>
  );
}

const VIEWPORTS: {
  key: Viewport;
  label: string;
  icon: React.ElementType;
  width: string;
}[] = [
  { key: 'desktop', label: 'Desktop', icon: Monitor, width: '100%' },
  { key: 'tablet', label: 'Tablet', icon: Tablet, width: '768px' },
  { key: 'mobile', label: 'Mobile', icon: Smartphone, width: '390px' },
];

/**
 * Overlay de pré-visualização em tela cheia.
 *
 * Exibe um `<iframe>` apontando para `/preview?template=X`, permitindo ao
 * lojista ver exatamente como a vitrine ficará com cada template antes de
 * aplicar. Suporta troca de template e simulação de viewport.
 *
 * @param props.initialTemplateId - Template aberto inicialmente.
 * @param props.activeId - ID do template atualmente ativo no tenant.
 * @param props.onClose - Callback para fechar o overlay.
 * @param props.onApply - Callback para aplicar o template selecionado.
 * @param props.isPending - Indica que a mutação de aplicação está em andamento.
 */
function TemplatePreviewOverlay({
  initialTemplateId,
  activeId,
  onClose,
  onApply,
  isPending,
}: {
  initialTemplateId: string;
  activeId: string;
  onClose: () => void;
  onApply: (id: string) => void;
  isPending: boolean;
}) {
  const [currentId, setCurrentId] = useState(initialTemplateId);
  const [viewport, setViewport] = useState<Viewport>('desktop');

  const current =
    STORE_TEMPLATES.find((t) => t.id === currentId) ?? STORE_TEMPLATES[0];
  const isActive = activeId === currentId;

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const viewportWidth =
    VIEWPORTS.find((v) => v.key === viewport)?.width ?? '100%';

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-zinc-950">
      <div className="flex shrink-0 items-center gap-3 border-b border-white/10 bg-zinc-900 px-5 py-3">
        <button
          onClick={onClose}
          className="flex items-center gap-1.5 rounded px-2 py-1.5 text-xs text-white/50 transition-colors hover:bg-white/10 hover:text-white"
          aria-label="Fechar prévia"
        >
          <X className="size-3.5" />
          Fechar
        </button>

        <span className="h-4 w-px bg-white/10" aria-hidden="true" />

        <div className="flex gap-0.5">
          {STORE_TEMPLATES.map((t) => (
            <button
              key={t.id}
              onClick={() => setCurrentId(t.id)}
              className={[
                'flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                t.id === currentId
                  ? 'bg-white text-zinc-900'
                  : 'text-white/50 hover:bg-white/10 hover:text-white',
              ].join(' ')}
            >
              {t.name}
              {t.id === activeId && (
                <span
                  className={[
                    'h-1.5 w-1.5 rounded-full',
                    t.id === currentId ? 'bg-zinc-400' : 'bg-white/30',
                  ].join(' ')}
                  title="Template ativo"
                  aria-label="Ativo"
                />
              )}
            </button>
          ))}
        </div>

        <span className="h-4 w-px bg-white/10" aria-hidden="true" />

        <div className="flex gap-0.5">
          {VIEWPORTS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setViewport(key)}
              title={label}
              aria-label={label}
              className={[
                'flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs transition-colors',
                viewport === key
                  ? 'bg-white/20 text-white'
                  : 'text-white/40 hover:bg-white/10 hover:text-white',
              ].join(' ')}
            >
              <Icon className="size-3.5" />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-3">
          <span className="hidden text-xs text-white/30 sm:inline">
            {current.tagline}
          </span>
          {isActive ? (
            <div className="flex items-center gap-1.5 rounded-md bg-white/10 px-3 py-1.5 text-xs text-white/50">
              <Check className="size-3.5" />
              Template ativo
            </div>
          ) : (
            <Button
              size="sm"
              disabled={isPending}
              onClick={() => onApply(currentId)}
              className="bg-white text-zinc-900 hover:bg-white/90 text-xs"
            >
              Aplicar &quot;{current.name}&quot;
            </Button>
          )}
        </div>
      </div>

      <div className="flex flex-1 items-start justify-center overflow-auto bg-zinc-800/60 p-6">
        <div
          className="h-full transition-all duration-300"
          style={{
            width: viewportWidth,
            maxWidth: '100%',
          }}
        >
          <iframe
            key={currentId}
            src={`/preview?template=${currentId}`}
            className="w-full rounded-lg border border-white/10 bg-white shadow-2xl"
            style={{ height: 'calc(100vh - 130px)', minHeight: '500px' }}
            title={`Prévia: ${current.name}`}
          />
        </div>
      </div>
    </div>
  );
}

/**
 * Página de seleção de templates da vitrine.
 *
 * Exibe as três opções de tema visual com prévia miniaturizada. Cada card tem
 * um botão "Ver prévia completa" que abre {@link TemplatePreviewOverlay} — um
 * overlay full-screen com iframe real da vitrine, troca de template e
 * simulação de viewport (desktop / tablet / mobile).
 */
export default function TemplatesPage() {
  const { data: settings, isLoading } = useAdminSettings();
  const upsert = useUpsertSetting();

  const activeId =
    (settings?.find((s) => s.key === TEMPLATE_SETTING_KEY)?.value as string) ??
    'essencial';

  const [previewId, setPreviewId] = useState<string | null>(null);

  function handleSelect(templateId: string) {
    if (templateId === activeId) return;
    upsert.mutate(
      { key: TEMPLATE_SETTING_KEY, value: templateId },
      {
        onSuccess: () => {
          const t = STORE_TEMPLATES.find((t) => t.id === templateId);
          toast.success(`Template "${t?.name ?? templateId}" aplicado.`);
        },
      },
    );
  }

  return (
    <>
      {previewId && (
        <TemplatePreviewOverlay
          initialTemplateId={previewId}
          activeId={activeId}
          onClose={() => setPreviewId(null)}
          onApply={(id) => {
            handleSelect(id);
            setPreviewId(null);
          }}
          isPending={upsert.isPending}
        />
      )}

      <div className="p-6 md:p-8">
        <div className="mb-8 flex items-center gap-3">
          <Palette className="size-6 text-muted-foreground" />
          <div>
            <h1 className="text-xl font-semibold">Templates da loja</h1>
            <p className="text-sm text-muted-foreground">
              Escolha a aparência visual da sua vitrine. A mudança é aplicada
              imediatamente para todos os visitantes.
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <TemplateCardSkeleton key={i} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {STORE_TEMPLATES.map((template) => {
              const isActive = activeId === template.id;
              return (
                <div
                  key={template.id}
                  className={[
                    'group flex flex-col overflow-hidden rounded-lg border transition-shadow hover:shadow-md',
                    isActive ? 'ring-2 ring-primary' : 'ring-0',
                  ].join(' ')}
                >
                  <TemplatePreviewMock template={template} />

                  <div className="flex flex-1 flex-col gap-3 p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold">{template.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {template.tagline}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {[
                          template.previewBg,
                          template.previewFg,
                          template.previewAccent,
                        ].map((color, i) => (
                          <span
                            key={i}
                            className="size-4 rounded-full border border-border"
                            style={{ background: color }}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 gap-1.5"
                        onClick={() => setPreviewId(template.id)}
                      >
                        <Maximize2 className="size-3.5" />
                        Ver prévia
                      </Button>

                      {isActive ? (
                        <div className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-2 text-xs font-medium text-primary-foreground">
                          <Check className="size-3.5" />
                          Ativo
                        </div>
                      ) : (
                        <Button
                          size="sm"
                          disabled={upsert.isPending}
                          onClick={() => handleSelect(template.id)}
                        >
                          Aplicar
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <p className="mt-8 text-xs text-muted-foreground">
          A vitrine aplica o template via CSS custom properties — fontes,
          imagens e textos de conteúdo não são alterados.
        </p>
      </div>
    </>
  );
}

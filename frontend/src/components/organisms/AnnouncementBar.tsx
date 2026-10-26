/**
 * Mensagens de utilidade exibidas na barra de avisos.
 */
const MESSAGES = [
  'Frete grátis acima de R$ 299',
  'Trocas e devoluções em até 30 dias',
  'Até 6x sem juros',
] as const;

/**
 * Barra de avisos no topo absoluto da página.
 *
 * Faixa fina e contrastante (preto leve sobre branco) com os principais
 * benefícios da loja, posicionada acima do cabeçalho. Em telas estreitas exibe
 * apenas o primeiro aviso; a partir de `sm`, os três separados por marcadores.
 */
export function AnnouncementBar() {
  return (
    <div className="bg-foreground text-background">
      <div className="flex h-9 items-center justify-center gap-6 px-4 text-[11px] font-medium uppercase tracking-[0.16em]">
        {MESSAGES.map((message, index) => (
          <span
            key={message}
            className={
              index === 0
                ? 'flex items-center gap-6'
                : 'hidden items-center gap-6 sm:flex'
            }
          >
            {index > 0 && (
              <span
                aria-hidden="true"
                className="size-1 rotate-45 bg-background/50"
              />
            )}
            {message}
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * Templates HTML inline dos e-mails transacionais.
 *
 * Sem engine externa (Handlebars/MJML) — apenas template strings com
 * inline CSS bem suportado por clientes de e-mail. Cada helper retorna
 * `{ subject, html, text }` para alimentar diretamente o `MailService.send`.
 *
 * Convenções:
 * - Largura máx. 600px (clientes mobile renderizam bem).
 * - Cores neutras (background branco, texto #111, accent #111 → preto).
 * - Sempre incluir versão `text` para clientes que não renderizam HTML.
 */

interface Composed {
  subject: string;
  html: string;
  text: string;
}

/** Esqueleto HTML reutilizável. */
function shell(body: string): string {
  return `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
</head>
<body style="margin:0;padding:0;background:#fafafa;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#111;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fafafa;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff;border:1px solid #eaeaea;border-radius:8px;padding:36px;">
          <tr>
            <td style="border-bottom:1px solid #eaeaea;padding-bottom:18px;margin-bottom:24px;">
              <p style="margin:0;font-size:14px;letter-spacing:0.18em;text-transform:uppercase;font-weight:600;">E-commerce</p>
            </td>
          </tr>
          <tr>
            <td style="padding-top:28px;font-size:15px;line-height:1.6;">${body}</td>
          </tr>
          <tr>
            <td style="padding-top:32px;color:#666;font-size:12px;line-height:1.5;border-top:1px solid #eaeaea;margin-top:24px;">
              E-commerce<br />
              Você recebe este e-mail por ter uma conta ou pedido conosco.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/** E-mail de boas-vindas para novo cliente. */
export function welcomeEmail(name: string): Composed {
  const html = shell(`
    <h1 style="margin:0 0 16px;font-size:24px;">Bem-vindo, ${name}!</h1>
    <p>Sua conta foi criada com sucesso. Use-a para acompanhar pedidos, salvar
    favoritos e finalizar compras mais rápido pelo WhatsApp.</p>
  `);
  return {
    subject: 'Bem-vindo ao E-commerce',
    html,
    text: `Bem-vindo, ${name}! Sua conta foi criada com sucesso.`,
  };
}

/** Confirmação após criação do pedido (status `PENDING_WHATSAPP`). */
export function orderCreatedEmail(params: {
  name: string;
  orderId: string;
  total: number;
  storeUrl: string;
}): Composed {
  const ref = `#${params.orderId.slice(0, 8).toUpperCase()}`;
  const total = `R$ ${params.total.toFixed(2).replace('.', ',')}`;
  const url = `${params.storeUrl}/meus-pedidos`;

  const html = shell(`
    <h1 style="margin:0 0 12px;font-size:22px;">Pedido recebido</h1>
    <p>Olá, ${params.name}. Seu pedido <strong>${ref}</strong> foi gerado
    com sucesso. O time vai confirmar pelo WhatsApp e logo segue para
    produção.</p>
    <p style="font-size:16px;margin:24px 0;"><strong>Total: ${total}</strong></p>
    <p><a href="${url}" style="display:inline-block;background:#111;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none;font-size:14px;">Acompanhar pedido</a></p>
  `);

  return {
    subject: `Pedido ${ref} recebido`,
    html,
    text: `Pedido ${ref} recebido. Total: ${total}. Acompanhe em ${url}.`,
  };
}

/** Mudança de status de pedido. */
export function orderStatusEmail(params: {
  name: string;
  orderId: string;
  statusLabel: string;
  storeUrl: string;
}): Composed {
  const ref = `#${params.orderId.slice(0, 8).toUpperCase()}`;
  const url = `${params.storeUrl}/meus-pedidos`;

  const html = shell(`
    <h1 style="margin:0 0 12px;font-size:22px;">Atualização do pedido ${ref}</h1>
    <p>Olá, ${params.name}. O status do seu pedido mudou:</p>
    <p style="font-size:18px;margin:18px 0;"><strong>${params.statusLabel}</strong></p>
    <p><a href="${url}" style="display:inline-block;background:#111;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none;font-size:14px;">Ver detalhes</a></p>
  `);

  return {
    subject: `Pedido ${ref} — ${params.statusLabel}`,
    html,
    text: `Pedido ${ref}: ${params.statusLabel}. Detalhes: ${url}.`,
  };
}

/** Link de recuperação de senha. */
export function passwordResetEmail(params: {
  name: string;
  resetUrl: string;
}): Composed {
  const html = shell(`
    <h1 style="margin:0 0 12px;font-size:22px;">Redefinir sua senha</h1>
    <p>Olá, ${params.name}. Clique no botão abaixo para criar uma nova
    senha. O link expira em 1 hora.</p>
    <p style="margin:24px 0;"><a href="${params.resetUrl}" style="display:inline-block;background:#111;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none;font-size:14px;">Redefinir senha</a></p>
    <p style="color:#666;font-size:13px;">Se você não pediu, ignore este
    e-mail — nada acontece.</p>
  `);
  return {
    subject: 'Redefinir senha',
    html,
    text: `Acesse para redefinir sua senha (válido por 1h): ${params.resetUrl}`,
  };
}

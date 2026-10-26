'use client';

import { Shield, ShieldCheck, ShieldOff } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { FormField } from '@/components/molecules/FormField';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { twoFactorApi } from '@/services/two-factor.service';
import type { TwoFactorSetup as Setup } from '@/types/admin';

/**
 * Card de gestão do 2FA do admin.
 *
 * Fluxo simples: clica "Ativar 2FA" → recebe QR + segredo (mostrados uma
 * vez) → escaneia no autenticador → digita o código gerado e confirma.
 * Depois é só guardar o segredo como backup. Para desativar, exige um
 * código atual válido.
 */
export function TwoFactorSetup({ enabled }: { enabled: boolean }) {
  const [setupData, setSetupData] = useState<Setup | null>(null);
  const [token, setToken] = useState('');
  const [busy, setBusy] = useState(false);

  const startSetup = async () => {
    setBusy(true);
    try {
      const data = await twoFactorApi.setup();
      setSetupData(data);
    } catch {
      toast.error('Não foi possível iniciar o 2FA.');
    } finally {
      setBusy(false);
    }
  };

  const confirm = async () => {
    setBusy(true);
    try {
      await twoFactorApi.confirm(token);
      toast.success('2FA ativado. Próximo login vai pedir o código.');
      setSetupData(null);
      setToken('');
      window.location.reload();
    } catch {
      toast.error('Código inválido. Tente o atual.');
    } finally {
      setBusy(false);
    }
  };

  const disable = async () => {
    setBusy(true);
    try {
      await twoFactorApi.disable(token);
      toast.success('2FA desativado.');
      setToken('');
      window.location.reload();
    } catch {
      toast.error('Código inválido.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-start gap-3">
          {enabled ? (
            <ShieldCheck className="size-5 text-emerald-600" />
          ) : (
            <Shield className="size-5 text-muted-foreground" />
          )}
          <div>
            <h3 className="text-base font-semibold">
              Autenticação em dois fatores (2FA)
            </h3>
            <p className="text-sm text-muted-foreground">
              {enabled
                ? 'Ativada. Você precisa do código do app autenticador no login.'
                : 'Recomendado para contas com permissão administrativa.'}
            </p>
          </div>
        </div>

        {!enabled && !setupData && (
          <Button className="mt-5" onClick={startSetup} disabled={busy}>
            Ativar 2FA
          </Button>
        )}

        {!enabled && setupData && (
          <div className="mt-5 space-y-4">
            <p className="text-sm">
              1. Escaneie o QR no app autenticador (Google Authenticator, Authy,
              1Password…).
            </p>
            <img
              src={setupData.qrCodeDataUrl}
              alt="QR code 2FA"
              className="mx-auto size-48 rounded-md border border-border bg-white p-2"
            />
            <p className="text-xs text-muted-foreground break-all">
              Segredo manual: <code>{setupData.secret}</code>
            </p>
            <p className="text-sm">2. Digite o código atual gerado pelo app:</p>
            <Input
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="000000"
              inputMode="numeric"
              maxLength={6}
              className="font-mono text-center text-lg tracking-widest"
              aria-label="Código 2FA"
            />
            <Button
              className="w-full"
              onClick={confirm}
              disabled={busy || token.length < 6}
            >
              Confirmar e ativar
            </Button>
          </div>
        )}

        {enabled && (
          <div className="mt-5 space-y-3">
            <FormField
              label="Para desativar, informe um código atual:"
              htmlFor="dis-token"
            >
              <Input
                id="dis-token"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="000000"
                inputMode="numeric"
                maxLength={6}
                className="font-mono text-center"
              />
            </FormField>
            <Button
              variant="outline"
              onClick={disable}
              disabled={busy || token.length < 6}
              className="text-destructive"
            >
              <ShieldOff className="size-4" aria-hidden="true" />
              Desativar 2FA
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

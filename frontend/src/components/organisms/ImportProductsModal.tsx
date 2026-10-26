'use client';

import { FileUp } from 'lucide-react';
import { useState } from 'react';

import { Modal } from '@/components/molecules/Modal';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useImportProducts } from '@/hooks/useImportProducts';
import type { ImportProductsResult } from '@/types/admin';

const SAMPLE_CSV = `name,sku,description,price,categorySlug,brand,status,weightGrams,widthCm,heightCm,lengthCm,tags
Produto Exemplo,SKU-EXEMPLO-01,Descrição de exemplo do produto.,189.90,categoria-exemplo-1,Marca Exemplo,ACTIVE,250,28,3,38,basicos|exemplo`;

/**
 * Modal de import CSV de produtos.
 *
 * O CSV é colado como texto ou lido de um arquivo `.csv`. Após a importação,
 * exibe o sumário (criados, atualizados, pulados) e a lista de erros por
 * linha. O modal não fecha sozinho — o admin precisa revisar antes.
 */
export function ImportProductsModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const importMutation = useImportProducts();
  const [csv, setCsv] = useState('');
  const [result, setResult] = useState<ImportProductsResult | null>(null);

  const reset = () => {
    setCsv('');
    setResult(null);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleFile = async (file: File | null) => {
    if (!file) return;
    const text = await file.text();
    setCsv(text);
  };

  const submit = () => {
    importMutation.mutate(csv, { onSuccess: (data) => setResult(data) });
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Importar produtos via CSV"
      className="max-w-2xl"
    >
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Cole o CSV abaixo ou suba um arquivo. SKU existente é{' '}
          <strong>atualizado</strong>; novo é <strong>criado</strong>. Colunas
          obrigatórias: <code>name, sku, description, price, categorySlug</code>
          .
        </p>

        <div className="flex items-center justify-between">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-muted-foreground hover:text-foreground">
            <FileUp className="size-4" aria-hidden="true" />
            Subir arquivo
            <input
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(event) => handleFile(event.target.files?.[0] ?? null)}
            />
          </label>
          <button
            type="button"
            onClick={() => setCsv(SAMPLE_CSV)}
            className="text-xs text-muted-foreground underline-offset-2 hover:underline"
          >
            Usar exemplo
          </button>
        </div>

        <Textarea
          rows={10}
          value={csv}
          onChange={(event) => setCsv(event.target.value)}
          className="font-mono text-xs"
          placeholder={SAMPLE_CSV}
          aria-label="Conteúdo CSV"
        />

        {result && (
          <div className="space-y-2 rounded-lg border border-border bg-muted/30 p-4 text-sm">
            <p>
              <strong>{result.created}</strong> criados ·{' '}
              <strong>{result.updated}</strong> atualizados ·{' '}
              <strong>{result.skipped.length}</strong> pulados
            </p>
            {result.skipped.length > 0 && (
              <ul className="max-h-32 space-y-1 overflow-y-auto text-xs text-muted-foreground">
                {result.skipped.map((skipped) => (
                  <li key={skipped.line}>
                    Linha {skipped.line}: {skipped.reason}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={handleClose}>
            Fechar
          </Button>
          <Button
            type="button"
            onClick={submit}
            disabled={importMutation.isPending || !csv.trim()}
          >
            {importMutation.isPending ? 'Importando…' : 'Importar'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

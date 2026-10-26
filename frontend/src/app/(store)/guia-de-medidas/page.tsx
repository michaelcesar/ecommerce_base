import { Container } from '@/components/atoms/Container';
import { SectionHeader } from '@/components/molecules/SectionHeader';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface SizeRow {
  size: string;
  chest: string;
  waist: string;
  hip: string;
}

const TOPS: SizeRow[] = [
  { size: 'PP', chest: '88–92', waist: '72–76', hip: '88–92' },
  { size: 'P', chest: '92–96', waist: '76–80', hip: '92–96' },
  { size: 'M', chest: '96–100', waist: '80–84', hip: '96–100' },
  { size: 'G', chest: '100–104', waist: '84–88', hip: '100–104' },
  { size: 'GG', chest: '104–108', waist: '88–92', hip: '104–108' },
  { size: 'XGG', chest: '108–114', waist: '92–98', hip: '108–114' },
];

const BOTTOMS: SizeRow[] = [
  { size: '36', chest: '–', waist: '70', hip: '88' },
  { size: '38', chest: '–', waist: '74', hip: '92' },
  { size: '40', chest: '–', waist: '78', hip: '96' },
  { size: '42', chest: '–', waist: '82', hip: '100' },
  { size: '44', chest: '–', waist: '86', hip: '104' },
  { size: '46', chest: '–', waist: '90', hip: '108' },
];

/**
 * Guia de medidas estático em pt-BR.
 *
 * Tabelas para parte de cima e parte de baixo, medidas em centímetros, com
 * dicas curtas sobre como medir corretamente. Em iteração futura, mover para
 * Settings (JSON editável no CMS).
 */
export default function SizeGuidePage() {
  return (
    <Container className="py-16 sm:py-24">
      <SectionHeader
        eyebrow="Antes de comprar"
        title="Guia de medidas"
        description="Modelagem precisa: meça em cm com fita métrica colada, sem apertar. Em dúvida entre dois tamanhos, escolha o maior."
      />

      <div className="mt-12 space-y-12">
        <section>
          <h2 className="text-lg font-semibold mb-4">Parte de cima</h2>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tamanho</TableHead>
                <TableHead>Tórax (cm)</TableHead>
                <TableHead>Cintura (cm)</TableHead>
                <TableHead>Quadril (cm)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {TOPS.map((row) => (
                <TableRow key={row.size}>
                  <TableCell className="font-medium">{row.size}</TableCell>
                  <TableCell>{row.chest}</TableCell>
                  <TableCell>{row.waist}</TableCell>
                  <TableCell>{row.hip}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-4">Parte de baixo</h2>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tamanho</TableHead>
                <TableHead>Cintura (cm)</TableHead>
                <TableHead>Quadril (cm)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {BOTTOMS.map((row) => (
                <TableRow key={row.size}>
                  <TableCell className="font-medium">{row.size}</TableCell>
                  <TableCell>{row.waist}</TableCell>
                  <TableCell>{row.hip}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>

        <section className="rounded-xl border border-border bg-muted/20 p-6">
          <h3 className="text-sm font-semibold mb-3">Como medir</h3>
          <ul className="text-sm leading-relaxed text-muted-foreground space-y-2">
            <li>
              <strong>Tórax:</strong> passe a fita pelas costas e meça na parte
              mais larga do peito.
            </li>
            <li>
              <strong>Cintura:</strong> meça na linha natural da cintura, acima
              do umbigo, sem prender a respiração.
            </li>
            <li>
              <strong>Quadril:</strong> em pé, com os pés juntos, meça na parte
              mais larga do quadril.
            </li>
          </ul>
        </section>
      </div>
    </Container>
  );
}

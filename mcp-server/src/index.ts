import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListResourcesRequestSchema,
  ListToolsRequestSchema,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { readdirSync, readFileSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');

interface ResourceDef {
  name: string;
  description: string;
  path: string;
  mimeType: string;
  isDirectory?: true;
}

const RESOURCES: Record<string, ResourceDef> = {
  'ecommerce://architecture': {
    name: 'Arquitetura',
    description: 'Visão de arquitetura: camadas, módulos, fluxo de dados',
    path: 'docs/ARCHITECTURE.md',
    mimeType: 'text/markdown',
  },
  'ecommerce://schema': {
    name: 'Schema Prisma',
    description: 'Modelo de dados completo: tabelas, relações, enums',
    path: 'backend/prisma/schema.prisma',
    mimeType: 'text/plain',
  },
  'ecommerce://adrs': {
    name: 'ADRs',
    description: 'Architecture Decision Records: decisões e racional',
    path: 'docs/ADRs',
    mimeType: 'text/markdown',
    isDirectory: true,
  },
  'ecommerce://journal': {
    name: 'Project Journal',
    description: 'Log cronológico de decisões e progresso entre sessões',
    path: 'PROJECT_JOURNAL.md',
    mimeType: 'text/markdown',
  },
  'ecommerce://conventions': {
    name: 'Convenções',
    description: 'Padrões de código, API, componentes e nomenclatura',
    path: 'docs/CONVENTIONS.md',
    mimeType: 'text/markdown',
  },
};

function readResource(res: ResourceDef): string {
  const fullPath = join(ROOT, res.path);
  if (res.isDirectory) {
    return readdirSync(fullPath)
      .filter((f) => f.endsWith('.md'))
      .sort()
      .map((f) => readFileSync(join(fullPath, f), 'utf-8'))
      .join('\n\n---\n\n');
  }
  return readFileSync(fullPath, 'utf-8');
}

const server = new Server(
  { name: 'ecommerce-base-context', version: '1.0.0' },
  { capabilities: { resources: {}, tools: {} } },
);

server.setRequestHandler(ListResourcesRequestSchema, async () => ({
  resources: Object.entries(RESOURCES).map(([uri, r]) => ({
    uri,
    name: r.name,
    description: r.description,
    mimeType: r.mimeType,
  })),
}));

server.setRequestHandler(ReadResourceRequestSchema, async (req) => {
  const res = RESOURCES[req.params.uri];
  if (!res) throw new Error(`Resource not found: ${req.params.uri}`);
  return {
    contents: [{ uri: req.params.uri, mimeType: res.mimeType, text: readResource(res) }],
  };
});

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'get_context',
      description:
        'Retorna o contexto relevante do projeto para um tópico. ' +
        'Use antes de grandes refatorações ou decisões arquiteturais.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          topic: {
            type: 'string',
            description:
              'Tópico de interesse: architecture | schema | adrs | journal | ' +
              'conventions | auth | orders | products | frontend | backend',
          },
        },
        required: ['topic'],
      },
    },
    {
      name: 'log_decision',
      description: 'Cria um novo ADR (Architecture Decision Record) em docs/ADRs/.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          title: { type: 'string', description: 'Título curto da decisão' },
          context: { type: 'string', description: 'Contexto que motivou a decisão' },
          decision: { type: 'string', description: 'A decisão tomada e o racional' },
          alternatives: { type: 'string', description: 'Alternativas descartadas e por quê' },
          consequences: { type: 'string', description: 'Impactos positivos, negativos e mitigações' },
        },
        required: ['title', 'context', 'decision', 'consequences'],
      },
    },
    {
      name: 'update_journal',
      description: 'Prepend uma nova entrada datada ao PROJECT_JOURNAL.md.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          entry: {
            type: 'string',
            description: 'Conteúdo markdown da entrada (sem precisar incluir a data — é adicionada automaticamente)',
          },
        },
        required: ['entry'],
      },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (req) => {
  const { name, arguments: args } = req.params;

  if (name === 'get_context') {
    const topic = ((args as { topic: string }).topic ?? '').toLowerCase();
    const uriMap: Record<string, string> = {
      architecture: 'ecommerce://architecture',
      frontend: 'ecommerce://architecture',
      backend: 'ecommerce://architecture',
      schema: 'ecommerce://schema',
      orders: 'ecommerce://schema',
      products: 'ecommerce://schema',
      auth: 'ecommerce://schema',
      adrs: 'ecommerce://adrs',
      journal: 'ecommerce://journal',
      conventions: 'ecommerce://conventions',
    };
    const uri = uriMap[topic] ?? 'ecommerce://conventions';
    const res = RESOURCES[uri];
    return { content: [{ type: 'text', text: readResource(res) }] };
  }

  if (name === 'log_decision') {
    const { title, context, decision, alternatives = '', consequences } = args as {
      title: string;
      context: string;
      decision: string;
      alternatives?: string;
      consequences: string;
    };
    const adrsPath = join(ROOT, 'docs/ADRs');
    const count = readdirSync(adrsPath).filter((f) => /^ADR-\d+/.test(f)).length;
    const num = String(count + 1).padStart(3, '0');
    const slug = title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const filename = `ADR-${num}-${slug}.md`;
    const date = new Date().toISOString().split('T')[0];
    const alternativesSection = alternatives
      ? `\n## Alternativas descartadas\n\n${alternatives}\n`
      : '';
    const content =
      `# ADR-${num}: ${title}\n\n` +
      `**Status:** Accepted  \n**Data:** ${date}\n\n` +
      `## Contexto\n\n${context}\n\n` +
      `## Decisão\n\n${decision}\n` +
      alternativesSection +
      `\n## Consequências\n\n${consequences}\n`;
    writeFileSync(join(adrsPath, filename), content);
    return { content: [{ type: 'text', text: `ADR criado: docs/ADRs/${filename}` }] };
  }

  if (name === 'update_journal') {
    const { entry } = args as { entry: string };
    const journalPath = join(ROOT, 'PROJECT_JOURNAL.md');
    const date = new Date().toISOString().split('T')[0];
    const existing = readFileSync(journalPath, 'utf-8');
    const MARKER = '## Entradas\n\n';
    const idx = existing.indexOf(MARKER);
    const [header, rest] =
      idx >= 0
        ? [existing.slice(0, idx + MARKER.length), existing.slice(idx + MARKER.length)]
        : [existing + '\n' + MARKER, ''];
    writeFileSync(journalPath, `${header}### ${date}\n\n${entry}\n\n${rest}`);
    return { content: [{ type: 'text', text: `Journal atualizado (${date}).` }] };
  }

  throw new Error(`Tool not found: ${name}`);
});

const transport = new StdioServerTransport();
await server.connect(transport);

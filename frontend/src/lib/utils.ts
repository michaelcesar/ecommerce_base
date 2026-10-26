import { AxiosError } from 'axios';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Extrai a mensagem de erro retornada pelo servidor (campo `message` do
 * envelope de erro do NestJS), com fallback para texto genérico.
 *
 * @param error    - Erro capturado (qualquer tipo aceito pelo `catch`).
 * @param fallback - Texto exibido quando a API não retorna mensagem.
 * @returns Mensagem legível para exibir em `toast.error(…)`.
 */
export function apiErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof AxiosError) {
    const message = (error.response?.data as { message?: string | string[] })
      ?.message;
    if (Array.isArray(message)) return message.join(' ');
    if (typeof message === 'string') return message;
  }
  return fallback;
}

/**
 * Combina classes condicionais (clsx) resolvendo conflitos do Tailwind
 * (tailwind-merge). É o utilitário padrão de composição de `className`.
 *
 * @param inputs - Classes, objetos ou arrays de classe condicionais.
 * @returns String de classes final, sem conflitos de utilitários.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Formata um valor numérico como moeda brasileira (BRL).
 *
 * @param value - Valor monetário (ex.: 199.9).
 * @returns Texto formatado (ex.: "R$ 199,90").
 */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

/**
 * Calcula o percentual de desconto entre o preço de venda e o preço cheio.
 *
 * @param price - Preço efetivo (string numérica para casar com o tipo do DTO).
 * @param compareAtPrice - Preço cheio (sem desconto) para comparação.
 * @returns Inteiro 0–99 representando o desconto, ou 0 se não houver.
 */
export function discountPercent(price: string, compareAtPrice: string): number {
  const p = Number(price);
  const c = Number(compareAtPrice);
  if (!c || c <= p) return 0;
  return Math.round(((c - p) / c) * 100);
}

/**
 * Formata um tamanho em bytes em uma unidade legível (B, KB, MB, GB).
 *
 * @param bytes - Tamanho em bytes.
 * @returns Texto formatado (ex.: "1.2 MB").
 */
export function formatBytes(bytes: number): string {
  if (bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const exponent = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1,
  );
  const value = bytes / 1024 ** exponent;
  const decimals =
    value < 10 && exponent > 0 && Math.round(value) !== value ? 1 : 0;
  return `${value.toFixed(decimals)} ${units[exponent]}`;
}

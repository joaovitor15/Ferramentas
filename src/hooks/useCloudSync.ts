import { useCallback, useEffect, useRef } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase, type CalculadoraEstadoRow } from '../lib/supabase';
import type { CalculatorState } from '../types/resources';
import {
  parseEntradaNumerica,
  sanitizarEntradaNumerica,
} from '../utils/calculator';

const TABLE_NAME = 'calculadora_estado';
const DEBOUNCE_MS = 800;

const SELECT_COLUMNS_FULL = [
  'user_id',
  'base_madeira',
  'base_pedra',
  'base_ferro',
  'base_ouro',
  'barco_madeira',
  'barco_pedra',
  'barco_ferro',
  'barco_ouro',
  'alvo_nome',
  'alvo_nivel',
  'alvo_madeira',
  'alvo_pedra',
  'alvo_ferro',
  'alvo_ouro',
  'tropa_nivel',
  'updated_at',
].join(', ');

const SELECT_COLUMNS_LEGACY = [
  'user_id',
  'base_madeira',
  'base_pedra',
  'base_ferro',
  'base_ouro',
  'barco_madeira',
  'barco_pedra',
  'barco_ferro',
  'barco_ouro',
  'alvo_nome',
  'alvo_nivel',
  'alvo_madeira',
  'alvo_pedra',
  'alvo_ferro',
  'alvo_ouro',
  'updated_at',
].join(', ');

function isErroColunaAusente(erro: unknown): boolean {
  if (!erro || typeof erro !== 'object') {
    return false;
  }
  const code = 'code' in erro && typeof erro.code === 'string' ? erro.code : '';
  const message =
    'message' in erro && typeof erro.message === 'string'
      ? erro.message.toLowerCase()
      : '';
  return (
    code === '42703' ||
    code === 'PGRST204' ||
    (message.includes('column') && message.includes('does not exist')) ||
    message.includes('schema cache')
  );
}

function numeroParaInput(valor: unknown, maxDigitos?: number): string {
  if (typeof valor !== 'number' || !Number.isFinite(valor) || valor <= 0) {
    return '';
  }
  return sanitizarEntradaNumerica(String(Math.trunc(valor)), maxDigitos);
}

function linhaParaEstado(
  row: Partial<CalculadoraEstadoRow>,
  fallbackNivelTropa: string = '',
): CalculatorState {
  const temTropaNivel =
    typeof row.tropa_nivel === 'number' && Number.isFinite(row.tropa_nivel);

  return {
    base: {
      madeira: numeroParaInput(row.base_madeira),
      pedra: numeroParaInput(row.base_pedra),
      ferro: numeroParaInput(row.base_ferro),
      ouro: numeroParaInput(row.base_ouro),
    },
    barco: {
      madeira: numeroParaInput(row.barco_madeira),
      pedra: numeroParaInput(row.barco_pedra),
      ferro: numeroParaInput(row.barco_ferro),
      ouro: numeroParaInput(row.barco_ouro),
    },
    alvo: {
      construcao:
        typeof row.alvo_nome === 'string' ? row.alvo_nome.slice(0, 80) : '',
      nivel: numeroParaInput(row.alvo_nivel, 4),
      custos: {
        madeira: numeroParaInput(row.alvo_madeira),
        pedra: numeroParaInput(row.alvo_pedra),
        ferro: numeroParaInput(row.alvo_ferro),
      },
    },
    arsenal: {
      nivelTropa: temTropaNivel
        ? numeroParaInput(row.tropa_nivel, 4)
        : fallbackNivelTropa,
      custoOuro: numeroParaInput(row.alvo_ouro),
    },
  };
}

function estadoParaLinha(
  userId: string,
  estado: CalculatorState,
  incluirTropaNivel: boolean,
): Partial<CalculadoraEstadoRow> & { user_id: string; updated_at: string } {
  const basePayload = {
    user_id: userId,
    base_madeira: parseEntradaNumerica(estado.base.madeira),
    base_pedra: parseEntradaNumerica(estado.base.pedra),
    base_ferro: parseEntradaNumerica(estado.base.ferro),
    base_ouro: parseEntradaNumerica(estado.base.ouro),
    barco_madeira: parseEntradaNumerica(estado.barco.madeira),
    barco_pedra: parseEntradaNumerica(estado.barco.pedra),
    barco_ferro: parseEntradaNumerica(estado.barco.ferro),
    barco_ouro: parseEntradaNumerica(estado.barco.ouro),
    alvo_nome: estado.alvo.construcao.slice(0, 80),
    alvo_nivel: parseEntradaNumerica(estado.alvo.nivel),
    alvo_madeira: parseEntradaNumerica(estado.alvo.custos.madeira),
    alvo_pedra: parseEntradaNumerica(estado.alvo.custos.pedra),
    alvo_ferro: parseEntradaNumerica(estado.alvo.custos.ferro),
    alvo_ouro: parseEntradaNumerica(estado.arsenal.custoOuro),
    updated_at: new Date().toISOString(),
  };

  if (incluirTropaNivel) {
    return {
      ...basePayload,
      tropa_nivel: parseEntradaNumerica(estado.arsenal.nivelTropa),
    };
  }

  return basePayload;
}

function temAlgumValorLocal(estado: CalculatorState): boolean {
  return Boolean(
    estado.base.madeira ||
      estado.base.pedra ||
      estado.base.ferro ||
      estado.base.ouro ||
      estado.barco.madeira ||
      estado.barco.pedra ||
      estado.barco.ferro ||
      estado.barco.ouro ||
      estado.alvo.construcao.trim() ||
      estado.alvo.nivel ||
      estado.alvo.custos.madeira ||
      estado.alvo.custos.pedra ||
      estado.alvo.custos.ferro ||
      estado.arsenal.nivelTropa ||
      estado.arsenal.custoOuro,
  );
}

export function useCloudSync(
  user: User | null,
  estado: CalculatorState,
  onHydrateFromCloud: (estadoNuvem: CalculatorState) => void,
): void {
  const hydratedUserIdRef = useRef<string | null>(null);
  const activeUserIdRef = useRef<string | null>(null);
  const supportsTropaNivelRef = useRef<boolean>(true);
  const skipNextSaveRef = useRef<boolean>(false);
  const pendingOfflineSaveRef = useRef<boolean>(false);
  const pendingInitialLoadRef = useRef<boolean>(false);
  const debounceTimerRef = useRef<number | null>(null);
  const saveSequenceRef = useRef<number>(0);
  const latestEstadoRef = useRef<CalculatorState>(estado);
  const onHydrateRef = useRef(onHydrateFromCloud);

  latestEstadoRef.current = estado;
  onHydrateRef.current = onHydrateFromCloud;

  const userId = user?.id ?? null;
  activeUserIdRef.current = userId;

  const cancelarDebounce = useCallback(() => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
  }, []);

  const salvarNaNuvem = useCallback(
    async (targetUserId: string, snapshot: CalculatorState) => {
      if (!supabase || activeUserIdRef.current !== targetUserId) {
        return;
      }

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        pendingOfflineSaveRef.current = true;
        return;
      }

      const currentSeq = ++saveSequenceRef.current;

      try {
        const payload = estadoParaLinha(
          targetUserId,
          snapshot,
          supportsTropaNivelRef.current,
        );
        let { error } = await supabase
          .from(TABLE_NAME)
          .upsert(payload, { onConflict: 'user_id' });

        if (
          error &&
          supportsTropaNivelRef.current &&
          isErroColunaAusente(error)
        ) {
          supportsTropaNivelRef.current = false;
          const fallbackPayload = estadoParaLinha(targetUserId, snapshot, false);
          const retry = await supabase
            .from(TABLE_NAME)
            .upsert(fallbackPayload, { onConflict: 'user_id' });
          error = retry.error;
        }

        if (
          currentSeq !== saveSequenceRef.current ||
          activeUserIdRef.current !== targetUserId
        ) {
          return;
        }

        pendingOfflineSaveRef.current = Boolean(error);
      } catch {
        if (
          currentSeq === saveSequenceRef.current &&
          activeUserIdRef.current === targetUserId
        ) {
          pendingOfflineSaveRef.current = true;
        }
      }
    },
    [],
  );

  const carregarDaNuvem = useCallback(
    async (targetUserId: string) => {
      if (!supabase || activeUserIdRef.current !== targetUserId) {
        return;
      }

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        hydratedUserIdRef.current = targetUserId;
        pendingInitialLoadRef.current = true;
        return;
      }

      try {
        let query = await supabase
          .from(TABLE_NAME)
          .select(
            supportsTropaNivelRef.current
              ? SELECT_COLUMNS_FULL
              : SELECT_COLUMNS_LEGACY,
          )
          .eq('user_id', targetUserId)
          .maybeSingle<Partial<CalculadoraEstadoRow>>();

        if (
          query.error &&
          supportsTropaNivelRef.current &&
          isErroColunaAusente(query.error)
        ) {
          supportsTropaNivelRef.current = false;
          query = await supabase
            .from(TABLE_NAME)
            .select(SELECT_COLUMNS_LEGACY)
            .eq('user_id', targetUserId)
            .maybeSingle<Partial<CalculadoraEstadoRow>>();
        }

        if (activeUserIdRef.current !== targetUserId) {
          return;
        }

        if (query.error) {
          hydratedUserIdRef.current = targetUserId;
          pendingInitialLoadRef.current = true;
          return;
        }

        pendingInitialLoadRef.current = false;
        hydratedUserIdRef.current = targetUserId;

        if (query.data) {
          skipNextSaveRef.current = true;
          onHydrateRef.current(
            linhaParaEstado(query.data, latestEstadoRef.current.arsenal.nivelTropa),
          );
        } else if (temAlgumValorLocal(latestEstadoRef.current)) {
          await salvarNaNuvem(targetUserId, latestEstadoRef.current);
        }
      } catch {
        if (activeUserIdRef.current === targetUserId) {
          hydratedUserIdRef.current = targetUserId;
          pendingInitialLoadRef.current = true;
        }
      }
    },
    [salvarNaNuvem],
  );

  useEffect(() => {
    cancelarDebounce();

    if (!userId || !supabase) {
      hydratedUserIdRef.current = null;
      skipNextSaveRef.current = false;
      pendingOfflineSaveRef.current = false;
      pendingInitialLoadRef.current = false;
      return;
    }

    if (hydratedUserIdRef.current !== userId) {
      void carregarDaNuvem(userId);
    }

    return () => {
      cancelarDebounce();
    };
  }, [userId, cancelarDebounce, carregarDaNuvem]);

  useEffect(() => {
    if (!userId || !supabase) {
      return;
    }

    if (hydratedUserIdRef.current !== userId) {
      return;
    }

    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      return;
    }

    cancelarDebounce();

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      pendingOfflineSaveRef.current = true;
      return;
    }

    debounceTimerRef.current = window.setTimeout(() => {
      debounceTimerRef.current = null;
      void salvarNaNuvem(userId, latestEstadoRef.current);
    }, DEBOUNCE_MS);

    return () => {
      cancelarDebounce();
    };
  }, [estado, userId, cancelarDebounce, salvarNaNuvem]);

  useEffect(() => {
    if (!userId || !supabase) {
      return;
    }

    const handleOffline = () => {
      cancelarDebounce();
    };

    const handleOnline = () => {
      if (pendingOfflineSaveRef.current) {
        void salvarNaNuvem(userId, latestEstadoRef.current);
      } else if (pendingInitialLoadRef.current) {
        void carregarDaNuvem(userId);
      }
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);

    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, [userId, cancelarDebounce, carregarDaNuvem, salvarNaNuvem]);
}

import type { TrackerCatalogItem } from '../../types/tracker';
import { STATIC_CATEGORIES } from '../../utils/trackerData';

interface TrackerLimitationsPanelProps {
  catalog: TrackerCatalogItem[];
}

export function TrackerLimitationsPanel({
  catalog,
}: TrackerLimitationsPanelProps) {
  const countsByCategory = STATIC_CATEGORIES.map((cat) => ({
    ...cat,
    count: catalog.filter((item) => item.category === cat.key).length,
  }));

  return (
    <div className="space-y-6">
      <section className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-wide text-slate-900">
            Estrutura lida de static_data.json
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Todos os cálculos e nomes exibidos no tracker vêm diretamente do
            arquivo <span className="font-mono text-slate-900">static_data.json</span>{' '}
            sem alterações, estimativas ou correções externas.
          </p>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-xl bg-white">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 text-xs">
                <th className="py-2.5 px-4 font-semibold">Categoria no JSON</th>
                <th className="py-2.5 px-3 font-semibold text-right">Itens</th>
                <th className="py-2.5 px-3 font-semibold">Recursos em build_cost</th>
                <th className="py-2.5 px-3 font-semibold">Requisito por nível</th>
                <th className="py-2.5 px-3 font-semibold">Campos extras no item/nível</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {countsByCategory.map((cat) => (
                <tr key={cat.key}>
                  <td className="py-2.5 px-4">
                    <span className="font-mono font-semibold text-slate-900">
                      {cat.rawKey}
                    </span>{' '}
                    <span className="text-slate-500">({cat.labelPt})</span>
                  </td>
                  <td className="py-2.5 px-3 font-mono tabular-nums text-right font-semibold text-slate-900">
                    {cat.count}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-xs text-slate-700">
                    {cat.key === 'buildings' ? 'wood, stone, iron' : 'gold'}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-xs text-slate-700">
                    {cat.key === 'buildings' || cat.key === 'heroes'
                      ? 'required_hq'
                      : 'required_armory'}
                  </td>
                  <td className="py-2.5 px-3 text-xs text-slate-600">
                    {cat.key === 'buildings' &&
                      'Headquarters (_id 1000001) possui unlocks por nível'}
                    {cat.key === 'heroes' &&
                      'upgrade_building (1000007); Sgt. Brick também tem campo id'}
                    {(cat.key === 'troops' ||
                      cat.key === 'gunboat_abilities' ||
                      cat.key === 'mines') &&
                      'upgrade_building (1000007)'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-4">
        <h2 className="font-display text-2xl font-bold tracking-wide text-slate-900">
          Regras aplicadas e limitações do arquivo
        </h2>

        <ul className="space-y-3 text-sm text-slate-700 leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-slate-900">
              Tempo em segundos (<span className="font-mono">build_time</span>):
            </strong>{' '}
            cada valor de <span className="font-mono">build_time</span> representa segundos e é somado de forma sequencial (não há filas simultâneas nem controle de estoque atual de recursos).
          </li>
          <li>
            <strong className="text-slate-900">
              Unidades desbloqueadas pelo QG (<span className="font-mono">unlocks</span>):
            </strong>{' '}
            conforme o nível do Quartel-General aumenta, novas unidades liberadas em <span className="font-mono">Headquarters.levels[].unlocks</span> entram automaticamente na tabela no nível inicial para melhoria. Para <span className="font-mono">mines</span>, há uma única trilha de melhoria compartilhada no Armory e a quantidade de minas aparece como referência.
          </li>
          <li>
            <strong className="text-slate-900">
              Regra combinada de QG (<span className="font-mono">required_hq</span>) e Arsenal (<span className="font-mono">required_armory</span>):
            </strong>{' '}
            o QG define o teto máximo disponível de cada item (incluindo o Armory máximo permitido naquele QG). Para Tropas, Canhoneira e Minas, o nível atual do Armory libera os upgrades cujo <span className="font-mono">required_armory</span> é atendido e destaca em <strong className="text-rose-700">vermelho</strong> os níveis restantes dentro do teto do QG que ainda dependem de subir o Armory. Heróis seguem exclusivamente <span className="font-mono">required_hq</span>.
          </li>
          <li>
            <strong className="text-slate-900">
              Desbloqueio por QG ausente para Tropas e Canhoneira no arquivo:
            </strong>{' '}
            <span className="font-mono">static_data.json</span> registra desbloqueios por QG para construções e minas (via <span className="font-mono">Headquarters.levels[].unlocks</span>) e para heróis (via <span className="font-mono">required_hq</span>), mas não traz <span className="font-mono">required_hq</span> nem <span className="font-mono">unlocks</span> para <span className="font-mono">troops</span> e <span className="font-mono">gunboat_abilities</span> (cujo nível 1 aparece com <span className="font-mono">required_armory: 0</span>, exceto <span className="font-mono">Rocket Choppa</span> com <span className="font-mono">required_armory: 1</span>). O tracker não inventa o QG de desbloqueio desses itens e aplica apenas os requisitos de <span className="font-mono">required_armory</span> existentes no arquivo.
          </li>
          <li>
            <strong className="text-slate-900">
              Atributos de combate, produção e habilidades de heróis ausentes:
            </strong>{' '}
            não existem no <span className="font-mono">static_data.json</span> dados de vida (HP), dano (DPS), capacidade de armazenamento/barcos, produção por hora, XP por melhoria, custo em fichas de herói ou habilidades individuais de heróis.
          </li>
          <li>
            <strong className="text-slate-900">
              Valores incomuns preservados exatamente como no arquivo:
            </strong>{' '}
            registros como <span className="font-mono">build_time: 3</span> em níveis iniciais de construções, <span className="font-mono">gold: 6408000</span> em <span className="font-mono">Pvt. Bullit</span> nível 6, <span className="font-mono">required_armory: 1</span> em <span className="font-mono">Rocket Choppa</span> nível 1 e <span className="font-mono">build_cost: 0</span> em <span className="font-mono">Sawmill</span> nível 1 são preservados intactos sem correções manuais.
          </li>
        </ul>
      </section>
    </div>
  );
}

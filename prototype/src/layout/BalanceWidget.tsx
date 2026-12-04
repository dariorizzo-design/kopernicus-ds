import { Palmtree, Timer } from 'lucide-react';
import { Widget } from '@ds/components/Widget/Widget';
import { BALANCES, TODAY, balanceLeft } from '../data/mock';

const CURRENT_YEAR = Number(TODAY.slice(0, 4));

/**
 * Widget del saldo di ROL (in ore) o ferie (in giorni) di un anno: cifra cumulata a fine anno (a oggi per l'anno corrente)
 * e, sotto il titolo, quanto è maturato nell'anno. Per un anno passato il titolo porta l'anno tra parentesi.
 */
export function BalanceWidget({ kind, year = CURRENT_YEAR }: { kind: 'rol' | 'ferie'; year?: number }) {
  const rol = kind === 'rol';
  const balance = BALANCES[year][kind];
  const unit = rol ? 'h' : 'gg';
  const name = rol ? 'ROL residui' : 'Ferie residue';
  return (
    <Widget
      tone={rol ? 'purple' : 'pink'}
      icon={rol ? Timer : Palmtree}
      value={balanceLeft(balance)}
      unit={unit}
      title={year === CURRENT_YEAR ? name : `${name} (${year})`}
      description={`${balance.accrued} ${unit} maturati nel ${year}`}
    />
  );
}

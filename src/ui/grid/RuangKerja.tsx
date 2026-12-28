import { useEffect } from 'react';
import '../gaya/grid.css';
import { BilahBantu, BilahRumus, BilahStatus, Pita, TabLembar } from './Bilah';
import { DialogGrid } from './DialogGrid';
import { Grid, type Sorot } from './Grid';
import { useKendali, useSentuh } from './kait';
import type { KendaliGrid } from './kendali';
import { SEMUA_ALAT, type IdAlat } from './perintah';

export { KendaliGrid } from './kendali';
export type { Sorot };
/** Lembar kerja lengkap: pita, bilah rumus, grid, status, tab, bilah bantu HP. Isi ruang yang diberi induknya. */
export function RuangKerja({ kendali, alat = SEMUA_ALAT, sorot, label, tanpaPita }: { kendali: KendaliGrid; alat?: IdAlat[]; sorot?: Sorot[] | undefined; label?: string; tanpaPita?: boolean }) {
  const c = useKendali(kendali), sentuh = useSentuh(), lembar = alat.includes('lembar') && !c.bacaSaja;
  useEffect(() => { const e = document.documentElement; if (sentuh && c.sunting) e.dataset.ketik = ''; else delete e.dataset.ketik; return () => { delete e.dataset.ketik; }; }, [sentuh, c.sunting !== null]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="ruang-kerja">
      {!c.bacaSaja && !tanpaPita && <Pita c={c} alat={alat} />}
      <BilahRumus c={c} />
      <Grid kendali={c} {...(sorot ? { sorot } : {})} {...(label ? { label } : {})} />
      <div className="kaki-grid">{(lembar || c.sesi.mesin.lembar.length > 1) && <TabLembar c={c} bisaUbah={lembar} />}<BilahStatus c={c} /></div>
      {sentuh && <BilahBantu c={c} />}
      <DialogGrid c={c} />
    </div>
  );
}

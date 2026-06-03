import { useState, useMemo } from 'react'
import { fmt } from './lib.jsx'

const pct = (el) => ((el.value - el.min) / (el.max - el.min)) * 100

export default function Calculator() {
  const [sell, setSell] = useState(6500)
  const [cost, setCost] = useState(3000)
  const [clients, setClients] = useState(5)

  const r = useMemo(() => {
    const per = Math.max(sell - cost, 0)
    const month = per * clients
    const year = month * 12
    const margin = sell > 0 ? (per / sell) * 100 : 0
    const costPct = sell > 0 ? Math.min((cost / sell) * 100, 100) : 100
    return { per, month, year, margin, costPct, bad: cost >= sell }
  }, [sell, cost, clients])

  const sellP = ((sell - 4000) / (12000 - 4000)) * 100
  const costP = ((cost - 1500) / (6000 - 1500)) * 100
  const cliP = ((clients - 1) / (50 - 1)) * 100

  return (
    <div className="calc">
      {/* INPUTS */}
      <div className="calc-in">
        <div className="cfield">
          <div className="top">
            <label htmlFor="c-sell">ราคาขายลูกค้า / แบรนด์ / เดือน</label>
            <span className="val tnum">{fmt(sell)}<span className="u">฿</span></span>
          </div>
          <input id="c-sell" className="r-sell" type="range" min="4000" max="12000" step="100"
            value={sell} style={{ '--p': sellP + '%' }}
            aria-label="ราคาขายลูกค้าต่อแบรนด์ต่อเดือน (บาท)" aria-valuetext={fmt(sell) + ' บาท'}
            onChange={(e) => setSell(+e.target.value)} />
          <div className="cf-range"><span>฿4,000</span><span>฿12,000</span></div>
        </div>
        <div className="cfield">
          <div className="top">
            <label htmlFor="c-cost">ราคาส่งที่จ่าย publio / แบรนด์ / เดือน</label>
            <span className="val tnum">{fmt(cost)}<span className="u">฿</span></span>
          </div>
          <input id="c-cost" className="r-cost" type="range" min="1500" max="6000" step="100"
            value={cost} style={{ '--p': costP + '%' }}
            aria-label="ราคาส่งที่จ่าย publio ต่อแบรนด์ต่อเดือน (บาท)" aria-valuetext={fmt(cost) + ' บาท'}
            onChange={(e) => setCost(+e.target.value)} />
          <div className="cf-range"><span>฿1,500</span><span>฿6,000</span></div>
          <div className="cf-hint">* ราคาตัวอย่าง — ปรับตามดีลจริงตอนนัดคุย</div>
        </div>
        <div className="cfield">
          <div className="top">
            <label htmlFor="c-cli">จำนวนลูกค้า (แบรนด์)</label>
            <span className="val tnum">{clients}<span className="u">แบรนด์</span></span>
          </div>
          <input id="c-cli" className="r-cli" type="range" min="1" max="50" step="1"
            value={clients} style={{ '--p': cliP + '%' }}
            aria-label="จำนวนลูกค้า (แบรนด์)" aria-valuetext={clients + ' แบรนด์'}
            onChange={(e) => setClients(+e.target.value)} />
          <div className="cf-range"><span>1</span><span>50 แบรนด์</span></div>
          <div className="presets">
            {[5, 10, 20].map((n) => (
              <button key={n} type="button" className={clients === n ? 'active' : ''}
                aria-label={'ตั้งจำนวนลูกค้าเป็น ' + n} onClick={() => setClients(n)}>{n} ลูกค้า</button>
            ))}
          </div>
        </div>
        {r.bad && (
          <div className="calc-warn" role="alert">⚠ ราคาขายต้องสูงกว่าราคาส่ง — ลองปรับตัวเลขใหม่</div>
        )}
      </div>

      {/* OUTPUTS */}
      <div className="calc-out" aria-live="polite">
        <div className="out-hero">
          <div className="l">กำไรรวมของคุณ / เดือน</div>
          <div className="big tnum"><span className="c">฿</span>{fmt(r.month)}</div>
        </div>
        <div className="out-row">
          <div className="obox">
            <div className="l">กำไร / แบรนด์ / เดือน</div>
            <div className="n mint tnum">฿{fmt(r.per)}</div>
          </div>
          <div className="obox">
            <div className="l">มาร์จิน</div>
            <div className="n tnum">{r.margin.toFixed(1)}%</div>
          </div>
        </div>
        <div className="obox">
          <div className="l">กำไรรวม / ปี</div>
          <div className="n mint tnum">฿{fmt(r.year)}</div>
        </div>
        <div className="split">
          <div className="lab"><span className="c">ต้นทุน (ราคาส่ง)</span><span className="p">กำไรของคุณ</span></div>
          <div className="split-bar">
            <div className="sc" style={{ width: r.costPct + '%' }} />
            <div className="sp" style={{ width: (100 - r.costPct) + '%' }} />
          </div>
        </div>
      </div>
    </div>
  )
}

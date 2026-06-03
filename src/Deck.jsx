import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { asset, Icon, Stat, fmt, stagger, rise, riseSm } from './lib.jsx'
import Calculator from './Calculator.jsx'
import { Safari } from '@/registry/magicui/safari'
import { FlickeringGrid } from '@/registry/magicui/flickering-grid'

/* ---------- reusable bits ---------- */
const M = motion.div
const Item = ({ children, v = rise, className, style }) => (
  <motion.div variants={v} className={className} style={style}>{children}</motion.div>
)

function FloatImg({ src, alt, style, float = true }) {
  const reduce = useReducedMotion()
  return (
    <motion.img
      src={src} alt={alt} className="mascot" style={style}
      animate={reduce || !float ? {} : { y: [0, -16, 0] }}
      transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
    />
  )
}

function SpeedDial({ active }) {
  const reduce = useReducedMotion()
  const R = 112
  const C = 2 * Math.PI * R
  const [n, setN] = useState(reduce ? 0 : 60)
  const [done, setDone] = useState(reduce)
  const [off, setOff] = useState(reduce ? C : 0) // ring drain via CSS transition (no SVG layer promotion)
  useEffect(() => {
    if (!active) return
    if (reduce) { setN(0); setDone(true); setOff(C); return }
    setN(60); setDone(false); setOff(0)
    const raf0 = requestAnimationFrame(() => setOff(C)) // trigger CSS drain after mount
    const start = performance.now(), dur = 2400
    let raf
    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1)
      const e = 1 - Math.pow(1 - p, 3)
      setN(Math.round(60 - 60 * e))
      if (p < 1) raf = requestAnimationFrame(tick)
      else setDone(true)
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); cancelAnimationFrame(raf0) }
  }, [active, reduce, C])

  return (
    <div className="speed-card">
      <span className="speed-badge">≈ 30× เร็วขึ้น</span>

      <div className="brief-flow">
        <span className="bf-pill">บรีฟ</span>
        <span className="bf-arrow"><Icon name="arrow" /></span>
        <span className={'bf-pill' + (done ? ' on' : '')}>ดราฟต์</span>
      </div>

      <div className="ring-wrap">
        <svg viewBox="0 0 260 260" className="cd-ring" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="ringg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#6366FF" /><stop offset="1" stopColor="#00B4FF" />
            </linearGradient>
          </defs>
          <circle cx="130" cy="130" r={R} fill="none" stroke="#EDEBFF" strokeWidth="14" />
          <circle
            cx="130" cy="130" r={R} fill="none" stroke="url(#ringg)" strokeWidth="14" strokeLinecap="round"
            transform="rotate(-90 130 130)"
            style={{
              strokeDasharray: C,
              strokeDashoffset: off,
              transition: reduce ? 'none' : 'stroke-dashoffset 2.4s cubic-bezier(.22,1,.36,1)',
            }}
          />
        </svg>
        <div className="ring-center">
          <AnimatePresence mode="wait">
            {done ? (
              <motion.div key="done" className="ring-done"
                initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 18 }}>
                <span className="ring-check"><Icon name="check" /></span>
                <span className="ring-done-l">เสร็จใน 60 วิ</span>
              </motion.div>
            ) : (
              <motion.div key="num" className="ring-num tnum" exit={{ opacity: 0 }}>
                {n}<span className="ring-unit">วินาที</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {done && (
          <motion.div className="draft-pop"
            initial={{ opacity: 0, y: 16, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 240, damping: 20 }}>
            <div className="dp-thumb" />
            <div className="dp-meta"><b>ดราฟต์พร้อมรีวิว</b><span>ภาพ + แคปชั่นไทย ตาม Brand DNA</span></div>
            <span className="dp-check"><Icon name="check" /></span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="speed-cmp">
        <span className="old"><s>~30 นาที</s> วิธีเดิม</span>
        <Icon name="arrow" />
        <span className="new">~60 วินาที · publio</span>
      </div>
    </div>
  )
}

function WhiteLabelViz() {
  return (
    <motion.div className="wl-stack" variants={stagger} initial="hidden" animate="show">
      {/* layer 1 — behind the curtain: publio */}
      <motion.div className="wl-behind" variants={riseSm}>
        <span className="wl-eng"><img src={asset('brand/logo-mark.png')} alt="" /> publio ผลิตเบื้องหลัง</span>
        <span className="wl-note">ภาพ + แคปชั่นไทย</span>
      </motion.div>

      {/* the curtain — what clients never see */}
      <motion.div className="wl-curtain" variants={riseSm}>
        <span className="wl-eye"><Icon name="eyeOff" /> ลูกค้าไม่เห็นเบื้องหลังนี้</span>
      </motion.div>

      {/* layer 2 — what clients see: your brand, isolated per client */}
      <motion.div className="wl-front-label" variants={riseSm}>ที่ลูกค้าเห็น — ออกในชื่อแบรนด์คุณ</motion.div>
      <motion.div className="wl-clients" variants={riseSm}>
        <div className="wl-cli">
          <div className="wl-av" style={{ background: 'var(--indigo)' }}>A</div>
          <h4>ลูกค้า A</h4>
          <span className="wl-by">powered by แบรนด์คุณ</span>
        </div>
        <div className="wl-wall"><span className="wl-lock"><Icon name="lock" /></span></div>
        <div className="wl-cli">
          <div className="wl-av" style={{ background: 'var(--cyan)' }}>B</div>
          <h4>ลูกค้า B</h4>
          <span className="wl-by">powered by แบรนด์คุณ</span>
        </div>
      </motion.div>
      <motion.div className="wl-isolate" variants={riseSm}><Icon name="lock" /> Brand DNA แยกขาด · ข้อมูลไม่ข้ามแบรนด์</motion.div>
    </motion.div>
  )
}

/* ---------- slides (each = function(active) => JSX) ---------- */
const SLIDES = [
  // 0 — COVER
  { bg: 'cover', fx: 'grid', render: () => (
    <div className="two">
      <M variants={stagger} initial="hidden" animate="show">
        <Item><span className="eyebrow"><Icon name="sparkle" /> White-label fulfillment สำหรับเอเจนซี</span></Item>
        <Item><img src={asset('brand/logo-horizontal-dark.png')} alt="publio" style={{ height: 54, marginBottom: 26 }} /></Item>
        <Item><h1>คอนเทนต์ไทยครบวงจร<br />ที่ออกใน<span style={{ color: 'var(--cyan)' }}>ชื่อแบรนด์คุณ</span></h1></Item>
        <Item v={riseSm}><p className="lead" style={{ marginTop: 22 }}>publio คือโรงงานผลิตเบื้องหลัง — รับบรีฟ ผลิตภาพและแคปชั่นไทย ส่งให้คุณอนุมัติ แล้วออกในชื่อเอเจนซีของคุณ</p></Item>
      </M>
      <M initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} style={{ display: 'grid', placeItems: 'center' }}>
        <FloatImg src={asset('brand/mascot.png')} alt="publio mascot" style={{ width: 'min(380px,80%)' }} />
      </M>
    </div>
  )},

  // 1 — PAIN
  { bg: 'ink', render: (active) => (
    <div className="two">
      <M variants={stagger} initial="hidden" animate="show">
        <Item><span className="pain-tag"><Icon name="alert" /> ปัญหาที่เอเจนซีเจอ</span></Item>
        <Item><h2>การคุมโปรดักชันเอง<br />กินทั้งเวลาและกำไร</h2></Item>
        <Item v={riseSm}><ul className="bullets" style={{ marginTop: 22 }}>
          <li><span className="mk x"><Icon name="x" /></span>จ้าง/คุมฟรีแลนซ์เอง = คุณภาพแกว่งในแต่ละชิ้น</li>
          <li><span className="mk x"><Icon name="x" /></span>บรีฟคลุมเครือ ทำให้งานวนกลับมาแก้ไม่จบ</li>
          <li><span className="mk x"><Icon name="x" /></span>เวลาหมดไปกับการตามงาน แทนที่จะไปหาลูกค้าเพิ่ม</li>
        </ul></Item>
      </M>
      <M variants={stagger} initial="hidden" animate="show">
        <Item><div className="stat-row" style={{ flexDirection: 'column' }}>
          <Stat value={108} prefix="~" unit="฿/ชม." color="coral" active={active} label="รายได้จริงต่อชั่วโมงของฟรีแลนซ์" />
          <Stat value={95} suffix="/100" color="coral" active={active} label="Pain #1 — แก้งานไม่จบ" />
          <Stat value={88} suffix="/100" color="coral" active={active} label="บรีฟคลุมเครือ จนงานวนแก้" />
        </div></Item>
        <Item v={riseSm}><p className="credit">ข้อมูล: วิจัยฟรีแลนซ์ดูแลเพจไทย 120 คน</p></Item>
      </M>
    </div>
  )},

  // 2 — MARKET
  { bg: 'sheet', render: (active) => (
    <div className="two">
      <M variants={stagger} initial="hidden" animate="show">
        <Item><span className="eyebrow"><Icon name="check" /> ตลาดพิสูจน์แล้ว</span></Item>
        <Item><h2>ดีมานด์มีอยู่จริง<br />และจ่ายอยู่แล้วทุกเดือน</h2></Item>
        <Item>
          <div className="stat" style={{ marginTop: 22 }}>
            <span className="n indigo tnum" style={{ fontSize: 'clamp(3rem,9vw,5.5rem)' }}>฿<Stat value={6500} active={active} color="indigo" /></span>
          </div>
        </Item>
        <Item v={riseSm}><span className="pain-tag" style={{ color: 'var(--indigo)', background: 'var(--indigo-soft)', borderColor: 'rgba(99,102,255,.3)' }}>ราคาแพ็กเกจดูแลเพจ M / เดือน · ช่วง 5,500–7,500 ฿</span></Item>
        <Item v={riseSm}><p className="lead" style={{ marginTop: 14 }}>คำถามไม่ใช่ “มีตลาดไหม” — แต่คือ <b>“ใครส่งงานให้นิ่งและทำกำไรได้”</b></p></Item>
      </M>
      <M initial="hidden" animate="show" variants={stagger}>
        <div className="chart">
          {[
            { h: 28, c: 'linear-gradient(180deg,#A9ABFF,var(--indigo))', v: '450฿', l: 'ภาพเดี่ยว /โพสต์' },
            { h: 55, c: 'linear-gradient(180deg,#5CD3FF,var(--cyan))', v: '1,800฿', l: 'อัลบั้ม /ชุด' },
            { h: 100, c: 'linear-gradient(180deg,#6366FF,#4042C9)', v: '6,500฿', l: 'แพ็กเกจ M /เดือน' },
          ].map((b, i) => (
            <div className="bar" key={i}>
              <motion.div className="col" style={{ background: b.c }}
                initial={{ height: 0 }} animate={active ? { height: b.h + '%' } : {}}
                transition={{ duration: 0.9, delay: 0.2 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}>
                <motion.span className="v tnum" initial={{ opacity: 0 }} animate={active ? { opacity: 1 } : {}} transition={{ delay: 0.9 + i * 0.12 }}>{b.v}</motion.span>
              </motion.div>
              <span className="lbl">{b.l}</span>
            </div>
          ))}
        </div>
      </M>
    </div>
  )},

  // 3 — HOW IT WORKS
  { bg: 'soft', render: () => (
    <div>
      <M variants={stagger} initial="hidden" animate="show" style={{ textAlign: 'center', marginBottom: 44 }}>
        <Item><span className="eyebrow"><Icon name="send" /> publio ทำอะไรให้</span></Item>
        <Item><h2>ส่งบรีฟมาที่เรา จบในที่เดียว — ออกในชื่อคุณ</h2></Item>
      </M>
      <M className="flow" variants={stagger} initial="hidden" animate="show">
        {[
          { n: 1, bg: 'var(--indigo)', t: 'คุณขาย & ดูแลลูกค้า', p: 'คุณหาลูกค้าปลายทาง ปิดดีล และเป็นเจ้าของความสัมพันธ์ทั้งหมด' },
          { n: 2, bg: 'var(--cyan)', t: 'เราผลิตให้', p: 'ส่งบรีฟมา เราทำภาพและแคปชั่นไทยตาม Brand DNA ของลูกค้าคุณ' },
          { n: 3, bg: 'var(--mint)', t: 'คุณอนุมัติ & ส่งต่อ', p: 'รีวิวทุกชิ้นก่อน แล้วส่งต่อลูกค้าในชื่อแบรนด์คุณได้เลย' },
        ].map((s) => (
          <Item key={s.n}><div className="step">
            <div className="num" style={{ background: s.bg }}>{s.n}</div>
            <h3>{s.t}</h3><p>{s.p}</p>
          </div></Item>
        ))}
      </M>
    </div>
  )},

  // 4 — QUALITY
  { bg: 'ink', render: () => (
    <div className="two">
      <M variants={stagger} initial="hidden" animate="show">
        <Item><span className="pain-tag"><Icon name="alert" /> Pain: คุณภาพแกว่ง · กลัว “AI มั่ว”</span></Item>
        <Item><h2>นิ่งทุกชิ้น<br />เพราะไม่ใช่ AI มั่ว</h2></Item>
        <Item v={riseSm}><ul className="bullets" style={{ marginTop: 20 }}>
          <li><span className="mk ok"><Icon name="dna" /></span><span><b>Brand DNA ต่อแบรนด์</b> — เรียนเสียงพูด คำต้องห้าม อัตลักษณ์ภาพ ไม่ปนกัน</span></li>
          <li><span className="mk ok"><Icon name="camera" /></span><span><b>ใช้รูปสินค้าจริง</b> — ทำงานจากภาพจริงของลูกค้า (image-to-image)</span></li>
          <li><span className="mk ok"><Icon name="shield" /></span><span><b>ประตูอนุมัติ</b> — คุณรีวิวทุกชิ้นก่อนถึงมือลูกค้า</span></li>
        </ul></Item>
      </M>
      <div className="ba-safari">
        <img src={asset('brand/mascot-takenotes.png')} alt="" className="peek" style={{ width: 118, right: -6, top: -56, zIndex: 20 }} />
        {/* before (generic) — behind */}
        <motion.div className="frame frame-back"
          initial={{ opacity: 0, y: 26, rotate: -8 }} animate={{ opacity: 1, y: 0, rotate: -5 }}
          transition={{ duration: 0.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}>
          <span className="frame-tag tag-bad">ทั่วไป</span>
          <Safari url="generic-template.com" mode="simple" imageSrc={asset('brand/shot-generic.svg')}
            style={{ filter: 'drop-shadow(0 18px 40px rgba(0,0,0,.5)) saturate(.9)' }} />
        </motion.div>
        {/* after (on-brand) — front */}
        <motion.div className="frame frame-front"
          initial={{ opacity: 0, y: 44, rotate: 7 }} animate={{ opacity: 1, y: 0, rotate: 3 }}
          transition={{ duration: 0.6, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}>
          <span className="frame-tag tag-good">ออนแบรนด์</span>
          <Safari url="yourbrand.com" imageSrc={asset('brand/shot-onbrand.svg')}
            style={{ filter: 'drop-shadow(0 26px 56px rgba(99,102,255,.55))' }} />
        </motion.div>
      </div>
    </div>
  )},

  // 5 — SPEED
  { bg: 'sheet', render: (active) => (
    <div className="two">
      <M variants={stagger} initial="hidden" animate="show">
        <Item><span className="pain-tag"><Icon name="alert" /> Pain: งานช้า · วนแก้ไม่จบ</span></Item>
        <Item><h2>บรีฟ → ดราฟต์<br />ใน 60 วินาที</h2></Item>
        <Item v={riseSm}><p className="lead" style={{ margin: '18px 0 20px' }}>ฟอร์มบรีฟมาตรฐานตัดวงจรงานวนแก้ตั้งแต่ต้นทาง ได้ดราฟต์พร้อมรีวิวเร็วขึ้นมาก เทียบกับการไปกลับแบบเดิมที่กินเวลาเป็นสิบนาทีต่อชิ้น</p></Item>
        <Item v={riseSm}><ul className="bullets">
          <li><span className="mk ok"><Icon name="check" /></span>คืนเวลา 5+ ชม. / สัปดาห์</li>
          <li><span className="mk ok"><Icon name="check" /></span>บรีฟครั้งเดียว จบ</li>
        </ul></Item>
      </M>
      <M initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, delay: 0.15 }}>
        <SpeedDial active={active} />
      </M>
    </div>
  )},

  // 6 — SCALE
  { bg: 'soft', render: () => (
    <div className="two">
      <M variants={stagger} initial="hidden" animate="show">
        <Item><FloatImg src={asset('brand/mascot-sleep.png')} alt="" style={{ width: 150, marginBottom: 12 }} /></Item>
        <Item><span className="pain-tag"><Icon name="alert" /> Pain: รับลูกค้าเพิ่ม = ต้องจ้างคนเพิ่ม</span></Item>
        <Item><h2>รับเพิ่มได้<br />โดยไม่ต้องจ้างดีไซเนอร์เพิ่ม</h2></Item>
        <Item v={riseSm}><p className="lead" style={{ marginTop: 16 }}>ทุกแบรนด์อยู่ในที่เดียว แต่ละแบรนด์มี DNA สินค้า เทมเพลต และชุดสีของตัวเอง แยกขาดจากกัน คุณโตได้โดยไม่ต้องเพิ่มหัวคน</p></Item>
      </M>
      <M className="bcards" variants={stagger} initial="hidden" animate="show">
        {[
          { c: 'bc1', n: 'ร้านกาแฟ A', m: '12 โพสต์ · FB / IG' },
          { c: 'bc2', n: 'คลินิก B', m: '15 โพสต์ · IG / LINE' },
          { c: 'bc3', n: 'ร้านอาหาร C', m: '12 โพสต์ · FB' },
          { c: 'bc4', n: 'ช็อปออนไลน์ D', m: '20 โพสต์ · IG' },
        ].map((b) => (
          <Item key={b.n} v={riseSm}><div className={'bcard ' + b.c}><span className="ring" /><span className="dna">Brand DNA</span><h4>{b.n}</h4><span className="meta">{b.m}</span></div></Item>
        ))}
        <Item v={riseSm} style={{ gridColumn: '1 / -1' }}><div className="bcard bc-add">+ เพิ่มแบรนด์ได้ไม่จำกัด</div></Item>
      </M>
    </div>
  )},

  // 7 — WHITE LABEL
  { bg: 'ink', render: () => (
    <div className="two">
      <M variants={stagger} initial="hidden" animate="show">
        <Item><span className="pain-tag"><Icon name="alert" /> Pain: งานไม่เป็นแบรนด์ตัวเอง · ข้อมูลปนกัน</span></Item>
        <Item><h2>งานออกในชื่อคุณ<br />ลูกค้าไม่เห็นเรา</h2></Item>
        <Item v={riseSm}><ul className="bullets" style={{ marginTop: 20 }}>
          <li><span className="mk ok"><Icon name="check" /></span><span>ห่อเป็น <b>“powered by เอเจนซีคุณ”</b> ได้เต็มตัว เราอยู่เบื้องหลังเสมอ</span></li>
          <li><span className="mk ok"><Icon name="lock" /></span><span>Brand DNA แต่ละลูกค้า <b>แยกขาดจากกัน</b> ข้อมูลไม่ปนข้ามแบรนด์</span></li>
        </ul></Item>
      </M>
      <WhiteLabelViz />
    </div>
  )},

  // 8 — CALCULATOR
  { bg: 'cover', render: () => (
    <div>
      <M variants={stagger} initial="hidden" animate="show" style={{ textAlign: 'center', marginBottom: 24 }}>
        <Item><span className="eyebrow"><Icon name="sparkle" /> ลองคิดมาร์จิน</span></Item>
        <Item><h2>กำไรของคุณ ทบทุกลูกค้า</h2></Item>
        <Item v={riseSm}><p className="lead" style={{ margin: '12px auto 0', fontSize: 'clamp(1rem,1.9vw,1.2rem)' }}>เลื่อนสไลเดอร์ดูมาร์จินของเอเจนซีคุณแบบสด ๆ</p></Item>
      </M>
      <M initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: 0.15 }}>
        <Calculator />
      </M>
    </div>
  )},

  // 9 — CLOSING (pixel "publio" is the hero; content anchored at the bottom)
  { bg: 'cover', fx: 'publio', render: () => (
    <div className="closing">
      <FloatImg src={asset('brand/mascot.png')} alt="publio mascot" style={{ width: 'min(150px,34vw)', marginBottom: 8 }} />
      <M variants={stagger} initial="hidden" animate="show" style={{ textAlign: 'center', maxWidth: 820 }}>
        <Item><h2 style={{ fontSize: 'clamp(1.5rem,3.6vw,2.5rem)' }}>เครื่องยนต์เบื้องหลังที่ทำให้คุณส่งงานได้ <span style={{ color: 'var(--cyan)' }}>นิ่ง เร็ว และมีกำไร</span></h2></Item>
        <Item v={riseSm}><div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', marginTop: 18 }}>
          {['นิ่ง — Brand DNA + อนุมัติทุกชิ้น', 'เร็ว — บรีฟ→ดราฟต์ 60 วิ', 'สเกล — multi-brand ไม่จำกัด'].map((t) => (
            <span key={t} className="softline" style={{ marginTop: 0 }}><Icon name="check" style={{ color: 'var(--mint)' }} /> {t}</span>
          ))}
        </div></Item>
        <Item v={riseSm}><div className="softline" style={{ marginTop: 14 }}>เริ่มจาก <b>ส่งงานทดลองจริง 1 แบรนด์</b> — แล้วค่อยขยาย</div></Item>
      </M>
    </div>
  )},
]

const BG_BASE = { cover: '#0F0F2D', ink: '#0F0F2D', sheet: '#F5F6FA', soft: '#EDEBFF' }
const onInk = (bg) => bg === 'ink' || bg === 'cover'

export default function Deck() {
  const [[index, dir], setState] = useState([0, 0])
  const reduce = useReducedMotion()
  const lock = useRef(false)
  const touchY = useRef(null)
  const last = SLIDES.length - 1

  const go = useCallback((n, d) => {
    setState(([cur]) => {
      const next = Math.max(0, Math.min(last, n))
      if (next === cur) return [cur, 0]
      return [next, d ?? (next > cur ? 1 : -1)]
    })
  }, [last])

  // keyboard
  useEffect(() => {
    const onKey = (e) => {
      if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); go(index + 1, 1) }
      else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); go(index - 1, -1) }
      else if (e.key === 'Home') go(0, -1)
      else if (e.key === 'End') go(last, 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, go, last])

  // wheel (locked + threshold)
  useEffect(() => {
    const onWheel = (e) => {
      if (Math.abs(e.deltaY) < 18 || lock.current) return
      lock.current = true
      go(index + (e.deltaY > 0 ? 1 : -1), e.deltaY > 0 ? 1 : -1)
      setTimeout(() => { lock.current = false }, 750)
    }
    window.addEventListener('wheel', onWheel, { passive: true })
    return () => window.removeEventListener('wheel', onWheel)
  }, [index, go])

  // touch swipe
  const onTouchStart = (e) => { touchY.current = e.touches[0].clientY }
  const onTouchEnd = (e) => {
    if (touchY.current == null) return
    const dy = touchY.current - e.changedTouches[0].clientY
    if (Math.abs(dy) > 60) go(index + (dy > 0 ? 1 : -1), dy > 0 ? 1 : -1)
    touchY.current = null
  }

  const cur = SLIDES[index]
  const ink = onInk(cur.bg)
  const d = reduce ? 0 : dir

  const variants = {
    enter: (dir) => ({ opacity: 0, y: dir > 0 ? 64 : -64 }),
    center: { opacity: 1, y: 0 },
    exit: (dir) => ({ opacity: 0, y: dir > 0 ? -64 : 64 }),
  }

  return (
    <div className="deck" style={{ background: BG_BASE[cur.bg] }} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      {/* progress */}
      <div className="deck-progress" style={{ width: ((index) / last) * 100 + '%' }} />
      <img className="deck-logo" src={asset(ink ? 'brand/logo-horizontal-dark.png' : 'brand/logo-horizontal.png')} alt="publio" />

      <div className="stage">
        <AnimatePresence custom={d} mode="wait" initial={false}>
          <motion.section
            key={index} className={'slide bg-' + cur.bg} custom={d}
            variants={variants} initial="enter" animate="center" exit="exit"
            transition={{ duration: reduce ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            {cur.fx && (
              <FlickeringGrid className="deck-fx" color="#00B4FF" flickerChance={0.22} fontWeight={800}
                text={cur.fx === 'publio' ? 'publio' : undefined}
                squareSize={cur.fx === 'publio' ? 5 : 4}
                gridGap={cur.fx === 'publio' ? 5 : 7}
                maxOpacity={cur.fx === 'publio' ? 0.5 : 0.2} />
            )}
            <div className="slide-inner">{cur.render(true)}</div>
          </motion.section>
        </AnimatePresence>
      </div>

      {/* progress dots */}
      <nav className={'dots ' + (ink ? 'on-ink' : 'on-sheet')} aria-label="สไลด์">
        {SLIDES.map((_, i) => (
          <button key={i} className={i === index ? 'active' : ''} aria-label={'ไปสไลด์ ' + (i + 1)}
            aria-current={i === index} onClick={() => go(i)} />
        ))}
      </nav>

      <div className={'deck-counter ' + (ink ? 'on-ink' : 'on-sheet')}>
        <span className="tnum">{String(index + 1).padStart(2, '0')}</span> / {String(SLIDES.length).padStart(2, '0')}
      </div>

      <div className={'arrows ' + (ink ? 'on-ink' : 'on-sheet')}>
        <button onClick={() => go(index - 1, -1)} disabled={index === 0} aria-label="สไลด์ก่อนหน้า"><Icon name="arrowLeft" size="20" style={{ transform: 'rotate(90deg)' }} /></button>
        <button onClick={() => go(index + 1, 1)} disabled={index === last} aria-label="สไลด์ถัดไป"><Icon name="arrowRight" size="20" style={{ transform: 'rotate(90deg)' }} /></button>
      </div>

      {index === 0 && (
        <motion.div className="hint" initial={{ opacity: 0 }} animate={{ opacity: 0.6 }} transition={{ delay: 1.2 }}>
          <span className="key">↓</span><span className="key">Space</span> หรือ scroll เพื่อเลื่อนสไลด์
        </motion.div>
      )}
    </div>
  )
}

import { BookOpen, Camera, Images, MapPinOff, ShieldCheck, Sparkles } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PhotoFeed } from '../components/photo/PhotoFeed';
import { EmptyState } from '../components/ui/EmptyState';
import { useAsync } from '../hooks/useAsync';
import { api } from '../lib/api';
import { CAMPUS_AREAS, MAP_SIZE, findArea } from '../lib/areas';
import { formatRelativeTime } from '../lib/format';
import page from './Page.module.css';
import styles from './MapPage.module.css';

/**
 * 芝猫マップ：キャンパスを大まかなエリアに分け、エリアごとの写真の枚数を出す。
 * 猫を見かけた場所をみんなで共有するための地図。ただし正確な地点やピンは出さない（エリア単位）。
 */
export function MapPage() {
  const [params, setParams] = useSearchParams();
  const selected = findArea(params.get('area'));
  const summary = useAsync(() => api.summarizeAreas(), []);

  const select = (id: string | null) => {
    const next = new URLSearchParams(params);
    if (id && id !== selected?.id) next.set('area', id);
    else next.delete('area');
    setParams(next, { replace: true });
  };

  const countOf = (id: string) => summary.data?.[id]?.count ?? 0;
  /** いちばん新しい投稿が「いつ」か（最近どのあたりで見かけられているかの目安） */
  const latestOf = (id: string) => {
    const at = summary.data?.[id]?.latestAt;
    return at ? `最新 ${formatRelativeTime(at)}` : 'まだなし';
  };

  // スマホでは地図を大きく表示して横スクロールにする。最初はキャンパスの中央が見えるようにする
  const scrollerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = scrollerRef.current;
    if (el && el.scrollWidth > el.clientWidth) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
  }, []);

  return (
    <div className={`${page.page} ${styles.page}`}>
      <div className={styles.titleRow}>
        <div>
          <p className={page.eyebrow}>SHIBANEKO MAP</p>
          <h1 className={page.title}>芝猫マップ</h1>
        </div>
        <p className={styles.titleNote}>エリアを押すと、そのあたりで撮られた写真が見られます</p>
      </div>

      <div className={styles.notice} role="note">
        <ShieldCheck size={16} className={styles.noticeIcon} aria-hidden />
        <p>
          猫を見かけた場所を、みんなでエリアごとに共有する地図です。見かけたら、遠くから静かに見守ってください（追いかけない・餌をあげない・大勢で囲まない）。
        </p>
      </div>

      <div className={styles.mapScroller} ref={scrollerRef}>
        <div className={styles.map}>
          <img src={`${import.meta.env.BASE_URL}campus-map.png`} alt="芝浦工業大学 大宮キャンパスの地図" width={MAP_SIZE.width} height={MAP_SIZE.height} className={styles.mapImage} />
          <svg className={styles.overlay} viewBox={`0 0 ${MAP_SIZE.width} ${MAP_SIZE.height}`} role="group" aria-label="エリア">
            {CAMPUS_AREAS.map((a) => {
              const isSel = selected?.id === a.id;
              const n = countOf(a.id);
              return (
                <g
                  key={a.id}
                  className={[styles.area, isSel && styles.selected, selected && !isSel && styles.dimmed].filter(Boolean).join(' ')}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSel}
                  aria-label={`エリア${a.code} ${a.name}（写真${n}枚）`}
                  onClick={() => select(a.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      select(a.id);
                    }
                  }}
                >
                  <polygon points={a.points.map((p) => p.join(',')).join(' ')} />
                  <g transform={`translate(${a.label[0]} ${a.label[1]})`} className={styles.bubble}>
                    <rect x={-58} y={-30} width={116} height={60} rx={30} />
                    <text x={-30} y={11} className={styles.bubbleCode}>
                      {a.code}
                    </text>
                    <text x={6} y={11} className={styles.bubbleCount}>
                      {summary.loading ? '…' : n}
                    </text>
                  </g>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
      <p className={styles.scrollHint}>地図は横にスクロールできます</p>

      {/* 図鑑・アルバムなどへの入口（下のタブにない画面） */}
      <nav className={styles.shortcuts} aria-label="ほかの画面">
        <Link to="/home" className={styles.shortcut}>
          <Sparkles size={18} aria-hidden />
          今日の芝猫・新着
        </Link>
        <Link to="/cats" className={styles.shortcut}>
          <BookOpen size={18} aria-hidden />
          芝猫図鑑
        </Link>
        <Link to="/album" className={styles.shortcut}>
          <Images size={18} aria-hidden />
          アルバム
        </Link>
      </nav>

      <div className={styles.areaList} role="radiogroup" aria-label="エリアを選ぶ">
        {CAMPUS_AREAS.map((a) => (
          <button
            key={a.id}
            type="button"
            role="radio"
            aria-checked={selected?.id === a.id}
            className={styles.areaChip}
            onClick={() => select(a.id)}
          >
            <span className={styles.chipCode}>{a.code}</span>
            <span className={styles.chipName}>{a.name}</span>
            <span className={styles.chipCount}>
              {summary.loading ? (
                '…'
              ) : (
                <>
                  {countOf(a.id)}枚<br />
                  {latestOf(a.id)}
                </>
              )}
            </span>
          </button>
        ))}
      </div>

      <section className={page.section} aria-live="polite">
        {selected ? (
          <>
            <div className={page.sectionHead}>
              <div className={page.sectionTitle}>
                <span className={page.sectionEn}>AREA {selected.code}</span>
                <h2 className={page.sectionJa}>{selected.name}の写真</h2>
                <p className={page.sectionNote}>新しい順（いちばん上が最近の投稿です）</p>
              </div>
            </div>
            <PhotoFeed
              key={selected.id}
              area={selected.id}
              layout="cards"
              empty={<EmptyState compact icon={Camera} title="このエリアの写真はまだありません" />}
            />
          </>
        ) : (
          <EmptyState compact icon={MapPinOff} title="エリアを選んでください" description="地図か上のボタンからエリアを選ぶと、そのあたりで撮られた写真が並びます。" />
        )}
      </section>
    </div>
  );
}

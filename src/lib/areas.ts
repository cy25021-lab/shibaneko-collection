/**
 * 芝猫マップのエリア。場所は「大まかなエリア」単位だけで扱い、正確な地点は持たない。
 * 座標は public/campus-map.png（1479×939px）上の多角形。Phase 2 で campus_areas テーブルに移す。
 * 名前と範囲は仮のもの。正式に決まったらここを書き換える。
 */
export const MAP_SIZE = { width: 1479, height: 939 } as const;

export interface CampusArea {
  id: string;
  code: string;
  name: string;
  /** 地図画像上の多角形（px） */
  points: readonly [number, number][];
  /** 枚数の吹き出しを置く位置（px） */
  label: readonly [number, number];
}

export const CAMPUS_AREAS: readonly CampusArea[] = [
  {
    id: 'area-a',
    code: 'A',
    name: 'グラウンド・西側',
    points: [
      [60, 260],
      [430, 230],
      [770, 230],
      [770, 470],
      [400, 470],
      [400, 910],
      [60, 910],
    ],
    label: [250, 600],
  },
  {
    id: 'area-b',
    code: 'B',
    name: 'テニスコート・北側',
    points: [
      [770, 200],
      [1110, 210],
      [1110, 470],
      [770, 470],
    ],
    label: [835, 435],
  },
  {
    id: 'area-c',
    code: 'C',
    name: '図書館・芝生広場まわり',
    points: [
      [400, 470],
      [810, 470],
      [810, 770],
      [400, 770],
    ],
    label: [640, 560],
  },
  {
    id: 'area-d',
    code: 'D',
    name: '2〜3号館まわり',
    points: [
      [810, 470],
      [1040, 470],
      [1040, 770],
      [810, 770],
    ],
    label: [925, 560],
  },
  {
    id: 'area-e',
    code: 'E',
    name: '生協・東側',
    points: [
      [1040, 400],
      [1330, 400],
      [1330, 910],
      [1040, 910],
    ],
    label: [1180, 650],
  },
];

export function findArea(id: string | null | undefined): CampusArea | null {
  return CAMPUS_AREAS.find((a) => a.id === id) ?? null;
}

/** 投稿から何日たてばエリアを公開するか（猫の「今いる場所」をわからなくするため） */
export const AREA_DELAY_DAYS = 3;

export function isAreaVisible(createdAt: string, now: Date = new Date()): boolean {
  return now.getTime() - new Date(createdAt).getTime() >= AREA_DELAY_DAYS * 24 * 60 * 60 * 1000;
}

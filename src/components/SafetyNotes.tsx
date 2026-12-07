import { Footprints, HandHeart, MapPinOff, UserRoundX } from 'lucide-react';
import styles from './SafetyNotes.module.css';

const NOTES = [
  { icon: HandHeart, text: '猫に餌をあげたり、追いかけたり、無理に近づいたりしないでください。猫の安全と大学のルールが最優先です。' },
  { icon: Footprints, text: 'フラッシュや大きな音は使わず、猫が嫌がったら撮影をやめましょう。' },
  { icon: MapPinOff, text: '猫のいる場所は書かないでください。写真の位置情報は投稿前に自動で取り除きます。' },
  { icon: UserRoundX, text: '人の顔や個人情報が写った写真、他人が撮った写真は載せないでください。' },
];

export function SafetyNotes({ compact = false }: { compact?: boolean }) {
  const notes = compact ? NOTES.slice(0, 1).concat(NOTES[2]) : NOTES;
  return (
    <section className={styles.box} aria-label="猫と写真のためのお願い">
      <h2 className={styles.title}>猫と写真のためのお願い</h2>
      <ul className={styles.list}>
        {notes.map(({ icon: Icon, text }) => (
          <li key={text} className={styles.item}>
            <Icon size={16} className={styles.icon} aria-hidden />
            <span>{text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

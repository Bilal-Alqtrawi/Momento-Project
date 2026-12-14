import { useActions } from './store';
import styles from './studio.module.css';

export function DrawerHeader({ title }: { title: string }) {
  const { openDrawer } = useActions();
  return (
    <header className={styles.drawerHeader}>
      <h2>{title}</h2>
      <button onClick={() => openDrawer('')}>
        <svg
          aria-hidden="true"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m4 12 5 5L20 6" />
        </svg>
        تم
      </button>
    </header>
  );
}

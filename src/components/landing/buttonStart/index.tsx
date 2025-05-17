import Link from "next/link";
import styles from "./buttonStart.module.css";

export function ButtonStart() {
    return (
        <Link href="/questionnaire" className={styles.button}>
            Начать сейчас
        </Link>
    );
}
import Image from "next/image"
import Link from "next/link"
import styles from "./contactsLanding.module.css"

export function ContactsLanding() {
    return (
        <div className={styles.container}>
            <div className={styles.contentWrapper}>
                <div className={styles.textContent}>
                    <p className={styles.stayInTouch} id="contacts">Оставайтесь <br></br> с нами на связи!</p>
                    <div className={styles.linksContainer}>
                        <Link href="https://vk.com/casitta" target="_blank" className={styles.telegramLink}>
                            <p className={styles.linkText}>Группа в ВК</p>
                            <Image 
                                src="/landing/Vk.svg" 
                                alt="Telegram icon" 
                                width={78} 
                                height={72}
                                className={styles.linkIcon}
                            />
                        </Link>
                    </div>
                </div>
                
                <div className={styles.imageWrapper}>
                    <Image 
                        src="/landing/girl_footer.svg" 
                        alt="Girl footer" 
                        width={400}
                        height={540}
                        className={styles.girlImage}
                    />
                </div>
            </div>
        </div>
    )
}
import Image from "next/image"
import styles from "./roadmapLanding.module.css"

export function RoadmapLanding() {
    return (
        <div className={styles.container} id="roadmap">
            <p className={styles.planTitle}>Дорожная карта</p>

            <div className={styles.imageContainer}>
                <Image src="/landing/Roadmap.svg" width={0} height={0} sizes="80%" alt="Roadmap" className={styles.roadmapImage}/>

                <Image src="/landing/Roadmap2.svg" width={0} height={0} sizes="100%" alt="Roadmap mobile" className={styles.roadmapImageMobile}/>
            </div>
        </div>
    )
}
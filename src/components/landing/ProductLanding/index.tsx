import Image from "next/image"
import Link from "next/link"
import styles from "./productLanding.module.css"

export function ProductLanding() {
    return (
        <div className={styles.container} id='product'>
            <p className={styles.stayInTouch}>О продукте</p>
            <div className={styles.contentWrapper}>
                <div className={styles.imageContainer}>
                    <Image 
                        src="/landing/Product.svg" 
                        alt="Продукт CASITA" 
                        width={580} 
                        height={580} 
                        className={styles.productImage}
                        priority
                    />
                </div>
                <div className={styles.textContainer}>
                    <p className={styles.description} >
                        CASITA — это инновационный сервис, который позволяет вам легко 
                        и быстро создавать профессиональный дизайн интерьера вашего дома или квартиры.
                    </p>
                    <Link
                        href="https://vk.com/wall-230231983_19" 
                        className={styles.productButton}
                        target="_blank"
                    >
                        Посмотреть итоговый продукт &gt;
                    </Link>
                </div>
            </div>
        </div>
    )
}
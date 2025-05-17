import Image from "next/image"
import Link from "next/link"
import styles from "./howItWorks.module.css"
import { StepCard } from "@/components/landing/StepCard"

export function HowItWorks() {
    const steps = [
        {
            title: "Загрузите фото и заполните анкету",
            subtitle: "Просто загрузите фото своего помещения и укажите в анкете основные параметры: размеры комнаты, предпочитаемый стиль интерьера (например, лофт или классика) и желаемый бюджет.",
            image: "/landing/step1.svg"
        },
        {
            title: "Получите новую версию интерьера",
            subtitle: "Наша нейросеть обработает ваше фото и создаст реалистичное изображение обновлённого пространства. Вы увидите, как может выглядеть комната с новой мебелью, отделкой и декором — всё в едином стиле и цветовой гамме.",
            image: "/landing/step2.svg"
        },
        {
            title: "Найдите все нужные товары",
            subtitle: "К дизайну комнаты вы получите готовые ссылки на мебель с Ozon. Мы подберём артикулы с актуальными ценами, чтобы вам не пришлось тратить время на поиски. Просто добавьте понравившиеся товары в корзину и оформите заказ.",
            image: "/landing/step3.svg"
        }
    ];

    return (
        <div className={styles.container}>
            <p className={styles.stayInTouch} id="aboutUs">Как это работает?</p>
            
            <div className={styles.cardsContainer}>
                {steps.map((step, index) => (
                    <div 
                        key={index} 
                        className={`${styles.cardWrapper} ${index % 2 === 0 ? styles.rightAlign : styles.leftAlign}`}
                    >
                        <StepCard 
                            title={step.title} 
                            subtitle={step.subtitle} 
                            image={step.image} 
                        />
                    </div>
                ))}
            </div>
        </div>
    )
}
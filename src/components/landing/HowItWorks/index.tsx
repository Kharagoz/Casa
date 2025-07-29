import Image from "next/image"
import Link from "next/link"
import styles from "./howItWorks.module.css"
import { StepCard } from "@/components/landing/StepCard"

export function HowItWorks() {
    const steps = [
        {
            title: "Заполните анкету",
            subtitle: "Укажите в анкете основные параметры: размеры комнаты, предпочитаемый стиль интерьера (например, лофт, классика или минимализм) и желаемый бюджет.",
            image: "/landing/step1.svg"
        },
        {
            title: "Получите новую версию интерьера",
            subtitle: "Наша нейросеть проанализирует данные из анкеты и создаст реалистичное изображение интерьера согласно вашим пожеланиям.",
            image: "/landing/step2.svg"
        },
        {
            title: "Найдите все нужные товары",
            subtitle: "Вместе с дизайном комнаты вы получите готовые ссылки на подобранную мебель в Ozon с актуальными ценами и артикулами — вам не придётся тратить время на поиски. Просто добавьте понравившиеся товары в корзину и оформите заказ!",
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
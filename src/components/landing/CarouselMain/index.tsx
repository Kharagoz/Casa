import Image from "next/image"
import Link from "next/link"
import styles from "./carouse.module.css"
import { Carousel } from "@/components/landing/Carousel" // Импортируем компонент карусели

export function CarouselMain() {
    return (
        <div className={styles.container}>
            <p className={styles.stayInTouch} id="carousel">Возможности сервиса</p>
            <Carousel /> {/* Добавляем карусель */}
        </div>
    )
}
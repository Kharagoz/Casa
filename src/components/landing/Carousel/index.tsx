'use client'

import { Swiper, SwiperSlide } from 'swiper/react'
import { FreeMode, Pagination } from 'swiper/modules'
import { CardCarousel } from '@/components/landing/CardCarousel'
import 'swiper/css'
import 'swiper/css/free-mode'
import styles from './carouselMain.module.css'

export function Carousel() {
  const slides = [
    {
      id: 1,
      title: "Дизайн за секунды",
      subtitle: "Укажите свои пожелания по дизайну в анкете, и ИИ создаст стильный интерьер.",
      image: "/landing/photo.svg"
    },
    {
      id: 2,
      title: "Готовые покупки",
      subtitle: "Получите подборку похожих товаров с Wildberries и Ozon – без лишних поисков.",
      image: "/landing/shop.svg"
    },
    {
      id: 3,
      title: "Без регистрации",
      subtitle: "Начните преображать пространство сразу, без заморочек.",
      image: "landing/auth.svg"
    },
    // Добавьте остальные слайды по аналогии
  ]

  return (
    <div className={styles.carouselContainer}>
      <Swiper
        slidesPerView={'auto'}
        spaceBetween={20}
        freeMode={{
          enabled: true,
          momentumRatio: 0.5,
          momentumVelocityRatio: 0.5,
        }}
        modules={[FreeMode]}
        className={styles.swiper}
        breakpoints={{
          320: {
            slidesPerView: 1.5,
            spaceBetween: 15,
            centeredSlides: false,
          },
          768: {
            slidesPerView: 2.5,
            spaceBetween: 20
          },
          1024: {
            slidesPerView: 3,
            spaceBetween: 30
          }
        }}
      >
        {slides.map((slide) => (
          <SwiperSlide key={slide.id} className={styles.swiperSlide}>
            <CardCarousel {...slide} />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  )
}
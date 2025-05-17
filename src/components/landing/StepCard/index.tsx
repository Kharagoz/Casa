'use client'

import Image from 'next/image';
import styles from './stepCard.module.css';

interface CardProps {
  title: string;
  subtitle: string;
  image: string;
}

export function StepCard({ title, subtitle, image }: CardProps) {
  return (
    <div className={styles.card}>
      <div className={styles.content}>
        <h3 className={styles.title}>{title}</h3>
        <p className={styles.subtitle}>{subtitle}</p>
      </div>
      <div className={styles.imageContainer}>
        <Image 
          src={image} 
          alt={title}
          width={400}
          height={300}
          className={styles.image}
        />
      </div>
    </div>
  );
}
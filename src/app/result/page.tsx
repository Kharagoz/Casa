'use client';
import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Image from 'next/image';
import styles from './result.module.css';
import { Header } from "@/components/questionnaire/Header/index";

interface StyleInfo {
  name: string;
  description: string;
  characteristics: string[];
}

interface Product {
  id: string;
  name: string;
  price: string;
  image: string;
  link: string;
  category?: string;
  store?: string;
}

// Выносим основной контент в отдельный компонент
function ResultContent() {
  const searchParams = useSearchParams();
  const [imageData, setImageData] = useState<{url: string, blob?: string} | null>(null);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [timeTaken, setTimeTaken] = useState<number>(0);
  const [styleInfo, setStyleInfo] = useState<StyleInfo | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [roomType, setRoomType] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isComparing, setIsComparing] = useState(false);

  useEffect(() => {
    const savedData = sessionStorage.getItem('generatedDesign');
    if (savedData) {
      try {
        const parsedData = JSON.parse(savedData);
        setImageData(parsedData);
        sessionStorage.removeItem('generatedDesign');
      } catch (e) {
        console.error("Error parsing saved data:", e);
      }
    }

    const imageParam = searchParams.get('image');
    const originalParam = searchParams.get('original');
    const timeParam = searchParams.get('time');
    const roomTypeParam = searchParams.get('roomType');
    const styleParam = searchParams.get('style');

    if (imageParam) {
      try {
        const decodedUrl = decodeURIComponent(imageParam);
        if (decodedUrl.startsWith('blob:') || decodedUrl.startsWith('data:')) {
          setImageData({ url: decodedUrl });
        } else {
          throw new Error('Invalid image URL format');
        }
      } catch (e) {
        console.error("Error decoding image URL:", e);
        setError('Неверный формат изображения');
      }
    }

    if (originalParam) setOriginalImage(decodeURIComponent(originalParam));
    if (timeParam) setTimeTaken(parseFloat(timeParam));
    if (roomTypeParam) setRoomType(roomTypeParam);

    const fetchAdditionalData = async () => {
      try {
        const styleResponse = await fetch('/api/styles.json');
        const stylesData: StyleInfo[] = await styleResponse.json();
        const selectedStyle = stylesData.find(style => style.name === styleParam);
        if (selectedStyle) setStyleInfo(selectedStyle);

        const productsResponse = await fetch('/api/products.json');
        const productsData: Record<string, Product[]> = await productsResponse.json();
        setProducts(productsData[roomTypeParam || 'living'] || []);

      } catch (err) {
        console.error('Error loading additional data:', err);
        setError('Не удалось загрузить дополнительные данные');
      } finally {
        setIsLoading(false);
      }
    };

    fetchAdditionalData();
  }, [searchParams]);

  const handleDownload = () => {
    if (!imageData?.url) return;
    
    const link = document.createElement('a');
    link.href = imageData.url;
    link.download = `design-${new Date().getTime()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShare = async () => {
    if (!imageData?.url) return;
    
    try {
      const response = await fetch(imageData.url);
      const blob = await response.blob();
      
      if (navigator.share) {
        await navigator.share({
          title: 'Мой дизайн интерьера',
          text: 'Посмотрите дизайн, который я создал с помощью DesignAI',
          files: [new File([blob], 'design.jpg', { type: 'image/jpeg' })]
        });
      } else {
        const link = document.createElement('a');
        link.href = imageData.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (err) {
      console.error('Error sharing:', err);
      alert('Не удалось поделиться изображением. Попробуйте скачать его.');
    }
  };

  if (error) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>{error}</div>
        <button 
          onClick={() => window.location.reload()} 
          className={styles.button}
        >
          Попробовать снова
        </button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>
          <div className={styles.spinner}></div>
          Загрузка результатов...
        </div>
      </div>
    );
  }

  const productGroups = products.reduce((groups, product) => {
    const category = product.category || 'Другое';
    if (!groups[category]) {
      groups[category] = [];
    }
    groups[category].push(product);
    return groups;
  }, {} as Record<string, Product[]>);

  return (
    <div className={styles.pageWrapper}>
      <Header/>
      <div className={styles.container}>
        <h1 className={styles.title}>Ваш дизайн готов!</h1>
        <p className={styles.subtitle}>Время генерации: {timeTaken.toFixed(1)} сек</p>

        <div className={styles.imagesContainer}>
          {isComparing && originalImage && (
            <div className={styles.imageWrapper}>
              <h3 className={styles.imageTitle}>Исходное помещение</h3>
              <div className={styles.imageBox}>
                <img 
                  src={originalImage} 
                  alt="Original room" 
                  className={styles.image}
                  style={{ width: '100%', height: 'auto' }}
                  onError={() => setError('Не удалось загрузить исходное изображение')}
                />
              </div>
            </div>
          )}
          
          {imageData?.url ? (
            <div className={styles.imageWrapper}>
              <h3 className={styles.imageTitle}>
                {isComparing && originalImage ? 'Ваш новый дизайн' : 'Результат'}
              </h3>
              <div className={styles.imageBox}>
                <img
                  src={imageData.url} 
                  alt="Generated design" 
                  className={styles.image}
                  style={{ width: '100%', height: 'auto' }}
                  onError={() => setError('Не удалось загрузить результат генерации')}
                />
              </div>
            </div>
          ) : (
            <div className={styles.error}>
              Изображение не найдено. Пожалуйста, попробуйте сгенерировать снова.
            </div>
          )}
        </div>

        <div className={styles.actions}>
          <button 
            onClick={handleDownload} 
            className={styles.button}
            disabled={!imageData}
          >
            Скачать дизайн
          </button>
          <button 
            onClick={handleShare} 
            className={`${styles.button} ${styles.shareButton}`}
            disabled={!imageData}
          >
            Поделиться
          </button>
        </div>

        {styleInfo && (
          <div className={styles.styleSection}>
            <h2 className={styles.sectionTitle}>Стиль: {styleInfo.name}</h2>
            <p className={styles.styleDescription}>{styleInfo.description}</p>
            <h3 className={styles.subsectionTitle}>Характеристики стиля:</h3>
            <ul className={styles.characteristics}>
              {styleInfo.characteristics.map((char, index) => (
                <li key={index} className={styles.characteristicItem}>
                  <span className={styles.bullet}>•</span> {char}
                </li>
              ))}
            </ul>
          </div>
        )}

        {products.length > 0 && (
          <div className={styles.budgetSection}>
            <div className={styles.budgetHeader}>
              <h2 className={styles.budgetTitle}>Рекомендуемые товары</h2>
              <div className={styles.budgetTotal}>
                Общая стоимость: ₽{products.reduce((sum, product) => sum + parseInt(product.price.replace(/\D/g, '')), 0).toLocaleString()}
              </div>
            </div>
            
            <div className={styles.purchaseList}>
              {Object.entries(productGroups).map(([category, categoryProducts]) => (
                categoryProducts.length > 0 && (
                  <div key={category} className={styles.purchaseCategory}>
                    <div className={styles.categoryTitle}>{category}</div>
                    {categoryProducts.map(product => (
                      <div key={product.id} className={styles.purchaseItem}>
                        <a 
                          href={product.link} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className={styles.purchaseLink}
                        >
                          {product.name}
                          {product.store && <span className={styles.storeBadge}>{product.store}</span>}
                        </a>
                        <span className={styles.itemPrice}>₽{product.price}</span>
                      </div>
                    ))}
                  </div>
                )
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Основной компонент страницы с Suspense
export default function ResultPage() {
  return (
    <Suspense fallback={
      <div className={styles.container}>
        <div className={styles.loading}>
          <div className={styles.spinner}></div>
          Загрузка...
        </div>
      </div>
    }>
      <ResultContent />
    </Suspense>
  );
}
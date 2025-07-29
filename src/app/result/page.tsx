'use client';
import { useEffect, useState, Suspense, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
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

class BlobManager {
  private currentBlob: { url: string; blob: Blob } | null = null;

  createBlobUrl(blob: Blob): string {
    this.cleanup();
    const url = URL.createObjectURL(blob);
    this.currentBlob = { url, blob };
    return url;
  }

  getCurrentBlob(): Blob | null {
    return this.currentBlob?.blob || null;
  }

  getCurrentUrl(): string | null {
    return this.currentBlob?.url || null;
  }

  cleanup(): void {
    if (this.currentBlob?.url) {
      URL.revokeObjectURL(this.currentBlob.url);
      this.currentBlob = null;
    }
  }
}

function ResultContent() {
  const searchParams = useSearchParams();
  const blobManager = useRef(new BlobManager());
  const [displayImage, setDisplayImage] = useState<string | null>(null);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [timeTaken, setTimeTaken] = useState<number>(0);
  const [styleInfo, setStyleInfo] = useState<StyleInfo | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [roomType, setRoomType] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isComparing, setIsComparing] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        // 1. Проверка параметров URL
        const imageParam = searchParams.get('image');
        if (imageParam) {
          try {
            const decodedUrl = decodeURIComponent(imageParam);
            setDisplayImage(decodedUrl);
          } catch (e) {
            console.error('Failed to decode image URL:', e);
          }
        }

        // 2. Проверка sessionStorage
        const savedData = sessionStorage.getItem('generatedDesign');
        if (savedData) {
          try {
            const { imageData, timeTaken: savedTime, roomType: savedRoomType, style: savedStyle } = JSON.parse(savedData);
            if (imageData) {
              setDisplayImage(imageData);  // Используем imageData напрямую
              setTimeTaken(savedTime || 0);
              setRoomType(savedRoomType || '');
              
              // Создаем blob для скачивания и шаринга
              if (imageData.startsWith('data:image')) {
                const response = await fetch(imageData);
                const blob = await response.blob();
                blobManager.current.createBlobUrl(blob);
              }
            }
            sessionStorage.removeItem('generatedDesign');
          } catch (e) {
            console.error("Error parsing saved data:", e);
          }
        }

        // 3. Загрузка остальных параметров
        const originalParam = searchParams.get('original');
        const timeParam = searchParams.get('time');
        const roomTypeParam = searchParams.get('roomType');
        const styleParam = searchParams.get('style');

        if (originalParam) setOriginalImage(decodeURIComponent(originalParam));
        if (timeParam) setTimeTaken(parseFloat(timeParam));
        if (roomTypeParam) setRoomType(roomTypeParam);

        // 4. Загрузка дополнительных данных
        const [styleResponse, productsResponse] = await Promise.all([
          fetch('/api/styles.json'),
          fetch('/api/products.json')
        ]);

        if (!styleResponse.ok || !productsResponse.ok) {
          throw new Error('Failed to load additional data');
        }

        const stylesData: StyleInfo[] = await styleResponse.json();
        const selectedStyle = stylesData.find(style => style.name === styleParam);
        if (selectedStyle) setStyleInfo(selectedStyle);

        const productsData: Record<string, Product[]> = await productsResponse.json();
        setProducts(productsData[roomTypeParam || 'living'] || []);

      } catch (err) {
        console.error('Error loading data:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setIsLoading(false);
      }
    };

    loadData();

    return () => {
      blobManager.current.cleanup();
    };
  }, [searchParams]);

  // Сохранение в sessionStorage с преобразованием blob в base64
  useEffect(() => {
    const saveToStorage = async () => {
      const blob = blobManager.current.getCurrentBlob();
      if (blob) {
        try {
          // Конвертируем blob в base64
          const reader = new FileReader();
          reader.readAsDataURL(blob);
          reader.onloadend = () => {
            const base64data = reader.result;
            sessionStorage.setItem('generatedDesign', JSON.stringify({
              imageData: base64data,
              timeTaken,
              roomType
            }));
          };
        } catch (e) {
          console.error('Error saving to storage:', e);
        }
      }
    };

    saveToStorage();
  }, [timeTaken, roomType]);

  const totalPrice = products.reduce((sum: number, product: Product) => {
    const priceValue = parseInt(product.price.replace(/\D/g, '') || '0');
    return sum + (isNaN(priceValue) ? 0 : priceValue);
  }, 0);

  const productGroups = products.reduce((groups: Record<string, Product[]>, product: Product) => {
    const category = product.category || 'Другое';
    if (!groups[category]) {
      groups[category] = [];
    }
    groups[category].push(product);
    return groups;
  }, {} as Record<string, Product[]>);

  const handleDownload = async () => {
    const blob = blobManager.current.getCurrentBlob();
    if (!blob) return;
    
    try {
      const url = blobManager.current.createBlobUrl(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `design-${new Date().getTime()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 100);
    } catch (err) {
      console.error('Download failed:', err);
      setError('Не удалось скачать изображение');
    }
  };

  const handleShare = async () => {
    const blob = blobManager.current.getCurrentBlob();
    if (!blob) return;
    
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Мой дизайн интерьера',
          text: 'Посмотрите дизайн, который я создал с помощью DesignAI',
          files: [new File([blob], 'design.png', { type: 'image/png' })]
        });
      } else {
        const url = blobManager.current.createBlobUrl(blob);
        const link = document.createElement('a');
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(url), 100);
      }
    } catch (err) {
      console.error('Error sharing:', err);
      setError('Не удалось поделиться изображением. Попробуйте скачать его.');
    }
  };

  if (error) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>{error}</div>
        <button 
          onClick={() => window.location.href = '/questionnaire'} 
          className={styles.button}
        >
          Вернуться к генерации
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
                  onError={() => setOriginalImage(null)}
                />
              </div>
            </div>
          )}
          
          {displayImage ? (
            <div className={styles.imageWrapper}>
              <h3 className={styles.imageTitle}>
                {isComparing && originalImage ? 'Ваш новый дизайн' : 'Результат'}
              </h3>
              <div className={styles.imageBox}>
                <img
                  src={displayImage} 
                  alt="Generated design" 
                  className={styles.image}
                  onError={(e) => {
                    console.error('Failed to load image');
                    setDisplayImage(null);
                  }}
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
            disabled={!blobManager.current.getCurrentBlob()}
          >
            Скачать дизайн
          </button>
          <button 
            onClick={handleShare} 
            className={`${styles.button} ${styles.shareButton}`}
            disabled={!blobManager.current.getCurrentBlob()}
          >
            Поделиться
          </button>
          {originalImage && (
            <button
              onClick={() => setIsComparing(!isComparing)}
              className={styles.button}
            >
              {isComparing ? 'Скрыть сравнение' : 'Сравнить с оригиналом'}
            </button>
          )}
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
                Общая стоимость: ₽{totalPrice.toLocaleString()}
              </div>
            </div>
            
            <div className={styles.purchaseList}>
              {Object.entries(productGroups).map(([category, categoryProducts]) => (
                <div key={category} className={styles.purchaseCategory}>
                  <div className={styles.categoryTitle}>{category}</div>
                  {categoryProducts.map((product) => (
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
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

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
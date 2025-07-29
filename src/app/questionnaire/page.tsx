'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { generateDesign } from '@/lib/api/huggingface';
import { buildInteriorPrompt, buildEmptyRoomPrompt } from '@/lib/promtBuilder';
import Button from '@/components/questionnaire/buttons/button';
import Dropdown from '@/components/questionnaire/dropdown/dropdown';
import styles from './questionnaire.module.css';
import { Header } from "@/components/questionnaire/Header/index";

interface GenerationParams {
  prompt: string;
  image?: File;
  strength?: number;
  guidanceScale?: number;
  steps?: number;
}

interface RoomData {
  roomType: string;
  roomSize: string;
  style: string;
  colors: string;
  requirements: string;
  photo?: File;
}

export default function QuestionnairePage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [formData, setFormData] = useState({
    roomType: '',
    roomSize: '',
    style: '',
    preferredColors: '',
    unwantedColors: '',
    budget: '',
    notes: '',
    // photo: null as File | null // Закомментировано, отключаем загрузку фото
  });

  const roomTypes = [
    { value: 'living', label: 'Гостиная' },
    { value: 'bedroom', label: 'Спальня' },
    { value: 'kitchen', label: 'Кухня' },
    { value: 'bathroom', label: 'Ванная' },
    { value: 'kids', label: 'Детская' },
    { value: 'office', label: 'Кабинет' }
  ];

  const roomSizes = [
    { value: 'small', label: 'Маленькое' },
    { value: 'medium', label: 'Среднее' },
    { value: 'large', label: 'Большое' }
  ];

  const stylesList = [
    { value: 'Скандинавский', label: 'Скандинавский' },
    { value: 'Минимализм', label: 'Минимализм' },
    { value: 'Лофт', label: 'Лофт' },
    { value: 'Современный', label: 'Современный' },
    { value: 'Классический', label: 'Классический' },
    { value: 'Другой', label: 'Другой' }
  ];

  const budgets = [
    { value: 'economy', label: 'Эконом' },
    { value: 'medium', label: 'Средний' },
    { value: 'premium', label: 'Премиум' }
  ];

  const handleChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };


  const nextStep = () => setStep(prev => Math.min(prev + 1, 3));
  const prevStep = () => setStep(prev => Math.max(prev - 1, 1));

  const handleSubmit = async () => {
    setIsGenerating(true);
    setGenerationProgress(0);
    
    // Имитация прогресса генерации
    const progressInterval = setInterval(() => {
      setGenerationProgress(prev => {
        if (prev >= 85) return prev; // Оставляем больше места для реального завершения
        return prev + 5;  // Медленнее увеличиваем прогресс
      });
    }, 3000);  // Увеличиваем интервал

    try {
      if (!formData.roomType || !formData.roomSize || !formData.style) {
        throw new Error('Пожалуйста, заполните все обязательные поля');
      }

      const roomDescription = formData.roomType === 'living' 
        ? 'просторная гостиная с диваном, журнальным столиком и телевизором' 
        : formData.roomType;

      const roomData: RoomData = {
        roomType: roomDescription,
        roomSize: formData.roomSize,
        style: formData.style,
        colors: formData.preferredColors,
        requirements: [
          formData.notes, 
          formData.unwantedColors && `Не использовать: ${formData.unwantedColors}`,
          formData.budget && `Бюджет: ${formData.budget}`
        ].filter(Boolean).join('. ')
      };

      const prompt = buildEmptyRoomPrompt(roomData);
      // Оптимизируем промпт для лучшей генерации
      const optimizedPrompt = `${prompt}, high quality, 8k, photorealistic, interior design, architectural visualization`;
      console.log('Sending prompt:', optimizedPrompt);

      const generationParams: GenerationParams = {
        prompt: optimizedPrompt,
        strength: 0.7,
        guidanceScale: 7.5,  // Уменьшаем значение для более быстрой генерации
        steps: 20  // Уменьшаем количество шагов
      };

      const result = await generateDesign(generationParams);
      console.log('Generation result:', result);

      if (result.error) {
        throw new Error(result.error);
      }

      if (!result.imageUrl) {
        throw new Error('Не удалось получить изображение от сервера');
      }

      // Устанавливаем прогресс в 100% перед сохранением
      setGenerationProgress(100);

      // Небольшая задержка перед сохранением, чтобы пользователь увидел 100%
      await new Promise(resolve => setTimeout(resolve, 500));

      // Сохраняем результат в sessionStorage
      sessionStorage.setItem('generatedDesign', JSON.stringify({
        imageData: result.imageUrl,
        timeTaken: result.timeTaken,
        roomType: formData.roomType,
        style: formData.style
      }));

      router.push('/result');
    } catch (error) {
      console.error('Ошибка генерации:', error);
      alert(error instanceof Error ? error.message : 'Произошла ошибка при генерации дизайна. Пожалуйста, попробуйте еще раз.');
    } finally {
      clearInterval(progressInterval);
      setIsGenerating(false);
      setGenerationProgress(0);
    }
  };

  return (
    <div className={styles.pageWrapper}>
      <Header />
      <div className={styles.container}>
        <div className={styles.headerContainer}>
          <h1 className={styles.mainTitle}>Создайте свой идеальный интерьер</h1>
          <p className={styles.subTitle}>Ответьте на несколько вопросов, и мы предложим варианты дизайна</p>
        </div>

        <div className={styles.progressSteps}>
          {[1, 2, 3].map((num) => (
            <div
              key={num}
              className={`${styles.stepIndicator} ${step >= num ? styles.stepActive : styles.stepInactive}`}
            >
              {num}
            </div>
          ))}
        </div>

        <div className={styles.stepContainer}>
          {step === 1 && (
            <>
              <section className={styles.section}>
                <h2 className={styles.sectionTitle}>Тип помещения</h2>
                <p className={styles.sectionSubtitle}>Какая это комната</p>
                <Dropdown
                  options={roomTypes}
                  value={formData.roomType}
                  onChange={(value) => handleChange('roomType', value)}
                />
              </section>

              <section className={styles.section}>
                <h2 className={styles.sectionTitle}>Размер помещения</h2>
                <div className={styles.radioGroup}>
                  {roomSizes.map((size) => (
                    <label key={size.value} className={styles.radioLabel}>
                      <input
                        type="radio"
                        name="roomSize"
                        value={size.value}
                        checked={formData.roomSize === size.value}
                        onChange={() => handleChange('roomSize', size.value)}
                      />
                      {size.label}
                    </label>
                  ))}
                </div>
              </section>

              <div className={styles.buttonGroup}>
                <div></div>
                <Button
                  onClick={nextStep}
                  disabled={!formData.roomType || !formData.roomSize}
                >
                  Продолжить
                </Button>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <section className={styles.section}>
                <h2 className={styles.sectionTitle}>Стиль интерьера</h2>
                <div className={styles.checkboxGrid}>
                  {stylesList.map((style) => (
                    <label key={style.value} className={styles.checkboxLabel}>
                      <input
                        type="radio"
                        name="style"
                        value={style.value}
                        checked={formData.style === style.value}
                        onChange={() => handleChange('style', style.value)}
                      />
                      {style.label}
                    </label>
                  ))}
                </div>
              </section>

              <section className={styles.section}>
                <h2 className={styles.sectionTitle}>Цветовая гамма</h2>
                <div>
                  <label>Предпочитаемые цвета:</label>
                  <input
                    type="text"
                    value={formData.preferredColors}
                    onChange={(e) => handleChange('preferredColors', e.target.value)}
                    placeholder="Например: светлые тона, синий и бежевый"
                    className={styles.textInput}
                  />
                </div>
                <div className={styles.mt4}>
                  <label>Нежелательные цвета:</label>
                  <input
                    type="text"
                    value={formData.unwantedColors}
                    onChange={(e) => handleChange('unwantedColors', e.target.value)}
                    placeholder="Например: темные тона, красный"
                    className={styles.textInput}
                  />
                </div>
              </section>

              <div className={styles.buttonGroup}>
                <Button onClick={prevStep} variant="secondary">
                  Назад
                </Button>
                <Button
                  onClick={nextStep}
                  disabled={!formData.style}
                >
                  Продолжить
                </Button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <section className={styles.section}>
                <h2 className={styles.sectionTitle}>Бюджет (примерный диапазон)</h2>
                <div className={styles.radioGroup}>
                  {budgets.map((budget) => (
                    <label key={budget.value} className={styles.radioLabel}>
                      <input
                        type="radio"
                        name="budget"
                        value={budget.value}
                        checked={formData.budget === budget.value}
                        onChange={() => handleChange('budget', budget.value)}
                      />
                      {budget.label}
                    </label>
                  ))}
                </div>
              </section>

              <section className={styles.section}>
                <h2 className={styles.sectionTitle}>Особые пожелания</h2>
                <textarea
                  value={formData.notes}
                  onChange={(e) => handleChange('notes', e.target.value)}
                  placeholder="Например: Оставить диван, добавить больше цвета, использовать экоматериалы..."
                  className={styles.textarea}
                />
              </section>

              {/* Закомментирован раздел загрузки фото
              <section className={styles.section}>
                <h2 className={styles.sectionTitle}>Загрузите фото помещения</h2>
                <label className={styles.fileUpload}>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className={styles.hidden}
                  />
                  {formData.photo ? (
                    <div className={styles.uploadPreview}>
                      <span className={styles.uploadText}>{formData.photo.name}</span>
                      <button 
                        type="button" 
                        className={styles.removeButton}
                        onClick={() => setFormData(prev => ({ ...prev, photo: null }))}
                      >
                        ×
                      </button>
                    </div>
                  ) : (
                    <>
                      <span className={styles.uploadText}>Нажмите для загрузки фото</span>
                      <span className={styles.uploadHint}>(JPEG, PNG до 5MB)</span>
                    </>
                  )}
                </label>
              </section>
              */}

              <div className={styles.buttonGroup}>
                <Button onClick={prevStep} variant="secondary">
                  Назад
                </Button>
                <Button 
                  onClick={handleSubmit}
                  disabled={isGenerating || !formData.style}
                >
                  {isGenerating ? 'Генерация...' : 'Сгенерировать дизайн'}
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
      {isGenerating && (
        <div className={styles.generationOverlay}>
          <div className={styles.generationProgress}>
            <div 
              className={styles.progressBar}
              style={{ width: `${generationProgress}%` }}
            />
            <div className={styles.progressText}>
              Генерация дизайна: {generationProgress}%
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
# CASITA

## О проекте

Next.js приложение для генерации дизайна интерьера с использованием Hugging Face AI и PostCSS для стилей.

## Основные возможности

- Генерация дизайна комнаты по текстовому описанию
- Возможность загрузки фото для персонализации
- База данных стилей интерьера с описаниями
- Подбор товаров по типу комнаты
- Адаптивный интерфейс со стилями на PostCSS

## Технологии

- Фреймворк: Next.js 14 (App Router)
- Язык: TypeScript
- AI: Hugging Face API (Stable Diffusion XL)
- Стили: PostCSS

## Установка

1. Клонируйте репозиторий:
git clone https://github.com/ваш-username/room-design-generator.git
cd room-design-generator

2. Установите зависимости:
npm install

3. Настройте окружение:
cp .env.example .env.local

4. Добавьте ваш API-ключ Hugging Face в .env.local:
HF_API_KEY=ваш_api_ключ

## Запуск разработки

npm run dev

## Сборка для продакшена

npm run build
npm start
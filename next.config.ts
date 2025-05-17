/** @type {import('next').NextConfig} */
const nextConfig = {
  // Добавляем поддержку загрузки файлов
  api: {
    bodyParser: {
      sizeLimit: '10mb', // Увеличиваем лимит для загрузки изображений
    },
  },
  // Добавляем поддержку доменов для изображений (если нужно отображать с HuggingFace)
  images: {
    domains: ['cdn.pixabay.com', 'example.com'], // Добавьте нужные домены
  },
  env: {
    HF_API_KEY: process.env.HF_API_KEY,
  },
}

module.exports = nextConfig
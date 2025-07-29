interface GenerationParams {
  prompt: string;
  image?: File | string;
  strength?: number;
  guidanceScale?: number;
  steps?: number;
}

interface GenerationResult {
  imageUrl: string;
  timeTaken: number;
  modelUsed?: string;
  error?: string;
  blob?: Blob;
}

// Встроенный хук для управления Blob URL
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

const blobManager = new BlobManager();

async function fetchWithRetry(url: string, options: RequestInit, maxRetries = 3): Promise<Response> {
  let lastError: Error | null = null;

  for (let i = 0; i < maxRetries; i++) {
    try {
      const timeoutMs = (i + 1) * 180000; // 3 минуты, 6 минут, 9 минут
      console.log(`Attempt ${i + 1} with timeout ${timeoutMs/1000}s`);

      const response = await fetch(url, {
        ...options,
        signal: AbortSignal.timeout(timeoutMs)
      });
      
      if (response.status === 504 || response.headers.get('x-vercel-error') === 'FUNCTION_INVOCATION_TIMEOUT') {
        console.log(`Attempt ${i + 1} failed with timeout, retrying...`);
        if (i < maxRetries - 1) {
          const waitTime = Math.pow(2, i + 1) * 1000;
          console.log(`Waiting ${waitTime}ms before next attempt...`);
          await new Promise(resolve => setTimeout(resolve, waitTime));
          continue;
        }
      }

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || `HTTP error! status: ${response.status}`);
      }
      
      return response;
    } catch (err) {
      const error = err as Error;
      lastError = error;
      
      if (error.name === 'AbortError') {
        console.log('Request aborted due to timeout, retrying...');
        if (i < maxRetries - 1) {
          const waitTime = Math.pow(2, i + 1) * 1000;
          console.log(`Waiting ${waitTime}ms before next attempt...`);
          await new Promise(resolve => setTimeout(resolve, waitTime));
          continue;
        }
      }

      if (i === maxRetries - 1) {
        throw new Error(error.message || 'Не удалось выполнить запрос после нескольких попыток');
      }

      console.log(`Attempt ${i + 1} failed, retrying...`, error);
      const waitTime = Math.pow(2, i + 1) * 1000;
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
  }

  throw lastError || new Error('Не удалось выполнить запрос после нескольких попыток');
}

export async function generateDesign(params: GenerationParams): Promise<GenerationResult> {
  const startTime = Date.now();
  const API_URL = 'https://backcasa.vercel.app/api/generate';

  try {
    const response = await fetchWithRetry(API_URL, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Connection': 'keep-alive'
      },
      keepalive: true,
      body: JSON.stringify({
        prompt: params.prompt.trim(),
        strength: params.strength ?? 0.7,
        guidanceScale: params.guidanceScale ?? 7.5,
        steps: params.steps ?? 20,
        seed: Math.floor(Math.random() * 1000000),
        width: 512,
        height: 512
      })
    });

    // Читаем ответ
    const responseText = await response.text();
    console.log('Raw response:', responseText);

    try {
      const jsonData = JSON.parse(responseText);
      console.log('Response parsed as JSON:', jsonData);

      // Проверяем все возможные поля с изображением
      const imageData = jsonData.imageUrl || jsonData.imageData || jsonData.image;
      if (imageData) {
        return {
          imageUrl: imageData,
          timeTaken: (Date.now() - startTime) / 1000,
          modelUsed: jsonData.model || 'stabilityai/stable-diffusion-xl-base-1.0'
        };
      }

      throw new Error('Ответ сервера не содержит изображения');
    } catch (e) {
      console.error('Error parsing response:', e);
      throw new Error('Ошибка при обработке ответа сервера');
    }
  } catch (error) {
    console.error('Generation failed:', error);
    return {
      imageUrl: '',
      timeTaken: (Date.now() - startTime) / 1000,
      error: error instanceof Error ? error.message : 'Неизвестная ошибка',
      modelUsed: undefined
    };
  }
}

export function getCurrentBlob(): Blob | null {
  return blobManager.getCurrentBlob();
}

export function cleanupBlobResources(): void {
  blobManager.cleanup();
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message.includes('Failed to fetch') 
      ? 'Network error' 
      : error.message;
  }
  return 'Generation failed';
}

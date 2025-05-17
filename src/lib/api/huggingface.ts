// lib/api/huggingface.ts

interface GenerationParams {
    prompt: string;
    image?: File;
    strength?: number;
    guidanceScale?: number;
    steps?: number;
  }
  
  interface GenerationResult {
    imageUrl: string;
    timeTaken: number;
  }
  
  interface ModelError {
    model: string;
    error: string;
  }
  
  interface HuggingFaceAPIError {
    error?: string;
    estimated_time?: number;
  }
  
  const HF_TOKEN = process.env.HF_TOKEN || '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';
  const BASE_URL = "https://api-inference.huggingface.co/models";
  const TRANSLATION_MODEL = "Helsinki-NLP/opus-mt-ru-en";
  
  class ImageEncoder {
    static async encodeToBase64(file: File): Promise<string> {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = reader.result as string;
          const base64Data = result.split(',')[1];
          resolve(base64Data);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    }
  
    static async resizeAndEncode(
      file: File, 
      maxWidth: number = 1024, 
      maxHeight: number = 1024
    ): Promise<string> {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const scale = Math.min(
            maxWidth / img.width,
            maxHeight / img.height
          );
          
          canvas.width = img.width * scale;
          canvas.height = img.height * scale;
          
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
          
          canvas.toBlob(blob => {
            if (!blob) return reject(new Error("Canvas to blob conversion failed"));
            
            const reader = new FileReader();
            reader.onload = () => {
              const result = reader.result as string;
              resolve(result.split(',')[1]);
            };
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          }, 'image/jpeg', 0.85);
        };
        img.onerror = reject;
        img.src = URL.createObjectURL(file);
      });
    }
  }
  
  class ImageProcessor {
    static async validateImage(file: File): Promise<void> {
      if (!file.type.match(/image\/(jpeg|png|jpg|webp)/)) {
        throw new Error("Only JPEG, PNG and WEBP images are supported");
      }
  
      const MAX_SIZE = 10 * 1024 * 1024; // 10MB
      if (file.size > MAX_SIZE) {
        throw new Error(`Maximum file size is ${MAX_SIZE/1024/1024}MB`);
      }
  
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("Invalid image file"));
        img.src = URL.createObjectURL(file);
      });
    }
  
    static async prepareImage(file: File): Promise<File> {
      await this.validateImage(file);
      const base64 = await ImageEncoder.resizeAndEncode(file);
      const blob = await (await fetch(`data:image/jpeg;base64,${base64}`)).blob();
      return new File([blob], "input.jpg", { type: 'image/jpeg' });
    }
  }
  
  class PromptTranslator {
    static async translateToEnglish(text: string): Promise<string> {
      try {
        const response = await fetch(
          `${BASE_URL}/${TRANSLATION_MODEL}`,
          {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${HF_TOKEN}`,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({ inputs: text })
          }
        );
  
        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || "Translation failed");
        }
  
        const result = await response.json();
        return result[0]?.translation_text || text;
      } catch (error) {
        console.error("Translation error, using original text:", error);
        return text;
      }
    }
  
    static async preparePrompt(prompt: string): Promise<string> {
      const englishPrompt = await this.translateToEnglish(prompt);
      
      let cleaned = englishPrompt
        .trim()
        .replace(/\s+/g, " ")
        .replace(/[^\w\s,.!?-]/g, "");
  
      if (!cleaned.toLowerCase().includes("interior") && 
          !cleaned.toLowerCase().includes("design")) {
        cleaned += ", interior design, high quality, 4k, detailed";
      }
  
      return cleaned;
    }
  }
  
  const WORKING_MODELS = {
    IMAGE_TO_IMAGE: [
      "stabilityai/stable-diffusion-xl-refiner-1.0",
      "runwayml/stable-diffusion-inpainting",
      "SG161222/Realistic_Vision_V5.1_noVAE"
    ],
    TEXT_TO_IMAGE: [
      "stabilityai/stable-diffusion-xl-base-1.0",
      "dreamlike-art/dreamlike-photoreal-2.0",
      "digiplay/Juggernaut_final"
    ]
  };
  
  export async function generateDesign(params: GenerationParams): Promise<GenerationResult> {
    try {
      const processedParams = {
        ...params,
        prompt: await PromptTranslator.preparePrompt(params.prompt)
      };
  
      if (processedParams.image) {
        processedParams.image = await ImageProcessor.prepareImage(processedParams.image);
      }
  
      const models = processedParams.image 
        ? WORKING_MODELS.IMAGE_TO_IMAGE 
        : WORKING_MODELS.TEXT_TO_IMAGE;
  
      return await tryModels(models, processedParams);
    } catch (error) {
      console.error("Generation failed:", error);
      throw error instanceof Error ? error : new Error("Generation failed");
    }
  }
  
  async function tryModels(models: string[], params: GenerationParams): Promise<GenerationResult> {
    const errors: ModelError[] = [];
    
    for (const model of models) {
      try {
        console.log(`Trying model: ${model}`);
        const result = await tryModelGeneration(model, params);
        return result;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        errors.push({ model, error: errorMessage });
        console.warn(`Model ${model} failed:`, errorMessage);
        
        if (errorMessage.includes("loading")) {
          await new Promise(resolve => setTimeout(resolve, 20000));
        }
      }
    }
  
    throw new Error(`All models failed:\n${errors.map(e => `- ${e.model}: ${e.error}`).join('\n')}`);
  }
  
  async function tryModelGeneration(
    model: string,
    params: GenerationParams
  ): Promise<GenerationResult> {
    const startTime = Date.now();
    const url = `${BASE_URL}/${model}`;
  
    // Check model status
    const statusResponse = await fetch(url, {
      headers: { "Authorization": `Bearer ${HF_TOKEN}` }
    });
  
    if (statusResponse.status === 404) {
      throw new Error("Model not found");
    }
  
    if (statusResponse.status === 503) {
      const errorData = await statusResponse.json().catch(() => ({}));
      throw new Error(`Model loading. Try in ${errorData.estimated_time || 30}s`);
    }
  
    // Prepare request
    const request = await prepareAPIRequest(model, params);
  
    // Send request
    const response = await fetch(url, request);
  
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `API error: ${response.status}`);
    }
  
    // Verify response is an image
    const blob = await response.blob();
    if (!blob.type.startsWith('image/')) {
      const errorText = await blob.text();
      throw new Error(`Invalid response: ${errorText.substring(0, 200)}`);
    }
  
    return {
      imageUrl: URL.createObjectURL(blob),
      timeTaken: (Date.now() - startTime) / 1000
    };
  }
  
  async function prepareAPIRequest(
    model: string,
    params: GenerationParams
  ): Promise<RequestInit> {
    const headers = { 
      "Authorization": `Bearer ${HF_TOKEN}`,
      "Content-Type": "application/json"
    };
  
    const parameters = {
      strength: params.strength ?? 0.7,
      guidance_scale: params.guidanceScale ?? 10,
      num_inference_steps: params.steps ?? 50
    };
  
    if (params.image) {
      // For image-to-image
      const base64Image = await ImageEncoder.encodeToBase64(params.image);
      
      return {
        method: "POST",
        headers,
        body: JSON.stringify({
          inputs: {
            prompt: params.prompt,
            image: `data:image/jpeg;base64,${base64Image}`
          },
          parameters
        })
      };
    }
  
    // For text-to-image
    return {
      method: "POST",
      headers,
      body: JSON.stringify({
        inputs: params.prompt,
        parameters
      })
    };
  }
  
  async function tryParseError(response: Response): Promise<HuggingFaceAPIError> {
    try {
      return await response.json();
    } catch {
      return {};
    }
  }
  
  function getErrorMessage(error: unknown): string {
    if (error instanceof Error) return error.message;
    if (typeof error === 'string') return error;
    return "Unknown error occurred";
  }
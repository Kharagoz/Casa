// lib/promptBuilder.ts

interface RoomData {
    roomType: string;
    roomSize: string;
    style: string;
    colors: string;
    requirements: string;
    photo?: File;
  }
  
  const ROOM_TYPE_MAP: Record<string, string> = {
    living: "living room",
    bedroom: "bedroom",
    kitchen: "kitchen",
    bathroom: "bathroom",
    kids: "children's room",
    office: "home office"
  };
  
  const STYLE_MAP: Record<string, string> = {
    "Скандинавский": "Scandinavian",
    "Минимализм": "Minimalist",
    "Лофт": "Industrial loft",
    "Современный": "Modern",
    "Классический": "Classic",
    "Другой": "Custom"
  };
  
  const SIZE_MAP: Record<string, string> = {
    small: "small",
    medium: "medium-sized",
    large: "spacious"
  };
  
  export function buildInteriorPrompt(data: RoomData): string {
    const promptParts = [
      `Design a ${SIZE_MAP[data.roomSize] || ""} ${ROOM_TYPE_MAP[data.roomType] || "room"}`,
      `in ${STYLE_MAP[data.style] || "modern"} style`,
      data.colors && `with ${data.colors} color scheme`,
      data.requirements && `Special requirements: ${data.requirements}`,
      "Professional interior design",
      "Highly detailed 3D render",
      "Photorealistic, 4K resolution",
      "Natural lighting, cozy atmosphere"
    ];
  
    return promptParts.filter(Boolean).join(", ") + ".";
  }
  
  export function buildEmptyRoomPrompt(data: Omit<RoomData, "photo">): string {
    const promptParts = [
      `Empty ${ROOM_TYPE_MAP[data.roomType] || "room"} visualization`,
      `${SIZE_MAP[data.roomSize] || ""} space`,
      `in ${STYLE_MAP[data.style] || "modern"} style`,
      data.colors && `${data.colors} color palette`,
      "Architectural visualization",
      "Clean empty space with potential furniture arrangement",
      "8K render, neutral lighting"
    ];
  
    return promptParts.filter(Boolean).join(", ") + ".";
  }
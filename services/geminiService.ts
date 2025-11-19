
import { GoogleGenAI } from "@google/genai";

// Initialize Gemini
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const modelBasic = 'gemini-2.5-flash';

export const generateScript = async (topic: string, channelStyle: string, referenceContent?: string): Promise<string> => {
  try {
    let prompt = `
      You are a professional YouTube scriptwriter.
      Channel Style/Tone: ${channelStyle}
      Topic: ${topic}
    `;

    if (referenceContent) {
      prompt += `
      
      REFERENCE MATERIAL:
      The user has provided the following transcript/source material. Use this as the primary source of information, but adapt it to the requested Channel Style and Topic.
      "${referenceContent.substring(0, 8000)}" (truncated if too long)
      `;
    }

    prompt += `
      Write a concise, engaging script for a short video (approx 60-90 seconds reading time).
      Do not include visual cues in brackets, just the spoken narrative.
      Keep it punchy and engaging.
    `;

    const response = await ai.models.generateContent({
      model: modelBasic,
      contents: prompt,
    });

    return response.text || "Failed to generate script.";
  } catch (error) {
    console.error("Gemini Script Error:", error);
    throw error;
  }
};

export const translateScript = async (script: string, targetLanguage: string): Promise<string> => {
  try {
    const prompt = `
      Translate the following YouTube script into ${targetLanguage}.
      Maintain the tone, energy, and formatting.
      
      Script:
      "${script}"
    `;

    const response = await ai.models.generateContent({
      model: modelBasic,
      contents: prompt,
    });

    return response.text || "Failed to translate script.";
  } catch (error) {
    console.error("Gemini Translation Error:", error);
    throw error;
  }
};

// Helper to extract video ID
const getYoutubeVideoId = (url: string): string | null => {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};

interface YoutubeMetadata {
  title: string;
  authorName: string;
  thumbnailUrl: string;
  viewCount: number;
}

// Real YouTube Data Fetcher
// Uses oEmbed for metadata and ReturnYouTubeDislike API for view counts (publicly accessible)
export const fetchYoutubeMetadata = async (url: string): Promise<YoutubeMetadata> => {
  try {
    const videoId = getYoutubeVideoId(url);
    
    // 1. Fetch Basic Metadata (Title, Author, Thumb) via oEmbed
    const oembedRes = await fetch(`https://noembed.com/embed?url=${encodeURIComponent(url)}`);
    const oembedData = await oembedRes.json();
    
    if (oembedData.error) {
      throw new Error(oembedData.error || "Failed to fetch video data");
    }

    // 2. Fetch View Count via ReturnYouTubeDislike API (Public endpoint commonly used for this)
    let viewCount = 0;
    if (videoId) {
      try {
        const statsRes = await fetch(`https://returnyoutubedislikeapi.com/votes?videoId=${videoId}`);
        const statsData = await statsRes.json();
        viewCount = statsData.viewCount || 0;
      } catch (e) {
        console.warn("Failed to fetch stats:", e);
      }
    }

    return {
      title: oembedData.title,
      authorName: oembedData.author_name,
      thumbnailUrl: oembedData.thumbnail_url,
      viewCount: viewCount
    };
  } catch (error) {
    console.error("YouTube Fetch Error:", error);
    throw error;
  }
};

import React, { createContext, useContext, useState, useEffect, PropsWithChildren } from 'react';
import { Channel, Content, ImageStyle, Reference } from '../types';

interface AppContextType {
  channels: Channel[];
  contents: Content[];
  imageStyles: ImageStyle[];
  references: Reference[];
  
  addChannel: (channel: Channel) => void;
  updateChannel: (id: string, updates: Partial<Channel>) => void;
  deleteChannel: (id: string) => void;
  
  addContent: (content: Content) => void;
  updateContent: (id: string, updates: Partial<Content>) => void;
  
  addImageStyle: (style: ImageStyle) => void;
  updateImageStyle: (id: string, updates: Partial<ImageStyle>) => void;
  deleteImageStyle: (id: string) => void;

  addReference: (reference: Reference) => void;
  deleteReference: (id: string) => void;

  getChannel: (id: string) => Channel | undefined;
  getChannelContents: (channelId: string) => Content[];
  getReference: (id: string) => Reference | undefined;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEY_CHANNELS = 'tubefactory_db_channels_v1';
const STORAGE_KEY_CONTENTS = 'tubefactory_db_contents_v3'; // Bumped to v3 for new steps
const STORAGE_KEY_STYLES = 'tubefactory_db_styles_v1';
const STORAGE_KEY_REFERENCES = 'tubefactory_db_references_v3';

const MOCK_CHANNELS: Channel[] = [
  {
    id: 'ch_1',
    name: 'Tech Future Now',
    description: 'Daily tech news and futuristic concepts.',
    style: 'Cyberpunk, High Tech, Neon Lights, Dark Background, 8k render, unreal engine',
    voiceId: 'en-US-Male-Deep',
    targetLanguage: 'English',
    coverColor: 'bg-blue-600'
  },
  {
    id: 'ch_2',
    name: 'Curiosidades Históricas',
    description: 'Fatos curiosos sobre a história mundial.',
    style: 'Vintage, Sepia, Paper Texture, Hand Drawn, detailed illustration',
    voiceId: 'pt-BR-Male-Soft',
    targetLanguage: 'Portuguese',
    coverColor: 'bg-amber-700'
  }
];

const DEFAULT_STYLES: ImageStyle[] = [
  {
    id: 'style_1',
    name: 'Cyberpunk Neon',
    prompt: 'Cyberpunk city style, neon lights, dark atmosphere, futuristic, high contrast, cinematic lighting, 8k render',
    previewColor: 'bg-purple-500',
    imageUrl: 'https://images.unsplash.com/photo-1555680202-c86f0e12f086?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'style_2',
    name: 'Minimalist Flat',
    prompt: 'Minimalist vector art, flat colors, clean lines, simple composition, corporate memphis style, bright soft lighting',
    previewColor: 'bg-blue-400',
    imageUrl: 'https://images.unsplash.com/photo-1507608869274-2c33013d74cf?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'style_3',
    name: 'Vintage History',
    prompt: 'Vintage photograph style, sepia tones, grain texture, historical documentary feel, detailed, realistic',
    previewColor: 'bg-amber-600',
    imageUrl: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'style_4',
    name: '3D Pixar Style',
    prompt: '3D animation style, Pixar inspired, cute characters, soft bright colors, ambient occlusion, volumetric lighting',
    previewColor: 'bg-orange-500',
    imageUrl: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'style_5',
    name: 'Dark Fantasy',
    prompt: 'Dark fantasy oil painting, grim atmosphere, dramatic lighting, detailed textures, dungeons and dragons style',
    previewColor: 'bg-slate-700',
    imageUrl: 'https://images.unsplash.com/photo-1519074069444-1ba4fff66d16?auto=format&fit=crop&q=80&w=400'
  }
];

export const AppProvider: React.FC<PropsWithChildren<{}>> = ({ children }) => {
  // Initialize state
  const [channels, setChannels] = useState<Channel[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CHANNELS);
      return saved ? JSON.parse(saved) : MOCK_CHANNELS;
    } catch (e) { return MOCK_CHANNELS; }
  });

  const [contents, setContents] = useState<Content[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CONTENTS);
      return saved ? JSON.parse(saved) : [];
    } catch (e) { return []; }
  });

  const [imageStyles, setImageStyles] = useState<ImageStyle[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_STYLES);
      return saved ? JSON.parse(saved) : DEFAULT_STYLES;
    } catch (e) { return DEFAULT_STYLES; }
  });

  const [references, setReferences] = useState<Reference[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_REFERENCES);
      return saved ? JSON.parse(saved) : [];
    } catch (e) { return []; }
  });

  // Persistence
  useEffect(() => { localStorage.setItem(STORAGE_KEY_CHANNELS, JSON.stringify(channels)); }, [channels]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY_CONTENTS, JSON.stringify(contents)); }, [contents]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY_STYLES, JSON.stringify(imageStyles)); }, [imageStyles]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY_REFERENCES, JSON.stringify(references)); }, [references]);

  // CRUD Actions
  const addChannel = (channel: Channel) => setChannels(prev => [...prev, channel]);
  const updateChannel = (id: string, updates: Partial<Channel>) => setChannels(prev => prev.map(ch => ch.id === id ? { ...ch, ...updates } : ch));
  const deleteChannel = (id: string) => {
    setChannels(prev => prev.filter(ch => ch.id !== id));
    setContents(prev => prev.filter(c => c.channelId !== id));
  };

  const addContent = (content: Content) => setContents(prev => [...prev, content]);
  const updateContent = (id: string, updates: Partial<Content>) => setContents(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));

  const addImageStyle = (style: ImageStyle) => setImageStyles(prev => [...prev, style]);
  const updateImageStyle = (id: string, updates: Partial<ImageStyle>) => setImageStyles(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
  const deleteImageStyle = (id: string) => setImageStyles(prev => prev.filter(s => s.id !== id));

  const addReference = (ref: Reference) => setReferences(prev => [...prev, ref]);
  const deleteReference = (id: string) => setReferences(prev => prev.filter(r => r.id !== id));

  // Getters
  const getChannel = (id: string) => channels.find(c => c.id === id);
  const getChannelContents = (channelId: string) => contents.filter(c => c.channelId === channelId).sort((a, b) => b.createdAt - a.createdAt);
  const getReference = (id: string) => references.find(r => r.id === id);

  return (
    <AppContext.Provider value={{ 
      channels, contents, imageStyles, references,
      addChannel, updateChannel, deleteChannel,
      addContent, updateContent,
      addImageStyle, updateImageStyle, deleteImageStyle,
      addReference, deleteReference,
      getChannel, getChannelContents, getReference
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
};

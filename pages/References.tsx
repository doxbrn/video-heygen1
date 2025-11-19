
import React, { useState } from 'react';
import { useApp } from '../contexts/AppContext';
import { Reference } from '../types';
import { Plus, Trash2, Youtube, ExternalLink, Loader2, FileText, User, Eye, MessageSquare } from 'lucide-react';
import { fetchYoutubeMetadata } from '../services/geminiService';

const formatNumber = (num?: number) => {
  if (num === undefined || num === null) return '0';
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
};

const References: React.FC = () => {
  const { references, addReference, deleteReference } = useApp();
  const [isCreating, setIsCreating] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Form State
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [viewCount, setViewCount] = useState<number>(0);
  const [commentCount, setCommentCount] = useState<number>(0);
  const [transcript, setTranscript] = useState('');
  const [step, setStep] = useState<'link' | 'review'>('link');

  const handleFetch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;
    
    setLoading(true);
    setError(null);
    try {
      const data = await fetchYoutubeMetadata(url);
      setTitle(data.title);
      setAuthorName(data.authorName);
      setThumbnailUrl(data.thumbnailUrl);
      setViewCount(data.viewCount || 0);
      // Comments are not fetchable via public oembed, default to 0 or manual entry
      setCommentCount(0); 
      setStep('review');
    } catch (error) {
      console.error(error);
      setError("Failed to fetch video data. Please check the URL.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    const newRef: Reference = {
      id: `ref_${Date.now()}`,
      title: title || 'Untitled Video',
      youtubeUrl: url,
      transcript: transcript,
      thumbnailUrl: thumbnailUrl,
      authorName: authorName,
      viewCount: viewCount,
      commentCount: commentCount,
      createdAt: Date.now()
    };
    addReference(newRef);
    resetForm();
  };

  const resetForm = () => {
    setIsCreating(false);
    setUrl('');
    setTitle('');
    setAuthorName('');
    setThumbnailUrl('');
    setTranscript('');
    setViewCount(0);
    setCommentCount(0);
    setStep('link');
    setError(null);
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white">References</h2>
          <p className="text-slate-400 mt-1">Manage YouTube videos and transcripts to use as source material.</p>
        </div>
        <button 
          onClick={() => setIsCreating(true)}
          className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors font-medium shadow-lg shadow-brand-900/20"
        >
          <Plus size={18} />
          Add Reference
        </button>
      </div>

      {/* Creation Form */}
      {isCreating && (
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 animate-fade-in">
          <h3 className="text-xl font-semibold text-white mb-4">Add New Reference</h3>
          
          {step === 'link' ? (
             <form onSubmit={handleFetch} className="space-y-4">
               <div>
                 <label className="block text-sm font-medium text-slate-400 mb-1">YouTube URL</label>
                 <div className="flex gap-2">
                   <input
                    type="url"
                    required
                    placeholder="https://youtube.com/watch?v=..."
                    value={url}
                    onChange={e => setUrl(e.target.value)}
                    className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-4 py-2 text-white focus:border-brand-500 focus:outline-none"
                    autoFocus
                   />
                   <button 
                    type="submit" 
                    disabled={loading}
                    className="bg-slate-700 hover:bg-brand-600 text-white px-6 py-2 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50"
                   >
                     {loading ? <Loader2 className="animate-spin" /> : <Youtube size={20} />}
                     Fetch Data
                   </button>
                 </div>
                 {error && <p className="text-xs text-red-500 mt-2">{error}</p>}
                 <p className="text-xs text-slate-500 mt-2">We'll fetch the video title, thumbnail, view count, and channel name.</p>
               </div>
               <div className="flex justify-end">
                 <button type="button" onClick={resetForm} className="text-slate-400 hover:text-white px-4">Cancel</button>
               </div>
             </form>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row gap-6">
                {/* Preview Column */}
                <div className="w-full md:w-48 flex-shrink-0">
                   {thumbnailUrl ? (
                     <img src={thumbnailUrl} alt="Video Thumbnail" className="w-full rounded-lg border border-slate-700 shadow-lg" />
                   ) : (
                     <div className="w-full h-32 bg-slate-900 rounded-lg flex items-center justify-center text-slate-600">
                       <Youtube size={32} />
                     </div>
                   )}
                   <div className="mt-3 text-sm text-slate-300 font-medium flex items-center gap-2">
                     <User size={14} className="text-brand-400" /> {authorName || 'Unknown Channel'}
                   </div>
                </div>

                {/* Fields Column */}
                <div className="flex-1 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-1">Video Title</label>
                    <input
                      type="text"
                      value={title}
                      onChange={e => setTitle(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2 text-white focus:border-brand-500 focus:outline-none font-bold"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-400 mb-1 flex items-center gap-1"><Eye size={14}/> View Count</label>
                      <input
                        type="number"
                        value={viewCount}
                        onChange={e => setViewCount(parseInt(e.target.value) || 0)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2 text-white focus:border-brand-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-400 mb-1 flex items-center gap-1"><MessageSquare size={14}/> Comment Count</label>
                      <input
                        type="number"
                        value={commentCount}
                        onChange={e => setCommentCount(parseInt(e.target.value) || 0)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2 text-white focus:border-brand-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-1">Transcript / Source Text</label>
                    <textarea
                      rows={6}
                      value={transcript}
                      onChange={e => setTranscript(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2 text-white focus:border-brand-500 focus:outline-none text-sm font-mono"
                      placeholder="Paste the video transcript here to use it for script generation..."
                    />
                    <p className="text-xs text-slate-500 mt-1">The transcript is optional but highly recommended for accurate content generation.</p>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-700">
                <button type="button" onClick={() => setStep('link')} className="text-slate-400 hover:text-white px-4">Back</button>
                <button 
                  onClick={handleSave}
                  className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium shadow-lg shadow-green-900/20"
                >
                  Save Reference
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* List */}
      <div className="grid grid-cols-1 gap-4">
        {references.map(ref => (
          <div key={ref.id} className="bg-slate-800 border border-slate-700 rounded-xl p-4 flex flex-col sm:flex-row items-start gap-5 group hover:border-brand-500/50 transition-colors">
             {/* Thumbnail */}
             <div className="w-full sm:w-48 flex-shrink-0 aspect-video bg-slate-950 rounded-lg overflow-hidden border border-slate-700 relative">
               {ref.thumbnailUrl ? (
                 <img src={ref.thumbnailUrl} alt="" className="w-full h-full object-cover" />
               ) : (
                 <div className="w-full h-full flex items-center justify-center text-slate-700">
                    <Youtube size={24} />
                 </div>
               )}
               <div className="absolute bottom-1 right-1 bg-black/80 text-white text-[10px] px-1.5 py-0.5 rounded flex items-center gap-1">
                 <Eye size={10} /> {formatNumber(ref.viewCount)}
               </div>
             </div>

            <div className="flex-1 min-w-0 w-full">
               <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-bold text-white truncate pr-4">{ref.title}</h3>
                    <p className="text-sm text-slate-400 flex items-center gap-1 mt-1">
                      <User size={14} className="text-brand-400" /> {ref.authorName || 'Unknown Author'}
                    </p>
                  </div>
                  <button 
                    onClick={() => { if(confirm('Delete this reference?')) deleteReference(ref.id) }}
                    className="p-2 text-slate-500 hover:text-red-400 hover:bg-slate-700 rounded transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 size={18} />
                  </button>
               </div>
               
               <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                 <div className="bg-slate-900/50 p-2 rounded border border-slate-700/50">
                   <div className="text-[10px] text-slate-500 uppercase font-bold">Views</div>
                   <div className="text-white font-mono">{formatNumber(ref.viewCount)}</div>
                 </div>
                 <div className="bg-slate-900/50 p-2 rounded border border-slate-700/50">
                   <div className="text-[10px] text-slate-500 uppercase font-bold">Comments</div>
                   <div className="text-white font-mono">{formatNumber(ref.commentCount)}</div>
                 </div>
                 <div className="bg-slate-900/50 p-2 rounded border border-slate-700/50">
                   <div className="text-[10px] text-slate-500 uppercase font-bold">Transcript</div>
                   <div className="text-white font-mono">{ref.transcript ? 'Yes' : 'No'}</div>
                 </div>
                 <div className="bg-slate-900/50 p-2 rounded border border-slate-700/50 flex items-center justify-center">
                    <a href={ref.youtubeUrl} target="_blank" rel="noreferrer" className="text-brand-400 hover:underline flex items-center gap-1 text-xs">
                      <ExternalLink size={12} /> Watch
                    </a>
                 </div>
               </div>
            </div>
          </div>
        ))}

        {references.length === 0 && !isCreating && (
          <div className="text-center py-12 text-slate-500 bg-slate-800/30 rounded-xl border border-dashed border-slate-700">
            <Youtube size={48} className="mx-auto mb-3 opacity-20" />
            <p>No references saved yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default References;
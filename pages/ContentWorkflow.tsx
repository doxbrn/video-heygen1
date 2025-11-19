
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { generateScript, translateScript } from '../services/geminiService';
import { AppStep } from '../types';
import { ArrowLeft, CheckCircle, Loader2, FileText, Languages, Youtube, ClipboardCheck, Image as ImageIcon, Video, Share2 } from 'lucide-react';

const Workflow: React.FC = () => {
  const { contentId } = useParams<{ contentId: string }>();
  const navigate = useNavigate();
  const { contents, getChannel, getReference, updateContent } = useApp();
  
  const content = contents.find(c => c.id === contentId);
  const channel = content ? getChannel(content.channelId) : undefined;
  const reference = content?.referenceId ? getReference(content.referenceId) : undefined;
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Local state for edits
  const [scriptEdit, setScriptEdit] = useState('');
  const [translationEdit, setTranslationEdit] = useState('');
  const [thumbnailInput, setThumbnailInput] = useState('');
  const [videoInput, setVideoInput] = useState('');
  const [youtubeInput, setYoutubeInput] = useState('');

  // Initialize local state
  useEffect(() => {
    if (content) {
      setScriptEdit(content.originalScript || '');
      setTranslationEdit(content.translatedScript || '');
      setThumbnailInput(content.thumbnailUrl || '');
      setVideoInput(content.finalVideoUrl || '');
      setYoutubeInput(content.youtubeUrl || '');
    }
  }, [content]);

  if (!content || !channel) return <div className="text-white p-8">Project not found.</div>;

  const currentStep = content.currentStep;

  // --- Handlers ---

  const handleGenerateScript = async () => {
    setLoading(true);
    setError(null);
    try {
      const script = await generateScript(
        content.topic, 
        channel.style, 
        reference?.transcript 
      );
      
      updateContent(content.id, { 
        originalScript: script, 
        currentStep: AppStep.SCRIPT,
        status: 'scripting'
      });
    } catch (e) {
      setError("Failed to generate script. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmScript = () => {
      updateContent(content.id, { 
        originalScript: scriptEdit, 
        currentStep: AppStep.TRANSLATION,
        status: 'translating'
      });
  };

  const handleTranslate = async () => {
    setLoading(true);
    setError(null);
    try {
      const src = scriptEdit || content.originalScript || '';
      const translated = await translateScript(src, channel.targetLanguage);
      updateContent(content.id, { 
        originalScript: scriptEdit, // Save script edits
        translatedScript: translated, 
        currentStep: AppStep.THUMBNAIL,
        status: 'production' 
      });
    } catch (e) {
      setError("Translation failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveTranslation = () => {
      updateContent(content.id, {
          translatedScript: translationEdit,
          currentStep: AppStep.THUMBNAIL,
          status: 'production'
      });
  };

  // Manual Step Handlers
  const handleSaveThumbnail = () => {
    if(!thumbnailInput.trim()) return;
    updateContent(content.id, {
      thumbnailUrl: thumbnailInput,
      currentStep: AppStep.VIDEO
    });
  };

  const handleSaveVideo = () => {
    if(!videoInput.trim()) return;
    updateContent(content.id, {
      finalVideoUrl: videoInput,
      currentStep: AppStep.PUBLISH
    });
  };

  const handlePublish = () => {
    updateContent(content.id, {
      youtubeUrl: youtubeInput, // Can be empty if just marking as done
      status: 'published',
      publishedAt: Date.now(),
      currentStep: AppStep.PUBLISH // Stays on 6
    });
    navigate(`/channels/${channel.id}`);
  };

  // --- UI Components ---

  const StepIcon = ({ step, icon: Icon }: { step: AppStep, icon: any }) => {
    const isCompleted = currentStep > step || (currentStep === step && content.status === 'published');
    const isCurrent = currentStep === step && content.status !== 'published';

    return (
      <div className={`flex flex-col items-center gap-2 relative z-10`}>
        <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all border-2 
          ${isCompleted ? 'bg-green-500 border-green-500 text-white' : 
            isCurrent ? 'bg-brand-600 border-brand-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.5)]' : 
            'bg-slate-800 border-slate-600 text-slate-500'}`}>
          {isCompleted ? <CheckCircle size={18} /> : <Icon size={18} />}
        </div>
        <span className={`text-[10px] uppercase font-bold tracking-wider ${isCurrent ? 'text-brand-400' : 'text-slate-600'}`}>
          {AppStep[step]}
        </span>
      </div>
    );
  };

  const ProgressBar = () => (
    <div className="relative flex justify-between items-center mb-12 px-8">
      {/* Connecting Line */}
      <div className="absolute left-8 right-8 top-5 h-0.5 bg-slate-700 -z-0"></div>
      <div 
        className="absolute left-8 top-5 h-0.5 bg-green-500 -z-0 transition-all duration-500" 
        style={{ width: content.status === 'published' ? 'calc(100% - 4rem)' : `${((currentStep - 1) / 5) * (100 - 10)}%` }}
      ></div>

      <StepIcon step={AppStep.TOPIC} icon={FileText} />
      <StepIcon step={AppStep.SCRIPT} icon={ClipboardCheck} />
      <StepIcon step={AppStep.TRANSLATION} icon={Languages} />
      <StepIcon step={AppStep.THUMBNAIL} icon={ImageIcon} />
      <StepIcon step={AppStep.VIDEO} icon={Video} />
      <StepIcon step={AppStep.PUBLISH} icon={Share2} />
    </div>
  );

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link to={`/channels/${channel.id}`} className="p-2 bg-slate-800 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            Workflow: {content.topic}
            <span className="px-2 py-0.5 rounded text-xs bg-slate-700 text-slate-300 font-normal border border-slate-600">
              {channel.name}
            </span>
          </h1>
        </div>
      </div>

      <ProgressBar />

      {/* Main Work Area */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden min-h-[500px] flex flex-col">
        
        {/* Step 1: Generate Script */}
        {currentStep === AppStep.TOPIC && (
          <div className="p-8 flex flex-col h-full justify-center items-center text-center space-y-6">
            <div className="w-20 h-20 bg-brand-900/50 rounded-full flex items-center justify-center text-brand-400 mb-4">
              <FileText size={40} />
            </div>
            <h2 className="text-2xl font-bold text-white">Step 1: Generate Script</h2>
            <p className="text-slate-400 max-w-md">
              AI will generate a script based on your topic <strong>"{content.topic}"</strong>.
            </p>
            {reference ? (
              <div className="bg-slate-900 p-4 rounded-lg border border-slate-600 max-w-lg w-full text-left">
                <div className="flex items-center gap-2 text-brand-400 font-bold mb-2">
                   <Youtube size={18} />
                   Using Reference Material
                </div>
                <p className="text-white font-medium">{reference.title}</p>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">{reference.transcript}</p>
              </div>
            ) : (
              <div className="text-slate-500 text-sm">No reference selected. Script will be generated from topic only.</div>
            )}

            <button 
              onClick={handleGenerateScript}
              disabled={loading}
              className="bg-brand-600 hover:bg-brand-700 disabled:bg-brand-800 disabled:cursor-not-allowed text-white px-8 py-3 rounded-lg font-semibold flex items-center gap-2 text-lg shadow-lg shadow-brand-900/20"
            >
              {loading ? <Loader2 className="animate-spin" /> : <FileText />}
              Generate Script
            </button>
          </div>
        )}

        {/* Step 2: Edit Script */}
        {currentStep === AppStep.SCRIPT && (
          <div className="p-6 flex flex-col h-full">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-white">Step 2: Review & Edit Script</h2>
              <div className="flex gap-2">
                <button 
                  onClick={handleGenerateScript} 
                  disabled={loading}
                  className="text-sm text-slate-400 hover:text-white px-3 py-1 border border-slate-700 rounded hover:bg-slate-700"
                >
                  Regenerate
                </button>
              </div>
            </div>
            
            <div className="flex-1 bg-slate-900 rounded-lg p-4 border border-slate-700 mb-6 overflow-hidden flex flex-col">
              <label className="text-xs text-slate-500 mb-2 uppercase font-bold tracking-wider">Original Script (Editable)</label>
              <textarea 
                className="flex-1 bg-transparent text-slate-200 focus:outline-none resize-none font-mono text-sm leading-relaxed"
                value={scriptEdit}
                onChange={(e) => setScriptEdit(e.target.value)}
              />
            </div>

            <div className="flex justify-end gap-3">
               <button 
                onClick={handleConfirmScript}
                className="text-slate-300 hover:text-white px-4 py-2"
               >
                 Skip Translation (Save Only)
               </button>
               <button 
                onClick={handleTranslate}
                disabled={loading}
                className="bg-brand-600 hover:bg-brand-700 disabled:bg-slate-700 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2"
              >
                {loading ? <Loader2 className="animate-spin" /> : <Languages />}
                Translate to {channel.targetLanguage}
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Final Translation */}
        {currentStep === AppStep.TRANSLATION && (
          <div className="p-6 flex flex-col h-full">
             <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-white">Step 3: Final Translation</h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1 mb-6 min-h-0">
              <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700 overflow-auto flex flex-col">
                 <label className="text-xs text-slate-500 mb-2 block uppercase font-bold">Original Script</label>
                 <p className="text-slate-400 text-sm whitespace-pre-wrap font-mono">{scriptEdit || content.originalScript}</p>
              </div>
              <div className="bg-slate-900 rounded-lg p-4 border border-slate-700 flex flex-col">
                 <label className="text-xs text-brand-400 mb-2 block uppercase font-bold flex items-center gap-2">
                   <Languages size={14} />
                   {channel.targetLanguage} Translation (Editable)
                 </label>
                 <textarea 
                  className="flex-1 bg-transparent text-white focus:outline-none resize-none font-mono text-sm leading-relaxed"
                  value={translationEdit}
                  onChange={(e) => setTranslationEdit(e.target.value)}
                />
              </div>
            </div>

            <div className="flex justify-end">
               <button 
                onClick={handleSaveTranslation}
                className="bg-brand-600 hover:bg-brand-700 text-white px-8 py-3 rounded-lg font-bold flex items-center gap-2 shadow-lg shadow-brand-900/20"
              >
                <ImageIcon size={20} />
                Confirm & Next: Thumbnail
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Thumbnail */}
        {currentStep === AppStep.THUMBNAIL && (
          <div className="p-8 flex flex-col h-full justify-center items-center text-center space-y-6">
            <div className="w-20 h-20 bg-purple-900/50 rounded-full flex items-center justify-center text-purple-400 mb-4">
              <ImageIcon size={40} />
            </div>
            <h2 className="text-2xl font-bold text-white">Step 4: Production - Thumbnail</h2>
            <p className="text-slate-400 max-w-md">
              Create your thumbnail externally and paste the URL here.
            </p>

            <div className="w-full max-w-lg text-left">
               <label className="block text-sm text-slate-400 mb-1">Thumbnail Image URL</label>
               <input 
                 type="url"
                 placeholder="https://..."
                 className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white focus:border-purple-500 focus:outline-none mb-4"
                 value={thumbnailInput}
                 onChange={(e) => setThumbnailInput(e.target.value)}
                 autoFocus
               />
               {thumbnailInput && (
                 <div className="w-full aspect-video bg-slate-950 rounded-lg border border-slate-700 overflow-hidden mb-4">
                    <img src={thumbnailInput} alt="Preview" className="w-full h-full object-cover" />
                 </div>
               )}
            </div>

            <button 
              onClick={handleSaveThumbnail}
              disabled={!thumbnailInput.trim()}
              className="bg-purple-600 hover:bg-purple-700 disabled:bg-slate-700 disabled:text-slate-500 text-white px-8 py-3 rounded-lg font-semibold flex items-center gap-2 shadow-lg shadow-purple-900/20"
            >
              <Video size={20} />
              Save Thumbnail & Next
            </button>
          </div>
        )}

        {/* Step 5: Video URL */}
        {currentStep === AppStep.VIDEO && (
          <div className="p-8 flex flex-col h-full justify-center items-center text-center space-y-6">
            <div className="w-20 h-20 bg-blue-900/50 rounded-full flex items-center justify-center text-blue-400 mb-4">
              <Video size={40} />
            </div>
            <h2 className="text-2xl font-bold text-white">Step 5: Production - Final Video</h2>
            <p className="text-slate-400 max-w-md">
              Paste the URL of the final rendered video file (e.g. Drive, Dropbox, or S3 link).
            </p>

            <div className="w-full max-w-lg text-left">
               <label className="block text-sm text-slate-400 mb-1">Final Video URL</label>
               <input 
                 type="url"
                 placeholder="https://..."
                 className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white focus:border-blue-500 focus:outline-none mb-4"
                 value={videoInput}
                 onChange={(e) => setVideoInput(e.target.value)}
                 autoFocus
               />
            </div>

            <button 
              onClick={handleSaveVideo}
              disabled={!videoInput.trim()}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:text-slate-500 text-white px-8 py-3 rounded-lg font-semibold flex items-center gap-2 shadow-lg shadow-blue-900/20"
            >
              <Share2 size={20} />
              Save Video & Proceed to Publish
            </button>
          </div>
        )}

        {/* Step 6: Publish */}
        {(currentStep === AppStep.PUBLISH || content.status === 'published') && (
          <div className="p-8 flex flex-col h-full justify-center items-center text-center space-y-6">
            <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-4 transition-all ${content.status === 'published' ? 'bg-green-500/20 text-green-500' : 'bg-red-900/30 text-red-500'}`}>
              {content.status === 'published' ? <CheckCircle size={48} /> : <Youtube size={48} />}
            </div>
            
            <h2 className="text-3xl font-bold text-white">
              {content.status === 'published' ? 'Content Published!' : 'Step 6: Publish to YouTube'}
            </h2>
            
            {content.status !== 'published' && (
              <p className="text-slate-400 max-w-md">
                Upload your video to YouTube and paste the final link here to complete the workflow.
              </p>
            )}

            <div className="w-full max-w-lg text-left space-y-4">
               <div>
                  <label className="block text-sm text-slate-400 mb-1">YouTube Video Link {content.status === 'published' ? '(Final)' : ''}</label>
                  <input 
                    type="url"
                    placeholder="https://youtube.com/watch?v=..."
                    className={`w-full bg-slate-950 border rounded-lg px-4 py-3 text-white focus:outline-none ${content.status === 'published' ? 'border-green-500/50 text-green-400' : 'border-slate-700 focus:border-red-500'}`}
                    value={youtubeInput}
                    onChange={(e) => setYoutubeInput(e.target.value)}
                    readOnly={content.status === 'published'}
                  />
               </div>
            </div>

            {content.status !== 'published' ? (
              <button 
                onClick={handlePublish}
                className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-lg font-bold flex items-center gap-2 shadow-lg shadow-red-900/20 text-lg mt-4"
              >
                <Share2 size={20} />
                Mark as Published
              </button>
            ) : (
              <div className="flex gap-4 mt-4">
                <a 
                  href={youtubeInput} 
                  target="_blank" 
                  rel="noreferrer"
                  className="bg-slate-700 hover:bg-slate-600 text-white px-6 py-2 rounded-lg flex items-center gap-2"
                >
                  <Youtube size={18} /> Watch Video
                </a>
                <Link 
                  to={`/channels/${channel.id}`}
                  className="bg-slate-700 hover:bg-slate-600 text-white px-6 py-2 rounded-lg"
                >
                  Back to Channel
                </Link>
              </div>
            )}
          </div>
        )}

        {/* Error Banner */}
        {error && (
          <div className="bg-red-900/50 border-t border-red-500/50 p-4 text-red-200 text-sm text-center">
            {error}
          </div>
        )}
      </div>
    </div>
  );
};

export default Workflow;

import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { X, Image, BarChart2, Code, Plus, Trash2, Sparkles, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const PostComposerModal: React.FC = () => {
  const { 
    currentUser, 
    addPost, 
    isPostComposerOpen, 
    setIsPostComposerOpen 
  } = useApp();

  const [content, setContent] = useState('');
  const [category, setCategory] = useState('Design');
  const [tagsInput, setTagsInput] = useState('Aces_made_it, AcesNetwork');
  
  // Media types: 'none' | 'image' | 'poll' | 'code'
  const [activeMediaType, setActiveMediaType] = useState<'none' | 'image' | 'poll' | 'code'>('none');
  const [mediaUrl, setMediaUrl] = useState('');
  
  // Poll state
  const [pollOptions, setPollOptions] = useState<string[]>(['Option 1', 'Option 2']);
  
  // Code snippet state
  const [codeLanguage, setCodeLanguage] = useState('typescript');
  const [codeContent, setCodeContent] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isPostComposerOpen) return null;

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        if (evt.target?.result) {
          setMediaUrl(evt.target.result as string);
          setActiveMediaType('image');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddPollOption = () => {
    if (pollOptions.length < 5) {
      setPollOptions(prev => [...prev, `Option ${prev.length + 1}`]);
    }
  };

  const handlePollOptionChange = (index: number, val: string) => {
    setPollOptions(prev => prev.map((opt, i) => i === index ? val : opt));
  };

  const handleRemovePollOption = (index: number) => {
    if (pollOptions.length > 2) {
      setPollOptions(prev => prev.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && activeMediaType === 'none') return;

    const parsedTags = tagsInput
      .split(',')
      .map(t => t.trim().replace(/^#/, ''))
      .filter(Boolean);

    addPost({
      content,
      category,
      tags: parsedTags,
      mediaUrl: activeMediaType === 'image' ? mediaUrl : undefined,
      mediaType: activeMediaType === 'none' ? undefined : activeMediaType,
      codeSnippet: activeMediaType === 'code' ? { language: codeLanguage, code: codeContent } : undefined,
      pollOptions: activeMediaType === 'poll' ? pollOptions.map(t => ({ text: t, votes: 0 })) : undefined
    });

    // Reset form
    setContent('');
    setActiveMediaType('none');
    setMediaUrl('');
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="relative w-full max-w-xl bg-zinc-900 border border-zinc-800 rounded-2xl p-5 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-400" />
              <h3 className="text-lg font-bold text-zinc-100 font-display">Create Aces Stream</h3>
            </div>
            <button
              onClick={() => setIsPostComposerOpen(false)}
              className="p-1 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto space-y-4 py-3 pr-1">
            
            {/* Author Banner */}
            <div className="flex items-center gap-3">
              <img
                src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'}
                alt={currentUser?.name}
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full object-cover border border-zinc-700 shrink-0"
              />
              <div>
                <span className="text-sm font-bold text-zinc-100">{currentUser?.name || 'Creator'}</span>
                <span className="text-xs text-zinc-400 block">Posting as @{currentUser?.handle || 'creator'}</span>
              </div>
            </div>

            {/* Post Content Textarea */}
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="What's on your mind? Share insights, designs, or code with Aces_made_it..."
              rows={4}
              className="w-full p-3.5 rounded-xl bg-zinc-950 border border-zinc-800/80 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-purple-500/80 resize-none"
            />

            {/* Media Attachment Selector Tabs */}
            <div className="flex items-center gap-2 border-b border-zinc-800 pb-2">
              <span className="text-xs font-semibold text-zinc-400 mr-2">Attach:</span>
              
              <button
                type="button"
                onClick={() => {
                  setActiveMediaType(activeMediaType === 'image' ? 'none' : 'image');
                  if (!mediaUrl) fileInputRef.current?.click();
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  activeMediaType === 'image' ? 'bg-purple-600 text-white' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                }`}
              >
                <Image className="w-3.5 h-3.5" />
                <span>Photo</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveMediaType(activeMediaType === 'poll' ? 'none' : 'poll')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  activeMediaType === 'poll' ? 'bg-purple-600 text-white' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                }`}
              >
                <BarChart2 className="w-3.5 h-3.5" />
                <span>Poll</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveMediaType(activeMediaType === 'code' ? 'none' : 'code')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  activeMediaType === 'code' ? 'bg-purple-600 text-white' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                }`}
              >
                <Code className="w-3.5 h-3.5" />
                <span>Code Block</span>
              </button>
            </div>

            {/* Hidden File Input */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageFile}
              accept="image/*"
              className="hidden"
            />

            {/* Image Preview & URL Box */}
            {activeMediaType === 'image' && (
              <div className="space-y-2 p-3 rounded-xl bg-zinc-950 border border-zinc-800">
                <input
                  type="text"
                  value={mediaUrl}
                  onChange={(e) => setMediaUrl(e.target.value)}
                  placeholder="Paste Image URL or use local file..."
                  className="w-full px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-xs text-zinc-200"
                />
                {mediaUrl && (
                  <div className="relative rounded-lg overflow-hidden max-h-48">
                    <img src={mediaUrl} alt="Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                )}
              </div>
            )}

            {/* Poll Builder */}
            {activeMediaType === 'poll' && (
              <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2">
                <p className="text-xs font-bold text-zinc-300 mb-2">Configure Poll Options:</p>
                {pollOptions.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => handlePollOptionChange(idx, e.target.value)}
                      placeholder={`Option ${idx + 1}`}
                      className="flex-1 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-xs text-zinc-100"
                    />
                    {pollOptions.length > 2 && (
                      <button
                        type="button"
                        onClick={() => handleRemovePollOption(idx)}
                        className="p-1.5 text-zinc-400 hover:text-rose-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
                {pollOptions.length < 5 && (
                  <button
                    type="button"
                    onClick={handleAddPollOption}
                    className="flex items-center gap-1 text-xs text-purple-400 font-semibold pt-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Option</span>
                  </button>
                )}
              </div>
            )}

            {/* Code Snippet Builder */}
            {activeMediaType === 'code' && (
              <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-zinc-300">Code Snippet:</span>
                  <select
                    value={codeLanguage}
                    onChange={(e) => setCodeLanguage(e.target.value)}
                    className="px-2 py-1 rounded bg-zinc-900 border border-zinc-700 text-xs text-zinc-300"
                  >
                    <option value="typescript">TypeScript</option>
                    <option value="javascript">JavaScript</option>
                    <option value="glsl">GLSL Shader</option>
                    <option value="rust">Rust</option>
                    <option value="python">Python</option>
                    <option value="css">CSS / Tailwind</option>
                  </select>
                </div>
                <textarea
                  value={codeContent}
                  onChange={(e) => setCodeContent(e.target.value)}
                  placeholder="// Paste your code snippet here..."
                  rows={4}
                  className="w-full p-3 rounded-lg bg-zinc-900 border border-zinc-700 font-mono text-xs text-purple-200 focus:outline-none"
                />
              </div>
            )}

            {/* Category and Tags input */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div>
                <label className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-200"
                >
                  <option value="Design">Design</option>
                  <option value="Tech & AI">Tech & AI</option>
                  <option value="Crypto">Crypto</option>
                  <option value="Gaming">Gaming</option>
                  <option value="Creative Atelier">Creative Atelier</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">Tags (Comma Separated)</label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="UI, Generative, WebGL"
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-200"
                />
              </div>
            </div>

            {/* Footer Submit Button */}
            <div className="pt-3 border-t border-zinc-800 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsPostComposerOpen(false)}
                className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-purple-900/40 transition-all cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Publish Aces Post</span>
              </button>
            </div>

          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

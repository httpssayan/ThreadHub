import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import { Plus, Trash2, GripVertical, Send, ArrowLeft, Hash, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { threadAPI } from '@/api';

const MAX_SEGMENTS = 20;
const MAX_CHARS = 1000;

function SegmentEditor({ segment, index, total, onChange, onDelete, onAdd }) {
  const charCount = (segment.content || '').length;
  const isOver = charCount > MAX_CHARS;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      className="group relative bg-white dark:bg-ink-900 rounded-xl border border-ink-200 dark:border-ink-800 focus-within:border-amber-400 dark:focus-within:border-amber-500 transition-colors"
    >
      <div className="flex items-start gap-3 p-4">
        <div className="flex flex-col items-center gap-1 pt-1">
          <span className="text-xs font-mono text-ink-400 font-semibold w-5 text-center">{index + 1}</span>
          <GripVertical size={14} className="text-ink-300 cursor-grab active:cursor-grabbing" />
        </div>
        <textarea
          value={segment.content || ''}
          onChange={e => onChange(e.target.value)}
          placeholder={index === 0 ? "Start your thread here..." : "Continue your thought..."}
          rows={3}
          className={`flex-1 resize-none bg-transparent text-ink-900 dark:text-white placeholder-ink-400 focus:outline-none text-sm leading-relaxed ${isOver ? 'text-red-500' : ''}`}
        />
        {total > 1 && (
          <button
            onClick={onDelete}
            className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-ink-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all flex-shrink-0"
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>

      <div className="flex items-center justify-between px-4 pb-3">
        <span className={`text-xs font-mono ${isOver ? 'text-red-500' : charCount > MAX_CHARS * 0.85 ? 'text-amber-500' : 'text-ink-300'}`}>
          {charCount}/{MAX_CHARS}
        </span>
        {index === total - 1 && total < MAX_SEGMENTS && (
          <button
            onClick={onAdd}
            className="flex items-center gap-1.5 text-xs text-amber-600 hover:text-amber-700 font-medium transition-colors"
          >
            <Plus size={14} />
            Add segment
          </button>
        )}
      </div>
    </motion.div>
  );
}

export default function CreateThreadPage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [segments, setSegments] = useState([{ id: '1', content: '' }]);
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const addSegment = () => {
    if (segments.length >= MAX_SEGMENTS) return;
    setSegments(s => [...s, { id: Date.now().toString(), content: '' }]);
  };

  const updateSegment = (id, content) => {
    setSegments(s => s.map(seg => seg.id === id ? { ...seg, content } : seg));
  };

  const deleteSegment = (id) => {
    setSegments(s => s.filter(seg => seg.id !== id));
  };

  const addTag = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const tag = tagInput.trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
      if (tag && !tags.includes(tag) && tags.length < 5) {
        setTags(t => [...t, tag]);
        setTagInput('');
      }
    }
  };

  const removeTag = (tag) => setTags(t => t.filter(x => x !== tag));

  const handleSubmit = async () => {
    if (!title.trim()) { toast.error('Please add a title'); return; }
    const validSegments = segments.filter(s => s.content && s.content.trim());
    if (!validSegments.length) { toast.error('Add some content to your thread'); return; }

    const hasOverflow = segments.some(s => s.content && s.content.length > MAX_CHARS);
    if (hasOverflow) { toast.error('A segment exceeds the character limit'); return; }

    setIsSubmitting(true);
    try {
      const res = await threadAPI.create({
        title: title.trim(),
        segments: validSegments.map((s, i) => ({ content: s.content, order: i })),
        tags,
      });
      toast.success('Thread published!');
      navigate(`/thread/${res.data.thread._id}`);
    } catch (err) {
      toast.error(err.message || 'Failed to publish thread');
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalChars = segments.reduce((acc, s) => acc + (s.content || '').length, 0);
  const isValid = title.trim() && segments.some(s => s.content && s.content.trim());

  return (
    <div className="min-h-screen">
      <div className="sticky top-0 z-30 bg-white/90 dark:bg-ink-950/90 backdrop-blur-md border-b border-ink-100 dark:border-ink-800">
        <div className="flex items-center justify-between px-4 py-3">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-ink-600 dark:text-ink-400 hover:text-ink-900 dark:hover:text-white transition-colors text-sm">
            <ArrowLeft size={18} />
            Back
          </button>
          <h1 className="font-display font-bold text-ink-900 dark:text-white">New Thread</h1>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleSubmit}
            disabled={!isValid || isSubmitting}
            className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white font-semibold px-4 py-2 rounded-xl text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
          >
            <Send size={14} />
            {isSubmitting ? 'Publishing...' : 'Publish'}
          </motion.button>
        </div>
      </div>

      <div className="p-4 md:p-6 space-y-5 pb-24">
        <div>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Give your thread a compelling title..."
            maxLength={150}
            className="w-full text-2xl font-display font-bold text-ink-900 dark:text-white placeholder-ink-300 dark:placeholder-ink-700 bg-transparent focus:outline-none"
          />
          <div className="h-0.5 bg-ink-100 dark:bg-ink-800 mt-2" />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">
              Thread Segments ({segments.length}/{MAX_SEGMENTS})
            </p>
            <span className="text-xs text-ink-400 font-mono">{totalChars} chars total</span>
          </div>

          <Reorder.Group axis="y" values={segments} onReorder={setSegments} className="space-y-3">
            <AnimatePresence>
              {segments.map((seg, i) => (
                <Reorder.Item key={seg.id} value={seg}>
                  <SegmentEditor
                    segment={seg}
                    index={i}
                    total={segments.length}
                    onChange={(content) => updateSegment(seg.id, content)}
                    onDelete={() => deleteSegment(seg.id)}
                    onAdd={addSegment}
                  />
                </Reorder.Item>
              ))}
            </AnimatePresence>
          </Reorder.Group>

          {segments.length < MAX_SEGMENTS && (
            <button
              onClick={addSegment}
              className="w-full py-3 border-2 border-dashed border-ink-200 dark:border-ink-800 rounded-xl text-ink-400 hover:text-ink-600 hover:border-ink-300 dark:hover:border-ink-700 transition-colors text-sm flex items-center justify-center gap-2"
            >
              <Plus size={16} />
              Add segment
            </button>
          )}
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-400 mb-2">Tags (up to 5)</p>
          <div className="flex flex-wrap gap-2 mb-2">
            <AnimatePresence>
              {tags.map(tag => (
                <motion.span
                  key={tag}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="flex items-center gap-1.5 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 text-sm px-3 py-1 rounded-full"
                >
                  <Hash size={12} />
                  {tag}
                  <button onClick={() => removeTag(tag)} className="hover:text-red-500 transition-colors">
                    <X size={12} />
                  </button>
                </motion.span>
              ))}
            </AnimatePresence>
          </div>
          {tags.length < 5 && (
            <div className="flex items-center gap-2 bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-800 rounded-xl px-3 py-2.5 focus-within:border-amber-400 transition-colors">
              <Hash size={14} className="text-ink-400" />
              <input
                type="text"
                value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                onKeyDown={addTag}
                placeholder="Add tags (press Enter)"
                className="flex-1 bg-transparent text-sm text-ink-900 dark:text-white placeholder-ink-400 focus:outline-none"
              />
            </div>
          )}
        </div>

        <div className="bg-amber-50 dark:bg-amber-900/10 rounded-xl p-4 text-sm text-amber-800 dark:text-amber-300 border border-amber-100 dark:border-amber-900/30">
          <p className="font-medium mb-1">💡 Markdown supported</p>
          <p className="text-amber-700 dark:text-amber-400 text-xs">
            Use **bold**, *italic*, `code`, and [links](url) in your segments.
          </p>
        </div>
      </div>
    </div>
  );
}
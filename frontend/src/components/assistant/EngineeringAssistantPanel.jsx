import React, { useState, useEffect, useRef } from 'react';
import {
  Bot,
  Send,
  Loader2,
  Trash2,
  Sparkles,
  Activity,
  Compass,
  Gauge,
  Shield,
  User,
  AlertCircle,
  Plus,
} from 'lucide-react';
import { assistantAPI } from '../../services/api';
import ArchitectureChangePreview from './ArchitectureChangePreview';
import ImpactAnalysisModal from './ImpactAnalysisModal';
import TechnologyAdvisorModal from './TechnologyAdvisorModal';
import BottleneckReviewModal from './BottleneckReviewModal';
import SecurityReviewModal from './SecurityReviewModal';

const SUGGESTED_QUESTIONS = [
  'What happens if my database goes down?',
  'What happens if traffic increases 10x?',
  'Replace MongoDB with PostgreSQL',
  'Add Redis caching to backend services',
  'Explain how authentication works in this system',
  'Which services depend on the database?',
  'Identify architectural bottlenecks and SPOFs',
];

const MessageBubble = ({
  msg,
  onApplyProposal,
  onRejectProposal,
  isApplyingProposal,
}) => {
  const isUser = msg.role === 'user';

  return (
    <div className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div className="w-7 h-7 rounded-lg bg-primary-600/30 border border-primary-500/40 flex items-center justify-center text-primary-300 shrink-0 mt-0.5">
          <Bot size={15} />
        </div>
      )}

      <div
        className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed space-y-2 ${
          isUser
            ? 'bg-primary-600 text-white rounded-tr-none'
            : 'bg-dark-800/90 text-slate-200 border border-slate-700/60 rounded-tl-none shadow-md'
        }`}
      >
        {/* Render text with basic markdown formatting */}
        <div className="whitespace-pre-wrap space-y-1">
          {msg.content}
        </div>

        {/* Embedded Architecture Change Preview if this message holds a proposal */}
        {msg.proposalData && msg.actionType === 'modification_proposal' && (
          <ArchitectureChangePreview
            proposal={msg.proposalData}
            onApply={() => onApplyProposal(msg.proposalData)}
            onReject={() => onRejectProposal(msg._id || msg.timestamp)}
            isApplying={isApplyingProposal}
          />
        )}

        <div className="text-[10px] text-slate-400 text-right opacity-70">
          {new Date(msg.timestamp || Date.now()).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </div>
      </div>

      {isUser && (
        <div className="w-7 h-7 rounded-lg bg-slate-700 flex items-center justify-center text-slate-300 shrink-0 mt-0.5">
          <User size={15} />
        </div>
      )}
    </div>
  );
};

const EngineeringAssistantPanel = ({
  generationId,
  currentArchitecture,
  onArchitectureModified,
}) => {
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [isApplyingProposal, setIsApplyingProposal] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Modals
  const [showImpactModal, setShowImpactModal] = useState(false);
  const [showTechModal, setShowTechModal] = useState(false);
  const [showBottleneckModal, setShowBottleneckModal] = useState(false);
  const [showSecurityModal, setShowSecurityModal] = useState(false);

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  // Load or initialize conversation for this generation
  useEffect(() => {
    if (!generationId) return;
    let isMounted = true;

    const initConversation = async () => {
      try {
        const { data: conv } = await assistantAPI.createConversation(
          generationId,
          'Architecture Engineering Assistant'
        );
        if (isMounted) {
          setConversation(conv);
          setMessages(conv.messages || []);
        }
      } catch (err) {
        console.error('Failed to init conversation', err);
      }
    };

    initConversation();
    return () => {
      isMounted = false;
    };
  }, [generationId]);

  const handleSendMessage = async (customText = null) => {
    const textToSend = customText || inputMessage;
    if (!textToSend.trim() || !generationId) return;

    setErrorMsg('');
    setInputMessage('');

    const optimisticUserMsg = {
      role: 'user',
      content: textToSend.trim(),
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticUserMsg]);
    setLoading(true);

    try {
      const { data } = await assistantAPI.chat({
        generationId,
        conversationId: conversation?._id,
        message: textToSend.trim(),
        architectureOverride: currentArchitecture,
      });

      if (data.reply) {
        setMessages((prev) => [...prev, data.reply]);
      }
      if (data.conversationId && !conversation?._id) {
        setConversation((prev) => ({ ...prev, _id: data.conversationId }));
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to get response from assistant.');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyProposal = async (proposal) => {
    if (!generationId || !proposal) return;
    setIsApplyingProposal(true);
    setErrorMsg('');

    try {
      const { data } = await assistantAPI.applyModification({
        generationId,
        proposal,
        currentArchitecture,
      });

      // Notify parent to update architecture state
      if (data.architecture) {
        onArchitectureModified?.(data);
      }

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `✅ Successfully applied: "${data.summary}". A pre-modification version checkpoint was saved so you can rollback anytime.`,
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to apply architecture modification.');
    } finally {
      setIsApplyingProposal(false);
    }
  };

  const handleRejectProposal = (msgKey) => {
    setMessages((prev) =>
      prev.map((m) => {
        if ((m._id && m._id === msgKey) || m.timestamp === msgKey) {
          return {
            ...m,
            proposalData: null,
            content: `${m.content}\n\n*(Change proposal was dismissed by user.)*`,
          };
        }
        return m;
      })
    );
  };

  const handleClearConversation = async () => {
    if (!conversation?._id) {
      setMessages([]);
      return;
    }
    if (!window.confirm('Clear all conversation messages?')) return;

    try {
      await assistantAPI.deleteConversation(conversation._id);
      const { data: newConv } = await assistantAPI.createConversation(
        generationId,
        'Architecture Engineering Assistant'
      );
      setConversation(newConv);
      setMessages([]);
    } catch (err) {
      console.error(err);
      setMessages([]);
    }
  };

  return (
    <div className="flex flex-col h-full bg-dark-900/90 border border-slate-700/60 rounded-xl overflow-hidden shadow-2xl relative">
      {/* Top Header & Tool Pills */}
      <div className="p-3.5 border-b border-slate-700/60 bg-slate-900/80">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <Bot size={18} className="text-primary-400" />
            <h3 className="font-heading font-bold text-xs text-slate-100">
              AI Engineering Assistant
            </h3>
          </div>
          <button
            type="button"
            onClick={handleClearConversation}
            className="p-1 rounded text-slate-400 hover:text-red-400 hover:bg-slate-800 transition-colors"
            title="Clear Conversation"
          >
            <Trash2 size={14} />
          </button>
        </div>

        {/* Specialized Tool Shortcut Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <button
            type="button"
            onClick={() => setShowImpactModal(true)}
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 transition-colors"
            title="Simulate failure & stress impact"
          >
            <Activity size={12} />
            <span>Failure Analysis</span>
          </button>
          <button
            type="button"
            onClick={() => setShowTechModal(true)}
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-sky-500/10 hover:bg-sky-500/20 text-sky-300 border border-sky-500/30 transition-colors"
            title="Evaluate & compare technologies"
          >
            <Compass size={12} />
            <span>Tech Advisor</span>
          </button>
          <button
            type="button"
            onClick={() => setShowBottleneckModal(true)}
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 transition-colors"
            title="Identify scalability bottlenecks"
          >
            <Gauge size={12} />
            <span>Bottlenecks</span>
          </button>
          <button
            type="button"
            onClick={() => setShowSecurityModal(true)}
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 transition-colors"
            title="Perform security review"
          >
            <Shield size={12} />
            <span>Security Review</span>
          </button>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="text-center py-8 space-y-3">
            <Sparkles size={36} className="mx-auto text-primary-400 opacity-60" />
            <h4 className="font-semibold text-xs text-slate-200">
              How can I help engineer your architecture?
            </h4>
            <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
              Ask about failure impacts, propose new components, evaluate databases, check bottlenecks, or review security weaknesses.
            </p>

            {/* Prompt Chips */}
            <div className="pt-2 flex flex-col gap-1.5 max-w-sm mx-auto text-left">
              {SUGGESTED_QUESTIONS.map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSendMessage(q)}
                  className="px-3 py-1.5 rounded-lg bg-dark-800/80 hover:bg-slate-700/80 border border-slate-700/60 text-slate-300 text-xs transition-colors flex items-center justify-between group"
                >
                  <span className="truncate">{q}</span>
                  <span className="text-primary-400 opacity-0 group-hover:opacity-100 transition-opacity">
                    →
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg, idx) => (
            <MessageBubble
              key={idx}
              msg={msg}
              onApplyProposal={handleApplyProposal}
              onRejectProposal={handleRejectProposal}
              isApplyingProposal={isApplyingProposal}
            />
          ))
        )}

        {loading && (
          <div className="flex items-center gap-2 text-slate-400 text-xs py-2">
            <Loader2 size={14} className="animate-spin text-primary-400" />
            <span>Assistant is reasoning over your architecture...</span>
          </div>
        )}

        {errorMsg && (
          <div className="p-2.5 rounded-lg border border-red-500/40 bg-red-500/10 text-xs text-red-300 flex items-start gap-1.5">
            <AlertCircle size={14} className="shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Chips when chatting */}
      {messages.length > 0 && (
        <div className="px-3 pt-1 flex items-center gap-1.5 overflow-x-auto text-[11px] pb-1 border-t border-slate-700/30">
          <span className="text-slate-500 shrink-0">Try:</span>
          {SUGGESTED_QUESTIONS.slice(0, 3).map((q, i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleSendMessage(q)}
              className="px-2 py-0.5 rounded bg-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-700 whitespace-nowrap transition-colors shrink-0"
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Chat Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="p-3 border-t border-slate-700/60 bg-slate-900/80 flex items-center gap-2"
      >
        <input
          type="text"
          placeholder="Ask a question or propose a change (e.g., 'Add Redis caching')..."
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          disabled={loading || !generationId}
          className="flex-1 rounded-lg bg-dark-800 border border-slate-700 px-3 py-2 text-xs text-slate-200 outline-none focus:border-primary-500 placeholder-slate-500 transition-colors disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={loading || !inputMessage.trim() || !generationId}
          className="p-2 rounded-lg bg-primary-600 hover:bg-primary-500 text-white transition-colors disabled:opacity-50 shadow-md shrink-0"
          title="Send message"
        >
          {loading ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
        </button>
      </form>

      {/* Modals */}
      <ImpactAnalysisModal
        isOpen={showImpactModal}
        onClose={() => setShowImpactModal(false)}
        generationId={generationId}
        currentArchitecture={currentArchitecture}
      />
      <TechnologyAdvisorModal
        isOpen={showTechModal}
        onClose={() => setShowTechModal(false)}
        generationId={generationId}
        currentArchitecture={currentArchitecture}
      />
      <BottleneckReviewModal
        isOpen={showBottleneckModal}
        onClose={() => setShowBottleneckModal(false)}
        generationId={generationId}
        currentArchitecture={currentArchitecture}
      />
      <SecurityReviewModal
        isOpen={showSecurityModal}
        onClose={() => setShowSecurityModal(false)}
        generationId={generationId}
        currentArchitecture={currentArchitecture}
      />
    </div>
  );
};

export default EngineeringAssistantPanel;

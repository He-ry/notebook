
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Message, Source } from '../types';
import { notebookApi, API_BASE_URL } from '../api/notebook';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import 'highlight.js/styles/github-dark.css';

interface ChatAreaProps {
  messages: Message[];
  onSend: (text: string) => void;
  onOpenSourceModal: () => void;
  sourcesCount: number;
  viewSource?: Source | null;
  onCloseViewSource?: () => void;
  onClearConversation?: () => void;
  streamingContent?: string;
  streamingMessageId?: string | null;
  isViewSourceExiting?: boolean;
  suggestedQuestions?: string[];
  onQuestionClick?: () => void;
  onLikeMessage?: (messageId: string, isLike: boolean) => void;
  summaryStatus?: number;
  onAddToNote?: (messageId: string | undefined, text: string) => void;
  onCopySuccess?: () => void;
  isStreaming?: boolean;
}

const TAG_COLORS = [
  'bg-blue-50 text-blue-600 border-blue-100',
  'bg-purple-50 text-purple-600 border-purple-100',
  'bg-emerald-50 text-emerald-600 border-emerald-100',
  'bg-orange-50 text-orange-600 border-orange-100',
  'bg-pink-50 text-pink-600 border-pink-100',
  'bg-cyan-50 text-cyan-600 border-cyan-100',
  'bg-amber-50 text-amber-600 border-amber-100',
  'bg-rose-50 text-rose-600 border-rose-100',
];

const getTagColor = (index: number) => TAG_COLORS[index % TAG_COLORS.length];

const CodeBlock = ({ children }: { children: React.ReactNode }) => {
  const [copied, setCopied] = useState(false);
  const preRef = useRef<HTMLPreElement>(null);
  
  const handleCopy = async () => {
    if (preRef.current) {
      const text = preRef.current.textContent || '';
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        console.error('复制失败:', err);
      }
    }
  };
  
  return (
    <pre ref={preRef} className="bg-[#1e1e1e] rounded-xl p-4 overflow-x-auto my-4 text-sm relative group">
      <button
        onClick={handleCopy}
        className="absolute top-2 right-2 p-1.5 bg-gray-700 hover:bg-gray-600 rounded text-gray-300 hover:text-white opacity-0 group-hover:opacity-100 transition-all text-xs"
        title="复制代码"
      >
        {copied ? (
          <svg className="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
          </svg>
        ) : (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
        )}
      </button>
      {children}
    </pre>
  );
};

const MarkdownContent = React.memo(({ text, isStreaming }: { text: string; isStreaming?: boolean }) => (
  <>
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeHighlight]}
      components={{
        pre: ({ children }) => (
          <CodeBlock>{children}</CodeBlock>
        ),
        code: ({ className, children, ...props }) => {
          const match = /language-(\w+)/.exec(className || '');
          const isInline = !match && !className?.includes('hljs');
          
          if (isInline) {
            return (
              <code className="bg-gray-100 text-pink-600 px-1.5 py-0.5 rounded text-[14px] font-mono" {...props}>
                {children}
              </code>
            );
          }
          
          return (
            <code className={className} {...props}>
              {children}
            </code>
          );
        },
        p: ({ children }) => (
          <p className="text-[15px] text-gray-700 leading-7 mb-4 last:mb-0 inline">{children}</p>
        ),
        ul: ({ children }) => (
          <ul className="list-disc pl-6 space-y-1 my-3 text-gray-700">{children}</ul>
        ),
        ol: ({ children }) => (
          <ol className="list-decimal pl-6 space-y-1 my-3 text-gray-700">{children}</ol>
        ),
        li: ({ children }) => (
          <li className="text-[15px] leading-7">{children}</li>
        ),
        h1: ({ children }) => (
          <h1 className="text-xl font-bold text-gray-900 mb-3 mt-5">{children}</h1>
        ),
        h2: ({ children }) => (
          <h2 className="text-lg font-bold text-gray-900 mb-2 mt-4">{children}</h2>
        ),
        h3: ({ children }) => (
          <h3 className="text-base font-bold text-gray-900 mb-2 mt-3">{children}</h3>
        ),
        blockquote: ({ children }) => (
          <blockquote className="border-l-4 border-blue-400 pl-4 py-1 my-3 bg-gray-50 text-gray-600">
            {children}
          </blockquote>
        ),
        a: ({ href, children }) => (
          <a href={href} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
            {children}
          </a>
        ),
        strong: ({ children }) => (
          <strong className="font-bold text-gray-900">{children}</strong>
        ),
        em: ({ children }) => (
          <em className="italic">{children}</em>
        ),
        hr: () => (
          <hr className="my-4 border-gray-200" />
        ),
        table: ({ children }) => (
          <div className="overflow-x-auto my-3">
            <table className="min-w-full border border-gray-200 rounded-lg">
              {children}
            </table>
          </div>
        ),
        thead: ({ children }) => (
          <thead className="bg-gray-50">{children}</thead>
        ),
        th: ({ children }) => (
          <th className="px-3 py-2 text-left text-sm font-medium text-gray-700 border-b">{children}</th>
        ),
        td: ({ children }) => (
          <td className="px-3 py-2 text-sm text-gray-600 border-b">{children}</td>
        ),
      }}
    >
      {text}
    </ReactMarkdown>
    {isStreaming && (
      <span className="inline-block w-1.5 h-5 bg-blue-500 animate-pulse ml-0.5 align-middle" />
    )}
  </>
));

MarkdownContent.displayName = 'MarkdownContent';

const ChatArea: React.FC<ChatAreaProps> = ({ messages, onSend, onOpenSourceModal, sourcesCount, viewSource, onCloseViewSource, onClearConversation, streamingContent, streamingMessageId, isViewSourceExiting, suggestedQuestions, onQuestionClick, onLikeMessage, summaryStatus, onAddToNote, onCopySuccess, isStreaming }) => {
  const [input, setInput] = useState('');
  const [sourceContent, setSourceContent] = useState<string | null>(null);
  const [isLoadingContent, setIsLoadingContent] = useState(false);
  const [filePath, setFilePath] = useState<string | null>(null);
  const [summary, setSummary] = useState<string | null>(null);
  const [tags, setTags] = useState<string[] | null>(null);
  const [isSummaryExpanded, setIsSummaryExpanded] = useState(true);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [userScrolled, setUserScrolled] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const isStreamingRef = useRef(false);

  useEffect(() => {
    isStreamingRef.current = !!streamingMessageId;
  }, [streamingMessageId]);

  const scrollToBottom = useCallback(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      setUserScrolled(false);
    }
  }, []);

  const handleScroll = useCallback(() => {
    if (!scrollRef.current) return;
    
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 100;
    
    if (!isAtBottom) {
      setUserScrolled(true);
      setShowScrollButton(true);
    } else {
      setShowScrollButton(false);
      setUserScrolled(false);
    }
  }, []);

  useEffect(() => {
    if (scrollRef.current && !userScrolled) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, userScrolled]);

  useEffect(() => {
    if (scrollRef.current && !userScrolled && isStreamingRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [streamingContent, userScrolled]);

  useEffect(() => {
    if (viewSource) {
      setIsLoadingContent(true);
      setSourceContent(null);
      setFilePath(null);
      setSummary(null);
      setTags(null);
      notebookApi.getRepositoryById(viewSource.id)
        .then(repo => {
          setSourceContent(repo.content || null);
          setFilePath(repo.filePath || null);
          setSummary(repo.summary || null);
          setTags(repo.tags || null);
        })
        .catch(err => {
          console.error('获取内容失败:', err);
          setSourceContent(null);
        })
        .finally(() => {
          setIsLoadingContent(false);
        });
    } else {
      setSourceContent(null);
      setFilePath(null);
      setSummary(null);
      setTags(null);
    }
  }, [viewSource]);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.style.height = Math.min(inputRef.current.scrollHeight, 120) + 'px';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as any);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    onSend(input);
    setInput('');
    setUserScrolled(false);
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
    }
  };

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      pdf: 'PDF 文档',
      doc: 'Word 文档',
      audio: '音频文件',
      website: '网页链接',
      text: '文本文件',
      image: '图片文件'
    };
    return labels[type] || type;
  };

  const renderEmptyState = () => {
    if (messages.length === 0) {
      return (
        <div className="h-full flex flex-col items-center justify-center text-center max-w-2xl mx-auto py-20">
          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-8 border border-gray-100 shadow-sm relative">
             <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v.01M12 20v.01M4 12v.01M20 12v.01M7.75 7.75v.01M16.25 7.75v.01M7.75 16.25v.01M16.25 16.25v.01" />
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8l.707 3.293L16 12l-3.293.707L12 16l-.707-3.293L8 12l3.293-.707L12 8z" />
             </svg>
          </div>
          <h3 className="text-3xl font-bold text-gray-900 mb-4">开启对话</h3>
          <p className="text-gray-500 text-[16px] max-w-lg mx-auto leading-relaxed">
            这是您的专属研究对话空间。请点击左侧资料库选择来源，我可以基于这些内容为您进行深度总结、解答疑惑。
          </p>
        </div>
      );
    }

    return null;
  };

  const renderAssistantMessage = (msg: Message) => {
    const isStreaming = streamingMessageId === msg.id;
    const displayText = isStreaming && streamingContent != null 
      ? streamingContent 
      : msg.text;

    if (displayText === '') {
      return (
        <span className="inline-block w-1.5 h-5 bg-blue-500 animate-pulse ml-0.5" />
      );
    }

    return <MarkdownContent text={displayText} isStreaming={isStreaming} />;
  };

  if (viewSource) {
    return (
      <div className={`flex-1 flex flex-col relative overflow-hidden bg-[#fbfcfd] ${isViewSourceExiting ? 'animate-out slide-out-to-right duration-300 ease-in' : 'animate-in slide-in-from-right duration-300 ease-out'}`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-white shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={onCloseViewSource}
              className="p-2 hover:bg-gray-100 rounded-xl text-gray-400 hover:text-gray-600 transition-all"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div>
              <h2 className="text-[16px] font-bold text-gray-900">{viewSource.title}</h2>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[12px] text-gray-400">{getTypeLabel(viewSource.type)}</span>
                <span className="text-gray-200">·</span>
                <span className="text-[12px] text-gray-400">{viewSource.date}</span>
                {viewSource.fileSize && (
                  <>
                    <span className="text-gray-200">·</span>
                    <span className="text-[12px] text-gray-400">{(viewSource.fileSize / 1024).toFixed(1)} KB</span>
                  </>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {filePath && (
              <a
                href={`${API_BASE_URL}/file/download?path=${encodeURIComponent(filePath)}`}
                download
                className="px-4 py-2 bg-[#4285f4] text-white rounded-xl font-bold text-[13px] hover:bg-blue-600 transition-all shadow-lg shadow-blue-200/50 flex items-center gap-1.5 active:scale-[0.98]"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                下载
              </a>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
          {isLoadingContent ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="w-10 h-10 border-4 border-gray-100 border-t-[#4285f4] rounded-full animate-spin"></div>
              <p className="text-[14px] text-gray-400 mt-4 font-medium">正在加载内容...</p>
            </div>
          ) : (
            <div className="max-w-4xl mx-auto space-y-4">
              {tags && tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag, index) => (
                    <span
                      key={index}
                      className={`px-3 py-1 rounded-full text-[12px] font-medium border ${getTagColor(index)}`}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {summary && (
                <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
                  <button
                    onClick={() => setIsSummaryExpanded(!isSummaryExpanded)}
                    className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <svg className="w-5 h-5 text-[#4285f4]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <span className="text-[14px] font-bold text-gray-700">来源指南</span>
                    </div>
                    <svg
                      className={`w-5 h-5 text-gray-400 transition-transform ${isSummaryExpanded ? 'rotate-180' : ''}`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  {isSummaryExpanded && (
                    <div className="px-4 pb-4">
                      <MarkdownContent text={summary} />
                    </div>
                  )}
                </div>
              )}

              {sourceContent ? (
                <pre className="whitespace-pre-wrap break-words text-[15px] text-gray-700 leading-relaxed font-mono bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                  {sourceContent}
                </pre>
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <div className="w-14 h-14 rounded-full bg-gray-50 flex items-center justify-center mb-4">
                    <svg className="w-7 h-7 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <p className="text-[14px] text-gray-400 font-bold">暂无内容</p>
                  <p className="text-[12px] text-gray-300 mt-1">内容正在解析中或解析失败</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col relative overflow-hidden bg-[#fbfcfd]">
      {messages.length > 0 && onClearConversation && (
        <div className="absolute top-4 right-6 z-10">
          <button
            onClick={onClearConversation}
            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
            title="清空对话"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      )}
      <div 
        ref={scrollRef} 
        className="flex-1 overflow-y-auto px-6 md:px-12 py-10 space-y-8 custom-scrollbar pb-32 scroll-smooth"
        onScroll={handleScroll}
      >
        {summaryStatus === 1 && (
          <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-2xl border border-blue-100">
            <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-[14px] font-medium text-blue-600">正在生成总结...</span>
          </div>
        )}
        {summaryStatus === 3 && (
          <div className="flex items-center gap-3 p-4 bg-red-50 rounded-2xl border border-red-100">
            <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-[14px] font-medium text-red-600">总结生成失败，请稍后重试</span>
          </div>
        )}
        {messages.length === 0 ? (
          renderEmptyState()
        ) : (
          <>
            {messages.map((msg, index) => {
              const isFirstAssistant = msg.role === 'assistant' && index === messages.findIndex(m => m.role === 'assistant');
              const showQuestionsAfterThis = isFirstAssistant && suggestedQuestions && suggestedQuestions.length > 0;
              
              return (
                <React.Fragment key={msg.id}>
                  <div className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] ${msg.role === 'user' ? 'bg-[#f0f4f9] rounded-[24px] px-6 py-4 shadow-sm' : 'py-2'}`}>
                      <div className="flex flex-col">
                        <div className="flex-1">
                          {msg.role === 'user' ? (
                            <div className="text-[17px] leading-relaxed font-medium whitespace-pre-wrap text-gray-800">
                              {msg.text}
                            </div>
                          ) : (
                            <div className="markdown-content">
                              {renderAssistantMessage(msg)}
                            </div>
                          )}
                        </div>
                        {msg.role === 'assistant' && msg.text && (
                          <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-100">
                            <button 
                              onClick={() => {
                                navigator.clipboard.writeText(msg.text);
                                if (onCopySuccess) onCopySuccess();
                              }}
                              className="flex items-center gap-2 px-3 py-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                              title="复制"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                              </svg>
                              <span className="text-[13px] font-medium">复制</span>
                            </button>
                            <button 
                              onClick={() => {
                                if (onAddToNote) onAddToNote(msg.messageId, msg.text);
                              }}
                              className="flex items-center gap-2 px-3 py-2 text-gray-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all"
                              title="添加到笔记"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                              <span className="text-[13px] font-medium">添加到笔记</span>
                            </button>
                            <div className="w-px h-6 bg-gray-200" />
                            <button 
                              onClick={() => onLikeMessage && msg.messageId && onLikeMessage(msg.messageId, true)}
                              className="flex items-center gap-2 px-3 py-2 text-gray-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all"
                              title="点赞"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                              </svg>
                              {(msg.likes || 0) > 0 && <span className="text-[13px] font-bold">{msg.likes}</span>}
                            </button>
                            <button 
                              onClick={() => onLikeMessage && msg.messageId && onLikeMessage(msg.messageId, false)}
                              className="flex items-center gap-2 px-3 py-2 text-gray-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                              title="点踩"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14H5.236a2 2 0 01-1.789-2.894l3.5-7A2 2 0 018.736 3h4.018a2 2 0 01.485.06l3.76.94m-7 10v5a2 2 0 002 2h.096c.5 0 .905-.405.905-.904 0-.715.211-1.413.608-2.008L17 13V4m-7 10h2m5-10h2a2 2 0 012 2v6a2 2 0 01-2 2h-2.5" />
                              </svg>
                              {(msg.dislikes || 0) > 0 && <span className="text-[13px] font-bold">{msg.dislikes}</span>}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  {showQuestionsAfterThis && (
                    <div className="flex flex-wrap gap-3 pt-2 pl-0">
                      {suggestedQuestions.map((question, qIndex) => (
                        <button
                          key={qIndex}
                          onClick={() => {
                            if (isStreaming) return;
                            onSend(question);
                            if (onQuestionClick) onQuestionClick();
                          }}
                          disabled={isStreaming}
                          className={`px-5 py-3 bg-white border border-gray-100 rounded-2xl text-[14px] font-medium text-gray-600 transition-all shadow-sm text-left ${
                            isStreaming 
                              ? 'opacity-50 cursor-not-allowed' 
                              : 'hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600'
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <svg className="w-4 h-4 text-blue-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            {question}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </>
        )}
      </div>

      {showScrollButton && (
        <button
          onClick={scrollToBottom}
          className="absolute bottom-28 right-8 p-3 bg-white border border-gray-200 rounded-full shadow-lg hover:bg-gray-50 transition-all z-10"
          title="滚动到底部"
        >
          <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </button>
      )}

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-full max-w-3xl px-6 pointer-events-none">
        <form onSubmit={handleSubmit} className="pointer-events-auto">
          <div className="relative flex items-end group">
            <button 
              type="button" 
              onClick={onOpenSourceModal}
              className="absolute left-4 bottom-[14px] p-2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
            </button>
            <textarea 
              ref={inputRef}
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder="在对话中提问... (Shift+Enter 换行)"
              rows={1}
              className="w-full pl-14 pr-14 py-[18px] bg-white border border-gray-100 rounded-[32px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] focus:ring-2 focus:ring-blue-100 focus:border-blue-400 focus:outline-none transition-all text-sm font-medium resize-none overflow-hidden"
              style={{ maxHeight: '120px', minHeight: '54px' }}
            />
            <button 
              type="submit"
              className="absolute right-4 bottom-[14px] p-2.5 bg-gray-100 text-gray-400 rounded-full hover:bg-blue-600 hover:text-white transition-all disabled:opacity-50"
              disabled={!input.trim()}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChatArea;

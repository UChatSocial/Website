import { useEffect, useState } from 'react';
import {
  CheckCheck,
  Mic,
  MicOff,
  Pause,
  PhoneCall,
  Play,
  Radio,
  Send,
  Smartphone,
  Video,
  VideoOff,
} from 'lucide-react';
import { UChatLogo } from './UChatLogo';
import { LatestApkDownloadButton } from './LatestApkDownloadButton';

interface ThreadMessage {
  id: string;
  sender: 'them' | 'me';
  text?: string;
  replyTo?: { author: string; snippet: string };
  voiceNote?: { duration: string; bars: number[] };
  time: string;
  read?: boolean;
  reaction?: { emoji: string; count: number; reacted: boolean };
}

interface ChatThread {
  id: string;
  name: string;
  handle: string;
  initials: string;
  avatarBg: string;
  subtitle: string;
  lastTime: string;
  isChannel?: boolean;
  hasActiveCall?: boolean;
  messages: ThreadMessage[];
}

const INITIAL_THREADS: ChatThread[] = [
  {
    id: 'maya',
    name: 'Maya Chen',
    handle: '@maya.chen',
    initials: 'MC',
    avatarBg: 'bg-[#E3F6EA] text-[#0E7A3D]',
    subtitle: 'Synced on Desktop & Android',
    lastTime: '14:22',
    hasActiveCall: true,
    messages: [
      {
        id: 'm1',
        sender: 'them',
        text: 'Just linked my laptop via QR — the entire history loaded locally before I even switched tabs.',
        time: '14:19',
      },
      {
        id: 'm2',
        sender: 'me',
        voiceNote: {
          duration: '0:18',
          bars: [
            28, 52, 76, 44, 90, 66, 38, 84, 96, 62, 48, 72, 88, 56, 40, 68, 82,
            46, 58, 34,
          ],
        },
        time: '14:21',
        read: true,
      },
      {
        id: 'm3',
        sender: 'me',
        text: 'Audio is crystal clear on WebRTC too. Sending the release notes over right after this call.',
        time: '14:22',
        read: true,
        reaction: { emoji: '👍', count: 1, reacted: false },
      },
    ],
  },
  {
    id: 'arjun',
    name: 'Arjun Patel',
    handle: '@arjun.dev',
    initials: 'AP',
    avatarBg: 'bg-[#E6F2EC] text-[#0B5C34]',
    subtitle: 'Direct chat · @username',
    lastTime: '13:48',
    messages: [
      {
        id: 'a1',
        sender: 'them',
        text: 'Did you disable phone number discovery in Privacy settings?',
        time: '13:44',
      },
      {
        id: 'a2',
        sender: 'me',
        replyTo: {
          author: '@arjun.dev',
          snippet: 'Did you disable phone number discovery in Privacy settings?',
        },
        text: 'Yes — people only reach me via @alex.k now, and read receipts stay optional.',
        time: '13:46',
        read: true,
      },
      {
        id: 'a3',
        sender: 'them',
        text: 'Clean setup. Ready for the desktop build review whenever you are.',
        time: '13:48',
        reaction: { emoji: '🔥', count: 2, reacted: true },
      },
    ],
  },
  {
    id: 'releases',
    name: 'UChat Releases',
    handle: '@uchat.news',
    initials: 'UR',
    avatarBg: 'bg-[#0B2416] text-[#25D366]',
    subtitle: 'Broadcast Channel · Public',
    lastTime: '11:05',
    isChannel: true,
    messages: [
      {
        id: 'r1',
        sender: 'them',
        text: 'UChat Web now supports 8-character pairing codes alongside QR scan for instant desktop onboarding.',
        time: '10:42',
      },
      {
        id: 'r2',
        sender: 'them',
        text: 'Temporary phone-to-web sync batches are acknowledged and purged immediately after your browser caches them locally in IndexedDB.',
        time: '11:05',
        reaction: { emoji: '⚡', count: 18, reacted: false },
      },
    ],
  },
];

export function HeroMockup() {
  const [threads, setThreads] = useState<ChatThread[]>(INITIAL_THREADS);
  const [activeThreadId, setActiveThreadId] = useState<string>('maya');
  const [isPlayingVoice, setIsPlayingVoice] = useState(false);
  const [voiceProgress, setVoiceProgress] = useState(35);
  const [callMuted, setCallMuted] = useState(false);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [callElapsedSeconds, setCallElapsedSeconds] = useState(252);
  const [draft, setDraft] = useState('');

  const activeThread =
    threads.find((t) => t.id === activeThreadId) ?? threads[0];

  useEffect(() => {
    if (!isPlayingVoice) return;
    const interval = window.setInterval(() => {
      setVoiceProgress((prev) => {
        if (prev >= 100) {
          setIsPlayingVoice(false);
          return 0;
        }
        return prev + 5;
      });
    }, 180);
    return () => window.clearInterval(interval);
  }, [isPlayingVoice]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCallElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const formatDuration = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60)
      .toString()
      .padStart(2, '0');
    const secs = (totalSeconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  const handleToggleReaction = (threadId: string, messageId: string) => {
    setThreads((prev) =>
      prev.map((thread) => {
        if (thread.id !== threadId) return thread;
        return {
          ...thread,
          messages: thread.messages.map((msg) => {
            if (msg.id !== messageId || !msg.reaction) return msg;
            const nextReacted = !msg.reaction.reacted;
            return {
              ...msg,
              reaction: {
                ...msg.reaction,
                reacted: nextReacted,
                count: nextReacted
                  ? msg.reaction.count + 1
                  : Math.max(0, msg.reaction.count - 1),
              },
            };
          }),
        };
      })
    );
  };

  const handleSendMessage = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || activeThread.isChannel) return;

    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now
      .getMinutes()
      .toString()
      .padStart(2, '0')}`;

    setThreads((prev) =>
      prev.map((thread) => {
        if (thread.id !== activeThread.id) return thread;
        return {
          ...thread,
          lastTime: timeStr,
          messages: [
            ...thread.messages.slice(-3),
            {
              id: `msg-${Date.now()}`,
              sender: 'me',
              text: trimmed,
              time: timeStr,
              read: true,
            },
          ],
        };
      })
    );
    setDraft('');
  };

  const latestMessage =
    activeThread.messages[activeThread.messages.length - 1];

  return (
    <div className="relative w-full pb-6 lg:pb-10">
      {/* Desktop Web Client Frame */}
      <div className="overflow-hidden rounded-2xl border border-[#0B2416]/12 bg-white shadow-xl shadow-[#0B2416]/8">
        {/* Window Top Chrome */}
        <div className="flex items-center justify-between border-b border-[#0B2416]/8 bg-[#F4F8F6] px-4 py-3">
          <div className="flex items-center gap-2.5">
            <UChatLogo size={20} />
            <span className="text-xs font-semibold text-[#0B1A13]">
              UChat Web
            </span>
            <span className="text-xs text-[#50685A]" aria-hidden="true">
              ·
            </span>
            <span className="font-mono text-[11px] text-[#50685A]">
              web-uchat.pages.dev
            </span>
          </div>
          <span className="font-mono text-[11px] tabular-nums text-[#50685A]">
            Local-First IndexedDB
          </span>
        </div>

        {/* Desktop Split Body */}
        <div className="grid min-h-[430px] grid-cols-1 sm:grid-cols-12">
          {/* Left Sidebar: Thread List */}
          <div className="border-b border-[#0B2416]/8 bg-[#F8FAF9] sm:col-span-4 sm:border-b-0 sm:border-r">
            <div className="border-b border-[#0B2416]/8 px-3.5 py-2.5">
              <span className="text-xs font-semibold text-[#0B1A13]">
                Conversations
              </span>
            </div>
            <div
              role="tablist"
              aria-label="Preview conversations"
              className="flex flex-row overflow-x-auto sm:flex-col"
            >
              {threads.map((thread) => {
                const isSelected = thread.id === activeThread.id;
                return (
                  <button
                    key={thread.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => {
                      setActiveThreadId(thread.id);
                      setIsPlayingVoice(false);
                    }}
                    className={`flex min-w-[175px] shrink-0 items-center gap-3 border-b border-[#0B2416]/6 px-3.5 py-3 text-left transition-colors duration-150 sm:min-w-0 ${
                      isSelected
                        ? 'bg-[#E6F6EC] text-[#0B1A13]'
                        : 'text-[#50685A] hover:bg-[#EFF5F2] hover:text-[#0B1A13]'
                    }`}
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${thread.avatarBg}`}
                    >
                      {thread.isChannel ? (
                        <Radio className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        thread.initials
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-semibold text-[#0B1A13]">
                          {thread.name}
                        </span>
                        <span className="shrink-0 font-mono text-[10px] tabular-nums text-[#50685A]">
                          {thread.lastTime}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate font-mono text-[11px] text-[#50685A]">
                        {thread.handle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Web App Sidebar / Settings Latest Android APK Download Box */}
            <div className="p-3">
              <LatestApkDownloadButton variant="sidebar" />
            </div>
          </div>

          {/* Right Pane: Active Chat + WebRTC Call Card */}
          <div className="flex flex-col justify-between bg-[#FBFDFC] sm:col-span-8">
            <div>
              {/* Thread Header */}
              <div className="flex items-center justify-between border-b border-[#0B2416]/8 bg-white px-4 py-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-semibold text-[#0B1A13]">
                      {activeThread.name}
                    </span>
                    <span className="font-mono text-xs font-medium text-[#0E7A3D]">
                      {activeThread.handle}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#50685A]">
                    {activeThread.subtitle}
                  </p>
                </div>
              </div>

              {/* Active HD WebRTC Call Card */}
              {activeThread.hasActiveCall && (
                <div className="mx-4 mt-3.5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#17B274]/30 bg-[#E8F7EE] px-3.5 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#25D366]/25 text-[#0B5C34]">
                      <PhoneCall className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#0B1A13]">
                        WebRTC {videoEnabled ? 'HD Video Call' : 'Voice Call'}
                      </p>
                      <p className="font-mono text-[11px] tabular-nums text-[#364D40]">
                        {formatDuration(callElapsedSeconds)} · Direct P2P
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setCallMuted((prev) => !prev)}
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors duration-150 ${
                        callMuted
                          ? 'border-[#0B2416]/20 bg-white text-[#50685A]'
                          : 'border-[#17B274]/35 bg-white text-[#0E7A3D] hover:bg-[#F1FAF4]'
                      }`}
                      aria-label={
                        callMuted
                          ? 'Unmute call preview'
                          : 'Mute call preview'
                      }
                      title={callMuted ? 'Muted' : 'Microphone active'}
                    >
                      {callMuted ? (
                        <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setVideoEnabled((prev) => !prev)}
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors duration-150 ${
                        !videoEnabled
                          ? 'border-[#0B2416]/20 bg-white text-[#50685A]'
                          : 'border-[#17B274]/35 bg-white text-[#0E7A3D] hover:bg-[#F1FAF4]'
                      }`}
                      aria-label={
                        videoEnabled
                          ? 'Switch call preview to voice only'
                          : 'Enable video in call preview'
                      }
                      title={videoEnabled ? 'Video active' : 'Voice only'}
                    >
                      {videoEnabled ? (
                        <Video className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <VideoOff className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* Messages Stream */}
              <div className="space-y-3 p-4">
                {activeThread.messages.map((message) => {
                  const isMine = message.sender === 'me';
                  return (
                    <div
                      key={message.id}
                      className={`flex flex-col ${
                        isMine ? 'items-end' : 'items-start'
                      }`}
                    >
                      <div
                        className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                          isMine
                            ? 'rounded-br-sm border border-[#17B274]/25 bg-[#E6F7EC] text-[#0B1A13]'
                            : 'rounded-bl-sm border border-[#0B2416]/10 bg-white text-[#0B1A13]'
                        }`}
                      >
                        {message.replyTo && (
                          <div className="mb-2 rounded-lg bg-white/80 px-2.5 py-1.5 text-[11px] border border-[#0B2416]/8">
                            <span className="font-mono font-semibold text-[#0E7A3D]">
                              {message.replyTo.author}
                            </span>
                            <p className="truncate text-[#50685A]">
                              {message.replyTo.snippet}
                            </p>
                          </div>
                        )}

                        {message.voiceNote && (
                          <div className="flex items-center gap-3 py-0.5">
                            <button
                              type="button"
                              onClick={() => setIsPlayingVoice((prev) => !prev)}
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-[#06140C] transition-colors duration-150 hover:bg-[#20BD5A]"
                              aria-label={
                                isPlayingVoice
                                  ? 'Pause voice note preview'
                                  : 'Play voice note preview'
                              }
                            >
                              {isPlayingVoice ? (
                                <Pause
                                  className="h-3.5 w-3.5 fill-current"
                                  aria-hidden="true"
                                />
                              ) : (
                                <Play
                                  className="ml-0.5 h-3.5 w-3.5 fill-current"
                                  aria-hidden="true"
                                />
                              )}
                            </button>
                            <div
                              className="flex h-7 items-center gap-[3px]"
                              aria-hidden="true"
                            >
                              {message.voiceNote.bars.map((height, idx) => {
                                const barPercent =
                                  (idx / message.voiceNote!.bars.length) * 100;
                                const isPlayed = barPercent <= voiceProgress;
                                return (
                                  <span
                                    key={idx}
                                    style={{
                                      height: `${Math.max(22, height)}%`,
                                    }}
                                    className={`w-[3px] rounded-full transition-colors duration-150 ${
                                      isPlayed
                                        ? 'bg-[#0E7A3D]'
                                        : 'bg-[#0B2416]/20'
                                    }`}
                                  />
                                );
                              })}
                            </div>
                            <span className="font-mono text-[11px] tabular-nums text-[#364D40]">
                              {message.voiceNote.duration}
                            </span>
                          </div>
                        )}

                        {message.text && <p>{message.text}</p>}

                        <div className="mt-1.5 flex items-center justify-end gap-1.5">
                          <span className="font-mono text-[10px] tabular-nums text-[#50685A]">
                            {message.time}
                          </span>
                          {isMine && message.read && (
                            <CheckCheck
                              className="h-3.5 w-3.5 text-[#0E7A3D]"
                              aria-label="Read"
                            />
                          )}
                        </div>
                      </div>

                      {message.reaction && (
                        <button
                          type="button"
                          onClick={() =>
                            handleToggleReaction(activeThread.id, message.id)
                          }
                          className={`mt-1 inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[11px] tabular-nums transition-colors duration-150 ${
                            message.reaction.reacted
                              ? 'border-[#17B274]/40 bg-[#E6F7EC] text-[#0E7A3D]'
                              : 'border-[#0B2416]/12 bg-white text-[#50685A] hover:border-[#0B2416]/25 hover:text-[#0B1A13]'
                          }`}
                          aria-label={`Toggle reaction ${message.reaction.emoji}`}
                        >
                          <span>{message.reaction.emoji}</span>
                          <span>{message.reaction.count}</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Interactive Message Composer */}
            <div className="border-t border-[#0B2416]/8 bg-white px-3.5 py-2.5">
              {activeThread.isChannel ? (
                <p className="py-1.5 text-center text-xs text-[#50685A]">
                  Broadcast channel · Only channel admins post updates
                </p>
              ) : (
                <form
                  onSubmit={handleSendMessage}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    placeholder={`Message ${activeThread.handle}...`}
                    aria-label={`Send preview message to ${activeThread.name}`}
                    className="min-w-0 flex-1 rounded-lg border border-[#0B2416]/15 bg-[#F8FAF9] px-3 py-2 text-xs text-[#0B1A13] placeholder-[#50685A] focus:border-[#0E7A3D] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!draft.trim()}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#25D366] text-[#06140C] transition-colors duration-150 hover:bg-[#20BD5A] disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Send preview message"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Synced UChat Android Companion Card */}
      <div className="mt-4 rounded-2xl border border-[#17B274]/30 bg-white p-4 shadow-lg shadow-[#0B2416]/10 sm:ml-auto sm:w-[320px] lg:absolute lg:-bottom-4 lg:right-4 lg:mt-0 lg:w-[300px]">
        <div className="flex items-center justify-between gap-2 border-b border-[#0B2416]/8 pb-2.5">
          <div className="flex items-center gap-2">
            <Smartphone
              className="h-4 w-4 text-[#0E7A3D]"
              aria-hidden="true"
            />
            <span className="text-xs font-semibold text-[#0B1A13]">
              UChat Android
            </span>
          </div>
          <span className="font-mono text-[10px] font-medium tabular-nums text-[#0E7A3D]">
            Linked Session
          </span>
        </div>
        <div className="mt-2.5 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-[#0B1A13]">
              {activeThread.name}{' '}
              <span className="font-mono font-normal text-[#50685A]">
                {activeThread.handle}
              </span>
            </p>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#364D40]">
              {latestMessage?.voiceNote
                ? `Voice note (${latestMessage.voiceNote.duration})`
                : latestMessage?.text}
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1">
            <span className="font-mono text-[10px] tabular-nums text-[#50685A]">
              {latestMessage?.time}
            </span>
            {latestMessage?.sender === 'me' && (
              <CheckCheck
                className="h-3.5 w-3.5 text-[#0E7A3D]"
                aria-hidden="true"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

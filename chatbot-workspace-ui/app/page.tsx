"use client";

import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import { chatConfig, demoSessions, type Session } from "./chat-config";

type Message = {
  id: number;
  role: "user" | "assistant";
  body: string;
  label?: string;
};

const messagesForSession = (session: Session): Message[] => [
  {
    id: Number(session.id) * 10 + 1,
    role: "user",
    body: session.prompt,
    label: `YOU · ${session.time}`,
  },
  {
    id: Number(session.id) * 10 + 2,
    role: "assistant",
    body: session.response,
    label: `${chatConfig.assistantName} · ${session.time}`,
  },
];

const initialMessages = messagesForSession(demoSessions[0]);

export default function Home() {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState("");
  const [mode, setMode] = useState("BALANCED");
  const [tone, setTone] = useState("DIRECT");
  const [activeThread, setActiveThread] = useState("001");
  const [activeTab, setActiveTab] = useState("DIALOGUE");
  const [clock, setClock] = useState("--:--:--");
  const [isThinking, setIsThinking] = useState(false);
  const [toast, setToast] = useState("SYSTEM READY");
  const [depth, setDepth] = useState(68);
  const [detail, setDetail] = useState(54);
  const [initiative, setInitiative] = useState(31);
  const [darkMode, setDarkMode] = useState(false);
  const [threadQuery, setThreadQuery] = useState("");
  const [sessionItems, setSessionItems] = useState<Session[]>(demoSessions);
  const [pinnedSessionIds, setPinnedSessionIds] = useState<string[]>(["001"]);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState("");
  const [commandIndex, setCommandIndex] = useState(0);
  const [responseMenuOpen, setResponseMenuOpen] = useState(false);
  const [sessionsCollapsed, setSessionsCollapsed] = useState(true);
  const conversationRef = useRef<HTMLDivElement>(null);
  const mainPanelRef = useRef<HTMLElement>(null);
  const threadResultsRef = useRef<HTMLDivElement>(null);
  const hasMountedRef = useRef(false);
  const hasThemeSyncedRef = useRef(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setDarkMode(document.documentElement.dataset.theme === "dark");
      const savedSidebarState = window.localStorage.getItem(
        chatConfig.storage.contextPanel,
      );
      if (savedSidebarState) {
        setSessionsCollapsed(savedSidebarState === "collapsed");
      }
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const handleGlobalKeyDown = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandQuery("");
        setCommandIndex(0);
        setCommandOpen((current) => !current);
        window.requestAnimationFrame(() =>
          document.getElementById("command-palette-input")?.focus(),
        );
      }
      if (event.key === "Escape") {
        setCommandOpen(false);
        setResponseMenuOpen(false);
      }
    };

    document.addEventListener("keydown", handleGlobalKeyDown);
    return () => document.removeEventListener("keydown", handleGlobalKeyDown);
  }, []);

  useEffect(() => {
    if (!hasThemeSyncedRef.current) {
      hasThemeSyncedRef.current = true;
      return;
    }

    const theme = darkMode ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem(chatConfig.storage.theme, theme);
  }, [darkMode]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const animations = Array.from(
      document.querySelectorAll<HTMLElement>("[data-enter]"),
    ).map((element, index) =>
      element.animate(
        [
          { transform: "translateY(6px)" },
          { transform: "translateY(0)" },
        ],
        {
          duration: 220,
          delay: 10 + index * 22,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "both",
        },
      ),
    );

    return () => animations.forEach((animation) => animation.cancel());
  }, []);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    mainPanelRef.current?.animate(
      [
        { transform: "translateY(4px) scale(0.998)" },
        { transform: "translateY(0) scale(1)" },
      ],
      {
        duration: 180,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    );
  }, [activeTab]);

  useEffect(() => {
    if (activeTab !== "SESSIONS") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const frame = window.requestAnimationFrame(() => {
      threadResultsRef.current
        ?.querySelectorAll<HTMLElement>(".session-card")
        .forEach((card, index) => {
          card.animate(
            [
              { transform: "translateX(-4px)" },
              { transform: "translateX(0)" },
            ],
            {
              duration: 160,
              delay: Math.min(index * 16, 72),
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              fill: "both",
            },
          );
        });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [activeTab, threadQuery]);

  useEffect(() => {
    const tick = () =>
      setClock(
        new Intl.DateTimeFormat("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }).format(new Date()),
      );
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const conversation = conversationRef.current;
    conversation?.scrollTo({
      top: conversation.scrollHeight,
      behavior: "smooth",
    });

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const latestMessage = conversation?.querySelector<HTMLElement>(".message:last-of-type");
    if (!latestMessage) return;

    latestMessage.animate(
      [
        {
          transform: latestMessage.classList.contains("user")
            ? "translateX(8px)"
            : "translateX(-8px)",
        },
        { transform: "translateX(0)" },
      ],
      {
        duration: 210,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    );
  }, [messages, isThinking]);

  const announce = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast("SYSTEM READY"), 1800);
  };

  const submitMessage = (event?: FormEvent) => {
    event?.preventDefault();
    const cleanInput = input.trim();
    if (!cleanInput || isThinking) return;

    const now = new Intl.DateTimeFormat("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(new Date());

    setMessages((current) => [
      ...current,
      {
        id: Date.now(),
        role: "user",
        body: cleanInput,
        label: `YOU · ${now}`,
      },
    ]);
    setInput("");
    setIsThinking(true);
    setToast("SYNTHESIZING");

    window.setTimeout(() => {
      setMessages((current) => [
        ...current,
        {
          id: Date.now() + 1,
          role: "assistant",
          body:
            "Understood. I’d structure this in three passes: establish the outcome, surface the strongest evidence, then turn each decision into a named next action. I can now produce the finished draft or pressure-test the logic first.",
          label: `${chatConfig.assistantName} · ${now}`,
        },
      ]);
      setIsThinking(false);
      setToast("RESPONSE COMPLETE");
    }, 850);
  };

  const handleComposerKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submitMessage();
    }
  };

  const startSession = () => {
    setMessages([]);
    setActiveThread("");
    setActiveTab("DIALOGUE");
    setInput("");
    announce("NEW SESSION INITIALIZED");
    window.setTimeout(
      () => document.getElementById("message-composer")?.focus(),
      0,
    );
  };

  const selectThread = (threadId: string, title: string) => {
    const session = sessionItems.find((item) => item.id === threadId);
    if (!session) return;
    setActiveThread(threadId);
    setMessages(messagesForSession(session));
    setActiveTab("DIALOGUE");
    announce(`${title.toUpperCase()} LOADED`);
  };

  const togglePinnedSession = (session: Session) => {
    const isPinned = pinnedSessionIds.includes(session.id);
    setPinnedSessionIds((current) =>
      isPinned
        ? current.filter((sessionId) => sessionId !== session.id)
        : [session.id, ...current],
    );
    announce(`${session.title.toUpperCase()} / ${isPinned ? "UNPINNED" : "PINNED"}`);
  };

  const deleteSession = (session: Session) => {
    const remainingSessions = sessionItems.filter((item) => item.id !== session.id);
    setSessionItems(remainingSessions);
    setPinnedSessionIds((current) =>
      current.filter((sessionId) => sessionId !== session.id),
    );
    setPendingDeleteId(null);

    if (activeThread === session.id) {
      const nextSession = remainingSessions[0];
      setActiveThread(nextSession?.id ?? "");
      setMessages(nextSession ? messagesForSession(nextSession) : []);
    }

    announce(`${session.title.toUpperCase()} / DELETED`);
  };

  const toggleTheme = () => {
    const nextTheme = darkMode ? "light" : "dark";
    setDarkMode(!darkMode);
    announce(`${nextTheme.toUpperCase()} MODE ACTIVE`);
  };

  const toggleSessionSidebar = () => {
    setSessionsCollapsed((current) => {
      const next = !current;
      window.localStorage.setItem(
        chatConfig.storage.contextPanel,
        next ? "collapsed" : "expanded",
      );
      return next;
    });
  };

  const orderedSessions = [...sessionItems].sort((a, b) => {
    const aPinned = pinnedSessionIds.includes(a.id);
    const bPinned = pinnedSessionIds.includes(b.id);
    if (aPinned !== bPinned) return aPinned ? -1 : 1;
    return sessionItems.indexOf(a) - sessionItems.indexOf(b);
  });
  const activeSession = sessionItems.find((session) => session.id === activeThread);
  const normalizedQuery = threadQuery.trim().toLowerCase();
  const filteredSessions = orderedSessions.filter((session) =>
    [session.title, session.preview, session.date, ...session.tags]
      .join(" ")
      .toLowerCase()
      .includes(normalizedQuery),
  );
  const commandActions = [
    {
      id: "new-session",
      group: "SESSION",
      label: "Start new session",
      detail: "Open a clean dialogue",
      shortcut: "N",
      run: startSession,
    },
    {
      id: "browse-threads",
      group: "NAVIGATE",
      label: "Browse sessions",
      detail: "Search the complete session archive",
      shortcut: "T",
      run: () => {
        setActiveTab("SESSIONS");
        setResponseMenuOpen(false);
        announce("SESSION INDEX READY");
      },
    },
    {
      id: "focus-composer",
      group: "NAVIGATE",
      label: "Focus message composer",
      detail: "Return to dialogue and start typing",
      shortcut: "C",
      run: () => {
        setActiveTab("DIALOGUE");
        window.requestAnimationFrame(() =>
          document.getElementById("message-composer")?.focus(),
        );
      },
    },
    {
      id: "toggle-theme",
      group: "DISPLAY",
      label: `Switch to ${darkMode ? "light" : "dark"} mode`,
      detail: "Change the interface appearance",
      shortcut: "D",
      run: toggleTheme,
    },
    {
      id: "open-response-controls",
      group: "RESPONSE",
      label: "Configure response",
      detail: `${mode.toLowerCase()} reasoning · ${tone.toLowerCase()} voice`,
      shortcut: "",
      run: () => {
        setActiveTab("DIALOGUE");
        setResponseMenuOpen(true);
      },
    },
    ...["FAST", "BALANCED", "DEEP"].map((item) => ({
      id: `mode-${item.toLowerCase()}`,
      group: "RESPONSE",
      label: `Use ${item.toLowerCase()} reasoning`,
      detail: item === mode ? "Currently active" : "Change response depth",
      shortcut: "",
      run: () => {
        setMode(item);
        announce(`MODE SET / ${item}`);
      },
    })),
    ...orderedSessions.map((session) => ({
      id: `session-${session.id}`,
      group: "SESSION",
      label: session.title,
      detail: `${session.date} · ${session.preview}`,
      shortcut: session.id,
      run: () => selectThread(session.id, session.title),
    })),
  ];
  const normalizedCommandQuery = commandQuery.trim().toLowerCase();
  const matchingCommands = commandActions.filter((action) =>
    [action.group, action.label, action.detail]
      .join(" ")
      .toLowerCase()
      .includes(normalizedCommandQuery),
  );
  const visibleCommands = normalizedCommandQuery
    ? matchingCommands
    : commandActions.slice(0, 9);

  const executeCommand = (action: (typeof commandActions)[number]) => {
    setCommandOpen(false);
    action.run();
  };

  return (
    <main className="app-shell">
      <header className="system-header" data-enter>
        <div className="system-stats" aria-label="System status">
          <span><b>SYS</b> READY</span>
          <span><b>MODE</b> DEMO</span>
          <span><b>CLK</b> {clock}</span>
        </div>

        <div
          className="brand-lockup"
          aria-label={`${chatConfig.productName} ${chatConfig.productSubtitle}`}
        >
          <div className="brand-name">{chatConfig.productName}</div>
          <div className="brand-subtitle">
            {chatConfig.productSubtitle.split("").join(" ")}
          </div>
        </div>

        <div className="connection-status">
          <span><b>MODEL</b> {chatConfig.modelName}</span>
          <span className="online-indicator"><i /> DEMO READY</span>
          <button
            type="button"
            className="theme-control"
            aria-label={`Switch to ${darkMode ? "light" : "dark"} mode`}
            aria-pressed={darkMode}
            onClick={toggleTheme}
          >
            <i aria-hidden="true" />
            <span>{darkMode ? "LIGHT" : "DARK"}</span>
          </button>
        </div>
      </header>

      <nav className="module-nav" aria-label="Primary modules" data-enter>
        {["DIALOGUE", "SESSIONS", "WORKSPACE", "MEMORY", "SETTINGS"].map(
          (tab, index) => (
            <button
              type="button"
              className={activeTab === tab ? "module-tab active" : "module-tab"}
              key={tab}
              aria-current={activeTab === tab ? "page" : undefined}
              onClick={() => {
                setActiveTab(tab);
                if (tab !== "DIALOGUE") setResponseMenuOpen(false);
                if (tab === "SESSIONS") announce("SESSION INDEX READY");
                if (!["DIALOGUE", "SESSIONS"].includes(tab)) {
                  announce(`${tab} MODULE / STANDBY`);
                }
              }}
            >
              <span>{String(index + 1).padStart(2, "0")}</span>
              {tab}
            </button>
          ),
        )}
      </nav>

      <div
        className={
          activeTab === "SESSIONS"
            ? "workspace sessions-page"
            : sessionsCollapsed
              ? `workspace sessions-collapsed${activeTab === "DIALOGUE" ? ` has-response-rail${responseMenuOpen ? " response-expanded" : ""}` : ""}`
              : `workspace${activeTab === "DIALOGUE" ? ` has-response-rail${responseMenuOpen ? " response-expanded" : ""}` : ""}`
        }
      >
        {activeTab !== "SESSIONS" && (
        <aside
          className={sessionsCollapsed ? "panel history-panel collapsed" : "panel history-panel"}
          aria-label="Conversation context and session history"
          data-enter
        >
          {sessionsCollapsed ? (
            <div className="history-rail">
              <button
                type="button"
                className="history-rail-toggle"
                aria-label="Expand context panel"
                title="Expand context"
                onClick={toggleSessionSidebar}
              >
                <span>CONTEXT</span>
                <i aria-hidden="true">›</i>
              </button>
              <button
                type="button"
                className="history-rail-new"
                aria-label="Start a new session"
                title="New session"
                onClick={startSession}
              >
                ＋
              </button>
            </div>
          ) : (
          <div id="context-panel-content" className="context-panel-content">
            <button
              type="button"
              className="panel-heading side-panel-heading side-panel-header"
              aria-label="Collapse context panel"
              aria-expanded="true"
              aria-controls="context-panel-content"
              title="Collapse context"
              onClick={toggleSessionSidebar}
            >
              <div>
                <span className="eyebrow">SESSION UTILITY / {String(sessionItems.length).padStart(2, "0")} STORED</span>
                <h2>CONTEXT</h2>
              </div>
              <span className="side-panel-action">COLLAPSE</span>
            </button>

            <button type="button" className="primary-control" onClick={startSession}>
              <span>＋</span> NEW SESSION
            </button>

            <section className="panel-section">
              <div className="section-label">TODAY</div>
              <div className="thread-list">
                {orderedSessions.slice(0, 4).map((thread) => (
                  <button
                    type="button"
                    key={thread.id}
                    className={activeThread === thread.id ? "thread active" : "thread"}
                    aria-pressed={activeThread === thread.id}
                    onClick={() => selectThread(thread.id, thread.title)}
                  >
                    <span className="thread-code">{thread.id}</span>
                    <span className="thread-title">{thread.title}</span>
                    <span className="thread-time">{thread.time}</span>
                  </button>
                ))}
              </div>
            </section>

            <section className="panel-section context-section">
              <div className="section-label">ACTIVE SCOPE</div>
              <div className="context-tags" aria-label="Active context">
                {(activeSession?.tags ?? ["NEW", "UNSCOPED"]).map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
              <div className="meter-list">
                <Meter label="SESSION" value={76} />
                <Meter label="MEMORY" value={43} />
                <Meter label="FILES" value={18} />
              </div>
            </section>

            <section className="panel-section telemetry-section">
              <div className="section-label">SESSION TELEMETRY</div>
              <div className="telemetry-bars" aria-label="Session activity">
                {[34, 62, 48, 78, 52, 88, 70, 46, 66, 82, 54, 74].map((height, index) => (
                  <i
                    key={index}
                    style={{ height: `${height}%`, animationDelay: `${300 + index * 35}ms` }}
                  />
                ))}
              </div>
              <div className="telemetry-meta">
                <span>TOKENS <b>2,840</b></span>
                <span>LATENCY <b>0.82s</b></span>
              </div>
            </section>

            <section className="system-log" aria-label="System log">
              <div className="section-label">SYSTEM LOG</div>
              <p><b>[12:46.11]</b> context.sync = complete</p>
              <p><b>[12:46.12]</b> memory.scope = local</p>
            </section>
          </div>
          )}
        </aside>
        )}

        {activeTab === "SESSIONS" ? (
          <section
            className="panel thread-browser"
            aria-label="Search sessions"
            ref={mainPanelRef}
            data-enter
          >
            <div className="thread-browser-header">
              <div>
                <span className="eyebrow">ARCHIVE / ALL SESSIONS</span>
                <h1>SESSIONS</h1>
              </div>
              <span aria-live="polite">
                {String(filteredSessions.length).padStart(2, "0")} / {String(sessionItems.length).padStart(2, "0")} FOUND
              </span>
            </div>

            <div className="thread-search">
              <label htmlFor="thread-search-input">SEARCH SESSIONS</label>
              <div>
                <span aria-hidden="true">/</span>
                <input
                  id="thread-search-input"
                  type="search"
                  value={threadQuery}
                  onChange={(event) => setThreadQuery(event.target.value)}
                  placeholder="Title, note, date, or tag…"
                  autoComplete="off"
                />
                {threadQuery && (
                  <button type="button" onClick={() => setThreadQuery("")}>
                    CLEAR
                  </button>
                )}
              </div>
            </div>

            <div className="session-results" ref={threadResultsRef}>
              {filteredSessions.length ? (
                filteredSessions.map((session) => (
                  <div
                    key={session.id}
                    className={[
                      "session-card",
                      activeThread === session.id ? "active" : "",
                      pinnedSessionIds.includes(session.id) ? "pinned" : "",
                      pendingDeleteId === session.id ? "confirming" : "",
                    ].filter(Boolean).join(" ")}
                  >
                    <button
                      type="button"
                      className="session-card-main"
                      onClick={() => selectThread(session.id, session.title)}
                    >
                      <span className="session-index">{session.id}</span>
                      <span className="session-copy">
                        <span className="session-title-row">
                          <strong>{session.title}</strong>
                          <span className="session-title-meta">
                            {pinnedSessionIds.includes(session.id) && <b>PINNED</b>}
                            <span>{session.date}</span>
                          </span>
                        </span>
                        <span className="session-preview">{session.preview}</span>
                        <span className="session-tags">
                          {session.tags.map((tag) => <i key={tag}>{tag}</i>)}
                        </span>
                      </span>
                    </button>

                    <div className="session-controls" aria-label={`Actions for ${session.title}`}>
                      {pendingDeleteId === session.id ? (
                        <>
                          <button
                            type="button"
                            onClick={() => setPendingDeleteId(null)}
                          >
                            CANCEL
                          </button>
                          <button
                            type="button"
                            className="confirm-delete"
                            onClick={() => deleteSession(session)}
                          >
                            DELETE
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            className={pinnedSessionIds.includes(session.id) ? "pin active" : "pin"}
                            aria-pressed={pinnedSessionIds.includes(session.id)}
                            onClick={() => togglePinnedSession(session)}
                          >
                            {pinnedSessionIds.includes(session.id) ? "UNPIN" : "PIN"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDeleteId(session.id)}
                          >
                            DEL
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="thread-empty">
                  <span>00 RESULTS</span>
                  <strong>NO MATCHING SESSION</strong>
                  <p>Try a title, topic, date, or context tag.</p>
                  <button type="button" onClick={() => setThreadQuery("")}>RESET SEARCH</button>
                </div>
              )}
            </div>

            <div className="thread-browser-footer">
              <span>PINNED SESSIONS STAY FIRST · DELETE REQUIRES CONFIRMATION</span>
              <span>SELECT A SESSION TO OPEN DIALOGUE</span>
            </div>
          </section>
        ) : (
        <section
          className="panel dialogue-panel"
          aria-label={`Chat with ${chatConfig.assistantName}`}
          ref={mainPanelRef}
          data-enter
        >
          <div className="dialogue-toolbar">
            <div>
              <span className="eyebrow">CHANNEL / PRIMARY</span>
              <strong>LIVE DIALOGUE</strong>
            </div>
            <div className="dialogue-readouts">
              <span>CTX <b>43%</b></span>
              <span>RESPONSE <b>{mode} · {tone}</b></span>
              <button
                type="button"
                className="export-control"
                onClick={() => announce("TRANSCRIPT EXPORTED")}
              >
                EXPORT
              </button>
            </div>
          </div>

          <div className="conversation" ref={conversationRef} aria-live="polite">
            {messages.length === 0 ? (
              <div className="empty-state">
                <p className="eyebrow">SESSION 005 / OPEN</p>
                <h1>WHAT SHOULD WE<br />RESOLVE?</h1>
                <p>
                  Ask for a plan, a draft, an explanation, or a second set of eyes.
                </p>
              </div>
            ) : (
              <>
                <div className="conversation-intro">
                  <span>SESSION {activeSession?.id ?? "NEW"}</span>
                  <h1>{activeSession?.title.toUpperCase() ?? "UNTITLED"}</h1>
                  <span>TURN {String(messages.length).padStart(2, "0")} · LIVE</span>
                </div>
                {messages.map((message, index) => (
                  <article
                    key={message.id}
                    className={`message ${message.role}`}
                  >
                    <div className="message-label">
                      <span>{message.label}</span>
                      <span>T{String(index + 1).padStart(2, "0")}</span>
                    </div>
                    <div className="message-body">{message.body}</div>
                    {message.role === "assistant" && (
                      <div className="message-actions">
                        <span className="response-state"><i /> GROUNDED IN SESSION</span>
                        <button type="button" onClick={() => announce("RESPONSE COPIED")}>COPY</button>
                        <button type="button" onClick={() => announce("REVISION REQUESTED")}>REVISE</button>
                        <button type="button" onClick={() => announce("SOURCE VIEW OPEN")}>TRACE</button>
                      </div>
                    )}
                  </article>
                ))}
                {isThinking && (
                  <div className="thinking-row" role="status">
                    <span>{chatConfig.assistantName} / SYNTHESIZING</span>
                    <i /><i /><i /><i /><i />
                  </div>
                )}
              </>
            )}
          </div>

          <form className="composer" onSubmit={submitMessage}>
            <div className="composer-label">
              <span>COMMAND INPUT</span>
              <span>{String(input.length).padStart(3, "0")} / 2000 · ENTER TO SEND</span>
            </div>
            <div className="composer-field">
              <button
                type="button"
                className="icon-control attach-control"
                aria-label="Attach a file"
                onClick={() => announce("ATTACHMENT BAY OPEN")}
              >
                <span aria-hidden="true">＋</span>
              </button>
              <textarea
                id="message-composer"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleComposerKeyDown}
                placeholder="Enter a message or command…"
                rows={1}
                maxLength={2000}
                aria-label={`Message ${chatConfig.assistantName}`}
              />
              <button
                type="button"
                className="icon-control voice-control"
                aria-label="Start voice input"
                onClick={() => announce("VOICE INPUT READY")}
              >
                <span className="voice-bars" aria-hidden="true"><i /><i /><i /></span>
              </button>
              <button
                type="submit"
                className="send-control"
                disabled={!input.trim() || isThinking}
              >
                SEND <span>↗</span>
              </button>
            </div>
          </form>

          <div className="dialogue-footer">
            <span>SESSION STATE / LOCAL DEMO</span>
            <span className="live-toast" role="status">{toast}</span>
            <span>AI OUTPUT MAY BE INCORRECT / VERIFY CRITICAL INFORMATION</span>
          </div>
        </section>
        )}

        {activeTab === "DIALOGUE" && (
          <aside
            className={responseMenuOpen ? "panel response-rail expanded" : "panel response-rail"}
            aria-label="Response controls"
          >
            {responseMenuOpen ? (
              <>
                <button
                  type="button"
                  className="panel-heading side-panel-heading side-panel-header"
                  aria-label="Collapse response panel"
                  aria-expanded="true"
                  aria-controls="response-control-content"
                  title="Collapse response"
                  onClick={() => setResponseMenuOpen(false)}
                >
                  <div>
                    <span className="eyebrow">DIALOGUE CONTROL</span>
                    <h2>RESPONSE</h2>
                  </div>
                  <span className="side-panel-action">COLLAPSE</span>
                </button>
                <div
                  id="response-control-content"
                  className="response-panel-content"
                >
                  <div className="response-panel-section">
                    <span>REASONING MODE</span>
                    <div className="segmented three">
                      {["FAST", "BALANCED", "DEEP"].map((item) => (
                        <button
                          type="button"
                          key={item}
                          className={mode === item ? "active" : ""}
                          aria-pressed={mode === item}
                          onClick={() => {
                            setMode(item);
                            announce(`MODE SET / ${item}`);
                          }}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="response-panel-section">
                    <span>VOICE PROFILE</span>
                    <div className="segmented three">
                      {["DIRECT", "WARM", "NEUTRAL"].map((item) => (
                        <button
                          type="button"
                          key={item}
                          className={tone === item ? "active" : ""}
                          aria-pressed={tone === item}
                          onClick={() => {
                            setTone(item);
                            announce(`VOICE SET / ${item}`);
                          }}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="response-panel-section">
                    <span>OUTPUT PARAMETERS</span>
                    <ControlSlider label="DEPTH" value={depth} onChange={setDepth} />
                    <ControlSlider label="DETAIL" value={detail} onChange={setDetail} />
                    <ControlSlider label="INITIATIVE" value={initiative} onChange={setInitiative} />
                  </div>
                </div>
              </>
            ) : (
              <div className="response-config">
                <button
                  type="button"
                  className="response-config-trigger"
                  aria-label="Expand response panel"
                  aria-expanded="false"
                  aria-controls="response-control-content"
                  title="Expand response"
                  onClick={() => setResponseMenuOpen(true)}
                >
                  <span>RESPONSE</span>
                  <i aria-hidden="true">‹</i>
                </button>
              </div>
            )}
          </aside>
        )}
      </div>

      <footer className="bottom-rule" data-enter>
        <span>CHATBOT WORKSPACE / UI TEMPLATE</span>
        <span>FRONT-END DEMO / NO BACKEND</span>
      </footer>

      {commandOpen && (
        <div
          className="command-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setCommandOpen(false);
          }}
        >
          <section
            className="command-palette"
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
          >
            <div className="command-palette-heading">
              <span>COMMAND INDEX</span>
              <button type="button" onClick={() => setCommandOpen(false)}>
                ESC
              </button>
            </div>

            <div className="command-search">
              <span aria-hidden="true">/</span>
              <input
                id="command-palette-input"
                value={commandQuery}
                onChange={(event) => {
                  setCommandQuery(event.target.value);
                  setCommandIndex(0);
                }}
                onKeyDown={(event) => {
                  if (event.key === "ArrowDown") {
                    event.preventDefault();
                    setCommandIndex((current) =>
                      visibleCommands.length ? (current + 1) % visibleCommands.length : 0,
                    );
                  }
                  if (event.key === "ArrowUp") {
                    event.preventDefault();
                    setCommandIndex((current) =>
                      visibleCommands.length
                        ? (current - 1 + visibleCommands.length) % visibleCommands.length
                        : 0,
                    );
                  }
                  if (event.key === "Enter" && visibleCommands[commandIndex]) {
                    event.preventDefault();
                    executeCommand(visibleCommands[commandIndex]);
                  }
                }}
                placeholder="Search actions or sessions…"
                aria-label="Search commands"
                aria-controls="command-results"
                aria-activedescendant={
                  visibleCommands[commandIndex]
                    ? `command-${visibleCommands[commandIndex].id}`
                    : undefined
                }
              />
            </div>

            <div className="command-results" id="command-results" role="listbox">
              {visibleCommands.length ? (
                visibleCommands.map((action, index) => (
                  <button
                    type="button"
                    role="option"
                    aria-selected={commandIndex === index}
                    id={`command-${action.id}`}
                    key={action.id}
                    className={commandIndex === index ? "command-option active" : "command-option"}
                    onMouseEnter={() => setCommandIndex(index)}
                    onClick={() => executeCommand(action)}
                  >
                    <span className="command-group">{action.group}</span>
                    <span className="command-copy">
                      <strong>{action.label}</strong>
                      <small>{action.detail}</small>
                    </span>
                    {action.shortcut && <kbd>{action.shortcut}</kbd>}
                  </button>
                ))
              ) : (
                <div className="command-no-results">
                  <strong>NO MATCH</strong>
                  <span>Try an action, mode, or session title.</span>
                </div>
              )}
            </div>

            <div className="command-palette-footer">
              <span>↑↓ SELECT</span>
              <span>↵ RUN</span>
              <span>ESC CLOSE</span>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

function Meter({ label, value }: { label: string; value: number }) {
  return (
    <div className="meter">
      <div><span>{label}</span><b>{value}%</b></div>
      <div className="meter-track"><i style={{ width: `${value}%` }} /></div>
    </div>
  );
}

function ControlSlider({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="control-slider">
      <span>{label}<b>{value}%</b></span>
      <input
        type="range"
        min="0"
        max="100"
        value={value}
        style={{ "--value": `${value}%` } as React.CSSProperties}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

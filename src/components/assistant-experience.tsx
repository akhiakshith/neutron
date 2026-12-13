"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";

type Language = "te-IN" | "hi-IN" | "en-IN";

type SpeechResultEvent = { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }>> };
type SpeechErrorEvent = { error: string };
type RecognitionLike = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onstart: (() => void) | null;
  onresult: ((event: SpeechResultEvent) => void) | null;
  onerror: ((event: SpeechErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type RecognitionConstructor = new () => RecognitionLike;
type SpeechWindow = Window & { SpeechRecognition?: RecognitionConstructor; webkitSpeechRecognition?: RecognitionConstructor };
type Message = { role: "user" | "assistant"; content: string };

const languages: { value: Language; label: string; native: string }[] = [
  { value: "te-IN", label: "Telugu", native: "తెలుగు" },
  { value: "hi-IN", label: "Hindi", native: "हिन्दी" },
  { value: "en-IN", label: "English", native: "English" },
];

const welcome: Record<Language, string> = {
  "te-IN": "నమస్కారం! నేను NEUTRON. మీరు మాట్లాడవచ్చు లేదా టైప్ చేయవచ్చు. ఈరోజు మీకు ఎలా సహాయం చేయగలను?",
  "hi-IN": "नमस्ते! मैं NEUTRON हूँ। आप बोल सकते हैं या लिख सकते हैं। आज मैं आपकी कैसे मदद करूँ?",
  "en-IN": "Hello! I'm NEUTRON. You can speak or type naturally. How can I help you today?",
};

const recognitionLocales: Record<Language, string> = {
  "te-IN": "te-IN",
  "hi-IN": "hi-IN",
  "en-IN": "en-IN",
};

export function AssistantExperience() {
  const [language, setLanguage] = useState<Language>("te-IN");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const speechAvailable = typeof window !== "undefined" && Boolean((window as SpeechWindow).SpeechRecognition || (window as SpeechWindow).webkitSpeechRecognition);
  const bottomRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<RecognitionLike | null>(null);

  useEffect(() => {
    setSpeechAvailable(Boolean((window as SpeechWindow).SpeechRecognition || (window as SpeechWindow).webkitSpeechRecognition));
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy]);

  function speak(text: string) {
    if (!("speechSynthesis" in window)) {
      setNotice("Spoken replies are not available in this browser. You can still read the answer.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language;
    utterance.rate = 0.94;
    window.speechSynthesis.speak(utterance);
  }

  function startListening() {
    const speechWindow = window as SpeechWindow;
    const Recognition = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
    if (!Recognition) {
      setNotice("Voice input is not supported in this browser. Please use the message box, or try a supported browser.");
      return;
    }
    setNotice("");
    const recognition = new Recognition();
    recognitionRef.current = recognition;
    recognition.lang = recognitionLocales[language];
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.onstart = () => setListening(true);
    recognition.onresult = (event: SpeechResultEvent) => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        transcript += event.results[i][0].transcript;
      }
      setInput(transcript);
    };
    recognition.onerror = (event: SpeechErrorEvent) => {
      setNotice(event.error === "not-allowed" ? "Microphone permission was denied. Allow microphone access in your browser settings." : "I couldn't hear that clearly. Please try again or type your message.");
      setListening(false);
    };
    recognition.onend = () => { setListening(false); recognitionRef.current = null; };
    try {
      recognition.start();
    } catch {
      setListening(false);
      setNotice("The microphone couldn't start. Please try again.");
    }
  }

  async function sendMessage(event?: FormEvent) {
    event?.preventDefault();
    const content = input.trim();
    if (!content || busy) return;
    const next = [...messages, { role: "user" as const, content }];
    setMessages(next);
    setInput("");
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: content, language, history: messages.slice(-8) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "NEUTRON couldn't respond right now.");
      const answer = String(data.answer || "").trim();
      if (!answer) throw new Error("I received an empty response. Please try again.");
      setMessages((current) => [...current, { role: "assistant", content: answer }]);
      speak(answer);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function changeLanguage(value: Language) {
    setLanguage(value);
    setMessages([]);
    setNotice("");
    window.speechSynthesis?.cancel();
  }

  return (
    <main className="assistant-page">
      <header className="assistant-header">
        <Link className="assistant-brand" href="/" aria-label="NEUTRON home"><span className="brand-orb" />NEUTRON</a>
        <Link className="assistant-back" href="/">Back to home <span aria-hidden="true">↗</span></Link>
      </header>

      <section className="assistant-workspace" aria-label="NEUTRON personal assistant">
        <div className="assistant-intro">
          <span className="assistant-eyebrow"><i /> PERSONAL AI · EARLY ACCESS</span>
          <h1>Just ask.<br /><span>We&apos;ll figure it out.</span></h1>
          <p>Speak naturally in your language. No prompts to learn. No complicated menus.</p>
          <label className="language-label" htmlFor="assistant-language">YOUR LANGUAGE</label>
          <select id="assistant-language" value={language} onChange={(event) => changeLanguage(event.target.value as Language)}>
            {languages.map((item) => <option key={item.value} value={item.value}>{item.native} · {item.label}</option>)}
          </select>
        </div>

        <section className="assistant-panel" aria-label="Conversation">
          <div className="assistant-panel-top">
            <div className="assistant-status"><span className="assistant-avatar">N</span><div><strong>NEUTRON</strong><small>Personal assistant</small></div></div>
            <span className="assistant-online"><i /> READY</span>
          </div>

          <div className="assistant-conversation" aria-live="polite">
            {messages.length === 0 ? (
              <div className="assistant-welcome">
                <div className="assistant-orb"><span>N</span></div>
                <h2>{welcome[language]}</h2>
                <p>Try asking something simple:</p>
                <div className="assistant-suggestions">
                  {(language === "te-IN" ? ["నాకు ఒక లేఖ రాయడంలో సహాయం చేయండి", "ఈరోజు తేదీ ఏమిటి?", "ఇంగ్లీష్‌లో ఎలా చెప్పాలి?"] : language === "hi-IN" ? ["मुझे एक पत्र लिखने में मदद करें", "आज की तारीख क्या है?", "इसे अंग्रेज़ी में कैसे कहें?"] : ["Help me write a letter", "Explain something simply", "Translate a sentence for me"]).map((suggestion) => (
                    <button type="button" key={suggestion} onClick={() => setInput(suggestion)}>{suggestion}<span>↗</span></button>
                  ))}
                </div>
              </div>
            ) : messages.map((message, index) => (
              <article className={`assistant-message ${message.role}`} key={`${message.role}-${index}`}>
                <span className="message-role">{message.role === "user" ? "YOU" : "NEUTRON"}</span>
                <p>{message.content}</p>
                {message.role === "assistant" && <button type="button" className="speak-again" onClick={() => speak(message.content)}>▶ Listen again</button>}
              </article>
            ))}
            {busy && <div className="assistant-thinking"><span /><span /><span /> NEUTRON is thinking</div>}
            <div ref={bottomRef} />
          </div>

          <div className="assistant-compose">
            <button type="button" className={`voice-button ${listening ? "is-listening" : ""}`} onClick={() => listening ? recognitionRef.current?.stop() : startListening()} disabled={busy} aria-label="Start voice input">
              <span className="voice-rings" /><span className="voice-icon">{listening ? "■" : "●"}</span>
            </button>
            <div className="voice-caption">{listening ? "Listening… speak now" : speechAvailable ? "Tap to speak" : "Voice input may not be supported here"}</div>
            <form onSubmit={sendMessage} className="assistant-input-row">
              <input value={input} onChange={(event) => setInput(event.target.value)} placeholder={language === "te-IN" ? "ఇక్కడ టైప్ చేయండి…" : language === "hi-IN" ? "यहाँ लिखें…" : "Type or use your voice…"} aria-label="Your message" maxLength={4000} />
              <button type="submit" disabled={!input.trim() || busy} aria-label="Send message">↑</button>
            </form>
            <p className="assistant-disclaimer">AI can make mistakes. Check important information. Your microphone is only used when you tap the voice button.</p>
          </div>
        </section>
        {notice && <div className="assistant-notice" role="status">{notice}</div>}
        <p className="assistant-footnote">NEUTRON EARLY ACCESS <span>·</span> BUILT TO UNDERSTAND YOU</p>
      </section>
    </main>
  );
}

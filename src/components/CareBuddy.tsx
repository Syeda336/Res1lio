import { useState, useEffect, useRef } from "react";
import {
  Send,
  MessageCircle,
  Bot,
  Heart,
  Sparkles,
} from "lucide-react";
import {
  projectId,
  publicAnonKey,
} from "../utils/supabase/info";
import { logActivity } from "../utils/activityTracker";
import { CareBuddyCharacter } from "./CareBuddyCharacter";
import { dashboardRefresh } from '../utils/dashboardRefresh';

// API path for the local development proxy
// Vite will forward this to the Flask backend running on http://localhost:5000
const FLASK_API_URL = "/chat"; // Uses relative endpoint so front-end and back-end appear on the same origin

interface Message {
  id: string;
  text: string;
  sender: "user" | "bot";
  timestamp: string;
  mood?:
    | "happy"
    | "sad"
    | "caring"
    | "worried"
    | "excited"
    | "calm"
    | "curious"
    | "surprised"
    | "playful"
    | "confident"
    | "grateful"
    | "mad"
    | "furious"
    | "angry"
    | "fear"
    | "neutral"
    | "disgust"
    | "tension"
    | "anxious"
    | "depressed"
    // New positive/neutral
    | "joy"
    | "contentment"
    | "relaxation"
    | "satisfaction"
    | "interest"
    | "thoughtful"
    | "attentive"
    | "focused"
    | "emotional-balance"
    | "serious"
    // New mild negative
    | "slight-concern"
    | "mild-fatigue"
    | "confusion"
    | "indifference"
    // New sadness variants
    | "hopelessness"
    | "grief"
    | "crying"
    | "loneliness"
    | "despair"
    | "tearfulness"
    // New anxiety variants
    | "nervousness"
    | "panic"
    | "restlessness"
    | "apprehensive"
    | "hypervigilance"
    | "overwhelm"
    // New anger variants
    | "irritation"
    | "frustration"
    | "aggression"
    | "pressure"
    | "rage"
    | "impatience"
    | "crazy"
    | "burnout"
    // New severe negative
    | "emotional-numbness"
    | "flat-affect"
    | "shame"
    | "guilt"
    | "emptiness"
    | "blank-expression"
    | "worthlessness"
    | "exhaust"
    | "mental-overload";
}

interface CareBuddySession {
  id: string;
  startedAt: string;
  lastMessageAt: string;
  messageCount: number;
}

interface CareBuddyProps {
  userName: string;
  userId: string;
  accessToken?: string;
}

export function CareBuddy({
  userName,
  userId,
  accessToken,
}: CareBuddyProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [currentMood, setCurrentMood] = useState<Message['mood']>("happy");
  const [currentColors, setCurrentColors] = useState({
    primary: '#8b5cf6',
    secondary: '#ec4899',
    glow: '#c4b5fd',
  });
  const [currentSession, setCurrentSession] =
    useState<CareBuddySession | null>(null);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Color palette for creative responses (greens, purples, blues, pinks)
  const colorPalette = [
    // Greens
    { primary: '#10b981', secondary: '#059669', glow: '#a7f3d0' },
    { primary: '#16a34a', secondary: '#15803d', glow: '#bbf7d0' },
    { primary: '#047857', secondary: '#065f46', glow: '#a7f3d0' },
    // Purples
    { primary: '#8b5cf6', secondary: '#7c3aed', glow: '#c4b5fd' },
    { primary: '#a855f7', secondary: '#9333ea', glow: '#ddd6fe' },
    { primary: '#6d28d9', secondary: '#5b21b6', glow: '#ede9fe' },
    // Blues
    { primary: '#3b82f6', secondary: '#2563eb', glow: '#bfdbfe' },
    { primary: '#60a5fa', secondary: '#3b82f6', glow: '#dbeafe' },
    { primary: '#0891b2', secondary: '#0e7490', glow: '#cffafe' },
    { primary: '#0284c7', secondary: '#0369a1', glow: '#bae6fd' },
    // Pinks
    { primary: '#ec4899', secondary: '#db2777', glow: '#fbcfe8' },
    { primary: '#f472b6', secondary: '#ec4899', glow: '#fbcfe8' },
    { primary: '#fb7185', secondary: '#f43f5e', glow: '#fed7aa' },
    // Teals/Cyans
    { primary: '#14b8a6', secondary: '#0d9488', glow: '#99f6e4' },
    { primary: '#06b6d4', secondary: '#0891b2', glow: '#cffafe' },
  ];

  const getRandomColors = () => {
    const randomIndex = Math.floor(Math.random() * colorPalette.length);
    return colorPalette[randomIndex];
  };


  useEffect(() => {
    loadMessages();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  const loadMessages = async () => {
    try {
      const authToken =
        accessToken ||
        localStorage.getItem("resilio_access_token") ||
        publicAnonKey;

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-40d4d8fd/care-buddy/messages?userId=${userId}`,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        },
      );

      if (response.ok) {
        const savedMessages = await response.json();
        if (savedMessages && savedMessages.length > 0) {
          setMessages(savedMessages);
          const lastBotMood = [...savedMessages]
            .reverse()
            .find((msg: Message) => msg.sender === "bot" && msg.mood)?.mood;
          if (lastBotMood) {
            setCurrentMood(lastBotMood);
          }
        } else {
          // Show welcome message if no saved messages
          const welcomeMessage: Message = {
            id: Date.now().toString(),
            text: `Hello ${userName}! I'm your Care Buddy. I'm here to listen and support you. How are you feeling today?`,
            sender: "bot",
            timestamp: new Date().toISOString(),
            mood: "happy",
          };
          setMessages([welcomeMessage]);
          setCurrentMood("happy");
          saveMessage(welcomeMessage);
        }
      }
    } catch (error) {
      console.error("Error loading messages:", error);
      // Show welcome message on error
      const welcomeMessage: Message = {
        id: Date.now().toString(),
        text: `Hello ${userName}! I'm your Care Buddy. I'm here to listen and support you. How are you feeling today?`,
        sender: "bot",
        timestamp: new Date().toISOString(),
        mood: "happy",
      };
      setMessages([welcomeMessage]);
      setCurrentMood("happy");
    }

    startSession();
  };

  const saveMessage = async (message: Message) => {
    try {
      const authToken =
        accessToken ||
        localStorage.getItem("resilio_access_token") ||
        publicAnonKey;

      await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-40d4d8fd/care-buddy/messages`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({
            ...message,
            userId,
          }),
        },
      );
    } catch (error) {
      console.error("Error saving message:", error);
    }
  };
  
  const saveMoodEntry = async (mood: string) => {
    try {
      const authToken =
        accessToken ||
        localStorage.getItem("resilio_access_token") ||
        publicAnonKey;

      // Map Care Buddy moods to emoji moods for dashboard
      const moodMapping: { [key: string]: { emoji: string; label: string } } = {
        'happy': { emoji: '😊', label: 'Happy' },
        'joy': { emoji: '😄', label: 'Joyful' },
        'excited': { emoji: '🤩', label: 'Excited' },
        'grateful': { emoji: '🙏', label: 'Grateful' },
        'confident': { emoji: '💪', label: 'Confident' },
        'playful': { emoji: '😄', label: 'Playful' },
        'contentment': { emoji: '😌', label: 'Content' },
        'satisfaction': { emoji: '😊', label: 'Satisfied' },
        'calm': { emoji: '😌', label: 'Calm' },
        'relaxation': { emoji: '😌', label: 'Relaxed' },
        'emotional-balance': { emoji: '😊', label: 'Balanced' },
        'curious': { emoji: '🤔', label: 'Curious' },
        'interested': { emoji: '🤔', label: 'Interested' },
        'thoughtful': { emoji: '🤔', label: 'Thoughtful' },
        'attentive': { emoji: '👀', label: 'Attentive' },
        'focused': { emoji: '🎯', label: 'Focused' },
        'serious': { emoji: '😐', label: 'Serious' },
        'surprised': { emoji: '😮', label: 'Surprised' },
        'neutral': { emoji: '😐', label: 'Neutral' },
        'indifference': { emoji: '😐', label: 'Indifferent' },
        'slight-concern': { emoji: '😟', label: 'Slightly Concerned' },
        'mild-fatigue': { emoji: '😪', label: 'Tired' },
        'confusion': { emoji: '😕', label: 'Confused' },
        'worried': { emoji: '😟', label: 'Worried' },
        'anxious': { emoji: '😰', label: 'Anxious' },
        'nervousness': { emoji: '😰', label: 'Nervous' },
        'tension': { emoji: '😬', label: 'Tense' },
        'pressure': { emoji: '😓', label: 'Under Pressure' },
        'restlessness': { emoji: '😰', label: 'Restless' },
        'apprehensive': { emoji: '😟', label: 'Apprehensive' },
        'panic': { emoji: '😱', label: 'Panicked' },
        'hypervigilance': { emoji: '👁️', label: 'Hypervigilant' },
        'overwhelm': { emoji: '😵', label: 'Overwhelmed' },
        'fear': { emoji: '😨', label: 'Fearful' },
        'sad': { emoji: '😢', label: 'Sad' },
        'crying': { emoji: '😭', label: 'Crying' },
        'tearfulness': { emoji: '😢', label: 'Tearful' },
        'lonely': { emoji: '😔', label: 'Lonely' },
        'loneliness': { emoji: '😔', label: 'Lonely' },
        'grief': { emoji: '😭', label: 'Grieving' },
        'despair': { emoji: '😞', label: 'Despairing' },
        'hopelessness': { emoji: '😞', label: 'Hopeless' },
        'depressed': { emoji: '😔', label: 'Depressed' },
        'worthlessness': { emoji: '😔', label: 'Worthless' },
        'guilt': { emoji: '😔', label: 'Guilty' },
        'shame': { emoji: '😔', label: 'Ashamed' },
        'emptiness': { emoji: '😶', label: 'Empty' },
        'emotional-numbness': { emoji: '😶', label: 'Numb' },
        'flat-affect': { emoji: '😶', label: 'Flat' },
        'blank-expression': { emoji: '😶', label: 'Blank' },
        'mad': { emoji: '😠', label: 'Mad' },
        'angry': { emoji: '😡', label: 'Angry' },
        'irritation': { emoji: '😠', label: 'Irritated' },
        'frustration': { emoji: '😤', label: 'Frustrated' },
        'impatience': { emoji: '😤', label: 'Impatient' },
        'furious': { emoji: '😡', label: 'Furious' },
        'rage': { emoji: '🤬', label: 'Enraged' },
        'aggression': { emoji: '😡', label: 'Aggressive' },
        'disgust': { emoji: '🤢', label: 'Disgusted' },
        'crazy': { emoji: '🤪', label: 'Crazy' },
        'burnout': { emoji: '😵', label: 'Burnt Out' },
        'exhaust': { emoji: '😴', label: 'Exhausted' },
        'mental-overload': { emoji: '🤯', label: 'Overloaded' },
        'caring': { emoji: '💜', label: 'Cared For' },
      };

      const moodData = moodMapping[mood] || { emoji: '😊', label: mood };

      const entry = {
        id: Date.now().toString(),
        content: `Mood detected from Care Buddy conversation`,
        mood: moodData.label,
        moodEmoji: moodData.emoji,
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString(),
        userId: userId,
      };

      await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-40d4d8fd/entries`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify(entry),
        },
      );
      
      console.log('Mood entry saved:', moodData.label);
      dashboardRefresh.trigger();
    } catch (error) {
      console.error("Error saving mood entry:", error);
    }
  };

  const startSession = async () => {
    try {
      const sessionId = `care_buddy_session_${Date.now()}`;
      const session: CareBuddySession = {
        id: sessionId,
        startedAt: new Date().toISOString(),
        lastMessageAt: new Date().toISOString(),
        messageCount: 0,
      };

      const authToken =
        accessToken ||
        localStorage.getItem("resilio_access_token") ||
        publicAnonKey;

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-40d4d8fd/care-buddy/sessions`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify(session),
        },
      );

      if (response.ok) {
        setCurrentSession(session);
        console.log("Care Buddy session started:", sessionId);
      } else {
        console.error("Failed to start Care Buddy session");
      }
    } catch (error) {
      console.error(
        "Error starting Care Buddy session:",
        error,
      );
    }
  };

  const updateSession = async () => {
    if (!currentSession) return;

    try {
      const updatedSession = {
        ...currentSession,
        lastMessageAt: new Date().toISOString(),
        messageCount: currentSession.messageCount + 1,
      };

      const authToken =
        accessToken ||
        localStorage.getItem("resilio_access_token") ||
        publicAnonKey;

      await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-40d4d8fd/care-buddy/sessions/${currentSession.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify(updatedSession),
        },
      );

      setCurrentSession(updatedSession);
    } catch (error) {
      console.error(
        "Error updating Care Buddy session:",
        error,
      );
    }
  };

  const detectSentiment = (
    userMessage: string,
  ): Message['mood'] => {
    const lowerMessage = userMessage.toLowerCase();
    const text = lowerMessage.replace(/[^a-z0-9\s]/g, " ");

    const matches = (terms: string[]) =>
      terms.some((term) => text.includes(term));

    const negated = (term: string) =>
      new RegExp(`\\b(?:not|never|no|hardly|barely)\\s+${term}\\b`).test(text);

    // Explicit negations of positive phrases must win before positive detection
    if (
      negated("happy") ||
      negated("good") ||
      negated("great") ||
      negated("okay") ||
      negated("fine") ||
      negated("well") ||
      negated("comfortable") ||
      negated("better")
    ) {
      return "sad";
    }

    if (/\bnot bad\b/.test(text) || /\bnot awful\b/.test(text) || /\bnot terrible\b/.test(text)) {
      return "neutral";
    }

    if (matches(["bad", "terrible", "awful", "horrible", "worst", "miserable"])) {
      return "sad";
    }

    if (matches(["furious", "enraged", "livid"])) {
      return "furious";
    }

    if (matches(["angry", "pissed", "frustrated", "rage", "irritation", "aggression"])) {
      return "angry";
    }

    if (matches(["mad", "upset"])) {
      return "mad";
    }

    if (matches(["panic", "terrified", "scared", "afraid", "fearful"])) {
      return "fear";
    }

    if (
      matches([
        "depressed",
        "hopeless",
        "worthless",
        "empty",
        "numb",
        "miserable",
        "broken",
        "defeated",
      ])
    ) {
      return "depressed";
    }

    if (matches(["sad", "down", "crying", "lonely", "loneliness", "tearful"])) {
      return "sad";
    }

    if (
      matches([
        "anxious",
        "anxiety",
        "nervous",
        "restless",
        "panic",
        "uneasy",
      ])
    ) {
      return "anxious";
    }

    if (matches(["stress", "worried", "concerned", "overwhelmed", "stressed"])) {
      return "worried";
    }

    if (matches(["tension", "tense", "on edge", "pressure", "deadline"])) {
      return "tension";
    }

    if (matches(["disgust", "gross", "hate", "disgusted"])) {
      return "disgust";
    }

    if (matches(["excited", "thrilled", "pumped", "energized"])) {
      return "excited";
    }

    if (matches(["happy", "great", "wonderful", "joy", "better"])) {
      return "happy";
    }

    if (matches(["grateful", "thank", "appreciate", "blessed"])) {
      return "grateful";
    }

    if (matches(["calm", "peace", "relaxed", "serene"])) {
      return "calm";
    }

    if (matches(["confident", "strong", "proud", "ready"])) {
      return "confident";
    }

    if (matches(["curious", "wonder", "why", "how"])) {
      return "curious";
    }

    if (matches(["surprised", "wow", "shocked"])) {
      return "surprised";
    }

    if (matches(["fun", "lol", "haha", "funny"])) {
      return "playful";
    }

    if (matches(["neutral", "meh", "okay", "fine", "alright"])) {
      return "neutral";
    }

    return "caring";
  };

  const sendMessage = async () => {
    if (!inputText.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText,
      sender: "user",
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    const userInputText = inputText; // Store the input text before clearing
    setInputText("");
    setLoading(true);

    // Save user message
    await saveMessage(userMessage);
    await updateSession();
    await logActivity(
      "care_buddy",
      "Sent message",
      `Message: \"${userInputText.substring(0, 50)}...\"`,
    );

    // Call Flask API only
    try {
      const response = await fetch(FLASK_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          msg: userInputText,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const apiResponseText = data.response || data.responses?.[0] || "I'm here to listen. Please tell me more.";
        
        // Detect mood from user's message for character animation
        const detectedMood = detectSentiment(userInputText);
        setCurrentMood(detectedMood);
        
        // Generate random colors for creative display
        const newColors = getRandomColors();
        setCurrentColors(newColors);

        const botMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: apiResponseText,
          sender: "bot",
          timestamp: new Date().toISOString(),
          mood: detectedMood,
        };

        setMessages((prev) => [...prev, botMessage]);
        await saveMessage(botMessage);
        await saveMoodEntry(detectedMood);
        setLoading(false);
      } else {
        // Show error message if API fails
        console.error("Flask API request failed");
        const errorMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: "I'm having trouble connecting right now. Please make sure the app is running at http://localhost:3000 and that the backend proxy is available.",
          sender: "bot",
          timestamp: new Date().toISOString(),
          mood: "worried",
        };
        setCurrentMood("worried");
        setMessages((prev) => [...prev, errorMessage]);
        await saveMessage(errorMessage);
        setLoading(false);
      }
    } catch (error) {
      // Show error message if API call throws error
      console.error("❌ Error calling Flask API:", error);
      console.error("📍 Trying to reach API via:", FLASK_API_URL);
      console.error("💡 Make sure Flask is running: node start-dev.js");
      
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: "⚠️ Can't connect to Flask API at " + FLASK_API_URL + ". Please:\n1. Run: node start-dev.js\n2. Check that port 5000 is not blocked\n3. Check browser console for details",
        sender: "bot",
        timestamp: new Date().toISOString(),
        mood: "worried",
      };
      setCurrentMood("worried");
      setMessages((prev) => [...prev, errorMessage]);
      await saveMessage(errorMessage);
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="flex-1 flex flex-col h-screen bg-gradient-to-br from-slate-50 via-sky-50/30 to-violet-50/30">
      {/* Header with chat-style design and vertical accent */}
      <div className="relative bg-gradient-to-r from-violet-600 via-blue-600 to-teal-600 text-white px-4 md:px-8 py-6 shadow-lg">
        {/* Decorative vertical stripe */}
        <div className="absolute left-0 top-0 bottom-0 w-2 bg-gradient-to-b from-teal-400 to-violet-400"></div>

        {/* Background decoration */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-48 h-48 rounded-full bg-white blur-3xl"></div>
        </div>

        <div className="relative z-10 pl-14 md:pl-6">
          <div className="flex items-center gap-4 mb-3">
            <div className="w-14 h-14 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center ring-2 ring-white/50 shadow-lg overflow-hidden">
              <div className="scale-[0.35] -mt-1">
                <CareBuddyCharacter
                  mood={currentMood}
                  colors={currentColors}
                  isThinking={false}
                />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-white mb-0">Care Buddy</h1>
                <div className="flex items-center gap-1 bg-white/20 backdrop-blur-sm px-2 py-1 rounded-full">
                  <div className="w-2 h-2 bg-teal-400 rounded-full animate-pulse"></div>
                  <span className="text-white text-xs">
                    AI Powered
                  </span>
                </div>
              </div>
              <p className="text-purple-100 text-sm">
                Powered by your trained BERT-to-GPT2 model
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-purple-200 text-sm">
            <Heart className="w-4 h-4" />
            <span>Here to support you</span>
          </div>
        </div>
      </div>

      {/* Messages Area with decorative side bars */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 relative">
        {/* Decorative vertical bars on both sides */}
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-violet-500 via-blue-500 to-teal-500 hidden md:block"></div>
        <div className="absolute right-0 top-0 bottom-0 w-1 bg-gradient-to-b from-teal-500 via-blue-500 to-violet-500 hidden md:block"></div>

        <div className="max-w-4xl mx-auto space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"} animate-in fade-in slide-in-from-bottom-4 duration-300`}
            >
              <div
                className={`max-w-[75%] rounded-2xl shadow-lg ${
                  message.sender === "user"
                    ? "bg-gradient-to-br from-violet-600 to-blue-600 text-white px-6 py-4"
                    : "glass border border-slate-200"
                }`}
              >
                {message.sender === "bot" && (
                  <div className="flex gap-4">
                    {/* Cute character in bot message */}
                    <div className="flex-shrink-0 mt-1">
                      <div className="scale-75">
                        <CareBuddyCharacter
                          mood={message.mood || "caring"}
                          colors={currentColors}
                          isThinking={false}
                        />
                      </div>
                    </div>
                    <div className="flex-1 px-6 py-4">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-sm font-semibold bg-gradient-to-r from-violet-600 to-teal-600 bg-clip-text text-transparent">
                          Care Buddy
                        </span>
                      </div>
                      <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                        {message.text}
                      </p>
                      <p className="text-xs text-slate-400 mt-3">
                        {new Date(
                          message.timestamp,
                        ).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                )}

                {message.sender === "user" && (
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm font-semibold">
                        You
                      </span>
                    </div>
                    <p className="leading-relaxed whitespace-pre-wrap">
                      {message.text}
                    </p>
                    <p className="text-xs text-purple-200 mt-3">
                      {new Date(
                        message.timestamp,
                      ).toLocaleTimeString()}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start animate-in fade-in slide-in-from-bottom-4 duration-300">
              <div className="glass rounded-2xl shadow-lg border border-slate-200 max-w-[75%]">
                <div className="flex items-center gap-4">
                  <div className="flex-shrink-0">
                    <CareBuddyCharacter
                      mood="listening"
                      colors={currentColors}
                      isThinking={true}
                    />
                  </div>
                  <div className="px-6 py-4">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-2 h-2 bg-violet-500 rounded-full animate-pulse"></div>
                      <div
                        className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"
                        style={{ animationDelay: "0.2s" }}
                      ></div>
                      <div
                        className="w-2 h-2 bg-teal-500 rounded-full animate-pulse"
                        style={{ animationDelay: "0.4s" }}
                      ></div>
                    </div>
                    <span className="text-xs font-medium text-slate-600">
                      Care Buddy is thinking...
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area with floating design */}
      <div className="relative bg-white/80 backdrop-blur-md border-t border-slate-200 p-4 md:p-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex gap-3">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Share your thoughts with Care Buddy..."
              className="flex-1 px-5 py-4 bg-white border-2 border-slate-200 rounded-xl focus:border-violet-500 focus:outline-none text-slate-900 placeholder-slate-400 resize-none shadow-sm transition-all"
              rows={2}
              disabled={loading}
            />
            <button
              onClick={sendMessage}
              disabled={loading || !inputText.trim()}
              className="px-6 py-4 bg-gradient-to-r from-violet-600 to-blue-600 text-white rounded-xl hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-medium shadow-lg hover:scale-105 active:scale-95"
            >
              <Send className="w-5 h-5" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </div>

          <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
            <Sparkles className="w-3 h-3" />
            <span>Your Mental Health CareBuddy. However, it's not a replacement of doctor or specialist, so don't rely on this too much.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

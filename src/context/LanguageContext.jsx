import React, { createContext, useContext, useState, useRef, useEffect } from "react";
import { TRANSLATIONS } from "./translations";
import { translateCropName, translateCategory, translateDynamicText } from "./dataTranslator";

export { TRANSLATIONS };

const LanguageContext = createContext();

function sanitizeForSpeech(raw = "", targetLang = "en") {
  const currencyMap = {
    en: "rupees",
    te: "రూపాయలు",
    ta: "ரூபாய்",
    kn: "ರೂಪಾಯಿ",
    hi: "रुपये",
  };
  const perQtlMap = {
    en: "per quintal",
    te: "క్వింటాల్ కు",
    ta: "குவிண்டாலுக்கு",
    kn: "ಕ್ವಿಂಟಲ್ ಗೆ",
    hi: "प्रति क्विंटल",
  };
  const kmMap = {
    en: "kilometers",
    te: "కిలోమీటర్లు",
    ta: "கிலோமீட்டர்",
    kn: "ಕಿಲೋಮೀಟರ್",
    hi: "किलोमीटर",
  };
  const qtlMap = {
    en: "quintals",
    te: "క్వింటాళ్లు",
    ta: "குவிண்டால்",
    kn: "ಕ್ವಿಂಟಲ್",
    hi: "क्विंटल",
  };
  const cur = currencyMap[targetLang] || "rupees";
  const pq = perQtlMap[targetLang] || "per quintal";
  const kmWord = kmMap[targetLang] || "kilometers";
  const qtlWord = qtlMap[targetLang] || "quintals";

  return String(raw)
    .replace(/\*\*/g, "")
    .replace(/[`_#]/g, "")
    .replace(/₹\s?([\d,]+)\s*\/\s*(qtl|quintal|క్వింటాల్|குவிண்டால்|ಕ್ವಿಂಟಲ್|क्विंटल)/gi, `$1 ${cur} ${pq}`)
    .replace(/₹\s?([\d,]+)/g, `$1 ${cur}`)
    .replace(/\/\s*qtl\b/gi, ` ${pq}`)
    .replace(/\/\s*km\b/gi, ` per ${kmWord}`)
    .replace(/\bQtl\b/gi, ` ${qtlWord}`)
    .replace(/\bkm\b/gi, ` ${kmWord}`)
    .replace(/\bhrs?\b/gi, targetLang === "en" ? "hours" : "")
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "")
    .replace(/[—–]/g, ", ")
    .replace(/\s*[•|→]\s*/g, ", ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

/**
 * Splits long text into <= 165-char chunks at natural sentence/word boundaries
 * so audio TTS plays smoothly without clipping or hitting length limits.
 */
function splitIntoChunks(text, maxLen = 165) {
  const sentences = text.split(/(?<=[.!?।,])\s+/).filter(Boolean);
  const chunks = [];
  let current = "";

  for (const s of sentences) {
    if ((current + " " + s).trim().length <= maxLen) {
      current = (current + " " + s).trim();
    } else {
      if (current) chunks.push(current);
      if (s.length <= maxLen) {
        current = s;
      } else {
        const words = s.split(/\s+/);
        current = "";
        for (const w of words) {
          if ((current + " " + w).trim().length <= maxLen) {
            current = (current + " " + w).trim();
          } else {
            if (current) chunks.push(current);
            current = w;
          }
        }
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState("en");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceFallbackNotice, setVoiceFallbackNotice] = useState("");
  const [activeVoiceName, setActiveVoiceName] = useState("");
  const audioRef = useRef(null);
  const cancelledRef = useRef(false);
  const voicesRef = useRef([]);

  // Eagerly preload native browser voices (fixes empty getVoices() race on Edge/Chrome)
  useEffect(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    const synth = window.speechSynthesis;
    const loadVoices = () => {
      const list = synth.getVoices() || [];
      if (list.length > 0) voicesRef.current = list;
    };
    loadVoices();
    synth.onvoiceschanged = loadVoices;
    return () => {
      if (synth.onvoiceschanged === loadVoices) {
        synth.onvoiceschanged = null;
      }
    };
  }, []);

  const getNativeVoice = (desiredTag) => {
    const synth = window.speechSynthesis;
    const list = voicesRef.current.length ? voicesRef.current : (synth ? synth.getVoices() || [] : []);
    if (list.length > 0) voicesRef.current = list;
    const short = desiredTag.split("-")[0].toLowerCase();
    const tagLower = desiredTag.toLowerCase();
    const exactMatches = list.filter((v) => v.lang.toLowerCase() === tagLower);
    const shortMatches = list.filter((v) => v.lang.toLowerCase().startsWith(short));
    const candidates = exactMatches.length ? exactMatches : shortMatches;
    if (!candidates.length) return null;

    // Prefer consistent warm FEMALE Natural voices across all 5 languages
    // (avoids picking Mohan / Valluvar / Gagan / Madhur alphabetically first)
    const femalePrefs = {
      te: /shruti|ananya|chitra|female/i,
      ta: /pallavi|vani|female/i,
      kn: /sapna|female/i,
      hi: /swara|kalpana|google.*हिन्दी|heera|female/i,
      en: /neerja|heera|aria|jenny|zira|samantha|female/i,
    };
    const maleNames = /mohan|valluvar|gagan|madhur|prabhat|ravi|david|mark|george/i;
    const femaleRegex = femalePrefs[short] || /female/i;

    return (
      candidates.find((v) => femaleRegex.test(v.name) && /natural|online|google/i.test(v.name)) ||
      candidates.find((v) => femaleRegex.test(v.name)) ||
      candidates.find((v) => !maleNames.test(v.name) && /natural|online|google/i.test(v.name)) ||
      candidates.find((v) => !maleNames.test(v.name)) ||
      candidates.find((v) => /natural|online|google/i.test(v.name)) ||
      candidates[0]
    );
  };

  const t = (key) => TRANSLATIONS[lang]?.[key] || TRANSLATIONS.en[key] || key;
  const tr = (text) => translateDynamicText(text, lang);
  const trCrop = (idOrName) => translateCropName(idOrName, lang);
  const trCat = (catId) => translateCategory(catId, lang);

  const stopSpeaking = () => {
    cancelledRef.current = true;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = "";
      audioRef.current = null;
    }
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  /**
   * 3-Tier Native-Language Speaker Engine:
   * 1. Native device/Edge speechSynthesis voice (te-IN, ta-IN, kn-IN, hi-IN, en-IN)
   * 2. Online native-language <audio> TTS stream (speaks real Telugu/Tamil/Kannada/Hindi in Chrome even without OS voice pack!)
   * 3. Graceful English speechSynthesis fallback (only if offline/blocked)
   */
  const speakText = (text, customLang, englishFallback = "") => {
    stopSpeaking();
    cancelledRef.current = false;
    setVoiceFallbackNotice("");

    const targetLang = customLang || lang;
    const langMap = { te: "te-IN", ta: "ta-IN", kn: "kn-IN", hi: "hi-IN", en: "en-IN" };
    const desiredTag = langMap[targetLang] || "en-IN";
    const desiredPrefix = targetLang.toLowerCase();

    const speakWithBrowserFallback = () => {
      if (cancelledRef.current || !window.speechSynthesis) return;
      const synth = window.speechSynthesis;
      const voices = synth.getVoices() || [];
      const spokenText = sanitizeForSpeech(englishFallback || text, "en");
      const enVoice =
        voices.find((v) => v.lang.toLowerCase() === "en-in") ||
        voices.find((v) => v.lang.toLowerCase().startsWith("en")) ||
        null;

      if (targetLang !== "en") {
        setVoiceFallbackNotice(
          `Native ${targetLang.toUpperCase()} audio unavailable offline — speaking English summary. Tip: Open in Microsoft Edge for built-in ${targetLang.toUpperCase()} Natural Voices.`
        );
      }

      const utter = new SpeechSynthesisUtterance(spokenText);
      utter.lang = enVoice?.lang || "en-IN";
      if (enVoice) utter.voice = enVoice;
      utter.rate = 0.94;
      utter.onstart = () => setIsSpeaking(true);
      utter.onend = () => setIsSpeaking(false);
      utter.onerror = () => setIsSpeaking(false);
      synth.speak(utter);
    };

    const playOnlineNativeAudio = (nativeText, endpointIdx = 0) => {
      const cleaned = sanitizeForSpeech(nativeText, targetLang);
      const chunks = splitIntoChunks(cleaned, 165);
      if (!chunks.length) {
        speakWithBrowserFallback();
        return;
      }

      const endpoints = [
        (q) => `https://translate.googleapis.com/translate_tts?ie=UTF-8&tl=${targetLang}&client=tw-ob&ttsspeed=0.95&q=${q}`,
        (q) => `https://translate.google.com/translate_tts?ie=UTF-8&tl=${targetLang}&client=tw-ob&q=${q}`,
        (q) => `https://translate.googleapis.com/translate_tts?ie=UTF-8&tl=${targetLang}&client=gtx&q=${q}`,
      ];
      const buildUrl = endpoints[endpointIdx];
      let idx = 0;
      setIsSpeaking(true);

      const playNext = () => {
        if (cancelledRef.current) return;
        if (idx >= chunks.length) {
          setIsSpeaking(false);
          return;
        }
        const q = encodeURIComponent(chunks[idx]);
        const audio = document.createElement("audio");
        audio.referrerPolicy = "no-referrer";
        audio.preload = "auto";
        audio.src = buildUrl(q);
        audio.playbackRate = 0.98;
        audioRef.current = audio;

        const handleFail = () => {
          audioRef.current = null;
          if (cancelledRef.current) return;
          if (endpointIdx + 1 < endpoints.length) {
            playOnlineNativeAudio(nativeText, endpointIdx + 1);
          } else {
            setIsSpeaking(false);
            speakWithBrowserFallback();
          }
        };

        audio.onended = () => {
          idx += 1;
          playNext();
        };
        audio.onerror = handleFail;
        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(handleFail);
        }
      };

      playNext();
    };

    const run = () => {
      if (cancelledRef.current) return;
      const synth = window.speechSynthesis;
      const exactNativeVoice = getNativeVoice(desiredTag);

      // Tier 1: Installed / Edge Natural FEMALE voice (chunked safely so TE/TA/KN never cut off)
      if (exactNativeVoice && synth) {
        setActiveVoiceName(exactNativeVoice.name.replace(/Microsoft |Online \(Natural\) /g, "").trim());
        const cleaned = sanitizeForSpeech(text, targetLang);
        const chunks = splitIntoChunks(cleaned, 140);
        if (!chunks.length) return;

        let idx = 0;
        const speakNext = () => {
          if (cancelledRef.current) return;
          if (idx >= chunks.length) {
            setIsSpeaking(false);
            return;
          }
          const utter = new SpeechSynthesisUtterance(chunks[idx]);
          utter.voice = exactNativeVoice;
          utter.lang = desiredTag;
          utter.rate = 0.92;
          utter.pitch = 1.02;
          utter.onstart = () => setIsSpeaking(true);
          utter.onend = () => {
            idx += 1;
            speakNext();
          };
          utter.onerror = (err) => {
            // Ignore intentional cancel interruptions
            if (err?.error === "canceled" || err?.error === "interrupted" || cancelledRef.current) return;
            setIsSpeaking(false);
            if (targetLang !== "en") playOnlineNativeAudio(text);
          };
          synth.speak(utter);
        };

        // Brief breath after synth.cancel() prevents Edge Online voices dropping the utterance
        setTimeout(speakNext, 60);
        return;
      }

      // Tier 2: Backup online native-language audio stream (only if no native voice found)
      if (targetLang !== "en") {
        setActiveVoiceName(`Online ${targetLang.toUpperCase()} Voice`);
        playOnlineNativeAudio(text);
        return;
      }

      // Tier 3: English fallback
      setActiveVoiceName("Default English Voice");
      speakWithBrowserFallback();
    };

    // Run immediately inside user gesture so browser autoplay policy never blocks audio!
    if (window.speechSynthesis && (window.speechSynthesis.getVoices() || []).length === 0 && targetLang === "en") {
      const handleVoices = () => {
        window.speechSynthesis.removeEventListener("voiceschanged", handleVoices);
        run();
      };
      window.speechSynthesis.addEventListener("voiceschanged", handleVoices);
      setTimeout(() => {
        window.speechSynthesis.removeEventListener("voiceschanged", handleVoices);
        run();
      }, 220);
    } else {
      run();
    }
  };

  return (
    <LanguageContext.Provider
      value={{ lang, setLang, t, tr, trCrop, trCat, speakText, stopSpeaking, isSpeaking, voiceFallbackNotice, activeVoiceName }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);

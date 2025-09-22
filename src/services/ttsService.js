/**
 * TTS Service for Cloudflare MeloTTS Integration
 * Handles text-to-speech functionality using Cloudflare Workers AI
 */

class TTSService {
  constructor() {
    // This will be the URL of the deployed Cloudflare Worker
    this.workerUrl = 'https://alphabet-game-tts-worker.your-account.workers.dev';
    this.audioCache = new Map();
  }

  /**
   * Set the worker URL after deployment
   * @param {string} url - The deployed worker URL
   */
  setWorkerUrl(url) {
    this.workerUrl = url;
  }

  /**
   * Generate speech from text using Cloudflare MeloTTS
   * @param {string} text - The text to convert to speech
   * @param {string} voice - The voice to use (default: 'EN-US')
   * @param {number} speed - The speech speed (default: 1.0)
   * @returns {Promise<string>} - URL of the generated audio
   */
  async generateSpeech(text, voice = 'EN-US', speed = 1.0) {
    const cacheKey = `${text}-${voice}-${speed}`;
    
    // Check cache first
    if (this.audioCache.has(cacheKey)) {
      return this.audioCache.get(cacheKey);
    }

    try {
      const response = await fetch(this.workerUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          voice,
          speed,
        }),
      });

      if (!response.ok) {
        throw new Error(`TTS request failed: ${response.status}`);
      }

      // Create a blob URL for the audio
      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      
      // Cache the result
      this.audioCache.set(cacheKey, audioUrl);
      
      return audioUrl;
    } catch (error) {
      console.error('TTS Service Error:', error);
      throw error;
    }
  }

  /**
   * Play audio from text with letter-by-letter highlighting
   * @param {string} text - The text to speak
   * @param {Function} onLetterHighlight - Callback for highlighting letters
   * @param {string} voice - The voice to use
   * @param {number} speed - The speech speed
   * @returns {Promise<void>}
   */
  async speakWithHighlighting(text, onLetterHighlight, voice = 'EN-US', speed = 1.0) {
    try {
      const audioUrl = await this.generateSpeech(text, voice, speed);
      const audio = new Audio(audioUrl);
      
      return new Promise((resolve, reject) => {
        audio.onloadedmetadata = () => {
          const duration = audio.duration;
          const letterDuration = duration / text.length;
          
          audio.play();
          
          // Highlight letters based on estimated timing
          let currentIndex = 0;
          const highlightInterval = setInterval(() => {
            if (currentIndex < text.length) {
              onLetterHighlight(currentIndex);
              currentIndex++;
            } else {
              clearInterval(highlightInterval);
            }
          }, letterDuration * 1000);
          
          audio.onended = () => {
            clearInterval(highlightInterval);
            onLetterHighlight(-1); // Clear highlighting
            resolve();
          };
          
          audio.onerror = (error) => {
            clearInterval(highlightInterval);
            reject(error);
          };
        };
        
        audio.onerror = reject;
      });
    } catch (error) {
      console.error('Speak with highlighting error:', error);
      throw error;
    }
  }

  /**
   * Simple speech without highlighting
   * @param {string} text - The text to speak
   * @param {string} voice - The voice to use
   * @param {number} speed - The speech speed
   * @returns {Promise<void>}
   */
  async speak(text, voice = 'EN-US', speed = 1.0) {
    try {
      const audioUrl = await this.generateSpeech(text, voice, speed);
      const audio = new Audio(audioUrl);
      
      return new Promise((resolve, reject) => {
        audio.onended = resolve;
        audio.onerror = reject;
        audio.play();
      });
    } catch (error) {
      console.error('Speak error:', error);
      throw error;
    }
  }

  /**
   * Clear the audio cache
   */
  clearCache() {
    // Revoke all blob URLs to free memory
    for (const url of this.audioCache.values()) {
      URL.revokeObjectURL(url);
    }
    this.audioCache.clear();
  }

  /**
   * Fallback to browser TTS if Cloudflare TTS fails
   * @param {string} text - The text to speak
   * @param {Function} onLetterHighlight - Callback for highlighting letters
   * @returns {Promise<void>}
   */
  async fallbackSpeak(text, onLetterHighlight) {
    return new Promise((resolve, reject) => {
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.8;
        utterance.pitch = 1;
        utterance.volume = 1;

        // Estimate letter timing for highlighting
        const estimatedDuration = text.length * 100; // 100ms per character estimate
        const letterDuration = estimatedDuration / text.length;
        
        let currentIndex = 0;
        const highlightInterval = setInterval(() => {
          if (currentIndex < text.length) {
            onLetterHighlight(currentIndex);
            currentIndex++;
          } else {
            clearInterval(highlightInterval);
          }
        }, letterDuration);

        utterance.onend = () => {
          clearInterval(highlightInterval);
          onLetterHighlight(-1); // Clear highlighting
          resolve();
        };

        utterance.onerror = (error) => {
          clearInterval(highlightInterval);
          reject(error);
        };

        speechSynthesis.speak(utterance);
      } else {
        reject(new Error('Speech synthesis not supported'));
      }
    });
  }
}

// Create and export a singleton instance
const ttsService = new TTSService();
export default ttsService;

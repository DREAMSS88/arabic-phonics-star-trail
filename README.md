# Arabic Phonics Star Trail

Create a comprehensive, interactive, and child-friendly educational web platform named "Phonics Star Builder". The UI must be highly engaging, colorful, and fully supportive of RTL (Right-to-Left) layout for Arabic instructions, while displaying English content clearly. Use smooth animations, big friendly buttons, and a clean layout structured into explicit sequential learning stages (Roadmap or Sections view).

1. VISUAL FEEDBACK & REWARD SYSTEM (نظام التعزيز والتغذية البصرية):
- For all Multiple-Choice Quizzes and exercises:
  * When a child selects the CORRECT answer: Instantly turn that option's background or border to a vibrant GREEN color, trigger a confetti particle burst across the screen, play a cheerful success sound, increment the animated top Star Counter (+1 Star), and show a friendly Arabic pop-up like "أحسنت يا بطل! 🌟".
  * When a child selects an INCORRECT answer: Instantly turn that option's background or border to a clear RED color, shake the option card gently (visual shake animation), and play a soft, non-discouraging "try again" sound indicator while allowing them to pick another choice.

2. NO-API BUILT-IN VOICE ENGINE (Pure Browser Audio):
- Do NOT use external API keys. Utilize the browser's built-in window.speechSynthesis (Web Speech API) directly.
- Automatically select the best premium/high-quality natural English voice available on the user's device (prioritizing "Google US English", "Microsoft Zira", or Apple's natural voices).
- Set text-to-speech parameters specifically for child learning: voice.rate = 0.8 (slower for maximum clarity) and voice.pitch = 1.1 (friendly and cheerful tone).
- STRICT PHONETIC ACCURACY: 
  * Letter "Hh": Must pronounce the pure breath sound /h/ (like "ha" or a gentle puff of air) rather than saying the letter name "aitch".
  * Letter "Ii": In Stage 1 and 2, pronounce the short vowel sound /ɪ/ (as in "in" or "it").
  * Letter "Oo": In Stage 1 and 2, pronounce the short vowel sound /ɒ/ or /ɑː/ (as in "on" or "ox").

3. First Version Focus:
- Interactive Stages Roadmap Dashboard (عرض المراحل التعليمية من المرحلة 1 إلى المرحلة 12 مع شارات التقدم والنجوم).
- Stage 1: Single Letters & Sounds (الحروف وأصواتها):
  Grid of alphabet letters (Aa to Zz). Clicking a letter plays its pure phonetic sound using the built-in speech engine. Show an illustrative picture corresponding to each letter. Vowels highlighted in playful pink, consonants in friendly blue.
  * Interactive Quiz mode: Audio plays a letter sound, and the child chooses the correct letter/card from 3 choices with green/red visual feedback, confetti, and star rewards.
- Arabic instructions, child-friendly typography, playful sound effects using Web Audio API synthesis, and clean responsive layout.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/49f3324f-5d62-4486-9f49-629045bbc336).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

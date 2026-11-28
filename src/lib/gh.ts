import type { SpeechPart } from "@/lib/audio";

export const GH_GROUPS = [
  { title: "صامت في وسط الكلمة", explanation: "لا نسمع الحرفين في هذه الكلمات. في night يكون صوت i طويلًا، وفي eight نسمع صوت a الطويل.", answer: "silent", emoji: "🤫", words: [{ word: "night", emoji: "🌙" }, { word: "light", emoji: "💡" }, { word: "fight", emoji: "🥊" }, { word: "eight", emoji: "8️⃣" }] },
  { title: "ينطق ف في نهاية الكلمة", explanation: "في هذه الكلمات ينطق الحرفان مثل صوت f. نتعلم هذه الكلمات بالاستماع والتكرار.", answer: "f", emoji: "🗣️", words: [{ word: "laugh", emoji: "😂" }, { word: "cough", emoji: "😷" }, { word: "rough", emoji: "🪨" }, { word: "tough", emoji: "💪" }, { word: "enough", emoji: "✅" }] },
  { title: "صامت في نهاية الكلمة", explanation: "وجود الحرفين في النهاية لا يعني أنهما ينطقان ف؛ في هذه الكلمات لا ننطقهما.", answer: "silent", emoji: "🤫", words: [{ word: "high", emoji: "⛰️" }, { word: "sigh", emoji: "😮‍💨" }, { word: "through", emoji: "🚪" }, { word: "dough", emoji: "🥣" }] },
] as const;

export const GH_NARRATION: readonly SpeechPart[] = [
  { lang: "ar-SA", text: "مرحبًا يا بطل! اليوم نتعلم الحرفين جي وإتش. أحيانًا لا ننطقهما، وأحيانًا ينطقان مثل صوت ف. لنستمع إلى الأمثلة." },
  { lang: "ar-SA", text: "في وسط هذه الكلمات، الحرفان صامتان. استمع." },
  { lang: "en-US", text: "night. light. eight." },
  { lang: "ar-SA", text: "وفي نهاية بعض الكلمات، ينطقان ف. استمع." },
  { lang: "en-US", text: "laugh. cough. rough. tough. enough." },
  { lang: "ar-SA", text: "لكن في نهاية كلمات أخرى، يبقيان صامتين. استمع." },
  { lang: "en-US", text: "high. through. dough." },
  { lang: "ar-SA", text: "تذكر يا بطل! لا نعرف النطق من مكان الحرفين وحده. نتعلم نطق كل كلمة بالاستماع والتدريب. أحسنت!" },
];
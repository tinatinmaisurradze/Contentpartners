"use client";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "ka" | "en";

/** Every sentence a visitor can read: [Georgian, English]. */
const TEXT = {
  h1: ["შენი საქმე კადრს იმსახურებს", "Your business deserves a close-up"],
  sub: ["ვიღებთ და ვამონტაჟებთ მოკლე ვიდეოებს ბიზნესისთვის.", "We film and edit short videos for businesses."],
  write: ["მოგვწერე", "Message us"],
  see: ["ნახე ნამუშევრები", "See the work"],
  ani: ["ანი", "Ani"],
  megi: ["მეგი", "Megi"],
  today: ["დღეს ვიღებთ შენს", "Today we film your"],
  change: ["შეცვალე", "Change it"],
  scroll: ["ჩამოსქროლე, ჩემოდანს ვალაგებთ", "Scroll, we are packing the case"],
  packing: ["შენთან მოსასვლელად ვემზადებით", "Packing for your shoot"],
  camera: ["კამერა", "Camera"],
  cameraP: ["ყველაფერი აქედან იწყება.", "Everything starts here."],
  tripod: ["ტრიპოდი", "Tripod"],
  tripodP: ["კადრი რომ არ ირხეოდეს.", "So the shot never shakes."],
  light: ["განათება", "Lights"],
  lightP: ["მზე თუ არ იქნება, ჩვენი მოგვაქვს.", "We bring our own sun."],
  mic: ["მიკროფონი", "Microphone"],
  micP: ["ხმაურიან ბარშიც მკაფიოდ ისმის.", "We’ll hear you even in a loud bar."],
  phone: ["ტელეფონი", "Phone"],
  phoneP: ["შენს ვიდეოს სწორედ ამ ეკრანზე ნახავენ.", "Your video will live on this screen."],
  lens: ["ობიექტივი და ბატარეები", "Lens and batteries"],
  lensP: ["სათადარიგო ყოველთვის თან გვაქვს.", "We always carry a spare."],
  ready: ["მზად ვართ", "We’re ready"],
  readyP: ["ერთი ჩემოდანი, ორი ადამიანი. საით?", "One case, two people. Where to?"],
  dmT: ["აბა, სად მოვიდეთ და რას ვიღებთ?", "So, where do we come and what do we film?"],
  what: ["რას ვიღებთ?", "What do we film?"],
  where: ["სად მოვიდეთ?", "Where do we come?"],
  wherePh: ["თბილისი, ვაკე", "Tbilisi, Vake"],
  when: ["როდის გაწყობს?", "When suits you?"],
  w0: ["ამ კვირაში", "This week"],
  w1: ["შემდეგ კვირაში", "Next week"],
  w2: ["ამ თვეში", "This month"],
  w3: ["ჯერ არ ვიცი", "Not sure yet"],
  yourMsg: ["შენი შეტყობინება", "Your message"],
  copyOpen: ["დააკოპირე და გახსენი ინსტაგრამი", "Copy and open Instagram"],
  inTiktok: ["ტიკტოკში მომწერე", "Use TikTok instead"],
  pasteIt: ["ტექსტი დაკოპირდა. ჩატში ჩასვი და გაგზავნე.", "Copied. Paste it into the chat and send."],
  copyFail: ["ვერ დაკოპირდა. მონიშნე ტექსტი და დააკოპირე ხელით.", "Could not copy. Select the text and copy it yourself."],
  price: ["ფასზე ჩატში შევთანხმდებით, რადგან ის შენს იდეაზეა დამოკიდებული.", "We agree on the price in the chat, because it depends on your idea."],
  work: ["ნამუშევრები", "Work"],
  ourIdea: ["ასე გადავიღებდით", "How we would film it"],
  likeThis: ["მეც ასეთი მინდა", "I want one like this"],
  original: ["ნახე ორიგინალი", "Watch the original"],
  raw: ["ნედლი", "Raw"],
  graded: ["მონტაჟი", "Edited"],
  compare: ["შეადარე ნედლი კადრი და მონტაჟი", "Compare raw and edited"],
  timeline: ["ნამუშევრების თაიმლაინი", "Timeline of the work"],
  us: ["ანი და მეგი", "Ani and Megi"],
  q1: ["როგორ გაიცანით ერთმანეთი?", "How did you two meet?"],
  q2: ["მერე?", "And then?"],
  q3: ["და როგორ დაიწყეთ?", "How did you start?"],
  q4: ["ახლა ვის უღებთ?", "Who do you film for now?"],
  ask: ["ჰკითხე", "Ask them"],
  now: ["ახლა შენი ჯერია", "Now it’s your turn"],
  nowP: ["ეს კადრი ჰაერში უნდა შეინარჩუნო. ერთი იწყებს, მეორე ასრულებს, შენ კი ეხმარები.", "Keep the frame in the air. One starts, the other finishes, and you help."],
  toGame: ["თამაში", "The game"],
  story: ["ისტორია თავიდან", "The story again"],
  and: ["და", "and"],
  playUs: ["ითამაშე მათთან", "Play with them"],
  rallyHint: ["დააჭირე მას, ვისთანაც კადრი მიფრინავს", "Tap the one the frame is flying to"],
  passOn: ["გადააწოდე", "pass it on"],
  dropped: ["კადრი დავარდა.", "The frame dropped."],
  passes: ["გადაწოდება: #.", "Passes: #."],
  oneOfUs: ["შენც ჩვენიანი ხარ!", "You’re one of us now!"],
  best: ["საუკეთესო შედეგი: #", "Best so far: #"],
  again: ["კიდევ ერთხელ", "Once more"],
  take1: ["ალტერბრიჯის უნივერსიტეტი, PR-ის ფაკულტეტი. იქ გავიცანით ერთმანეთი.", "Alterbridge University, the PR faculty. That is where we met."],
  take2: ["მალევე მივხვდით: რასაც ერთი იწყებს, მეორე ასრულებს.", "We soon noticed that whatever one of us starts, the other one finishes."],
  take3: ["დავწერეთ, რომ ახლები ვიყავით და კონტენტს უფასოდ გადავიღებდით. გამოგვეხმაურნენ.", "So we posted that we were new and would film content for free. People wrote back."],
  take4: ["დღეს კლინიკებს, სახელოსნოებს, რესტორნებს, ბარებს, კოტეჯებსა და ბიუთი ბრენდებს ვუღებთ. ორივე ვიღებთ, ორივე ვამონტაჟებთ.", "Today we film for clinics, workshops, restaurants, bars, cottages and beauty brands. We both film and we both edit."],
  contact: ["კონტაქტი", "Contact"],
  lit: ["მოგვწერე, სანამ შუქი ანთია", "Write to us while the light is on"],
  unlit: ["შუქი ჩაქრა. მაინც მოგვწერე", "The light is off. Write anyway"],
  pull: ["ჩამოსწიე", "Pull it"],
  chain: ["ლამპის ძეწკვი", "Lamp chain"],
  studio: ["სტუდია", "Studio"],
  soundOn: ["ხმის ჩართვა", "Turn sound on"],
  soundOff: ["ხმის გამორთვა", "Turn sound off"],
  turn: ["გადაატრიალე ტელეფონი", "Turn your phone upright"],
  skip: ["ნამუშევრებზე გადასვლა", "Skip to the work"],
} as const;

export type TextKey = keyof typeof TEXT;
interface LangValue {
  lang: Lang;
  t: (key: TextKey) => string;
  toggle: () => void;
}
const LangContext = createContext<LangValue | null>(null);
const KEY = "cp-lang"; // shared with the studio

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("ka");
  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- the saved choice exists only in the browser
      if (JSON.parse(localStorage.getItem(KEY) ?? '""') === "en") setLang("en");
    } catch {}
  }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const toggle = useCallback(() => setLang((l) => {
    const next = l === "ka" ? "en" : "ka";
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
    return next;
  }), []);
  const t = useCallback((key: TextKey) => TEXT[key][lang === "ka" ? 0 : 1], [lang]);
  return <LangContext.Provider value={{ lang, t, toggle }}>{children}</LangContext.Provider>;
}

export function useLang() {
  const value = useContext(LangContext);
  if (!value) throw new Error("useLang needs LangProvider");
  return value;
}

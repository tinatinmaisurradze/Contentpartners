"use client";
export default function Failed({ reset }: { reset: () => void }) {
  return <main className="lost"><h1>გვერდი ვერ ჩაიტვირთა</h1><p lang="en">The page could not load.</p><button type="button" className="btn" onClick={reset}>სცადე თავიდან</button></main>;
}

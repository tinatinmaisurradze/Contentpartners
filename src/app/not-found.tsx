import Link from "next/link";
export default function NotFound() {
  return <main className="lost"><h1>ასეთი გვერდი არ არის</h1><p lang="en">This page does not exist.</p><Link className="btn" href="/">მთავარი გვერდი</Link></main>;
}

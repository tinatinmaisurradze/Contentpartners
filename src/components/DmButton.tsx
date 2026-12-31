"use client";
import { instagramChat } from "@/lib/dm";
import { useLang } from "@/lib/i18n";
import { play } from "@/lib/sound";

export function DmButton({ href, className = "btn" }: { href: string; className?: string }) {
  const { t } = useLang();
  return <a className={className} href={instagramChat(href)} target="_blank" rel="noopener noreferrer" onClick={() => play("tap")}>{t("write")}</a>;
}

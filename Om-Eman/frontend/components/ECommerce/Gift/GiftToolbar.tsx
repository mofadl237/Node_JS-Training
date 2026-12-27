import { Check, Volume2, VolumeX } from "lucide-react";
import { useTranslations } from "next-intl";
import type { useGiftAudio } from "@/hooks/useGiftAudio";
import { THEMES, type TThemeName } from "@/lib/theme";

interface IProps {
  theme: TThemeName;
  setTheme: (name: TThemeName) => void;
  sound: ReturnType<typeof useGiftAudio>;
}

const GiftToolbar = ({ theme, setTheme, sound }: IProps) => {
  const t = useTranslations();
  const SoundIcon = sound.enabled ? Volume2 : VolumeX;
  return (
    <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-2 px-3 pt-4">
      <div role="group" aria-label={t("theme.label")} className="flex rounded-full bg-surface/95 px-1 shadow-rest">
        {THEMES.map((option) => (
          <button key={option.name} type="button" aria-pressed={theme === option.name} title={t(`theme.${option.labelKey}`)}
            aria-label={t(`theme.${option.labelKey}`)} onClick={() => { setTheme(option.name); sound.ring(); }}
            className="grid size-10 cursor-pointer place-items-center rounded-full text-ink transition-transform focus-visible:outline-accent motion-safe:hover:scale-110">
            <span className="grid size-7 place-items-center rounded-full border border-ink/20" style={{ background: `linear-gradient(135deg, ${option.primary} 50%, ${option.paper} 50%)` }}>
              {theme === option.name && <Check aria-hidden className="size-4 rounded-full bg-surface p-0.5" strokeWidth={3} />}
            </span>
          </button>
        ))}
      </div>
      <button data-audio-control type="button" aria-pressed={sound.enabled} onClick={sound.toggle}
        className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-on-primary/25 bg-on-primary/10 px-3 text-xs transition-colors hover:bg-on-primary/20 focus-visible:outline-accent">
        <SoundIcon aria-hidden className="size-4" />{t(sound.enabled ? "gift.soundOn" : "gift.soundOff")}
      </button>
    </div>
  );
};

export default GiftToolbar;

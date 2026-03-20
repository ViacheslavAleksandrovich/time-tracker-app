interface ProjectIconProps {
  avatarUrl: string | null;
  emoji: string | null;
  color: string;
}

export function ProjectIcon({ avatarUrl, emoji, color }: ProjectIconProps) {
  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt=""
        aria-hidden="true"
        loading="lazy"
        fetchPriority="low"
        className="size-4 shrink-0 rounded-lg object-cover"
      />
    );
  }
  if (emoji) {
    return (
      <span className="flex size-4 shrink-0 items-center justify-center rounded-lg bg-[#F5F5F5] text-[10px] leading-none">
        {emoji}
      </span>
    );
  }
  return <span className="size-4 shrink-0 rounded-lg" style={{ backgroundColor: color }} />;
}

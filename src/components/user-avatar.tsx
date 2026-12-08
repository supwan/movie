import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

// Muted, warm tints so avatars read as part of the palette rather than as UI chrome.
const TINTS = [
  "bg-[oklch(0.32_0.04_60)]",
  "bg-[oklch(0.3_0.04_150)]",
  "bg-[oklch(0.3_0.04_250)]",
  "bg-[oklch(0.3_0.05_20)]",
  "bg-[oklch(0.32_0.04_100)]",
  "bg-[oklch(0.3_0.04_300)]",
];

export function UserAvatar({
  name,
  image,
  size,
  className,
}: {
  name: string;
  image?: string | null;
  size?: "sm" | "default" | "lg";
  className?: string;
}) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
  const tint = TINTS[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % TINTS.length];
  return (
    <Avatar size={size} className={className}>
      {image && <AvatarImage src={image} alt="" />}
      <AvatarFallback className={cn(tint, "font-display text-[0.95em] text-foreground/90")}>
        {initials || "?"}
      </AvatarFallback>
    </Avatar>
  );
}

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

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
  return (
    <Avatar size={size} className={className}>
      {image && <AvatarImage src={image} alt="" />}
      <AvatarFallback className="bg-secondary text-xs font-semibold">{initials || "?"}</AvatarFallback>
    </Avatar>
  );
}

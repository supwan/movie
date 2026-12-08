import Link from "next/link";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export function AuthCard({
  title,
  description,
  footer,
  children,
}: {
  title: string;
  description: string;
  footer: { text: string; href: string; link: string };
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto flex max-w-sm flex-col px-4 py-16">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>{children}</CardContent>
        <CardFooter className="justify-center text-sm text-muted-foreground">
          {footer.text}&nbsp;
          <Link href={footer.href} className="text-foreground underline underline-offset-4">
            {footer.link}
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}

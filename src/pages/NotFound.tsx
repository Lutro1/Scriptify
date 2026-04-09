import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[--color-background]">
      <h1 className="text-6xl font-bold text-[--color-muted-foreground]">404</h1>
      <p className="text-[--color-muted-foreground]">Page not found.</p>
      <Button asChild>
        <Link to="/">Back to home</Link>
      </Button>
    </div>
  );
}

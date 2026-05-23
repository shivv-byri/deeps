import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";

export function NotFoundPage() {
  return (
    <div className="page-shell">
      <Card className="mx-auto max-w-lg">
        <CardContent className="p-8 text-center">
          <p className="text-sm font-semibold uppercase tracking-wide text-orange-700 dark:text-orange-300">404</p>
          <h1 className="mt-2 text-3xl font-semibold">Page not found</h1>
          <p className="mt-2 text-sm text-muted-foreground">That route is not part of Deepu’s placement command center.</p>
          <Link className="mt-6 inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90" to="/today">Go to Today</Link>
        </CardContent>
      </Card>
    </div>
  );
}

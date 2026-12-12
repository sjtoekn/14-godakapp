import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center gap-3">
      <Button>
        <Download /> Browse Apps
      </Button>
      <Button variant="outline">For Developers</Button>
    </main>
  );
}

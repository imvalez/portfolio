import { SiteShell } from "@/components/site-shell";
import { NotFoundView } from "@/components/views/not-found-view";

export default function NotFound() {
  return (
    <SiteShell lang="en">
      <NotFoundView />
    </SiteShell>
  );
}

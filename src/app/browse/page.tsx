import { Suspense } from "react";
import PublicPersonsList from "@/components/PublicPersonsList";

export default function Page() {
  return (
    <Suspense>
      <PublicPersonsList />
    </Suspense>
  );
}

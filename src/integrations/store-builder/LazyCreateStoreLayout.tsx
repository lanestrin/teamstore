import { lazy, Suspense } from "react";

import AccountSkeleton from "../../features/account/AccountSkeleton";

// Keeps the store builder and its art templates out of the main download.
const TeamStoreCreateStoreLayout = lazy(() => import("./TeamStoreCreateStoreLayout"));

export default function LazyCreateStoreLayout() {
  return (
    <Suspense fallback={<AccountSkeleton />}>
      <TeamStoreCreateStoreLayout />
    </Suspense>
  );
}

import { queryClient } from "@/shared/lib/react-query";
import {
  userFilesInfiniteQueryOptions,
  userFilesPageLimit,
} from "@/features/file-manager/hooks/use-user-files";
import { galleryContentTypes } from "@/features/gallery/model/gallery";

/** Prefetches the initial gallery page in parallel with the Gallery UI chunk. */
export function loader() {
  void queryClient
    .infiniteQuery(
      userFilesInfiniteQueryOptions({
        contentTypes: galleryContentTypes.all,
        limit: userFilesPageLimit,
      }),
    )
    .catch(() => undefined);
  return null;
}

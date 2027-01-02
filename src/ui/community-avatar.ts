import { sharedPhoto } from "../store/community";
import { h } from "./dom";
import { mascot } from "./svg";
import { getProfileDesign } from "../store/profile-design";
import { paintProfileAvatar } from "./profile-art";
export function communityAvatar(id: string, name: string) {
  const node = h("span", {
    class: "community-avatar",
    "data-community-avatar": id,
    "data-community-name": name,
  });
  draw(node);
  return node;
}
function draw(node: HTMLElement) {
  paintCommunityAvatar(
    node,
    node.dataset.communityAvatar ?? "",
    node.dataset.communityName ?? "",
  );
}

export function paintCommunityAvatar(
  node: HTMLElement,
  id: string,
  name: string,
  path?: string | null,
) {
  // An explicit null means this friend has no currently shared photo. Never
  // fall back to a previously signed URL or another account's private cache.
  const url = path === null ? undefined : sharedPhoto(id, path);
  const border = getProfileDesign(id).border;
  if (
    node.dataset.selectedBorder === border &&
    (url
      ? node.querySelector<HTMLImageElement>("img:not(.profile-frame-source)")
          ?.src === url
      : node.querySelector("svg.mascot"))
  )
    return;
  paintProfileAvatar(
    node,
    url
      ? h("img", {
          src: url,
          alt: `${name} shared profile photo`,
          width: 80,
          height: 80,
          onError: (event: Event) =>
            (event.target as HTMLImageElement).replaceWith(mascot("cat")),
        })
      : mascot("cat"),
    border,
  );
}
window.addEventListener("csl:community-photo", () =>
  document
    .querySelectorAll<HTMLElement>("[data-community-avatar]")
    .forEach(draw),
);
window.addEventListener("csl:profile-design", () =>
  document
    .querySelectorAll<HTMLElement>("[data-community-avatar]")
    .forEach(draw),
);

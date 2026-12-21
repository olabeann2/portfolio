import { bindPreviews } from "./projects.js?v=a965849c";
import { initDemos } from "./demos/index.js?v=20261219";
import { initNavigation } from "./navigation.js?v=d8c369bf";
import { bindFolderReplay } from "./cover.js?v=585d06b1";
import { initProfileLikes } from "./profile.js?v=aaf2c3e4";

for (const folder of document.querySelectorAll(".coverpic, .profile-folder")) {
  bindFolderReplay(folder.querySelector("object"), folder.querySelector(".folder-replay"));
}
bindPreviews();
initDemos();
initNavigation();
initProfileLikes();

import { bindPreviews } from "./projects.js?v=707b7fe3";
import { initDemos } from "./demos/index.js?v=20261219";
import { initNavigation } from "./navigation.js?v=76554fe5";
import { bindFolderReplay } from "./cover.js?v=6ce11103";
import { initProfile, initProfileLikes } from "./profile.js?v=d09583e9";

for (const folder of document.querySelectorAll(".profile-folder")) {
  bindFolderReplay(folder.querySelector("object"), folder.querySelector(".folder-replay"));
}
bindPreviews();
initDemos();
initNavigation();
initProfile();
initProfileLikes();

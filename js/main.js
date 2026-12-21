import { bindPreviews } from "./projects.js?v=aef6fe7d";
import { initDemos } from "./demos/index.js?v=20261219";
import { initNavigation } from "./navigation.js?v=668478da";
import { bindFolderReplay } from "./cover.js?v=6ce11103";
import { initProfileLikes } from "./profile.js?v=61cb6673";

for (const folder of document.querySelectorAll(".profile-folder")) {
  bindFolderReplay(folder.querySelector("object"), folder.querySelector(".folder-replay"));
}
bindPreviews();
initDemos();
initNavigation();
initProfileLikes();

import { bindPreviews } from "./projects.js?v=f71ca9c5";
import { initDemos } from "./demos/index.js?v=97115ece";
import { initNavigation } from "./navigation.js?v=2b74829e";
import { bindFolderReplay } from "./cover.js?v=a444e275";
import { initProfile, initProfileLikes } from "./profile.js?v=d09583e9";

for (const folder of document.querySelectorAll(".profile-folder")) {
  bindFolderReplay(folder);
}
bindPreviews();
initDemos();
initNavigation();
initProfile();
initProfileLikes();

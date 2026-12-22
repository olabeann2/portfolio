import { bindPreviews } from "./projects.js?v=707b7fe3";
import { initDemos } from "./demos/index.js?v=9214da9b";
import { initNavigation } from "./navigation.js?v=76554fe5";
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

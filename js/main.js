import { bindPreviews } from "./projects.js?v=7eb94628";
import { initDemos } from "./demos/index.js?v=e2093d1d";
import { initNavigation } from "./navigation.js?v=7a9b1e2b";
import { bindFolderReplay } from "./cover.js?v=a444e275";
import { initProfile, initProfileLikes } from "./profile.js?v=d310377c";

for (const folder of document.querySelectorAll(".profile-folder")) {
  bindFolderReplay(folder);
}
bindPreviews();
initDemos();
initNavigation();
initProfile();
initProfileLikes();

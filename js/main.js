import { bindPreviews } from "./projects.js?v=f71ca9c5";
import { initDemos } from "./demos/index.js?v=11ec8b63";
import { initNavigation } from "./navigation.js?v=92a3614c";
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

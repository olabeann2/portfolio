import { bindPreviews } from "./projects.js?v=7eb94628";
import { initDemos } from "./demos/index.js?v=952a465f";
import { initNavigation } from "./navigation.js?v=fb79ea63";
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

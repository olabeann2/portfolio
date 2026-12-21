import { bindPreviews } from "./projects.js?v=a965849c";
import { initDemos } from "./demos/index.js?v=20261219";
import { initNavigation } from "./navigation.js?v=64e596c4";
import { bindFolderReplay } from "./cover.js?v=480c14c4";
import { initProfileLikes } from "./profile.js?v=e6af5cd2";

bindFolderReplay(document.querySelector(".coverpic object"), document.querySelector(".folder-replay"));
bindPreviews();
initDemos();
initNavigation();
initProfileLikes();

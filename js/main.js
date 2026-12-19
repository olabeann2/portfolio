import { bindPreviews } from "./projects.js?v=20261219";
import { initDemos } from "./demos/index.js?v=20261219";
import { initNavigation } from "./navigation.js?v=20261219";
import { bindFolderReplay } from "./cover.js";

bindFolderReplay(document.querySelector(".coverpic object"), document.querySelector(".folder-replay"));
bindPreviews();
initDemos();
initNavigation();

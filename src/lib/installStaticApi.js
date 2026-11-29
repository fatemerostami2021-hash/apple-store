// Side-effect module: must be the FIRST import in main.jsx so the static API is
// active before any module creates an axios instance or calls fetch().
import { installStaticApi } from "./staticApi";
installStaticApi();

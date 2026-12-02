/* The Layout in Spanish: the shared Kalio base and the Layout's own words (ly.*, the Bakini words it keeps and Regent's ra.*), with the skin's Spanish words on top; one chunk. */
import base from "./base/es";
import own from "./bookmall.es";
import { withSkinWords } from "../../ly/ly-words";

export default withSkinWords({ ...base, ...own }, "es") as Record<string, string>;

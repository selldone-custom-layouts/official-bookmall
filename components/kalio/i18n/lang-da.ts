/* The Layout in Danish: the shared Kalio base and the Layout's own words (ly.*, the Bakini words it keeps and Regent's ra.*), with the skin's Danish words on top; one chunk. */
import base from "./base/da";
import own from "./bookmall.da";
import { withSkinWords } from "../../ly/ly-words";

export default withSkinWords({ ...base, ...own }, "da") as Record<string, string>;

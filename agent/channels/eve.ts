import { localDev } from "eve/channels/auth";
import { eveChannel } from "eve/channels/eve";

import { isLiveReviewEnabled } from "../../lib/live-review.js";

const authenticateLocal = localDev();

export default eveChannel({
  auth: [(request) => isLiveReviewEnabled() ? authenticateLocal(request) : null],
});

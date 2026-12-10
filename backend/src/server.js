import { getConfig } from "./config.js";
import { createApp } from "./app.js";
const config = getConfig();
createApp(config).listen(config.PORT, () =>
  console.log(`API listening on port ${config.PORT}`),
);

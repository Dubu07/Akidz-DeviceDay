import { handleApiRequest } from "./lib/api-handler.mjs";
import { D1Store } from "./lib/d1-store.mjs";
export default {
  async fetch(request, env) {
    const response = await handleApiRequest(request, new D1Store(env.DB), {
      hostCode: env.HOST_CODE,
      requireHostCode: true,
    });
    return response || env.ASSETS.fetch(request);
  },
};

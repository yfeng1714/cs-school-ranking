import { initBotId } from "botid/client/core";

// 给投票请求附上浏览器验证，服务端在 api/ballot 里核对。路径和方法要跟那边一致，否则真人也会被拦。
initBotId({ protect: [{ path: "/api/ballot", method: "POST" }] });

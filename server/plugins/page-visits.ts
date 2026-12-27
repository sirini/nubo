import { recordPageVisit } from "../utils/pageVisit"

export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook("render:response", (response, { event }) => {
    if (event.method !== "GET" || response.statusCode && response.statusCode >= 400) return
    void recordPageVisit(event)
  })
})

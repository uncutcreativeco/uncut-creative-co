import { defineCloudflareConfig } from '@opennextjs/cloudflare'

// Public pages are static assets. Add the R2 incremental-cache override here if ISR is introduced later.
export default defineCloudflareConfig()

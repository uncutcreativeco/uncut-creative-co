/// <reference types="@cloudflare/workers-types" />

declare global {
  interface CloudflareEnv {
    EMAIL: SendEmail
    CONTACT_TO: string
    CONTACT_FROM: string
  }
}

export {}

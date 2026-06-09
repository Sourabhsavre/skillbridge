# SkillBridge Code Rules

## Engineering Guidelines

- **TypeScript:** Strict mode enabled, do not use `any`. Use descriptive interfaces and types.
- **Database Access:** All database queries and operations must be performed using Next.js Server Actions only. No direct Prisma calls in client-side components.
- **Exports:** Prefer named exports instead of default exports to keep import consistency.
- **Linter & Formatting:** ESLint and Prettier are enforced. Ensure code compiles clean.
- **Security:** Do not expose API keys, environment variables, or secrets to the client. Keep all sensitive operations on the server side.

## Commands

- **Local Dev Server:** `npm run dev`
- **Build Application:** `npm run build`
- **Linter Check:** `npm run lint`
- **Prisma Schema Validation:** `npx prisma validate`
- **Database Push:** `npx prisma db push`
- **Studio Interface:** `npx prisma studio`

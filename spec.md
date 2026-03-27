# CleanConnect

## Current State
App has role-based access control with `#admin` and `#user` roles. Admin controls (status update dropdowns) already exist in ReportsListPage and are shown conditionally when `isCallerAdmin()` returns true. No mechanism exists for the first user to claim the admin role — the only way to become admin is via `_initializeAccessControlWithSecret` with the backend admin token, which is not accessible to regular users.

## Requested Changes (Diff)

### Add
- `claimFirstAdmin()` backend function: any authenticated user may call it once; if no admin is yet assigned, they become admin and `true` is returned; otherwise `false` is returned
- Candid interface registration for `claimFirstAdmin`
- `claimFirstAdmin` method in `backend.d.ts` interface and `Backend` class in `backend.ts`
- `useClaimFirstAdmin` mutation hook in `useQueries.ts`
- "Claim Admin" button on the Dashboard, visible only when the logged-in user is not yet an admin; shows success/failure toast on click and refreshes the `isAdmin` query

### Modify
- `main.mo`: add `claimFirstAdmin` public shared function
- `declarations/backend.did.d.ts`: add `claimFirstAdmin` to `_SERVICE`
- `declarations/backend.did.js`: add `claimFirstAdmin` to both `idlService` and `idlFactory`
- `backend.d.ts`: add method to `backendInterface`
- `backend.ts`: add method to `Backend` class
- `useQueries.ts`: add `useClaimFirstAdmin` hook
- `DashboardPage.tsx`: render Claim Admin card/button when user is not admin

### Remove
- Nothing

## Implementation Plan
1. Add `claimFirstAdmin` to main.mo
2. Register in Candid declarations (did.d.ts and did.js)
3. Add to backend.d.ts interface and backend.ts Backend class
4. Add `useClaimFirstAdmin` mutation to useQueries.ts
5. Add Claim Admin UI to DashboardPage.tsx

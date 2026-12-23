# Product administration

The dashboard is `/admin`. The public shop stays at `/products`. Product changes
are stored in Supabase and appear on the next shop refresh without a Git push.
The dashboard uses the existing site's typography and primary button styling.

## 1. Environment

Add these to the ignored `.env.local` for local development and to the hosting
project's environment variables for deployment:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_YOUR_KEY
```

Restart the development server after changing them. Redeploy once after adding
the variables to your hosting provider. Do not commit `.env.local`, passwords,
service-role keys, secret keys or database connection strings. This app needs
only the project URL and publishable key; database permissions protect access.

### Vercel runtime and image dependencies

- Use the repository root, the Next.js preset, and `npm run build`. Node.js is
  pinned to `24.x` in `package.json` to match the tested runtime.
- Keep optional npm dependencies enabled (`.npmrc` sets `include=optional`).
  If overriding Vercel's Install Command, use `npm ci --include=optional`.
- The admin function traces explicitly include Sharp and its native `@img`
  packages. The build checks image conversion and the traced runtime files on
  the build machine, so missing dependencies fail deployment before going live.
- After applying this fix to a previously broken deployment, deploy the new
  commit without reusing its build cache. Test login and a product image upload.
- Sharp loads only when uploading an image; sign-in and edits that keep an
  existing image do not require the native image processor.

## 2. Create the database and image bucket

Open your Supabase project > **SQL Editor**, paste `supabase/setup.sql`, and run
it once. It creates the products table, access rules, a public `product-images`
bucket and the 10 existing products. Existing local images remain valid; new
uploads use Supabase Storage.

The script records the initial import in `catalog_migrations`. Rerunning it
does not overwrite edited products or re-add products you have deleted.
If you already have tables named `products` or `catalog_admins`, review their
schema and policies before using this script; it does not migrate unrelated
tables or remove pre-existing policies.

## 3. Approve the administrator

1. In **Authentication > Users**, create an email/password user. Use a strong,
   unique password and enable/confirm the user through the project dashboard.
   There is no public sign-up form in this app.
2. Copy that user's UUID (not their email address).
3. Run this in SQL Editor, replacing the placeholder:

   ```sql
   insert into public.catalog_admins (user_id)
   values ('PASTE-AUTH-USER-UUID-HERE'::uuid)
   on conflict (user_id) do nothing;
   ```

4. Disable public email sign-ups in Supabase Auth settings if no other app uses
   this project for customer registration. Registration alone never grants
   product management rights: membership is checked on every operation.
5. Visit `/admin/login` and sign in. Keep credentials private; no password needs
   to be shared in chat or added to source code.

To remove administrator access, remove that user's row from `catalog_admins`
in the trusted SQL Editor. A role check is performed for every mutation, so
existing sessions cannot continue editing after removal.

## Managing products

- Prices are entered in naira and stored as integer kobo to avoid rounding errors.
- Lower display-order numbers appear first; existing items start at 0, 10, 20, etc.
- Hidden products are excluded by database rules from public reads.
- New products require an image. Editing can retain the existing image.
- Upload JPEG, PNG or WebP, at most 3 MB and 24 megapixels; animated files are
  rejected. The server decodes, resizes and re-encodes them as WebP, up to 1200px.
- Each upload gets a new filename, so replacing an image avoids stale caches.
- Deleting a product is permanent after confirmation. Hiding is the safer choice
  for temporary unavailability.
- Old uploaded images are intentionally retained when replaced/deleted because
  links may already have been shared in WhatsApp. Periodically review unused
  files before deleting them from Storage. Do not remove images still referenced
  by products. An image is retained if a save was attempted but its outcome is
  uncertain (for example, a network timeout); otherwise cleanup could break a
  product whose save actually succeeded. Review these unused uploads periodically.
- Editing checks the record's last-update timestamp to avoid silently overwriting
  a change saved in another tab. Refresh before retrying a conflicting save.
- The separate cleaner promotional panel below the product grid is static site
  content, not a product record managed by this dashboard.

## Security and verification

Local checks: `npm run lint`, `npm run build`, then
`node scripts/smoke-admin.mjs`. The smoke test starts a temporary local production
server and checks signed-out protection, the login page, and storefront rendering.
`node scripts/check-catalog.mjs` makes a read-only request to check database setup.
Neither script tests authenticated writes or creates an administrator.
The smoke test also submits empty login credentials to exercise the Server Action
without authenticating. Run `node scripts/smoke-admin.mjs --without-sharp` to
verify that sign-in validation still works if the native image dependency fails.

The server verifies login with Supabase Auth and checks `is_catalog_admin()`.
Products and Storage additionally enforce row-level access rules. No service
key is used. Authenticated users cannot assign their own administrator role.
Admin pages are private/no-store and not indexed. The dashboard does not rely
on a hidden navigation link for security.

Before deploying, verify against your own project:

1. Signed-out visitors can read only visible products, never edit any product or
   upload/delete an image. `/admin` redirects to login.
2. A normal authenticated user cannot manage products or images or grant roles.
3. Your approved admin can add, edit, reorder, hide, restore and delete a test item.
4. Refresh `/products` after each change; an empty catalogue should remain empty,
   not silently restore the original products.
5. Invalid prices, oversized/invalid images and expired sessions are rejected.
6. Confirm WhatsApp Buy opens the selected name and the current public image URL.
7. Check sign-out and attempt a protected action again.

Supabase's free plan has storage/bandwidth limits and can pause inactive
projects. Schedule regular database exports and keep a separate backup of
uploaded images; database exports alone do not back up Storage objects. Do not
present the free tier as an always-on production guarantee.

## Troubleshooting

- **Database not ready:** run the setup SQL and confirm the project URL points
  to the project where you ran it.
- **Not approved:** check the exact Auth user UUID in `catalog_admins`.
- **Upload rejected:** check file limits and the `product-images` bucket/policies.
- **New image fails to display:** confirm the app's Supabase URL environment
  variable is set before build; `next.config.ts` uses it to allow image loading
  from that project's public product bucket.
- **Authentication emails/password reset:** the first admin is provisioned
  manually. Recovery can be managed through the Supabase project dashboard;
  a public self-service password-reset flow is not part of this initial version.

References: [Supabase SSR](https://supabase.com/docs/guides/auth/server-side/creating-a-client),
[row-level security](https://supabase.com/docs/guides/database/postgres/row-level-security),
[Storage access control](https://supabase.com/docs/guides/storage/security/access-control).

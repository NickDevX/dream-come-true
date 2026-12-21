# Dream Come True

Dream Come True is a charity platform where children and older adults share their wishes. Donors can find a wish that fits their budget and choose how to help, online or in person.

This repository contains the web frontend built with Next.js, TypeScript, Tailwind CSS, and shadcn/ui.

## Getting started

```bash
pnpm install
pnpm dev
```

Open [localhost:3000](http://localhost:3000) in your browser.

## Google sign-in

Use the same Google OAuth **Web application** client ID in Next.js and Django for each environment. The client ID is public. This sign-in flow does not require a Google client secret. Keep credentials and private keys out of `NEXT_PUBLIC_*`, Docker build arguments and Git.

### Local development

1. In [Google Cloud](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid), add `http://localhost:3000` to **Authorized JavaScript origins**.
2. Create `.env.local` in the frontend root and replace the placeholder below.

   ```dotenv
   NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
   NEXT_PUBLIC_GOOGLE_CLIENT_ID=YOUR_CLIENT_ID.apps.googleusercontent.com
   ```

3. Set Django's `GOOGLE_CLIENT_ID` to the same value. Include `http://localhost:3000` in both `CORS_ALLOWED_ORIGINS` and `CSRF_TRUSTED_ORIGINS`. For local HTTP only, set `JWT_REFRESH_COOKIE_SECURE=False`.
4. Restart both apps. Use `localhost` for both hosts so the browser sends the session and CSRF cookies.

### Stage deployment with AWS Secrets Manager

The browser reads both public values from the [Next.js build](https://nextjs.org/docs/app/guides/environment-variables#bundling-environment-variables-for-the-browser). Changing the running container's environment alone will not update them. Rebuild and redeploy the image after a change.

| Variable | Where to set it | Stage value |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Frontend Docker build | `/api/v1` if the stage proxy routes that path to Django |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Frontend Docker build | Google Web client ID for stage |
| `GOOGLE_CLIENT_ID` | Django runtime | The same client ID |

**Setup for DevOps**

1. Confirm the HTTPS stage origin and add it to **Authorized JavaScript origins** without a path. Configure Django to trust the frontend origin for CSRF and enable `JWT_REFRESH_COOKIE_SECURE=True`. Verify that the proxy forwards `/api/v1/` and preserves cookies.
2. Store the client ID in AWS Secrets Manager in the workflow's AWS region. The example below assumes a JSON secret named `dct/stage/google` with a `GOOGLE_CLIENT_ID` field. Replace the example name with the actual one. Grant the GitHub OIDC role [read access](https://docs.aws.amazon.com/cli/latest/reference/secretsmanager/get-secret-value.html) to that secret only, plus `kms:Decrypt` if using a customer-managed KMS key.
3. In [frontend-stage.yml](.github/workflows/frontend-stage.yml), move the existing **Configure AWS credentials (OIDC)** step before **Build and push image**. Insert this step between them.

   ```yaml
   - name: Read public Google client ID
     id: google
     shell: bash
     run: |
       set -euo pipefail
       client_id=$(aws secretsmanager get-secret-value \
         --secret-id dct/stage/google --query SecretString --output text |
         jq -er '.GOOGLE_CLIENT_ID | strings | select(test("^[A-Za-z0-9_-]+\\.apps\\.googleusercontent\\.com$"))')
       echo "client_id=$client_id" >> "$GITHUB_OUTPUT"
   ```

4. Add the following under the existing build step's `with:` alongside `context`, `file` and `tags`. Keep the existing push and label settings.

   ```yaml
   build-args: |
     NEXT_PUBLIC_API_URL=/api/v1
     NEXT_PUBLIC_GOOGLE_CLIENT_ID=${{ steps.google.outputs.client_id }}
   ```

5. In the [DevOps Dockerfile](https://github.com/Eugene456/proj-dream-come-true/blob/main/frontend/Dockerfile), keep the existing API URL argument. Add these lines in the `build` stage before `RUN pnpm build`.

   ```dockerfile
   ARG NEXT_PUBLIC_GOOGLE_CLIENT_ID
   ENV NEXT_PUBLIC_GOOGLE_CLIENT_ID=${NEXT_PUBLIC_GOOGLE_CLIENT_ID}
   RUN test -n "$NEXT_PUBLIC_GOOGLE_CLIENT_ID"
   ```

6. Inject the same ID into Django as `GOOGLE_CLIENT_ID` at startup. Deploy both services.

### Verify the deployment

Open `/signin` and check the browser's Network panel. The Google button needs a configured client ID and a successful `GET /api/v1/auth/google/challenge/`. After choosing a Google account, expect `POST /api/v1/auth/google/` to return 200. Reload the page and confirm that `POST /api/v1/auth/token/refresh/` returns 200 and the profile stays available. A 401 on refresh before the first login is expected.

If either POST returns 403, inspect the response and check the trusted origin, CSRF header and browser cookies. Avoid sharing tokens or cookie values in logs or screenshots.

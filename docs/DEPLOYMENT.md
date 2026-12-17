# Abe’s Arcade deployment

The public container serves the arcade at `/`, standalone practice at `/gully-storm/`, a preview image and `/healthz`. The same replica serves `/room/` and `/game` for one private room. Keep the maximum replica count at one. Releasing a revision interrupts matches. Use `npm start` for local rehearsals. The owner runs `npm run host` with GitHub CLI. GitHub Actions records only the fingerprint and the server verifies the successful owner dispatch before opening the room. Keep the original host URL private.

## Windows and macOS

Use Git, Node 24, Docker Desktop with Linux containers, Terraform, Azure CLI and GitHub CLI. Install missing tools with WinGet on Windows (package IDs `Git.Git`, `OpenJS.NodeJS.LTS`, `Docker.DockerDesktop`, `Hashicorp.Terraform`, `Microsoft.AzureCLI`, `GitHub.cli`). On Mac use Homebrew with `brew install git node@24 hashicorp/tap/terraform azure-cli gh` and `brew install --cask docker-desktop`. Follow Homebrew’s PATH instructions for Node. Start Docker Desktop and open a new terminal.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run build
npm test
npm run arcade
```

Open http://127.0.0.1:8080/ and start practice. Stop with Ctrl+C. For container parity run `docker build -t abe-arcade .` then `docker run --rm -p 127.0.0.1:8080:8080 abe-arcade`. From a second shell run `node scripts/smoke.js http://127.0.0.1:8080 local`.

For deployment, run `az login` and `gh auth login` on each machine. Check the active subscription with `az account show`. Run `npm run doctor` to check prerequisites. Local development works without cloud sign-in.

## Offline infrastructure checks

```sh
terraform -chdir=infra init -backend=false -lockfile=readonly
terraform -chdir=infra fmt -check
terraform -chdir=infra validate
terraform -chdir=infra test
```

The plan test uses a mock provider. It does not establish region availability, actual permissions, or cost.

## First deployment

1. Merge the workflow into main. Protect the GitHub `production` environment so only trusted release tags such as `v*` can deploy. Restrict tag creation to trusted maintainers. Run **Arcade** manually from main to build and publish the tested image without deploying. Copy the digest reference from the job summary. [GHCR defaults new packages to private](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry). Review the package contents and make the arcade image public for anonymous Azure pulls. Check with a signed-out Docker client.
2. Select the intended subscription. Confirm permission to create resources and assign roles. Register `Microsoft.App`, `Microsoft.OperationalInsights`, `Microsoft.ManagedIdentity` and `Microsoft.Storage` as needed using `az provider register --namespace NAME --wait`. Choose an available Container Apps region. No final multiplayer region has been selected.
3. Use a separate private Azure Storage account with a private `tfstate` blob container and blob versioning. Grant the operator Storage Blob Data Contributor there. Use the same backend from both machines. Keep state outside the app resource group. Review charges for storage, execution, traffic and logging. Configure a $5 monthly Azure budget alert before deployment. Alerts do not cap spending.
4. Set `ARM_SUBSCRIPTION_ID` in the shell to the selected subscription ID. PowerShell uses `$env:ARM_SUBSCRIPTION_ID = az account show --query id -o tsv`. Bash and zsh use `export ARM_SUBSCRIPTION_ID=$(az account show --query id -o tsv)`. Create ignored `infra/terraform.tfvars` with `location = "REGION"` and `image = "ghcr.io/abarberenacpds/inception-gully@sha256:DIGEST"` on separate lines. Replace placeholders. Run from the repository root.

```sh
terraform -chdir=infra init -reconfigure -backend-config="storage_account_name=ACCOUNT"
terraform -chdir=infra plan "-out=arcade.tfplan"
terraform -chdir=infra apply arcade.tfplan
terraform -chdir=infra output github_variables
```

Review the plan before applying. Expect one Container App, zero to one replicas, 0.25 vCPU and 0.5 GiB, plus its environment, resource group and release identity. Put the three output values into GitHub’s production environment variables. The identity has Contributor on this app only. Never commit plans or state.

5. At the authoritative DNS provider for abeisonai.dev (currently HostPapa), add a direct CNAME for `play` to the `porkbun_cname_play` output and TXT for `asuid.play` from `terraform -chdir=infra output -raw porkbun_txt_asuid_play`. Check existing records for conflicts. Terraform manages the hostname in `infra/domain.tf`. After applying, bind the [managed certificate](https://learn.microsoft.com/en-us/azure/container-apps/custom-domains-managed-certificates) with `az containerapp hostname bind -n abe-arcade -g rg-abe-arcade --hostname play.abeisonai.dev --environment env-abe-arcade --validation-method CNAME`. Azure renews it automatically. Keep the CNAME direct for renewal. Verify HTTPS and run the smoke script with the public URL and full build commit SHA.

## Releases and rollback

Main pushes and pull requests run checks. Publishing a stable GitHub release builds, tests, pushes to GHCR and updates Azure by immutable digest via OIDC. Keep previous images available. Terraform ignores image changes after initial creation. Refresh the bootstrap digest before recreating the app.

If verification fails, restore the previous digest using `az containerapp update -g rg-abe-arcade -n abe-arcade --image PREVIOUS_IMAGE_WITH_DIGEST`. Run the smoke script with the previous SHA. Before retiring the app, remove its DNS records to avoid a dangling CNAME.

The v1.7.0 rollback rehearsal used `ghcr.io/abarberenacpds/inception-gully@sha256:d1d5710c382400780a5e0a7a5ec98e966c27b59a656d165c5a80e2e39f9ead9c` from Azure revision 0000007. Local Docker passed the smoke test for commit `59a450f5ab86e3f1fe41ec2a728aa4092629e766`. Live traffic remained on the active Azure revision.

A bootstrap-v* tag also publishes a tested image without updating Azure. Reserve these tags for initial setup or recovery.

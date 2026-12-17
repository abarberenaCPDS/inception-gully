variable "location" {
  type        = string
  description = "Region for this deployment. Benchmark before choosing the multiplayer region."
}
variable "image" {
  type        = string
  description = "Initial public GHCR image pinned by digest. Releases update it after bootstrap."
  validation {
    condition     = can(regex("^ghcr.io/abarberenacpds/inception-gully@sha256:[a-f0-9]{64}$", var.image))
    error_message = "Use the digest printed by the release workflow."
  }
}
data "azurerm_client_config" "current" {}

resource "azurerm_resource_group" "arcade" {
  name     = "rg-abe-arcade"
  location = var.location
}
resource "azurerm_container_app_environment" "arcade" {
  workload_profile {
    name                  = "Consumption"
    workload_profile_type = "Consumption"
  }
  name                = "env-abe-arcade"
  resource_group_name = azurerm_resource_group.arcade.name
  location            = azurerm_resource_group.arcade.location
}
resource "azurerm_container_app" "arcade" {
  workload_profile_name        = "Consumption"
  name                         = "abe-arcade"
  resource_group_name          = azurerm_resource_group.arcade.name
  container_app_environment_id = azurerm_container_app_environment.arcade.id
  revision_mode                = "Single"
  template {
    min_replicas = 0
    max_replicas = 1
    container {
      name   = "arcade"
      image  = var.image
      cpu    = 0.25
      memory = "0.5Gi"
      dynamic "env" {
        for_each = var.probe_image == null ? [] : [1]
        content {
          name = "PROBE_REGIONS"
          value = jsonencode({
            for k, site in azurerm_container_app.probe : local.probe_regions[k] => "wss://${site.ingress[0].fqdn}/probe"
          })
        }
      }
      readiness_probe {
        transport = "HTTP"
        port      = 8080
        path      = "/healthz"
      }
    }
  }
  ingress {
    external_enabled           = true
    allow_insecure_connections = false
    target_port                = 8080
    traffic_weight {
      latest_revision = true
      percentage      = 100
    }
  }
  lifecycle {
    # GitHub releases own the running image after the first apply.
    ignore_changes = [template[0].container[0].image]
  }
}
resource "azurerm_user_assigned_identity" "release" {
  name                = "id-abe-arcade-release"
  location            = azurerm_resource_group.arcade.location
  resource_group_name = azurerm_resource_group.arcade.name
}
resource "azurerm_federated_identity_credential" "github" {
  name      = "github-production"
  parent_id = azurerm_user_assigned_identity.release.id
  audience  = ["api://AzureADTokenExchange"]
  issuer    = "https://token.actions.githubusercontent.com"
  # GitHub's immutable subject for this repository and its production environment.
  subject = "repo:abarberenaCPDS@43246964/inception-gully@1499755013:environment:production"
}
resource "azurerm_role_assignment" "release" {
  scope                            = azurerm_container_app.arcade.id
  role_definition_name             = "Contributor"
  principal_id                     = azurerm_user_assigned_identity.release.principal_id
  skip_service_principal_aad_check = true
}
output "github_variables" {
  value = {
    AZURE_CLIENT_ID       = azurerm_user_assigned_identity.release.client_id
    AZURE_SUBSCRIPTION_ID = data.azurerm_client_config.current.subscription_id
    AZURE_TENANT_ID       = data.azurerm_client_config.current.tenant_id
  }
}
output "porkbun_cname_play" {
  value = azurerm_container_app.arcade.ingress[0].fqdn
}
output "porkbun_txt_asuid_play" {
  sensitive = true
  value     = azurerm_container_app.arcade.custom_domain_verification_id
}

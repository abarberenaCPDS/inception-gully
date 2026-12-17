# Optional regional comparison endpoints. They run only the numbered echo
# protocol and health checks. Use the v1.5.0 image even after game upgrades.
variable "probe_image" {
  type    = string
  default = null
  validation {
    condition     = var.probe_image == null || can(regex("^ghcr.io/abarberenacpds/inception-gully@sha256:[a-f0-9]{64}$", var.probe_image))
    error_message = "Supply the tested network image by digest."
  }
}

locals {
  probe_regions = var.probe_image == null ? {} : {
    southindia    = "Chennai"
    southeastasia = "Singapore"
  }
}

resource "azurerm_container_app_environment" "probe" {
  for_each            = local.probe_regions
  name                = "env-abe-ping-${each.key}"
  resource_group_name = azurerm_resource_group.arcade.name
  location            = each.key
  workload_profile {
    name                  = "Consumption"
    workload_profile_type = "Consumption"
  }
}

resource "azurerm_container_app" "probe" {
  for_each                     = local.probe_regions
  name                         = "abe-ping-${each.key}"
  resource_group_name          = azurerm_resource_group.arcade.name
  container_app_environment_id = azurerm_container_app_environment.probe[each.key].id
  revision_mode                = "Single"
  workload_profile_name        = "Consumption"
  template {
    min_replicas = 0
    max_replicas = 1
    container {
      name   = "probe"
      image  = var.probe_image
      cpu    = 0.25
      memory = "0.5Gi"
      env {
        name  = "PROBE_ONLY"
        value = "1"
      }
      env {
        name  = "PROBE_ORIGINS"
        value = "https://abe-arcade.${azurerm_container_app_environment.arcade.default_domain},https://play.abeisonai.dev"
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
}

mock_provider "azurerm" {}

run "practice" {
  command = plan
  variables {
    location = "westus2"
    image    = "ghcr.io/abarberenacpds/inception-gully@sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
  }
  assert {
    condition     = azurerm_container_app.arcade.template[0].min_replicas == 0 && azurerm_container_app.arcade.template[0].max_replicas == 1
    error_message = "Keep practice on zero or one replica."
  }
  assert {
    condition     = !azurerm_container_app.arcade.ingress[0].allow_insecure_connections && azurerm_container_app.arcade.ingress[0].target_port == 8080
    error_message = "Use HTTPS ingress to the arcade service."
  }
}

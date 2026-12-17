resource "azurerm_container_app_custom_domain" "play" {
  name             = "play.abeisonai.dev"
  container_app_id = azurerm_container_app.arcade.id

  # Azure populates the managed TLS binding asynchronously.
  lifecycle {
    ignore_changes = [certificate_binding_type, container_app_environment_certificate_id]
  }
}

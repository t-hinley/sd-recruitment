from django.test import TestCase, override_settings
from django.urls import reverse

from core.headers import build_csp


class SecurityHeaderTests(TestCase):
    def test_public_and_admin_pages_send_security_headers(self):
        for url in (reverse("core:home"), reverse("core:contact"), reverse("admin:login")):
            r = self.client.get(url, follow=True)
            csp = r.headers.get("Content-Security-Policy", "")
            self.assertIn("script-src 'self'", csp, url)
            self.assertIn("frame-ancestors 'none'", csp, url)
            self.assertIn("object-src 'none'", csp, url)
            self.assertIn("camera=()", r.headers.get("Permissions-Policy", ""), url)
            self.assertEqual(r.headers.get("X-Content-Type-Options"), "nosniff", url)

    def test_no_inline_scripts_or_handlers_in_pages(self):
        """The policy only allows the site's own script files, so pages must not use inline code."""
        for url in (reverse("core:home"), reverse("core:contact"), reverse("core:candidates"), reverse("admin:login")):
            html = self.client.get(url, follow=True).content.decode()
            for bad in ("onclick=", "onchange=", "onsubmit=", "onload=", "<script>"):
                self.assertNotIn(bad, html, f"{bad} on {url}")

    @override_settings(DEBUG=False)
    def test_live_policy_upgrades_http(self):
        self.assertIn("upgrade-insecure-requests", build_csp())

"""Security headers that Django doesn't add by itself.

Content-Security-Policy: the browser only runs scripts from this site's own files and only loads fonts,
images and frames from the places listed below, which blocks most cross-site scripting. Page behaviour therefore
lives in static/js/main.js, static/core/admin_ui.js and static/core/auth.js: no inline <script> or onclick=.
JSON-LD (<script type="application/ld+json">) is data, not code, so it is not affected.

Permissions-Policy: the site never needs the camera, microphone, location and so on, so they are switched off.
"""

from django.conf import settings

CSP = {
    "default-src": ["'self'"],
    "script-src": ["'self'"],
    # Inline style attributes are used for bar widths in the admin; styles can't run code.
    "style-src": ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
    "font-src": ["'self'", "https://fonts.gstatic.com", "data:"],
    "img-src": ["'self'", "data:"],
    "frame-src": ["https://www.google.com", "https://maps.google.com"],  # office map on the Contact page
    "connect-src": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
    "base-uri": ["'self'"],
    "object-src": ["'none'"],
}

PERMISSIONS_POLICY = ", ".join(f"{name}=()" for name in (
    "camera", "microphone", "geolocation", "payment", "usb", "accelerometer", "gyroscope", "magnetometer",
    "interest-cohort", "browsing-topics"))


def build_csp():
    parts = [f"{key} {' '.join(values)}" for key, values in CSP.items()]
    if not settings.DEBUG:
        parts.append("upgrade-insecure-requests")
    return "; ".join(parts)


class SecurityHeadersMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response
        self.csp = build_csp()

    def __call__(self, request):
        response = self.get_response(request)
        response.headers.setdefault("Content-Security-Policy", self.csp)
        response.headers.setdefault("Permissions-Policy", PERMISSIONS_POLICY)
        response.headers.setdefault("Cross-Origin-Resource-Policy", "same-origin")
        return response

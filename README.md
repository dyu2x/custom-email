# Mesina Farms Custom Webmail — fresh install

Custom webmail starter with two selectable layouts, mailbox login, Purelymail IMAP/SMTP, and the supplied Mesina Farms logo.

## Install
1. Copy `logo.png` into `assets/logo.png` (the provided logo is packaged here as `assets/logo.png`).
2. `cp .env.example .env`, set a long random `SESSION_SECRET`.
3. `chmod +x install.sh && ./install.sh`
4. Open `http://server-ip:3000`; sign in using the Purelymail mailbox address and password.

Purelymail endpoints default to `imap.purelymail.com:993` and `smtp.purelymail.com:465`, TLS.
Place behind HTTPS using your reverse proxy or Cloudflare Tunnel. Do not expose plain HTTP credentials publicly.

## Important current scope
This is an initial functional scaffold, not a production-complete email client. It verifies mailbox login, lists folder/message headers, and sends plain-text email. Message-body retrieval, MIME/HTML rendering, attachments, robust folder mapping, CSRF/session-store hardening, and end-to-end tests remain to be completed before production use.

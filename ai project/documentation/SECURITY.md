# Security and privacy

- Passwords use Argon2 hashes; plaintext passwords are never stored.
- JWTs are short-lived bearer tokens. Add refresh-token rotation and rate limiting before public production use.
- Student and teacher APIs enforce role checks. Validate authorization again at every new endpoint.
- Face templates are biometric data and are not collected by default. Obtain informed, revocable consent first, encrypt templates with a managed key, restrict access, define deletion/retention policy, and offer manual attendance. Never store raw face images without a documented legal basis.
- The demo includes no face recognition implementation because consent, encryption-key management, liveness checks, and privacy review must be designed for the institution before activation.
- Reset-password endpoint intentionally returns a non-enumerating response; connect a mail provider and expiring, one-use reset tokens to enable actual recovery.
- Configure HTTPS, strict CORS, secure secrets, database backups, audit logs, upload scanning, throttling, and Alembic migrations before production.

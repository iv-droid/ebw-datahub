# Security Practices Guide

## 🔐 Secret Management

### Rule #1: Never Commit Secrets to Git

All secrets, API keys, tokens, and passwords must be stored in **Lovable Cloud Secrets Manager**, never in:
- Documentation files (`.md`, `.txt`)
- Source code files
- Configuration files
- Environment files

### Where to Store Secrets

| Secret Type | Storage Location |
|-------------|------------------|
| API Keys | Lovable Cloud → Secrets |
| Sync Keys | Lovable Cloud → Secrets |
| Passwords | Lovable Cloud → Secrets |
| Tokens | Lovable Cloud → Secrets |

### Documentation Guidelines

When documenting setup procedures:
```
✅ DO: HUB_SYNC_API_KEY=<obtain from secrets manager>
❌ DON'T: HUB_SYNC_API_KEY=actual-key-value-here
```

---

## 🛡️ Preventing Secret Leaks

### Pre-Commit Checks

Before committing, always verify no secrets are exposed:

1. Search for patterns: `API_KEY=`, `PASSWORD=`, `TOKEN=`, `SECRET=`
2. Check for JWT-like strings (long base64 with dots)
3. Look for URLs containing credentials

### If a Secret Was Committed

**CRITICAL:** Deleting the line is NOT enough! The secret is in git history.

Steps to remediate:
1. **Rotate the secret immediately** - Generate a new key/password
2. Update the new value in Lovable Cloud Secrets Manager
3. Invalidate/revoke the old secret if possible
4. Notify team members of the rotation

### Recommended: GitLeaks/Secret Scanning

For local development, install [gitleaks](https://github.com/gitleaks/gitleaks):

```bash
# Install
brew install gitleaks

# Scan before committing
gitleaks detect --source . --verbose

# Add to pre-commit hook
gitleaks protect --staged
```

---

## 📋 Secrets That Were Rotated

Track rotated secrets here for audit purposes:

| Date | Secret Name | Reason | Rotated By |
|------|-------------|--------|------------|
| 2026-01-15 | HUB_SYNC_API_KEY | Found in docs | [Initials] |
| 2026-01-15 | ADMIN_GATE_PASSWORD | Found in code (ebw2026cfo) | Lovable |
| 2026-01-15 | EBW_SITE_ACCESS_CODE | Found in code (SecretAccessEBW2026) | Lovable |

---

## ✅ Checklist for New Documentation

Before creating documentation:

- [ ] No actual secret values included
- [ ] All credentials use placeholder format: `<description of where to obtain>`
- [ ] Security warnings added near any secret reference sections
- [ ] Reviewed by team lead before merge

---

## 🔒 Code Security Standards (Step C - Palantir-style)

### Access Control
- Only named accounts with MFA access repo + Lovable project
- Use least privilege: devs don't get prod secrets unless absolutely necessary
- All admin pages require: Supabase Auth + `hub_admin` role + password-gate validation

### Secrets
- **Never** in frontend code
- **Never** in docs
- Stored only in: Lovable Cloud Secrets Manager or Supabase env vars
- Rotate immediately if exposed

### Environments
- Separate staging and production (planned)
- New code goes to staging first

### Reviews & Scanning
- PR reviews required
- GitHub secret scanning ON
- gitleaks pre-commit / CI scan recommended

### Data Safety
- RLS on every user table
- Storage buckets: private by default; signed URLs if needed

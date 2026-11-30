# GTU Publication Data Management Portal — Roles, Workflow & Demo Login

The project is currently a blank starter, so this builds the portal foundation around the three roles in your document.

## What users will see
- **Login page**: GTU logo, title "GTU Publication Data Management Portal", email, password, Remember Me, Forgot Password, Login. A "Try Demo Accounts" section with three cards fills in the demo email/password; the user then clicks Login. Shown only on preview/demo builds, hidden on the published site, and turned off when the IQAC admin disables demo accounts.
- **Reset password page** for the forgot-password email link.
- After login, each role lands on its own dashboard with its own sidebar (exact menus from the document).
- **Faculty**: dashboard counts (own), My Publications, Add Publication (Research Article, Book, Book Chapter, Conference Proceeding), save draft, upload proofs, submit, see comments, correct and resubmit, My Profile.
- **School Principal**: institute dashboard, faculty list, institute publications, review queue (recommend to IQAC or return with remarks), analytics, Excel/PDF reports.
- **IQAC Administrator**: GTU-wide dashboard (type, institute, academic year, indexing, quartile, status charts), verification queue (approve / reject with mandatory remarks / request correction), institutes, users (add, edit, deactivate), academic years, audit logs, settings (incl. disable demo accounts), reports (Excel/CSV/PDF), Excel import.
- Notifications on each status change; full history timeline on every publication.

## Workflow
```text
Draft -> Submitted -> Under Principal Review -> Recommended to IQAC
      -> Under IQAC Verification -> Approved | Rejected
Principal or IQAC may send back -> Correction Required -> (faculty edits) -> Submitted
```
Only Approved records count in official statistics.

## Build order
1. Enable Lovable Cloud; turn on email sign-in.
2. Database: institutes, academic years, profiles, roles, publications, documents, history, notifications, audit logs, settings, with security rules.
3. Login, reset password, role redirect, protected pages.
4. Faculty pages, then Principal, then IQAC.
5. Reports/exports and Excel import.
6. Seed demo institute GTU-ITR, three demo accounts, and sample publications in each status.

## Technical details
- Roles stored in a separate `user_roles` table (enum `iqac_admin`, `school_principal`, `faculty`) with a `has_role()` security-definer function, not a `role` column on profiles — a role on the profile row lets users escalate themselves. Profiles keep all other listed fields (employee_id, full_name, email, designation, institute_id, department, is_active, timestamps).
- RLS: faculty see own rows only and can edit only Draft/Correction Required; principals read their institute's rows; IQAC reads all. Every table gets explicit GRANTs.
- Status changes go through server functions that check the caller's role and the allowed transition, write a history row and notification, and reject anything else; users cannot update status or roles directly.
- Proofs in a private storage bucket, readable by owner, their principal and IQAC.
- Demo accounts created server-side with an admin client; passwords never in frontend code (the quick-fill cards call a server function that returns demo credentials only when demo mode is enabled and the host is a preview).
- Route guards per role so direct URLs to other roles' pages redirect.
- Exports: xlsx/CSV and PDF generated in the browser; Excel import parses and validates rows before insert.

## Optional ideas
- Email notifications (in-app only for now).
- Duplicate detection by DOI/ISBN.

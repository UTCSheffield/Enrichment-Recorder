
# Enrichment Recorder
A single-page PHP application to record student attendance for enrichment activities.

Uses PHP and MYSQL runs through a docker container.

## Screenshots

Below are example screenshots of the application in action:

### Main Page (with 2 Example Activities)
![Main page with 2 example activities](assets/screenshots/main-page.png)

### Statistics Page
![Statistics page](assets/screenshots/statistics-page.png)

### Add Student Page
![Add student page](assets/screenshots/add-student-page.png)

### Create Activity Page
![Create activity page](assets/screenshots/create-activity-page.png)

### Settings page
![Settings page](assets/screenshots/settings-page.png)

## Password Roles
When you open the site, you’ll be prompted for a password. The password you enter determines your role:

- **Super Admin** (`SUPER_ADMIN_PASSWORD`): all Admin features plus one-time Events with eligible/mandatory years and individual attendance overrides, a read-only whole-school archive, and complete data backup/restore in Settings.
- **Admin** (`ADMIN_PASSWORD`): full access (Statistics + Settings + student management).
- **Head of Subject** (`HEAD_OF_SUBJECT_PASSWORD`): can create/edit activities, assign students to activities, and mark attendance.
- **Teacher** (`TEACHER_PASSWORD`): can mark attendance and assign students to existing activities.

These shared passwords are configured in `.env`.

The login page also has **Download data**. Enter the separate download password, hardcoded as `data123` in `src/Controller/DataDownloadController.php`, to download the same complete, restorable JSON backup as the Super Admin **Backup** button. This includes every application table and all students, activities, events, attendance, archived records and settings. This password is independent of `.env` and does not sign in to any account. The download uses the same backup generator, database locks and 128 MiB limit as the Super Admin backup.

If only Super Admin sign-in fails, sign in as a normal Admin and open **Settings → Super Admin sign-in check**. It reports whether the running web app received a missing, empty, default, conflicting, or configured Super Admin password. **Check password** compares the expected password against this server without changing passwords, signing in as Super Admin, or displaying stored passwords. The App code ID helps identify different application versions serving requests. A password present in the host’s `.env` still needs to be forwarded by the deployment’s Compose configuration; an older/custom configuration can pass the three original role passwords while omitting `SUPER_ADMIN_PASSWORD`.

Admin and Super Admin can click **Show configured password** to reveal the exact Super Admin password loaded by the web process. It is fetched only on click through an authenticated POST with a request token and a non-cacheable response; it is absent from the initial page. **Hide configured password**, leaving Settings, or hiding the browser tab clears the displayed value. Head of Subject and Teacher cannot use this action. Normal Admin therefore has access to the Super Admin credential through this diagnostic control.

## Run with Docker
This setup runs the application with Apache/PHP and a MySQL database.

1. Ensure **Docker** is installed and running.
2. Create a `.env` file from the example: (optionally use some other method to handle environment variables)

   ```bash
   cp .env.example .env
   ```

   and buddy, for the life of you, change the default password.

3. Run the following command in the project root:

```bash
docker compose up -d --build
```

4. Make sure that you reset the details in the .env for password and encryption key.

5. Open `http://localhost:8080` (or the port defined in your `.env` file) in your browser

See [Events deployment and migration](docs/whole-school-deployment.md) before upgrading an existing installation. Production migration must be rehearsed on a restored backup.

Student records now include editable PP, FSM Ever, gender (F/M/O), and SEN status. Use **Upload CSV instead** when adding a student to review column mappings and preview a create-only import. See [example.csv](example.csv) and the student-characteristics section of the [deployment guide](docs/whole-school-deployment.md). Existing records start with Not recorded in each new field.

Super Admin can switch between **Activities | Events** above Statistics. Events use a required date and a single attendance mark; Activities retain weekly sessions. Past event registers keep participant snapshots. Existing whole-school records remain preserved read-only in storage; the archive navigation is currently hidden.

Upgrading an older production checkout? Follow the [production upgrade checklist](docs/production-upgrade.md). Do not start the new app before running its explicit migration.

On Docker startup, the app waits for MySQL and automatically creates an empty database’s tables or applies the additive migration to an existing database before serving requests. Existing records are preserved. A migration failure prevents the website from starting; a partial database missing its original students table is still rejected. Resetting this project’s database volume therefore needs no manual initialization command. CLI diagnostics do not trigger initialization.

## Complete backups (Super Admin only)

Open **Settings** and click **Backup** to download a JSON snapshot of every application database table: students and characteristics, activities, events and their rules, memberships and notes, all attendance, archived student snapshots, and settings. Backups include all scopes and dates regardless of the current view. Store these files securely because they contain student data.

Click **Restore**, choose a downloaded backup, and confirm replacement of all current records. Download a current backup first: changes made after the selected backup will be replaced. Restore checks the file checksum, complete table list, and schema before changing records, and rolls back the entire replacement if an insertion fails. Both endpoints enforce Super Admin access and a request token. Backups and restores share the application's write lock.

Restore into an initialized installation running the same schema/application version (including on another computer). The backup contains application data, not server configuration, `.env` passwords/secrets, application code, or browser preferences. Keep deployment configuration separately. Record IDs are preserved; future auto-increment IDs may remain higher on an existing database. Files are limited to 128 MiB; oversized backups fail explicitly instead of downloading a partial snapshot. Custom non-InnoDB tables or foreign keys require administrator-managed database backups/restores. The checksum detects corruption, not malicious editing; only restore files you trust.

Backup regression test: `docker compose build app`, then `KEEP_TEST_APP=1 python3 tests/integration.py`, then `python3 tests/backup.py`. Tests use the disposable `er_feature_test` database at port 8081, never the main application database.

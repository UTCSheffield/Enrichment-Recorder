<?php
namespace App\Controller;

use App\Database;
use App\Backup;

final class DataDownloadController {
    // Deliberately independent of .env and all account passwords.
    private const PASSWORD = 'data123';

    public function handle(): void {
        header('Cache-Control: no-store');
        header('Content-Type: application/json; charset=utf-8');
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            http_response_code(405);
            header('Allow: POST');
            echo json_encode(['error' => 'POST required']);
            return;
        }
        $password = $_POST['password'] ?? null;
        if (!is_string($password) || !hash_equals(self::PASSWORD, $password)) {
            http_response_code(403);
            echo json_encode(['error' => 'Incorrect download password.']);
            return;
        }
        ini_set('memory_limit', '768M');
        set_time_limit(300);
        $db = null;
        $locks = [];
        try {
            $db = Database::getConnection(false);
            foreach (['er_schema_migration', 'er_roster_write'] as $lock) {
                if (!$db->query("SELECT GET_LOCK('$lock', 10)")->fetchColumn()) throw new \RuntimeException('Another database change is in progress. Please retry.');
                $locks[] = $lock;
            }
            // Use the same complete, restorable snapshot as Super Admin's Backup button.
            $file = Backup::download($db);
            header('Content-Disposition: attachment; filename="enrichment-backup-' . gmdate('Y-m-d-His') . '.json"');
            echo $file;
        } catch (\Throwable $error) {
            http_response_code(500);
            echo json_encode(['error' => 'The backup could not be downloaded. Please try again.']);
        } finally {
            foreach (array_reverse($locks) as $lock) $db->query("SELECT RELEASE_LOCK('$lock')");
        }
    }
}

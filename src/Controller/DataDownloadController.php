<?php
namespace App\Controller;

use App\Database;
use App\Model\Attendance;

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
        try {
            // Identical data to the default Activities "Export attendance" button.
            echo json_encode(['data' => Attendance::getExportData(Database::getConnection(false), 'normal')], JSON_THROW_ON_ERROR);
        } catch (\Throwable $error) {
            http_response_code(500);
            echo json_encode(['error' => 'The attendance report could not be downloaded. Please try again.']);
        }
    }
}

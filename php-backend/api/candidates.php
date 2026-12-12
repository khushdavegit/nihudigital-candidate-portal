<?php
/**
 * REST API Endpoint for Candidate Registration & Management
 * Supports GET, POST, PUT, DELETE with PDO prepared statements, validation, and CORS.
 */

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . '/../config/database.php';

$database = new Database();
$db = $database->getConnection();
$method = $_SERVER['REQUEST_METHOD'];

function sendResponse($code, $status, $message, $data = null, $errors = null)
{
    http_response_code($code);
    $response = [
        "status" => $status,
        "message" => $message
    ];
    if ($data !== null) {
        $response["data"] = $data;
    }
    if ($errors !== null) {
        $response["errors"] = $errors;
    }
    echo json_encode($response);
    exit;
}

function normalizeSkills($skills)
{
    if (is_array($skills)) {
        return array_values(array_filter(array_map('trim', $skills), function ($s) {
            return $s !== '';
        }));
    }
    if (is_string($skills)) {
        return array_values(array_filter(array_map('trim', explode(',', $skills)), function ($s) {
            return $s !== '';
        }));
    }
    return [];
}

function validateCandidate($data)
{
    $errors = [];

    $fullName = trim($data['full_name'] ?? '');
    if ($fullName === '') {
        $errors['full_name'] = "Full Name is required.";
    }

    $email = trim($data['email'] ?? '');
    if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errors['email'] = "Valid Email Address is required.";
    }

    $mobile = trim($data['mobile'] ?? '');
    if ($mobile === '' || !preg_match('/^\d{10}$/', $mobile)) {
        $errors['mobile'] = "Valid 10-digit Mobile Number is required.";
    }

    $dob = trim($data['dob'] ?? '');
    if ($dob === '') {
        $errors['dob'] = "Date of Birth is required.";
    } else {
        $dobDate = DateTime::createFromFormat('Y-m-d', $dob);
        $today = new DateTime('today');
        if (!$dobDate || $dobDate->format('Y-m-d') !== $dob || $dobDate > $today) {
            $errors['dob'] = "Please enter a valid Date of Birth.";
        }
    }

    $gender = $data['gender'] ?? '';
    if (!in_array($gender, ['Male', 'Female', 'Other'], true)) {
        $errors['gender'] = "Gender must be Male, Female, or Other.";
    }

    if (trim($data['current_address'] ?? '') === '') {
        $errors['current_address'] = "Current Address is required.";
    }

    if (trim($data['qualification'] ?? '') === '') {
        $errors['qualification'] = "Qualification is required.";
    }

    $skills = normalizeSkills($data['technical_skills'] ?? []);
    if (empty($skills)) {
        $errors['technical_skills'] = "At least one Technical Skill must be selected.";
    }

    $expLevel = $data['experience_level'] ?? '';
    if (!in_array($expLevel, ['Fresher', 'Experienced'], true)) {
        $errors['experience_level'] = "Experience Level must be Fresher or Experienced.";
    }

    $github = trim($data['github_url'] ?? '');
    if ($github === '' || !filter_var($github, FILTER_VALIDATE_URL)) {
        $errors['github_url'] = "Valid GitHub Profile URL is required.";
    }

    $portfolio = trim($data['portfolio_url'] ?? '');
    if ($portfolio !== '' && !filter_var($portfolio, FILTER_VALIDATE_URL)) {
        $errors['portfolio_url'] = "Portfolio URL must be a valid URL.";
    }

    return $errors;
}

function formatCandidateRow($row)
{
    if (!$row) {
        return null;
    }
    $row['id'] = (int) $row['id'];
    $row['technical_skills'] = !empty($row['technical_skills'])
        ? array_map('trim', explode(',', $row['technical_skills']))
        : [];
    return $row;
}

try {
    switch ($method) {
        case 'GET':
            if (isset($_GET['id'])) {
                $id = intval($_GET['id']);
                $stmt = $db->prepare("SELECT * FROM candidates WHERE id = :id");
                $stmt->execute([':id' => $id]);
                $candidate = formatCandidateRow($stmt->fetch());
                if (!$candidate) {
                    sendResponse(404, "error", "Candidate not found.");
                }
                sendResponse(200, "success", "Candidate retrieved.", $candidate);
            } else {
                $stmt = $db->query("SELECT * FROM candidates ORDER BY created_at DESC, id DESC");
                $rows = $stmt->fetchAll();
                $candidates = array_map('formatCandidateRow', $rows);
                sendResponse(200, "success", "Candidates retrieved.", $candidates);
            }
            break;

        case 'POST':
            $input = json_decode(file_get_contents("php://input"), true);
            if (!is_array($input)) {
                sendResponse(400, "error", "Invalid JSON payload.");
            }

            $errors = validateCandidate($input);
            if (!empty($errors)) {
                sendResponse(422, "error", implode(" ", array_values($errors)), null, $errors);
            }

            $skills = normalizeSkills($input['technical_skills']);
            $sql = "INSERT INTO candidates
                    (full_name, email, mobile, dob, gender, current_address, qualification, technical_skills, experience_level, github_url, portfolio_url)
                    VALUES (:full_name, :email, :mobile, :dob, :gender, :current_address, :qualification, :technical_skills, :experience_level, :github_url, :portfolio_url)";

            $stmt = $db->prepare($sql);
            $stmt->execute([
                ':full_name' => trim($input['full_name']),
                ':email' => strtolower(trim($input['email'])),
                ':mobile' => trim($input['mobile']),
                ':dob' => trim($input['dob']),
                ':gender' => $input['gender'],
                ':current_address' => trim($input['current_address']),
                ':qualification' => trim($input['qualification']),
                ':technical_skills' => implode(', ', $skills),
                ':experience_level' => $input['experience_level'],
                ':github_url' => trim($input['github_url']),
                ':portfolio_url' => !empty(trim($input['portfolio_url'] ?? '')) ? trim($input['portfolio_url']) : null
            ]);

            $newId = (int) $db->lastInsertId();
            $fetchStmt = $db->prepare("SELECT * FROM candidates WHERE id = :id");
            $fetchStmt->execute([':id' => $newId]);
            $created = formatCandidateRow($fetchStmt->fetch());

            sendResponse(201, "success", "Candidate registered successfully!", $created);
            break;

        case 'PUT':
            $input = json_decode(file_get_contents("php://input"), true);
            if (!is_array($input)) {
                sendResponse(400, "error", "Invalid JSON payload.");
            }

            $id = isset($_GET['id']) ? intval($_GET['id']) : intval($input['id'] ?? 0);
            if ($id <= 0) {
                sendResponse(400, "error", "Valid candidate ID is required.");
            }

            $checkStmt = $db->prepare("SELECT id FROM candidates WHERE id = :id");
            $checkStmt->execute([':id' => $id]);
            if (!$checkStmt->fetch()) {
                sendResponse(404, "error", "Candidate not found.");
            }

            $errors = validateCandidate($input);
            if (!empty($errors)) {
                sendResponse(422, "error", implode(" ", array_values($errors)), null, $errors);
            }

            $skills = normalizeSkills($input['technical_skills']);
            $sql = "UPDATE candidates SET
                    full_name = :full_name,
                    email = :email,
                    mobile = :mobile,
                    dob = :dob,
                    gender = :gender,
                    current_address = :current_address,
                    qualification = :qualification,
                    technical_skills = :technical_skills,
                    experience_level = :experience_level,
                    github_url = :github_url,
                    portfolio_url = :portfolio_url
                    WHERE id = :id";

            $stmt = $db->prepare($sql);
            $stmt->execute([
                ':id' => $id,
                ':full_name' => trim($input['full_name']),
                ':email' => strtolower(trim($input['email'])),
                ':mobile' => trim($input['mobile']),
                ':dob' => trim($input['dob']),
                ':gender' => $input['gender'],
                ':current_address' => trim($input['current_address']),
                ':qualification' => trim($input['qualification']),
                ':technical_skills' => implode(', ', $skills),
                ':experience_level' => $input['experience_level'],
                ':github_url' => trim($input['github_url']),
                ':portfolio_url' => !empty(trim($input['portfolio_url'] ?? '')) ? trim($input['portfolio_url']) : null
            ]);

            $fetchStmt = $db->prepare("SELECT * FROM candidates WHERE id = :id");
            $fetchStmt->execute([':id' => $id]);
            $updated = formatCandidateRow($fetchStmt->fetch());

            sendResponse(200, "success", "Candidate record updated successfully!", $updated);
            break;

        case 'DELETE':
            $input = json_decode(file_get_contents("php://input"), true);
            $id = isset($_GET['id']) ? intval($_GET['id']) : intval($input['id'] ?? 0);
            if ($id <= 0) {
                sendResponse(400, "error", "Valid candidate ID is required.");
            }

            $stmt = $db->prepare("DELETE FROM candidates WHERE id = :id");
            $stmt->execute([':id' => $id]);

            if ($stmt->rowCount() === 0) {
                sendResponse(404, "error", "Candidate not found.");
            }

            sendResponse(200, "success", "Candidate deleted successfully!");
            break;

        default:
            sendResponse(405, "error", "Method not allowed.");
    }
} catch (PDOException $e) {
    if ($e->getCode() == 23000) {
        sendResponse(409, "error", "A candidate with this email address is already registered.");
    }
    sendResponse(500, "error", "Server error: " . $e->getMessage());
}
?>

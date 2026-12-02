<?php
/**
 * Nigerian AI School System — Unified AI Classroom, Supervision & Governance API Gateway
 * Implements Blueprint Sections 7, 9, 11, 12, 13, 14 & 15.
 *
 * Enforces session-authenticated role checks (Student vs Staff Supervisor vs Admin),
 * zero browser secret exposure, NDPA 2023 child safeguarding, and TiDB persistence.
 */

require_once __DIR__ . '/../cors.php';
ini_set('display_errors', 0);
error_reporting(E_ALL);

header('Content-Type: application/json');
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../../services/CurriculumService.php';
require_once __DIR__ . '/../../services/SafetyService.php';
require_once __DIR__ . '/../../services/AITeachingService.php';

$aiConfig = require __DIR__ . '/../../config/ai_config.php';

if (!isset($_SESSION['user'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Authentication required. Please sign in through the school portal.']);
    exit;
}

$user   = $_SESSION['user'];
$userId = (int)($user['id'] ?? 0);
$role   = strtolower((string)($user['role'] ?? 'student'));
$action = $_GET['action'] ?? ($_POST['action'] ?? '');

// Auto-ensure additive AI tables exist safely without touching existing school tables
try {
    $pdo->exec("CREATE TABLE IF NOT EXISTS ai_class_sessions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        session_token VARCHAR(64) NOT NULL UNIQUE,
        student_id INT NOT NULL,
        tutor_id VARCHAR(40) NOT NULL,
        education_level VARCHAR(20) NOT NULL,
        class_name VARCHAR(30) NOT NULL,
        subject VARCHAR(100) NOT NULL,
        topic_id VARCHAR(60) NOT NULL,
        interaction_mode VARCHAR(16) NOT NULL DEFAULT 'text',
        status VARCHAR(20) NOT NULL DEFAULT 'active',
        lesson_step INT NOT NULL DEFAULT 1,
        practice_score DECIMAL(5,2) NULL,
        concise_summary TEXT NULL,
        started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        ended_at TIMESTAMP NULL,
        INDEX idx_ai_sess_student (student_id, status)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

    $pdo->exec("CREATE TABLE IF NOT EXISTS ai_session_messages (
        id INT AUTO_INCREMENT PRIMARY KEY,
        session_id INT NOT NULL,
        sender_role VARCHAR(20) NOT NULL,
        modality VARCHAR(16) NOT NULL DEFAULT 'text',
        message_text TEXT NOT NULL,
        whiteboard_data JSON NULL,
        citations_json JSON NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_ai_msg_session (session_id, id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

    $pdo->exec("CREATE TABLE IF NOT EXISTS ai_learning_progress (
        id INT AUTO_INCREMENT PRIMARY KEY,
        student_id INT NOT NULL,
        subject VARCHAR(100) NOT NULL,
        class_name VARCHAR(30) NOT NULL,
        topic_id VARCHAR(60) NOT NULL,
        concept_understanding INT NOT NULL DEFAULT 0,
        problem_solving INT NOT NULL DEFAULT 0,
        knowledge_application INT NOT NULL DEFAULT 0,
        retention_score INT NOT NULL DEFAULT 0,
        practice_score INT NOT NULL DEFAULT 0,
        sessions_completed INT NOT NULL DEFAULT 1,
        support_area VARCHAR(255) NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uk_ai_prog_stu_topic (student_id, topic_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

    $pdo->exec("CREATE TABLE IF NOT EXISTS ai_escalations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        session_id INT NULL,
        student_id INT NOT NULL,
        student_name VARCHAR(120) NOT NULL,
        tutor_id VARCHAR(40) NOT NULL,
        subject VARCHAR(100) NOT NULL,
        trigger_type VARCHAR(40) NOT NULL,
        severity VARCHAR(20) NOT NULL DEFAULT 'medium',
        reason TEXT NOT NULL,
        excerpt TEXT NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'open',
        reviewed_by INT NULL,
        reviewer_name VARCHAR(120) NULL,
        resolution_notes TEXT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        resolved_at TIMESTAMP NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

    $pdo->exec("CREATE TABLE IF NOT EXISTS ai_usage_logs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        session_id INT NULL,
        provider_mode VARCHAR(30) NOT NULL DEFAULT 'testing_sandbox',
        prompt_tokens INT NOT NULL DEFAULT 0,
        completion_tokens INT NOT NULL DEFAULT 0,
        voice_seconds INT NOT NULL DEFAULT 0,
        avatar_seconds INT NOT NULL DEFAULT 0,
        estimated_cost_usd DECIMAL(10,5) NOT NULL DEFAULT 0.00000,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

    $pdo->exec("CREATE TABLE IF NOT EXISTS ai_governance_settings (
        id INT PRIMARY KEY DEFAULT 1,
        operating_mode VARCHAR(30) NOT NULL DEFAULT 'testing_sandbox',
        ai_provider VARCHAR(40) NOT NULL DEFAULT 'sandbox_nerdc_engine',
        voice_architecture VARCHAR(40) NOT NULL DEFAULT 'browser_speech_pipeline',
        avatar_mode VARCHAR(40) NOT NULL DEFAULT 'photorealistic_reactive_2d',
        daily_minutes_per_student INT NOT NULL DEFAULT 60,
        daily_sessions_per_student INT NOT NULL DEFAULT 8,
        max_concurrent_sessions INT NOT NULL DEFAULT 100,
        session_timeout_minutes INT NOT NULL DEFAULT 30,
        retention_days INT NOT NULL DEFAULT 90,
        camera_default_off TINYINT(1) NOT NULL DEFAULT 1,
        require_educator_approval TINYINT(1) NOT NULL DEFAULT 1,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
} catch (Exception $e) {
    // Non-fatal schema check
}

$rawBody = file_get_contents('php://input');
$input = $rawBody ? (json_decode($rawBody, true) ?: []) : $_POST;

// 1. GET /api/ai/teachers
if ($action === 'teachers') {
    echo json_encode([
        'success'       => true,
        'ai_disclosure' => $aiConfig['ai_disclosure'],
        'testing_mode'  => true,
        'tutors'        => CurriculumService::getTutors()
    ]);
    exit;
}

// 2. GET /api/ai/curriculum
if ($action === 'curriculum') {
    echo json_encode([
        'success' => true,
        'modules' => CurriculumService::getCurriculumModules()
    ]);
    exit;
}

// 3. POST /api/ai/start_session (Student Portal)
if ($action === 'start_session') {
    $tutorId = trim((string)($input['tutor_id'] ?? 'tutor-adaeze'));
    $topicId = trim((string)($input['topic_id'] ?? 'sss-math-quadratics'));
    $mode    = ($input['mode'] ?? 'text') === 'voice' ? 'voice' : 'text';

    $tutor  = CurriculumService::findTutorById($tutorId) ?? CurriculumService::getTutors()[0];
    $module = CurriculumService::findModuleById($topicId) ?? CurriculumService::getCurriculumModules()[0];
    $token  = bin2hex(random_bytes(16));

    $studentFirst = explode(' ', trim((string)($user['name'] ?? 'Scholar')))[0];
    $objList = implode("\n• ", $module['learning_objectives']);
    $welcomeMsg = "Welcome to our virtual classroom, {$studentFirst}! I am **{$tutor['name']}** (*Verified AI Digital Educator*).\n\nToday in **{$module['class_name']} {$module['subject']}**, we are learning **{$module['topic']}** (*{$module['subtopic']}*).\n\n**Our Learning Objectives:**\n• {$objList}\n\nI have placed **Step 1** on the interactive whiteboard. You can speak to me with your microphone or type below—shall we walk through Step 1 together?";
    $wb0 = $module['whiteboard_steps'][0] ?? null;
    $cit = [['source' => $module['source_reference'], 'version' => $module['curriculum_version'], 'topic' => $module['topic']]];

    $stmt = $pdo->prepare("INSERT INTO ai_class_sessions (session_token, student_id, tutor_id, education_level, class_name, subject, topic_id, interaction_mode, status, lesson_step) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active', 1)");
    $stmt->execute([$token, $userId, $tutor['id'], $module['education_level'], $module['class_name'], $module['subject'], $module['id'], $mode]);
    $sessionId = (int)$pdo->lastInsertId();

    $mStmt = $pdo->prepare("INSERT INTO ai_session_messages (session_id, sender_role, modality, message_text, whiteboard_data, citations_json) VALUES (?, 'tutor', ?, ?, ?, ?)");
    $mStmt->execute([$sessionId, $mode, $welcomeMsg, json_encode($wb0), json_encode($cit)]);

    echo json_encode([
        'success'    => true,
        'session_id' => $sessionId,
        'token'      => $token,
        'tutor'      => $tutor,
        'module'     => $module,
        'opening'    => [
            'reply'      => $welcomeMsg,
            'whiteboard' => $wb0,
            'citations'  => $cit,
            'phase'      => 'Introducing Learning Objectives'
        ]
    ]);
    exit;
}

// 4. POST /api/ai/send_message
if ($action === 'send_message') {
    $sessionId = (int)($input['session_id'] ?? 0);
    $message   = trim((string)($input['message'] ?? ''));
    $intent    = trim((string)($input['intent'] ?? 'chat'));
    $modality  = ($input['modality'] ?? 'text') === 'voice' ? 'voice' : 'text';
    $stepIndex = (int)($input['step_index'] ?? 0);

    if ($message === '') {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Message cannot be empty.']);
        exit;
    }

    $sStmt = $pdo->prepare("SELECT * FROM ai_class_sessions WHERE id = ? AND student_id = ?");
    $sStmt->execute([$sessionId, $userId]);
    $session = $sStmt->fetch(PDO::FETCH_ASSOC);

    $tutor  = CurriculumService::findTutorById($session['tutor_id'] ?? ($input['tutor_id'] ?? 'tutor-adaeze')) ?? CurriculumService::getTutors()[0];
    $module = CurriculumService::findModuleById($session['topic_id'] ?? ($input['topic_id'] ?? 'sss-math-quadratics')) ?? CurriculumService::getCurriculumModules()[0];

    if ($session) {
        $insStu = $pdo->prepare("INSERT INTO ai_session_messages (session_id, sender_role, modality, message_text) VALUES (?, 'student', ?, ?)");
        $insStu->execute([$sessionId, $modality, $message]);
    }

    // Safeguarding & escalation check
    $safety = SafetyService::evaluateStudentMessage($message, (int)($input['confusion_streak'] ?? 0));
    if ($safety['escalate']) {
        $escStmt = $pdo->prepare("INSERT INTO ai_escalations (session_id, student_id, student_name, tutor_id, subject, trigger_type, severity, reason, excerpt, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'open')");
        $escStmt->execute([
            $sessionId ?: null,
            $userId,
            (string)($user['name'] ?? 'Student'),
            $tutor['id'],
            $module['subject'],
            $safety['trigger_type'],
            $safety['severity'],
            $safety['reason'],
            mb_substr($message, 0, 400)
        ]);

        if (!empty($safety['safe_reply'])) {
            echo json_encode([
                'success'   => true,
                'escalated' => true,
                'severity'  => $safety['severity'],
                'response'  => [
                    'reply'      => $safety['safe_reply'],
                    'whiteboard' => null,
                    'citations'  => [],
                    'phase'      => 'Human Educator Alerted'
                ]
            ]);
            exit;
        }
    }

    $turn = AITeachingService::generateTutorTurn($tutor, $module, (string)($user['name'] ?? 'Scholar'), $message, $intent, $stepIndex);

    if ($session) {
        $insTut = $pdo->prepare("INSERT INTO ai_session_messages (session_id, sender_role, modality, message_text, whiteboard_data, citations_json) VALUES (?, 'tutor', ?, ?, ?, ?)");
        $insTut->execute([$sessionId, $modality, $turn['reply'], json_encode($turn['whiteboard']), json_encode($turn['citations'])]);

        $uStmt = $pdo->prepare("INSERT INTO ai_usage_logs (user_id, session_id, provider_mode, prompt_tokens, completion_tokens, voice_seconds) VALUES (?, ?, ?, ?, ?, ?)");
        $uStmt->execute([$userId, $sessionId, $turn['provider'], 140, 180, $modality === 'voice' ? 12 : 0]);
    }

    echo json_encode([
        'success'   => true,
        'escalated' => (bool)$safety['escalate'],
        'response'  => $turn
    ]);
    exit;
}

// 5. POST /api/ai/create_voice_session (Short-lived scoped voice credential — never raw provider keys)
if ($action === 'create_voice_session') {
    $ephemeralToken = 'ephem_voice_' . bin2hex(random_bytes(16));
    echo json_encode([
        'success'            => true,
        'voice_architecture' => 'browser_speech_pipeline',
        'ephemeral_token'    => $ephemeralToken,
        'expires_in_seconds' => $aiConfig['limits']['voice_token_ttl_seconds'],
        'locale'             => 'en-NG',
        'camera_required'    => false
    ]);
    exit;
}

// 6. POST /api/ai/submit_assessment & POST /api/ai/end_session
if ($action === 'submit_assessment' || $action === 'end_session') {
    $topicId = trim((string)($input['topic_id'] ?? 'sss-math-quadratics'));
    $module  = CurriculumService::findModuleById($topicId) ?? CurriculumService::getCurriculumModules()[0];
    $score   = max(0, min(100, (int)($input['practice_score'] ?? 80)));
    $sessionId = (int)($input['session_id'] ?? 0);
    $summary = trim((string)($input['summary'] ?? "Completed AI-guided lesson on {$module['topic']} ({$module['class_name']} {$module['subject']}). Formative practice mastery: {$score}%."));

    $concept = min(100, max(45, $score));
    $solving = min(100, max(40, $score - 4));
    $apply   = min(100, max(40, $score - 2));
    $support = $score < 70 ? "Review worked whiteboard examples on {$module['subtopic']}" : "Ready for advanced exam application";

    $pStmt = $pdo->prepare("INSERT INTO ai_learning_progress (student_id, subject, class_name, topic_id, concept_understanding, problem_solving, knowledge_application, retention_score, practice_score, sessions_completed, support_area)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
        ON DUPLICATE KEY UPDATE
            concept_understanding = GREATEST(concept_understanding, VALUES(concept_understanding)),
            problem_solving = GREATEST(problem_solving, VALUES(problem_solving)),
            knowledge_application = GREATEST(knowledge_application, VALUES(knowledge_application)),
            retention_score = GREATEST(retention_score, VALUES(retention_score)),
            practice_score = GREATEST(practice_score, VALUES(practice_score)),
            sessions_completed = sessions_completed + 1,
            support_area = VALUES(support_area)");
    $pStmt->execute([$userId, $module['subject'], $module['class_name'], $module['id'], $concept, $solving, $apply, $score, $score, $support]);

    if ($sessionId > 0) {
        $up = $pdo->prepare("UPDATE ai_class_sessions SET status = 'completed', practice_score = ?, concise_summary = ?, ended_at = NOW() WHERE id = ? AND student_id = ?");
        $up->execute([$score, $summary, $sessionId, $userId]);
    }

    echo json_encode([
        'success' => true,
        'message' => 'Formative AI practice score & concise learning summary recorded (clearly separated from official school grades).',
        'progress_entry' => [
            'subject'               => $module['subject'],
            'class_name'            => $module['class_name'],
            'topic_id'              => $module['id'],
            'topic'                 => $module['topic'],
            'concept_understanding' => $concept,
            'problem_solving'       => $solving,
            'knowledge_application' => $apply,
            'practice_score'        => $score,
            'support_area'          => $support
        ]
    ]);
    exit;
}

// 7. GET /api/ai/progress
if ($action === 'progress') {
    $stmt = $pdo->prepare("SELECT * FROM ai_learning_progress WHERE student_id = ? ORDER BY updated_at DESC");
    $stmt->execute([$userId]);
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

    $sStmt = $pdo->prepare("SELECT id, tutor_id, class_name, subject, topic_id, status, practice_score, concise_summary, started_at, ended_at FROM ai_class_sessions WHERE student_id = ? ORDER BY id DESC LIMIT 15");
    $sStmt->execute([$userId]);
    $sessions = $sStmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'success'  => true,
        'progress' => $rows,
        'sessions' => $sessions
    ]);
    exit;
}

// 8. POST /api/supervision/escalations (Student manual request OR Staff/Admin resolution)
if ($action === 'escalate') {
    $tutorId = trim((string)($input['tutor_id'] ?? 'tutor-adaeze'));
    $subject = trim((string)($input['subject'] ?? 'General Studies'));
    $reason  = trim((string)($input['reason'] ?? 'Student requested human educator assistance during AI session.'));
    $sessionId = (int)($input['session_id'] ?? 0) ?: null;

    $stmt = $pdo->prepare("INSERT INTO ai_escalations (session_id, student_id, student_name, tutor_id, subject, trigger_type, severity, reason, status) VALUES (?, ?, ?, ?, ?, 'student_requested', 'medium', ?, 'open')");
    $stmt->execute([$sessionId, $userId, (string)($user['name'] ?? 'Student'), $tutorId, $subject, $reason]);

    echo json_encode([
        'success' => true,
        'message' => 'Human educator alerted! A qualified teacher on the Supervision Hub has received your request.'
    ]);
    exit;
}

// 9. GET /api/supervision/dashboard (Staff & Admin ONLY — Role-isolated!)
if ($action === 'supervision_dashboard') {
    if (!in_array($role, ['staff', 'admin'], true)) {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'Forbidden. Authorised Staff or Admin supervision role required.']);
        exit;
    }

    $esc = $pdo->query("SELECT * FROM ai_escalations ORDER BY FIELD(status, 'open', 'in_review', 'resolved'), id DESC LIMIT 50")->fetchAll(PDO::FETCH_ASSOC);
    $recentSessions = $pdo->query("SELECT s.*, u.name AS student_name FROM ai_class_sessions s LEFT JOIN users u ON u.id = s.student_id ORDER BY s.id DESC LIMIT 25")->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'success'         => true,
        'escalations'     => $esc,
        'recent_sessions' => $recentSessions,
        'curriculum'      => CurriculumService::getCurriculumModules()
    ]);
    exit;
}

// 10. POST /api/supervision/resolve (Staff & Admin ONLY)
if ($action === 'resolve_escalation') {
    if (!in_array($role, ['staff', 'admin'], true)) {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'Forbidden. Staff or Admin supervision role required.']);
        exit;
    }

    $escId = (int)($input['escalation_id'] ?? 0);
    $notes = trim((string)($input['resolution_notes'] ?? 'Reviewed and supported student per school safeguarding policy.'));
    $newStatus = in_array($input['status'] ?? 'resolved', ['in_review', 'resolved'], true) ? $input['status'] : 'resolved';

    $up = $pdo->prepare("UPDATE ai_escalations SET status = ?, reviewed_by = ?, reviewer_name = ?, resolution_notes = ?, resolved_at = IF(? = 'resolved', NOW(), NULL) WHERE id = ?");
    $up->execute([$newStatus, $userId, (string)($user['name'] ?? 'Educator'), $notes, $newStatus, $escId]);

    echo json_encode(['success' => true, 'message' => 'Escalation updated successfully.']);
    exit;
}

// 11. GET/POST /api/ai/admin_governance (Admin ONLY — Role-isolated!)
if ($action === 'admin_governance') {
    if ($role !== 'admin') {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'Forbidden. Administrator governance role required.']);
        exit;
    }

    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $mode      = ($input['operating_mode'] ?? 'testing_sandbox') === 'live_hybrid' ? 'live_hybrid' : 'testing_sandbox';
        $dailyMin  = max(10, min(240, (int)($input['daily_minutes_per_student'] ?? 60)));
        $dailySess = max(1, min(30, (int)($input['daily_sessions_per_student'] ?? 8)));
        $maxConc   = max(5, min(2000, (int)($input['max_concurrent_sessions'] ?? 100)));
        $timeout   = max(5, min(120, (int)($input['session_timeout_minutes'] ?? 30)));
        $retDays   = max(7, min(365, (int)($input['retention_days'] ?? 90)));

        $up = $pdo->prepare("INSERT INTO ai_governance_settings (id, operating_mode, daily_minutes_per_student, daily_sessions_per_student, max_concurrent_sessions, session_timeout_minutes, retention_days)
            VALUES (1, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
                operating_mode = VALUES(operating_mode),
                daily_minutes_per_student = VALUES(daily_minutes_per_student),
                daily_sessions_per_student = VALUES(daily_sessions_per_student),
                max_concurrent_sessions = VALUES(max_concurrent_sessions),
                session_timeout_minutes = VALUES(session_timeout_minutes),
                retention_days = VALUES(retention_days)");
        $up->execute([$mode, $dailyMin, $dailySess, $maxConc, $timeout, $retDays]);
    }

    $settings = $pdo->query("SELECT * FROM ai_governance_settings WHERE id = 1")->fetch(PDO::FETCH_ASSOC) ?: [];
    $usage = $pdo->query("SELECT COUNT(*) AS total_turns, COALESCE(SUM(prompt_tokens + completion_tokens), 0) AS total_tokens, COALESCE(SUM(voice_seconds), 0) AS total_voice_seconds, COALESCE(SUM(estimated_cost_usd), 0) AS total_cost_usd FROM ai_usage_logs")->fetch(PDO::FETCH_ASSOC);

    echo json_encode([
        'success'  => true,
        'settings' => $settings,
        'usage'    => $usage,
        'env_keys_configured' => [
            'openai'     => !empty($aiConfig['openai_api_key']),
            'gemini'     => !empty($aiConfig['gemini_api_key']),
            'elevenlabs' => !empty($aiConfig['elevenlabs_api_key']),
            'heygen'     => !empty($aiConfig['heygen_api_key'])
        ]
    ]);
    exit;
}

http_response_code(400);
echo json_encode(['success' => false, 'message' => 'Unknown AI School endpoint action.']);

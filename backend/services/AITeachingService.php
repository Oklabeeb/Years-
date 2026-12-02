<?php
/**
 * Nigerian AI School System — Central AI Teaching Engine
 * Implements Blueprint Section 5, 6, 7 & 8:
 * Single governed teaching engine parameterized by tutor persona, education level,
 * NERDC curriculum module (RAG chunks + citations), and safeguarding policy.
 */

require_once __DIR__ . '/CurriculumService.php';
require_once __DIR__ . '/SafetyService.php';

class AITeachingService {
    public static function generateTutorTurn(
        array $tutor,
        array $module,
        string $studentName,
        string $studentMessage,
        string $intent = 'chat',
        int $stepIndex = 0
    ): array {
        $firstName = explode(' ', trim($studentName ?: 'Scholar'))[0];
        $steps = $module['whiteboard_steps'] ?? [];
        $chunks = $module['chunks'] ?? [];
        $objectives = $module['learning_objectives'] ?? [];
        $questions = $module['practice_questions'] ?? [];
        $citation = [
            'source'  => $module['source_reference'] ?? 'NERDC Curriculum Framework',
            'version' => $module['curriculum_version'] ?? 'v2026.1',
            'topic'   => $module['topic'] ?? ''
        ];

        $lower = strtolower(trim($studentMessage));

        // 1. Check live LLM provider if configured and not in testing_sandbox
        $config = require __DIR__ . '/../config/ai_config.php';
        if (($config['operating_mode'] ?? 'testing_sandbox') === 'live_hybrid' && !empty($config['openai_api_key'])) {
            $liveReply = self::callOpenAiIfConfigured($config, $tutor, $module, $firstName, $studentMessage);
            if ($liveReply) {
                $wb = $steps[min(count($steps) - 1, max(0, $stepIndex))] ?? ($steps[0] ?? null);
                return [
                    'reply'       => $liveReply,
                    'whiteboard'  => $wb,
                    'citations'   => [$citation],
                    'phase'       => 'Guided Explanation',
                    'provider'    => 'openai_live'
                ];
            }
        }

        // 2. Rich Pedagogical Testing Base Engine (Grounded in NERDC Module)
        if ($intent === 'simpler' || str_contains($lower, 'simpler') || str_contains($lower, 'dont understand') || str_contains($lower, "don't understand") || str_contains($lower, 'confused') || str_contains($lower, 'explain again')) {
            $wb = $steps[0] ?? ['title' => $module['topic'], 'equation' => $module['subtopic'], 'note' => $chunks[0] ?? ''];
            $analogy = $chunks[count($chunks) - 1] ?? ($chunks[0] ?? '');
            return [
                'reply'      => "No problem at all, {$firstName}—let's slow down and picture it simply! 🌟\n\n{$analogy}\n\nLook at **{$wb['title']}** on our whiteboard: `{$wb['equation']}`. In your own words, what part of this step feels clearest so far?",
                'whiteboard' => $wb,
                'citations'  => [$citation],
                'phase'      => 'Simplified Everyday Analogy',
                'provider'   => 'testing_sandbox'
            ];
        }

        if ($intent === 'whiteboard' || str_contains($lower, 'whiteboard') || str_contains($lower, 'step') || str_contains($lower, 'formula') || str_contains($lower, 'work it out') || str_contains($lower, 'example')) {
            $idx = min(max(0, $stepIndex), max(0, count($steps) - 1));
            $wb = $steps[$idx] ?? ['title' => $module['topic'], 'equation' => '', 'note' => ''];
            return [
                'reply'      => "Watch the interactive whiteboard, {$firstName}! I have written out **{$wb['title']}**:\n\n• **Key Expression:** `{$wb['equation']}`\n• **Why this works:** {$wb['note']}\n\nWould you like me to move to the next whiteboard step or give you a quick practice question to test yourself?",
                'whiteboard' => $wb,
                'citations'  => [$citation],
                'phase'      => 'Whiteboard Worked Example',
                'provider'   => 'testing_sandbox'
            ];
        }

        if ($intent === 'check' || str_contains($lower, 'quiz') || str_contains($lower, 'test me') || str_contains($lower, 'question') || str_contains($lower, 'practice')) {
            $q = $questions[0] ?? null;
            if ($q) {
                $opts = implode('  |  ', array_map(fn($o, $i) => chr(65 + $i) . ') ' . $o, $q['options'], array_keys($q['options'])));
                return [
                    'reply'      => "Great spirit, {$firstName}! Let's check your understanding right now:\n\n**Question:** {$q['question']}\n{$opts}\n\nReply with **A, B, C, or D** (or open the **Practice & Assessment** tab to complete the full scored check)!",
                    'whiteboard' => ['title' => 'Quick Understanding Check', 'equation' => $q['question'], 'note' => 'Think back to our NERDC objective before choosing A, B, C, or D.'],
                    'citations'  => [$citation],
                    'phase'      => 'Checking Understanding',
                    'provider'   => 'testing_sandbox'
                ];
            }
        }

        // Check if student is answering the quick check (A/B/C/D)
        if (!empty($questions[0]) && preg_match('/^\s*([a-dA-D])\b/', $studentMessage, $m)) {
            $q = $questions[0];
            $chosenIdx = ord(strtoupper($m[1])) - 65;
            $correctLetter = chr(65 + (int)$q['answer']);
            $isRight = ($chosenIdx === (int)$q['answer']);
            $verdict = $isRight
                ? "Spot on, {$firstName}! 🎉 **{$correctLetter}** is completely correct!"
                : "Good try, {$firstName}! You picked **" . strtoupper($m[1]) . "**, whereas the accurate answer is **{$correctLetter}**. Let's see why:";
            return [
                'reply'      => "{$verdict}\n\n**Worked Explanation:** {$q['explanation']}\n\nReady to try the full Practice Area or explore another angle of *{$module['topic']}*?",
                'whiteboard' => ['title' => "Solution Check ({$correctLetter})", 'equation' => $q['options'][$q['answer']] ?? $correctLetter, 'note' => $q['explanation']],
                'citations'  => [$citation],
                'phase'      => 'Feedback & Reinforcement',
                'provider'   => 'testing_sandbox'
            ];
        }

        // Contextual conversational response grounded in curriculum chunks
        $chunkIdx = $stepIndex % max(1, count($chunks));
        $wbIdx    = $stepIndex % max(1, count($steps));
        $coreChunk = $chunks[$chunkIdx] ?? ($objectives[0] ?? '');
        $wb = $steps[$wbIdx] ?? null;

        return [
            'reply'      => "That's a thoughtful point on **{$module['topic']}**, {$firstName}.\n\nBased on our approved **{$module['class_name']} {$module['subject']}** curriculum:\n{$coreChunk}\n\n" . ($wb ? "I've updated the whiteboard to **{$wb['title']}** (`{$wb['equation']}`). Does that connect clearly, or should we try a simpler real-life Nigerian example?" : "How does that feel so far—would you like an example or a quick check question?"),
            'whiteboard' => $wb,
            'citations'  => [$citation],
            'phase'      => 'Interactive Concept Coaching',
            'provider'   => 'testing_sandbox'
        ];
    }

    private static function callOpenAiIfConfigured(array $config, array $tutor, array $module, string $studentName, string $studentMessage): ?string {
        if (!function_exists('curl_init') || empty($config['openai_api_key'])) {
            return null;
        }
        $systemPrompt = "You are {$tutor['name']}, an clearly identified AI Digital Educator in a Nigerian school teaching {$module['class_name']} {$module['subject']} ({$module['topic']}). "
            . "Never claim to be a human teacher. Keep explanations warm, age-appropriate, grounded in NERDC objectives: "
            . implode('; ', $module['learning_objectives'] ?? []) . ". Curriculum context: " . implode(' ', $module['chunks'] ?? []);

        $payload = json_encode([
            'model' => $config['openai_model'] ?? 'gpt-4o-mini',
            'messages' => [
                ['role' => 'system', 'content' => $systemPrompt],
                ['role' => 'user', 'content' => "Student ({$studentName}): {$studentMessage}"]
            ],
            'max_tokens' => 320,
            'temperature' => 0.5
        ]);

        $ch = curl_init('https://api.openai.com/v1/chat/completions');
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_POST           => true,
            CURLOPT_HTTPHEADER     => [
                'Content-Type: application/json',
                'Authorization: Bearer ' . $config['openai_api_key']
            ],
            CURLOPT_POSTFIELDS     => $payload,
            CURLOPT_TIMEOUT        => 12
        ]);
        $raw = curl_exec($ch);
        $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        if ($code === 200 && $raw) {
            $decoded = json_decode($raw, true);
            return $decoded['choices'][0]['message']['content'] ?? null;
        }
        return null;
    }
}

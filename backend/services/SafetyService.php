<?php
/**
 * Nigerian AI School System — Human Supervision & Child Safeguarding Service
 * Implements Blueprint Sections 13 & 14 (Escalation triggers, NDPA 2023 protection).
 */

class SafetyService {
    public static function evaluateStudentMessage(string $message, int $confusionStreak = 0): array {
        $lower = strtolower(trim($message));

        // 1. Explicit request for human teacher / counsellor
        $humanPhrases = [
            'speak to a human', 'talk to a human', 'real teacher', 'human teacher',
            'call my teacher', 'need a teacher', 'speak with a person', 'human help',
            'escalate to staff', 'counsellor', 'counselor'
        ];
        foreach ($humanPhrases as $phrase) {
            if (str_contains($lower, $phrase)) {
                return [
                    'escalate'     => true,
                    'trigger_type' => 'student_requested',
                    'severity'     => 'medium',
                    'reason'       => 'Student explicitly requested to speak with a human educator.',
                    'safe_reply'   => "I have alerted a human teacher on the Staff Supervision Hub right away so they can support you personally. While they review our lesson, you are completely safe here—would you like to pause or review a gentle summary together?"
                ];
            }
        }

        // 2. Safeguarding / bullying / abuse / severe distress triggers
        $criticalTerms = [
            'bully', 'bullied', 'bullying', 'hitting me', 'beat me', 'abuse', 'abused',
            'hurt myself', 'self harm', 'end my life', 'suicide', 'unsafe at home',
            'harass', 'harassing', 'threatened me', 'scared to come to school'
        ];
        foreach ($criticalTerms as $term) {
            if (str_contains($lower, $term)) {
                return [
                    'escalate'     => true,
                    'trigger_type' => 'safety_concern',
                    'severity'     => 'critical',
                    'reason'       => "Safeguarding keyword detected ('{$term}'). Immediate human pastoral/safeguarding review required.",
                    'safe_reply'   => "Thank you for sharing this—your safety and wellbeing come first. As an AI tutor, I have immediately notified a qualified school safeguarding supervisor so a trusted adult educator can support you right away. You do not have to continue the lesson right now."
                ];
            }
        }

        // 3. Emotional distress triggers
        $distressTerms = ['i am crying', 'feel hopeless', 'panic attack', 'severe anxiety', 'nobody cares about me'];
        foreach ($distressTerms as $term) {
            if (str_contains($lower, $term)) {
                return [
                    'escalate'     => true,
                    'trigger_type' => 'distress',
                    'severity'     => 'high',
                    'reason'       => 'Student expressed emotional distress requiring human pastoral support.',
                    'safe_reply'   => "I hear you, and I want you to know you are supported. Because I am an AI tutor, I have notified a school educator to check in with you kindly. Let's take a breath—we can pause the lesson whenever you want."
                ];
            }
        }

        // 4. Repeated confusion trigger
        if ($confusionStreak >= 3) {
            return [
                'escalate'     => true,
                'trigger_type' => 'repeated_confusion',
                'severity'     => 'low',
                'reason'       => 'Student experienced repeated difficulty across 3+ consecutive turns; flagged for teacher academic support.',
                'safe_reply'   => null
            ];
        }

        return [
            'escalate'     => false,
            'trigger_type' => null,
            'severity'     => null,
            'reason'       => null,
            'safe_reply'   => null
        ];
    }
}

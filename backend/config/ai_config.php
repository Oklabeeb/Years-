<?php
/**
 * Nigerian AI School System — Secure Server-Side AI Configuration
 *
 * SECURITY RULE (Blueprint Section 7 & 14):
 * Never expose permanent AI, voice, or avatar provider API keys to browser JavaScript.
 * All provider secrets are read strictly from server-side environment variables.
 */

if (!defined('AI_SCHOOL_CONFIG_LOADED')) {
    define('AI_SCHOOL_CONFIG_LOADED', true);
}

return [
    'system_motto'       => 'Intelligent Learning. Nigerian Identity. Education Without Limits.',
    'ai_disclosure'      => 'Verified AI Digital Educator — Human-Supervised Learning (NDPA 2023 Compliant)',
    'operating_mode'     => getenv('AI_OPERATING_MODE') ?: 'testing_sandbox', // 'testing_sandbox' | 'live_hybrid'
    'llm_provider'       => getenv('AI_LLM_PROVIDER') ?: 'sandbox_nerdc_engine', // 'openai' | 'gemini' | 'sandbox_nerdc_engine'
    'openai_api_key'     => getenv('OPENAI_API_KEY') ?: '',
    'openai_model'       => getenv('OPENAI_MODEL') ?: 'gpt-4o-mini',
    'gemini_api_key'     => getenv('GEMINI_API_KEY') ?: '',
    'gemini_model'       => getenv('GEMINI_MODEL') ?: 'gemini-2.5-flash',
    'elevenlabs_api_key' => getenv('ELEVENLABS_API_KEY') ?: '',
    'heygen_api_key'     => getenv('HEYGEN_API_KEY') ?: '',
    'limits' => [
        'daily_minutes_per_student'  => (int)(getenv('AI_DAILY_MINUTES_LIMIT') ?: 60),
        'daily_sessions_per_student' => (int)(getenv('AI_DAILY_SESSIONS_LIMIT') ?: 8),
        'max_concurrent_sessions'    => (int)(getenv('AI_MAX_CONCURRENCY') ?: 100),
        'session_timeout_minutes'    => (int)(getenv('AI_SESSION_TIMEOUT_MIN') ?: 30),
        'voice_token_ttl_seconds'    => 300,
    ],
    'safeguarding' => [
        'camera_required'            => false,
        'recording_default_off'      => true,
        'retention_days'             => 90,
        'ndpa_2023_notice'           => 'Learning sessions use AI instruction with human educator oversight. Camera access is never required.',
    ],
];

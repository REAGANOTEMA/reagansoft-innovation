<?php
/**
 * REAGANSOFT INNOVATION - AI ROBOT ASSISTANT API
 * Backend endpoint for AI chat functionality
 */

declare(strict_types=1);

function handle_ai(string $method, array $seg): bool
{
    $resource = (string)($seg[1] ?? $seg[0] ?? '');

    if ($resource === 'chat' && $method === 'POST') {
        api_ai_chat();
        return true;
    }

    if ($resource === 'health' && $method === 'GET') {
        api_ai_health();
        return true;
    }

    if ($resource === 'conversations' && $method === 'GET') {
        api_ai_conversations();
        return true;
    }

    if ($resource === 'conversations' && $method === 'DELETE') {
        api_ai_delete_conversations();
        return true;
    }
    
    return false;
}

/**
 * AI Chat Endpoint
 * Handles conversational AI requests from the frontend
 */
function api_ai_chat(): never
{
    api_method('POST');
    api_require_csrf();

    $data = api_body();
    $message = trim((string)api_scalar($data, 'message', ''));
    $conversation = api_scalar($data, 'conversation', []);
    if (!is_array($conversation)) {
        $conversation = [];
    }
    $sessionId = api_scalar($data, 'session_id', null);

    if ($message === '') {
        throw new ApiException('Message cannot be empty.', 422, ['message' => 'Message cannot be empty']);
    }

    $message = strip_tags($message);
    if (mb_strlen($message) > 2000) {
        $message = mb_substr($message, 0, 2000);
    }

    $user = api_user();
    $userId = $user ? (int)$user['id'] : null;
    $userRole = $user ? (string)$user['role'] : 'guest';

    $context = build_ai_context($userId, $userRole, $conversation, $message);

    try {
        $aiResponse = get_ai_response($message, $context);
    } catch (ApiException $e) {
        throw $e;
    } catch (Throwable $e) {
        log_error('AI chat error: ' . $e->getMessage());
        throw new ApiException('Nova could not respond right now. Please try again shortly.', 503);
    }
    $formattedResponse = format_ai_response($aiResponse, $message);

    if ($userId !== null) {
        log_ai_conversation($userId, $message, $formattedResponse);
    }

    $conversationId = is_string($sessionId) && $sessionId !== '' ? $sessionId : generate_ai_conversation_id($userId);

    api_ok([
        'message' => $formattedResponse,
        'userMessage' => $message,
        'conversationId' => $conversationId,
        'timestamp' => date('c')
    ]);
}

/**
 * AI Health Check Endpoint
 */
function api_ai_health(): never
{
    $apiKey = trim((string)(rsi_env('RSI_OPENAI_API_KEY') ?? '') ?: (string)(rsi_env('OPENAI_API_KEY') ?? ''));
    $providerRaw = trim((string)(rsi_env('RSI_AI_PROVIDER') ?? rsi_env('AI_PROVIDER') ?? ''));
    $provider = $providerRaw !== '' ? strtolower($providerRaw) : 'openai';
    $configured = $provider === 'openai' && $apiKey !== '';

    api_ok([
        'status' => $configured ? 'configured' : 'unconfigured',
        'configured' => $configured,
        'provider' => $provider,
        'service' => 'AI Chat API',
        'version' => '1.0',
        'timestamp' => date('c')
    ]);
}

/**
 * Get Conversation History Endpoint
 */
function api_ai_conversations(): never
{
    $user = api_user();
    
    if (!$user) {
        api_error('Authentication required', 401);
    }
    
    try {
        $pdo = db();
        $st = $pdo->prepare(
            "SELECT id, user_message, ai_response, created_at FROM ai_conversations WHERE user_id = ? ORDER BY created_at DESC LIMIT 50"
        );
        $st->execute([(int)$user['id']]);
        $conversations = $st->fetchAll();

        api_ok(['conversations' => $conversations]);
    } catch (Throwable $e) {
        api_error('Failed to retrieve conversations', 500);
    }
}

/**
 * Delete Conversation History Endpoint
 */
function api_ai_delete_conversations(): never
{
    api_require_csrf();
    $user = api_user();
    
    if (!$user) {
        api_error('Authentication required', 401);
    }
    
    try {
        $pdo = db();
        $pdo->prepare("DELETE FROM ai_conversations WHERE user_id = ?")->execute([(int)$user['id']]);
        
        api_ok(['message' => 'Conversation history cleared']);
    } catch (Throwable $e) {
        api_error('Failed to clear conversations', 500);
    }
}

/**
 * Build AI context from conversation history and user info
 */
function build_ai_context(?int $userId, string $userRole, array $conversation, string $currentMessage): array
{
    $context = [];
    
    // Add system instructions
    $context[] = [
        'role' => 'system',
        'content' => get_ai_system_instructions($userRole)
    ];
    
    // Add conversation history (last 10 exchanges)
    $history = array_slice($conversation, -10);
    foreach ($history as $exchange) {
        if (isset($exchange['role']) && isset($exchange['content'])) {
            $context[] = [
                'role' => $exchange['role'],
                'content' => $exchange['content']
            ];
        } elseif (isset($exchange['role'], $exchange['message'])) {
            $context[] = [
                'role' => $exchange['role'],
                'content' => $exchange['message']
            ];
        }
    }
    
    // Add current user message
    $context[] = [
        'role' => 'user',
        'content' => $currentMessage
    ];
    
    return $context;
}

/**
 * Get AI system instructions based on user role
 */
function get_ai_system_instructions(string $userRole): string
{
    $instructions = [
        "You are the AI Assistant for Reagansoft Innovation Limited, a premium software development company based in Jinja, Uganda.",
        "Founded by Reagan Otema (BSc Software Development, BYU - Idaho).",
        "Your purpose is to help visitors, clients, and users with information about our services, company, and software development.",
    ];
    
    // Role-specific instructions
    if ($userRole === 'client') {
        $instructions[] = "The user is a client with an active account.";
        $instructions[] = "You can provide information about their projects, but do NOT disclose private project details without proper authentication.";
    } elseif ($userRole === 'admin' || $userRole === 'staff') {
        $instructions[] = "The user is a staff member.";
    } else {
        $instructions[] = "The user is a visitor (not logged in).";
    }
    
    // General behavior
    $instructions[] = "Always be professional, helpful, and accurate.";
    $instructions[] = "If you don't know the answer, say so rather than making it up.";
    $instructions[] = "Do NOT invent facts, statistics, clients, awards, or certifications.";
    $instructions[] = "Do NOT provide fake contact information or make up service details.";
    $instructions[] = "When asked about services, describe what Reagansoft Innovation actually offers.";
    $instructions[] = "When asked about pricing, refer to the published price ranges or direct to the pricing page.";
    $instructions[] = "Encourage users to visit /services, /contact, /pricing, or /process for more information. Never send them to .php marketing URLs.";
    $instructions[] = "Use proper grammar and professional language.";
    $instructions[] = "Keep responses concise and to the point (3-5 sentences maximum). Suitable for voice playback: avoid markdown symbols and emojis.";
    
    // Company information
    $instructions[] = "Reagansoft Innovation Limited is based in Jinja, Uganda.";
    $instructions[] = "Company tagline: Innovating today for a smarter tomorrow.";
    $instructions[] = "Services include: Custom Software Systems, Website Design & Development, Mobile App Development, School Management Systems, Hotel Management Systems, Business ERP & Automation, Church Management Platforms, AI Software & Automation, Cybersecurity Solutions, Lost Phone Tracking Solutions, Developer Training & Education.";
    $instructions[] = "Contact: Phone +256 772 514889, Jinja, Uganda.";
    
    return implode(' ', $instructions);
}

/**
 * Get a real AI response. Never returns fabricated fallback text: if the
 * provider is unconfigured or fails, an ApiException is thrown.
 */
function get_ai_response(string $message, array $context): string
{
    return rsi_openai_chat($context);
}

/**
 * Format AI response for consistent output
 */
function format_ai_response(string $response, string $userMessage): string
{
    $response = trim($response);
    
    if (!preg_match('/[.!?]$/', $response)) {
        $response .= '.';
    }
    
    $response = ucfirst($response);
    
    return $response;
}

/**
 * Log AI conversation for authenticated users
 */
function log_ai_conversation(int $userId, string $userMessage, string $aiResponse): void
{
    try {
        $pdo = db();
        $pdo->prepare(
            "INSERT INTO ai_conversations (user_id, user_message, ai_response, created_at) VALUES (?, ?, ?, NOW())"
        )->execute([$userId, $userMessage, $aiResponse]);
    } catch (Throwable $e) {
        error_log('AI Conversation logging error: ' . $e->getMessage());
    }
}

/**
 * Generate conversation ID
 */
function generate_ai_conversation_id(?int $userId): string
{
    if ($userId) {
        return 'conv_' . $userId . '_' . time();
    }
    return 'conv_guest_' . substr(md5($_SERVER['REMOTE_ADDR'] ?? ''), 0, 8) . '_' . time();
}

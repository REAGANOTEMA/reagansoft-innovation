<?php
/**
 * REAGANSOFT INNOVATION - AI ROBOT ASSISTANT API
 * Backend endpoint for AI chat functionality
 */

declare(strict_types=1);

function handle_ai(string $method, array $seg): bool
{
    $resource = $seg[0] ?? '';
    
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
    
    $data = api_body();
    $message = trim(api_scalar($data, 'message', ''));
    $conversation = api_scalar($data, 'conversation', []);
    $sessionId = api_scalar($data, 'session_id', null);
    
    // Validate input
    if (empty($message)) {
        api_error('Message is required', 400, ['message' => 'Message cannot be empty']);
    }
    
    // Sanitize message
    $message = htmlspecialchars_decode(strip_tags($message));
    if (strlen($message) > 2000) {
        $message = substr($message, 0, 2000);
    }
    
    // Get user if authenticated
    $user = api_user();
    $userId = $user ? (int)$user['id'] : null;
    $userRole = $user ? $user['role'] : 'guest';
    
    // Build context
    $context = build_ai_context($userId, $userRole, $conversation, $message);
    
    // Get AI response
    try {
        $aiResponse = get_ai_response($message, $context);
        $formattedResponse = format_ai_response($aiResponse, $message);
        
        // Log conversation (for authenticated users)
        if ($userId) {
            log_ai_conversation($userId, $message, $formattedResponse);
        }
        
        $conversationId = $sessionId ?: generate_ai_conversation_id($userId);
        
        api_ok([
            'message' => $formattedResponse,
            'userMessage' => $message,
            'conversationId' => $conversationId,
            'timestamp' => date('c')
        ]);
        
    } catch (Throwable $e) {
        error_log('AI Chat Error: ' . $e->getMessage());
        api_ok([
            'message' => 'I apologize, but I encountered an error processing your request. Please try again or contact support.',
            'userMessage' => $message,
            'error' => 'AI service temporarily unavailable'
        ]);
    }
}

/**
 * AI Health Check Endpoint
 */
function api_ai_health(): never
{
    api_ok([
        'status' => 'operational',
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
        $conversations = $pdo->query(
            "SELECT id, user_message, ai_response, created_at FROM ai_conversations WHERE user_id = ? ORDER BY created_at DESC LIMIT 50",
            [(int)$user['id']]
        )->fetchAll();
        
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
    $instructions[] = "Encourage users to visit services.php, contact.php, or checkout.php for more information.";
    $instructions[] = "Use proper grammar and professional language.";
    $instructions[] = "Keep responses concise and to the point (3-5 sentences maximum).";
    $instructions[] = "You can use emojis sparingly for a friendly tone, but keep it professional.";
    
    // Company information
    $instructions[] = "Reagansoft Innovation Limited is based in Jinja, Uganda.";
    $instructions[] = "Company tagline: Innovating today for a smarter tomorrow.";
    $instructions[] = "Services include: Custom Software Systems, Website Design & Development, Mobile App Development, School Management Systems, Hotel Management Systems, Business ERP & Automation, Church Management Platforms, AI Software & Automation, Cybersecurity Solutions, Lost Phone Tracking Solutions, Developer Training & Education.";
    $instructions[] = "Contact: Phone +256 772 514889, Jinja, Uganda.";
    
    return implode(' ', $instructions);
}

/**
 * Get AI response using available integration
 * Falls back to predefined responses if AI service is unavailable
 */
function get_ai_response(string $message, array $context): string
{
    // Try to use existing AI integration if available
    if (function_exists('rsi_ai_chat')) {
        try {
            return rsi_ai_chat($message, $context);
        } catch (Throwable $e) {
            // Fall through to predefined responses
        }
    }
    
    // Check for AI service configuration
    if (defined('AI_API_ENABLED') && AI_API_ENABLED && function_exists('call_external_ai')) {
        try {
            return call_external_ai($message, $context);
        } catch (Throwable $e) {
            // Fall through to predefined responses
        }
    }
    
    // Fallback: Generate response based on message content
    return generate_ai_fallback_response($message, $context);
}

/**
 * Generate fallback response based on message content
 */
function generate_ai_fallback_response(string $message, array $context): string
{
    $message = strtolower($message);
    
    // Greetings
    if (preg_match('/(hi|hello|hey|good morning|good afternoon|good evening)/', $message)) {
        return "Hello! I'm the Reagansoft AI Assistant. How can I help you with your software development needs today?";
    }
    
    // About company
    if (preg_match('/(about|who are you|what is reagansoft|tell me about)/', $message)) {
        return "Reagansoft Innovation Limited is a professional software development company based in Jinja, Uganda. Founded by Reagan Otema (BSc Software Development, BYU - Idaho), we build custom software, websites, mobile apps, and management systems for businesses across Uganda and beyond. Our mission is to turn ideas and everyday business processes into practical digital products.";
    }
    
    // Services
    if (preg_match('/(service|what do you offer|what can you do)/', $message)) {
        return "We offer comprehensive software services including Custom Software Systems, Website Design & Development, Mobile App Development, School & Hotel Management Systems, Business ERP & Automation, Church Management Platforms, AI Software & Automation, Cybersecurity Solutions, Lost Phone Tracking, and Developer Training. Visit our services page at services.php for detailed information.";
    }
    
    // Pricing
    if (preg_match('/(price|pricing|cost|how much|quote)/', $message)) {
        return "Our pricing is transparent and project-based. Professional websites start from 750,000 UGX, business systems from 2,500,000 UGX, and mobile apps from 3,000,000 UGX. All projects begin with a 75% deposit that's credited against your final quotation. For a precise quote, visit our checkout page at checkout.php or contact us.";
    }
    
    // Contact
    if (preg_match('/(contact|reach|call|email|phone|address)/', $message)) {
        return "You can reach us by phone at +256 772 514889, by email through our contact page at contact.php, or via WhatsApp. We're based in Jinja, Uganda. For project inquiries, the best way is to create an account and start a project through our secure client portal at checkout.php.";
    }
    
    // Process
    if (preg_match('/(process|how it works|how do I start|steps)/', $message)) {
        return "Our process is simple: 1) Create an account at register.php, 2) Choose your program and pay the deposit at checkout.php, 3) We review and send a quotation, 4) You track delivery through your dashboard. You're informed at every step. Visit our process page at process.php for more details.";
    }
    
    // Portfolio/Work
    if (preg_match('/(portfolio|work|projects|clients|experience)/', $message)) {
        return "We've delivered 100+ projects across Uganda for schools, hotels, businesses, NGOs, and organizations. While we don't publicly showcase specific client work for privacy reasons, you can learn more about our experience and approach on our about page at about.php and portfolio page at portfolio.php.";
    }
    
    // Technology stack
    if (preg_match('/(technology|tech|language|stack|tools|framework)/', $message)) {
        return "We work with proven technologies: TypeScript, React, PHP 8, MySQL, and Flutter for development. We use reliable, maintainable stacks that are easy to hire for and simple to maintain long after handover. Our infrastructure runs on Linux with Apache, Docker, and Git for version control.";
    }
    
    // AI and automation
    if (preg_match('/(ai|artificial intelligence|automation|robot|machine learning)/', $message)) {
        return "Yes, we offer AI Software and Automation services! We can build AI-powered chatbots like me, implement automated document processing, create predictive analytics solutions, and develop machine learning models for your business. Our AI solutions are designed to automate repetitive tasks and provide valuable insights from your data.";
    }
    
    // School management
    if (preg_match('/(school|education|nursery|university|student|college)/', $message)) {
        return "We have extensive experience building School Management Systems for educational institutions. Our systems handle student admission, class management, attendance tracking, grades and transcripts, fees and billing automation, parent portals, and more. We've worked with schools and nursing schools across Uganda to digitize their operations.";
    }
    
    // Hotel management
    if (preg_match('/(hotel|lodge|resort|hospitality|booking|room)/', $message)) {
        return "Our Hotel Management Systems provide complete property management solutions. Features include room inventory and availability management, online booking engine, check-in/check-out management, housekeeping management, restaurant POS integration, guest communication, billing, and channel manager integration. We've built systems for hotels and lodges across Uganda.";
    }
    
    // Thank you
    if (preg_match('/(thank|thanks|appreciate|great|awesome)/', $message)) {
        return "You're welcome! I'm here to help with any questions about Reagansoft Innovation, our services, or software development. Feel free to ask anything else!";
    }
    
    // Default response
    return "Thank you for your question! I'm the AI Assistant for Reagansoft Innovation Limited. I'm here to help you learn more about our services, company, and software development capabilities. If you have a specific question about a service, pricing, or how to get started, please ask and I'll provide the information you need.";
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

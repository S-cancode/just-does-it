import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { corsHeaders, handleCors } from '../_shared/cors.ts';
import { createSupabaseClient } from '../_shared/supabase.ts';

type SectionType = 'checklist' | 'steps' | 'call_script' | 'email_template';

interface AiHelpRequest {
  taskId: string;
  sectionType: SectionType;
}

const SECTION_PROMPTS: Record<SectionType, string> = {
  checklist: `Create a practical checklist to help complete this task. Return a JSON object with a "items" array containing 5-8 actionable checkbox items. Each item should be a string. Example: {"items": ["Research topic thoroughly", "Create outline", "Write first draft"]}`,

  steps: `Break down this task into clear, sequential steps. Return a JSON object with a "steps" array containing 4-7 numbered steps. Each step should have "number", "title", and "description" fields. Example: {"steps": [{"number": 1, "title": "Research", "description": "Gather all necessary information"}]}`,

  call_script: `Create a helpful phone call script for this task. Return a JSON object with "opening", "main_points" (array of strings), "responses" (object with common questions as keys and suggested responses as values), and "closing". Keep it natural and conversational.`,

  email_template: `Create a professional email template for this task. Return a JSON object with "subject", "greeting", "body" (array of paragraphs), and "closing". Make it clear, professional, and adaptable.`,
};

serve(async (req: Request) => {
  // Handle CORS preflight
  const corsResponse = handleCors(req);
  if (corsResponse) return corsResponse;

  if (req.method !== 'POST') {
    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  try {
    const supabase = createSupabaseClient(req);

    // Get authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const body: AiHelpRequest = await req.json();

    if (!body.taskId || !body.sectionType) {
      return new Response(
        JSON.stringify({ error: 'taskId and sectionType are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const validSectionTypes: SectionType[] = ['checklist', 'steps', 'call_script', 'email_template'];
    if (!validSectionTypes.includes(body.sectionType)) {
      return new Response(
        JSON.stringify({ error: 'Invalid sectionType' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get the task (RLS ensures user owns it)
    const { data: task, error: taskError } = await supabase
      .from('tasks')
      .select('*')
      .eq('id', body.taskId)
      .single();

    if (taskError || !task) {
      return new Response(
        JSON.stringify({ error: 'Task not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check cache first
    const { data: cached } = await supabase
      .from('ai_help_cache')
      .select('content')
      .eq('task_id', body.taskId)
      .eq('section_type', body.sectionType)
      .single();

    if (cached) {
      return new Response(
        JSON.stringify({ content: cached.content, cached: true }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Generate with OpenAI
    const openaiApiKey = Deno.env.get('OPENAI_API_KEY');
    if (!openaiApiKey) {
      return new Response(
        JSON.stringify({ error: 'OpenAI API key not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const taskContext = `Task: ${task.title}${task.notes ? `\nNotes: ${task.notes}` : ''}${task.due_date ? `\nDue: ${task.due_date}${task.due_time ? ` at ${task.due_time}` : ''}` : ''}`;

    const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are a helpful assistant that generates practical content to help users complete their tasks. Always respond with valid JSON only, no markdown or explanation.',
          },
          {
            role: 'user',
            content: `${taskContext}\n\n${SECTION_PROMPTS[body.sectionType]}`,
          },
        ],
        temperature: 0.7,
        max_tokens: 1000,
      }),
    });

    if (!openaiResponse.ok) {
      const errorText = await openaiResponse.text();
      console.error('OpenAI error:', errorText);
      return new Response(
        JSON.stringify({ error: 'Failed to generate content' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const openaiData = await openaiResponse.json();
    const generatedText = openaiData.choices[0]?.message?.content;
    const tokensUsed = openaiData.usage?.total_tokens || 0;

    if (!generatedText) {
      return new Response(
        JSON.stringify({ error: 'No content generated' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Parse the JSON response
    let content;
    try {
      content = JSON.parse(generatedText);
    } catch {
      // If parsing fails, wrap the text
      content = { text: generatedText };
    }

    // Cache the result
    await supabase
      .from('ai_help_cache')
      .insert({
        task_id: body.taskId,
        section_type: body.sectionType,
        content,
      });

    // Track usage
    await supabase
      .from('ai_usage')
      .insert({
        user_id: user.id,
        tokens_used: tokensUsed,
      });

    return new Response(
      JSON.stringify({ content, cached: false }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

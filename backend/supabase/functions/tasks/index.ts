import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { corsHeaders, handleCors } from '../_shared/cors.ts';
import { createSupabaseClient } from '../_shared/supabase.ts';

interface TaskInput {
  title: string;
  notes?: string;
  due_date: string;
  due_time?: string;
  status?: 'pending' | 'done';
}

serve(async (req: Request) => {
  // Handle CORS preflight
  const corsResponse = handleCors(req);
  if (corsResponse) return corsResponse;

  try {
    const supabase = createSupabaseClient(req);
    const url = new URL(req.url);
    const pathParts = url.pathname.split('/').filter(Boolean);
    const taskId = pathParts[pathParts.length - 1] !== 'tasks' ? pathParts[pathParts.length - 1] : null;

    // Get authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    switch (req.method) {
      case 'GET':
        return await handleGet(supabase, url, user.id);
      case 'POST':
        return await handlePost(supabase, req, user.id);
      case 'PUT':
        return await handlePut(supabase, req, taskId, user.id);
      case 'DELETE':
        return await handleDelete(supabase, taskId, user.id);
      default:
        return new Response(
          JSON.stringify({ error: 'Method not allowed' }),
          { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
    }
  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

// GET /tasks?from=YYYY-MM-DD&to=YYYY-MM-DD
async function handleGet(supabase: any, url: URL, userId: string) {
  const from = url.searchParams.get('from');
  const to = url.searchParams.get('to');

  let query = supabase
    .from('tasks')
    .select('*')
    .eq('user_id', userId)
    .order('due_date', { ascending: true })
    .order('due_time', { ascending: true, nullsFirst: false });

  if (from) {
    query = query.gte('due_date', from);
  }
  if (to) {
    query = query.lte('due_date', to);
  }

  const { data, error } = await query;

  if (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  return new Response(
    JSON.stringify(data),
    { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  );
}

// POST /tasks
async function handlePost(supabase: any, req: Request, userId: string) {
  const body: TaskInput = await req.json();

  if (!body.title || !body.due_date) {
    return new Response(
      JSON.stringify({ error: 'title and due_date are required' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  const { data, error } = await supabase
    .from('tasks')
    .insert({
      user_id: userId,
      title: body.title,
      notes: body.notes || null,
      due_date: body.due_date,
      due_time: body.due_time || null,
      status: body.status || 'pending',
    })
    .select()
    .single();

  if (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  return new Response(
    JSON.stringify(data),
    { status: 201, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  );
}

// PUT /tasks/:id
async function handlePut(supabase: any, req: Request, taskId: string | null, userId: string) {
  if (!taskId) {
    return new Response(
      JSON.stringify({ error: 'Task ID required' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  const body: Partial<TaskInput> = await req.json();

  const { data, error } = await supabase
    .from('tasks')
    .update({
      ...(body.title && { title: body.title }),
      ...(body.notes !== undefined && { notes: body.notes }),
      ...(body.due_date && { due_date: body.due_date }),
      ...(body.due_time !== undefined && { due_time: body.due_time }),
      ...(body.status && { status: body.status }),
    })
    .eq('id', taskId)
    .eq('user_id', userId)
    .select()
    .single();

  if (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  if (!data) {
    return new Response(
      JSON.stringify({ error: 'Task not found' }),
      { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  return new Response(
    JSON.stringify(data),
    { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  );
}

// DELETE /tasks/:id
async function handleDelete(supabase: any, taskId: string | null, userId: string) {
  if (!taskId) {
    return new Response(
      JSON.stringify({ error: 'Task ID required' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  const { error } = await supabase
    .from('tasks')
    .delete()
    .eq('id', taskId)
    .eq('user_id', userId);

  if (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  return new Response(
    JSON.stringify({ success: true }),
    { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  );
}

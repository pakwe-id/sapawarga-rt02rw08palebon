import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

interface RequestBody {
  action: 'create' | 'disable' | 'enable' | 'reset_password';
  user_id?: string;
  username?: string;
  email?: string;
  password?: string;
  role?: 'super_admin' | 'pengurus';
}

Deno.serve(async (req) => {
  // CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type' } });
  }

  // Verify caller is authenticated super_admin
  const authHeader = req.headers.get('Authorization');
  if (!authHeader) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
  }

  const token = authHeader.replace('Bearer ', '');
  const { data: { user }, error: userErr } = await supabase.auth.admin.getUserById(token.split('.')[0] ? '' : '');
  // We need to verify the JWT properly. Use getUser with the token.
  const { data: authUser, error: authErr } = await supabase.auth.getUser(token);
  if (authErr || !authUser?.user) {
    return new Response(JSON.stringify({ error: 'Invalid session' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
  }

  // Check caller role in rt_users
  const { data: caller, error: callerErr } = await supabase
    .from('rt_users')
    .select('role, is_active')
    .eq('auth_id', authUser.user.id)
    .single();

  if (callerErr || !caller || caller.role !== 'super_admin' || !caller.is_active) {
    return new Response(JSON.stringify({ error: 'Forbidden: super_admin only' }), { status: 403, headers: { 'Content-Type': 'application/json' } });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers: { 'Content-Type': 'application/json' } });
  }

  const body: RequestBody = await req.json();

  try {
    if (body.action === 'create') {
      if (!body.email || !body.password || !body.username || !body.role) {
        return new Response(JSON.stringify({ error: 'email, password, username, role required' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
      }
      const { data: createdUser, error: createErr } = await supabase.auth.admin.createUser({
        email: body.email,
        password: body.password,
        email_confirm: true,
        user_metadata: { username: body.username, role: body.role }
      });
      if (createErr) throw createErr;
      // Insert into rt_users
      const { error: insertErr } = await supabase.from('rt_users').insert({
        auth_id: createdUser.user.id,
        username: body.username,
        role: body.role,
        is_active: true,
        must_change_password: true
      });
      if (insertErr) throw insertErr;
      return new Response(JSON.stringify({ success: true, user: createdUser.user }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }

    if (body.action === 'disable' || body.action === 'enable') {
      if (!body.user_id) throw new Error('user_id required');
      const { error: updErr } = await supabase
        .from('rt_users')
        .update({ is_active: body.action === 'enable' })
        .eq('auth_id', body.user_id);
      if (updErr) throw updErr;
      return new Response(JSON.stringify({ success: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }

    if (body.action === 'reset_password') {
      if (!body.user_id || !body.password) throw new Error('user_id, password required');
      const { error: resetErr } = await supabase.auth.admin.updateUserById(body.user_id, { password: body.password });
      if (resetErr) throw resetErr;
      const { error: updErr } = await supabase
        .from('rt_users')
        .update({ must_change_password: false })
        .eq('auth_id', body.user_id);
      if (updErr) throw updErr;
      return new Response(JSON.stringify({ success: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }

    return new Response(JSON.stringify({ error: 'Unknown action' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }
});

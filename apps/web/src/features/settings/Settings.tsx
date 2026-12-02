import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Label } from '@/components/ui/Input';
import { useAuth } from '@/features/auth/AuthContext';
import { supabase } from '@/lib/supabase';
import { formatDate } from '@/lib/utils';

interface Workspace {
  id: string;
  name: string;
  timezone: string;
  base_currency: string;
  created_at: string;
}

export function Settings() {
  const { user, profile, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    setFullName(profile?.full_name ?? '');
  }, [profile?.full_name]);

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from('workspaces')
        .select('id, name, timezone, base_currency, created_at')
        .limit(1)
        .maybeSingle();
      if (!error && data) setWorkspace(data);
    })();
  }, []);

  const saveProfile = async () => {
    if (!user) return;
    setSaving(true);
    setMessage(null);
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: fullName })
      .eq('user_id', user.id);

    if (error) {
      setMessage(error.message);
    } else {
      await refreshProfile();
      setMessage('Saved.');
    }
    setSaving(false);
  };

  const signOutEverywhere = async () => {
    await supabase.auth.signOut({ scope: 'global' });
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-slate-400">Manage your profile and workspace</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Your account information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" value={user?.email ?? ''} disabled />
          </div>
          <div className="space-y-2">
            <Label htmlFor="full_name">Full Name</Label>
            <Input
              id="full_name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your name"
            />
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={saveProfile} loading={saving}>Save Changes</Button>
            {message && <span className="text-sm text-slate-400">{message}</span>}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Workspace</CardTitle>
          <CardDescription>Tenant configuration — all data is scoped to this workspace</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          {workspace ? (
            <>
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-400">Name</span>
                <span className="text-slate-100">{workspace.name}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-400">Timezone</span>
                <span className="text-slate-100">{workspace.timezone}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-400">Base currency</span>
                <span className="text-slate-100">{workspace.base_currency}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Created</span>
                <span className="text-slate-100">{formatDate(workspace.created_at)}</span>
              </div>
            </>
          ) : (
            <p className="text-slate-400">No workspace found for this account.</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Session</CardTitle>
          <CardDescription>Revoke access on every device</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between p-4 border border-red-500/20 rounded-lg bg-red-500/5">
            <div>
              <p className="font-medium text-red-400">Sign out everywhere</p>
              <p className="text-sm text-slate-400">Invalidates all refresh tokens for this account</p>
            </div>
            <Button variant="danger" onClick={signOutEverywhere}>Sign out</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
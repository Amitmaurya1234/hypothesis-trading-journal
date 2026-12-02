import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/features/auth/AuthContext';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/Button';
import { Input, Label, Select } from '@/components/ui/Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';

const timezones = [
  'UTC', 'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles',
  'Europe/London', 'Europe/Paris', 'Europe/Berlin', 'Asia/Tokyo', 'Asia/Shanghai',
  'Asia/Singapore', 'Asia/Dubai', 'Asia/Kolkata', 'Australia/Sydney'
];

const currencies = ['USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'SGD', 'HKD'];

const onboardingSchema = z.object({
  workspace_name: z.string().min(1, 'Workspace name is required'),
  timezone: z.string().min(1, 'Select a timezone'),
  base_currency: z.string().min(1, 'Select a currency'),
});

type OnboardingForm = z.infer<typeof onboardingSchema>;

export function Onboarding() {
  const { user, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OnboardingForm>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      workspace_name: 'My Trading Journal',
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
      base_currency: 'USD',
    },
  });

  const onSubmit = async (data: OnboardingForm) => {
    setError(null);
    setLoading(true);
    try {
      const { error: rpcError } = await supabase.rpc('create_workspace_for_current_user', {
        p_name: data.workspace_name,
        p_timezone: data.timezone,
        p_base_currency: data.base_currency,
      });

      if (rpcError) throw new Error(rpcError.message);

      // Update profile to mark onboarding complete
      await supabase.from('profiles').upsert({
        user_id: user!.id,
        onboarding_completed: true,
      });

      await refreshProfile();
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create workspace');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Set up your workspace</CardTitle>
          <CardDescription>Configure your trading journal preferences</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {error && (
              <div className="rounded-md bg-red-500/10 p-3 text-sm text-red-400">{error}</div>
            )}
            <div className="space-y-2">
              <Label htmlFor="workspace_name">Workspace Name</Label>
              <Input
                id="workspace_name"
                placeholder="My Trading Journal"
                {...register('workspace_name')}
                error={errors.workspace_name?.message}
                disabled={loading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="timezone">Timezone</Label>
              <Select
                id="timezone"
                {...register('timezone')}
                error={errors.timezone?.message}
                disabled={loading}
              >
                {timezones.map((tz) => (
                  <option key={tz} value={tz}>{tz}</option>
                ))}
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="base_currency">Base Currency</Label>
              <Select
                id="base_currency"
                {...register('base_currency')}
                error={errors.base_currency?.message}
                disabled={loading}
              >
                {currencies.map((curr) => (
                  <option key={curr} value={curr}>{curr}</option>
                ))}
              </Select>
            </div>
            <Button type="submit" className="w-full" loading={loading}>
              Create Workspace
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
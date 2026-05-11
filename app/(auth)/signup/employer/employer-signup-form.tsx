'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Mail, Phone, User, Building2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { createClient } from '@/lib/supabase/client';
import { signUpEmployerSchema } from '@/lib/validators';
import { ZAMBOANGA_BARANGAYS } from '@/lib/constants';
import type { z } from 'zod';

type FormValues = z.infer<typeof signUpEmployerSchema>;

export function EmployerSignUpForm() {
  const router = useRouter();
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(signUpEmployerSchema),
    defaultValues: { accept_terms: false },
  });

  const barangay = watch('barangay');
  const acceptTerms = watch('accept_terms');

  const onSubmit = async (values: FormValues) => {
    setLoading(true);
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/onboarding/employer`,
        data: {
          role: 'employer',
          full_name: values.full_name,
          company_name: values.company_name,
          phone: values.phone,
          barangay: values.barangay,
        },
      },
    });
    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }
    if (data.user && !data.session) {
      router.push(`/verify-email?email=${encodeURIComponent(values.email)}`);
      return;
    }
    router.push('/onboarding/employer');
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="full_name">Your name (contact person)</Label>
        <Input
          id="full_name"
          leftIcon={<User className="w-4 h-4" />}
          placeholder="Maria Santos"
          autoComplete="name"
          {...register('full_name')}
        />
        {errors.full_name && (
          <p className="text-xs text-[#DC2626]">{errors.full_name.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="company_name">Business / organisation name</Label>
        <Input
          id="company_name"
          leftIcon={<Building2 className="w-4 h-4" />}
          placeholder="FreshMart Grocery"
          autoComplete="organization"
          {...register('company_name')}
        />
        {errors.company_name && (
          <p className="text-xs text-[#DC2626]">{errors.company_name.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          leftIcon={<Mail className="w-4 h-4" />}
          placeholder="you@business.com"
          autoComplete="email"
          {...register('email')}
        />
        {errors.email && <p className="text-xs text-[#DC2626]">{errors.email.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="phone">Mobile number</Label>
          <Input
            id="phone"
            leftIcon={<Phone className="w-4 h-4" />}
            placeholder="09171234567"
            autoComplete="tel"
            {...register('phone')}
          />
          {errors.phone && <p className="text-xs text-[#DC2626]">{errors.phone.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="barangay">Business location (barangay)</Label>
          <Select
            value={barangay ?? ''}
            onValueChange={(v) => setValue('barangay', v as FormValues['barangay'])}
          >
            <SelectTrigger id="barangay">
              <SelectValue placeholder="Choose barangay" />
            </SelectTrigger>
            <SelectContent>
              {ZAMBOANGA_BARANGAYS.map((b) => (
                <SelectItem key={b} value={b}>
                  {b}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.barangay && (
            <p className="text-xs text-[#DC2626]">{errors.barangay.message}</p>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type={showPw ? 'text' : 'password'}
          autoComplete="new-password"
          rightIcon={
            <button
              type="button"
              aria-label="toggle password"
              onClick={() => setShowPw((s) => !s)}
            >
              {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          }
          {...register('password')}
        />
        {errors.password && (
          <p className="text-xs text-[#DC2626]">{errors.password.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="confirm_password">Confirm password</Label>
        <Input
          id="confirm_password"
          type={showPw ? 'text' : 'password'}
          autoComplete="new-password"
          {...register('confirm_password')}
        />
        {errors.confirm_password && (
          <p className="text-xs text-[#DC2626]">{errors.confirm_password.message}</p>
        )}
      </div>

      <label className="flex items-start gap-2 text-sm text-[#6B7280] cursor-pointer">
        <Checkbox
          checked={acceptTerms}
          onCheckedChange={(v) => setValue('accept_terms', Boolean(v))}
          className="mt-0.5"
        />
        <span>
          I confirm my business operates in Zamboanga City and I will upload a valid business
          permit during onboarding.
        </span>
      </label>
      {errors.accept_terms && (
        <p className="text-xs text-[#DC2626]">{errors.accept_terms.message}</p>
      )}

      <Button type="submit" className="w-full" size="lg" variant="accent" disabled={loading}>
        {loading ? 'Creating account...' : 'Create employer account'}
      </Button>
    </form>
  );
}

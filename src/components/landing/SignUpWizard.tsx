import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Check, Eye, EyeOff } from 'lucide-react';
import { CURRENCIES, CurrencyCode } from '@/utils/currencyConfig';
import { BUDGET_TEMPLATES } from '@/utils/budgetTemplates';

type FormData = {
    preferredName: string;
    email: string;
    password: string;
    confirmPassword: string;
    currency: CurrencyCode;
    startingBudget: string;
};

interface SignUpWizardProps {
    formData: FormData;
    setFormData: React.Dispatch<React.SetStateAction<FormData>>;
    loading: boolean;
    onSubmit: (e: React.FormEvent) => void;
    onBack: () => void;
    onSignIn: () => void;
    googleButton: React.ReactNode;
}

const STEP_COUNT = 4;

const isEmail = (value: string) => /^\S+@\S+\.\S+$/.test(value);

export const SignUpWizard = ({
    formData,
    setFormData,
    loading,
    onSubmit,
    onBack,
    onSignIn,
    googleButton,
}: SignUpWizardProps) => {
    const [step, setStep] = useState(0);
    const [showPassword, setShowPassword] = useState(false);

    const update = (field: keyof FormData, value: string) =>
        setFormData(prev => ({ ...prev, [field]: value }));

    const nameOk = formData.preferredName.trim().length >= 2;
    const emailOk = isEmail(formData.email);
    const passwordOk = formData.password.length >= 8;
    const matchOk = formData.password === formData.confirmPassword;
    const loginOk = emailOk && passwordOk && matchOk;

    const goBack = () => (step === 0 ? onBack() : setStep(step - 1));

    return (
        <div className="w-full animate-fade-in">
            {/* Top bar: back, progress */}
            <div className="flex items-center justify-between mb-6">
                <Button variant="ghost" size="sm" onClick={goBack} className="mr-2" aria-label="Back">
                    <ArrowLeft className="h-4 w-4" />
                </Button>
                <div className="flex gap-1.5" aria-hidden="true">
                    {Array.from({ length: STEP_COUNT }).map((_, i) => (
                        <span
                            key={i}
                            className={`h-1.5 rounded-full transition-all duration-300 ${
                                i === step ? 'w-6 bg-primary' : i < step ? 'w-3 bg-primary/60' : 'w-3 bg-muted'
                            }`}
                        />
                    ))}
                </div>
                <span className="text-xs text-muted-foreground w-9 text-right">{step + 1}/{STEP_COUNT}</span>
            </div>

            <form
                onSubmit={e => {
                    e.preventDefault();
                    if (step < STEP_COUNT - 1) {
                        setStep(step + 1);
                    } else {
                        onSubmit(e);
                    }
                }}
                className="space-y-5"
            >
                {/* Step 1: name */}
                {step === 0 && (
                    <div className="space-y-4">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">
                                Step 1 of {STEP_COUNT}
                            </p>
                            <h2 className="text-2xl font-bold font-merriweather">What should we call you?</h2>
                            <p className="text-sm text-muted-foreground mt-2">
                                Use the name you like. It shows on your home screen and you can change it later.
                            </p>
                        </div>
                        <Input
                            name="preferredName"
                            placeholder="e.g. Ama"
                            autoComplete="given-name"
                            maxLength={30}
                            value={formData.preferredName}
                            onChange={e => update('preferredName', e.target.value)}
                            className="h-12 text-base"
                            autoFocus
                        />
                        <Button type="submit" size="lg" className="w-full h-12" disabled={!nameOk}>
                            Continue
                        </Button>
                    </div>
                )}

                {/* Step 2: login */}
                {step === 1 && (
                    <div className="space-y-4">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">
                                Step 2 of {STEP_COUNT}
                            </p>
                            <h2 className="text-2xl font-bold font-merriweather">Create your login</h2>
                            <p className="text-sm text-muted-foreground mt-2">
                                We'll use this to sign you in on any device.
                            </p>
                        </div>
                        <Input
                            name="email"
                            type="email"
                            placeholder="you@email.com"
                            autoComplete="email"
                            value={formData.email}
                            onChange={e => update('email', e.target.value)}
                            required
                            className="h-12 text-base"
                        />
                        <div className="relative">
                            <Input
                                name="password"
                                type={showPassword ? 'text' : 'password'}
                                placeholder="Create a password"
                                autoComplete="new-password"
                                value={formData.password}
                                onChange={e => update('password', e.target.value)}
                                required
                                className="h-12 text-base pr-10"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                            >
                                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                        </div>
                        <Input
                            name="confirmPassword"
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Confirm password"
                            autoComplete="new-password"
                            value={formData.confirmPassword}
                            onChange={e => update('confirmPassword', e.target.value)}
                            required
                            className="h-12 text-base"
                        />
                        <p className={`text-xs ${formData.password && !passwordOk ? 'text-expense' : 'text-muted-foreground'}`}>
                            {formData.password && !passwordOk
                                ? 'Use at least 8 characters.'
                                : formData.confirmPassword && !matchOk
                                    ? "Passwords don't match yet."
                                    : 'At least 8 characters.'}
                        </p>
                        <Button type="submit" size="lg" className="w-full h-12" disabled={!loginOk}>
                            Continue
                        </Button>
                        <div className="relative py-1">
                            <div className="absolute inset-0 flex items-center">
                                <span className="w-full border-t border-border" />
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                                <span className="bg-card px-2 text-muted-foreground">or</span>
                            </div>
                        </div>
                        <div className="flex justify-center">{googleButton}</div>
                    </div>
                )}

                {/* Step 3: currency */}
                {step === 2 && (
                    <div className="space-y-4">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">
                                Step 3 of {STEP_COUNT}
                            </p>
                            <h2 className="text-2xl font-bold font-merriweather">Which money do you use?</h2>
                            <p className="text-sm text-muted-foreground mt-2">
                                Amounts will show in this currency everywhere.
                            </p>
                        </div>
                        <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Currency">
                            {CURRENCIES.map(curr => {
                                const selected = formData.currency === curr.code;
                                return (
                                    <button
                                        key={curr.code}
                                        type="button"
                                        role="radio"
                                        aria-checked={selected}
                                        onClick={() => update('currency', curr.code)}
                                        className={`relative text-left rounded-2xl border p-4 transition-all ${
                                            selected
                                                ? 'border-primary bg-primary/10 ring-2 ring-primary/30'
                                                : 'border-border bg-background hover:border-primary/50'
                                        }`}
                                    >
                                        {selected && (
                                            <Check className="absolute top-3 right-3 h-4 w-4 text-primary" />
                                        )}
                                        <span className="block font-semibold">
                                            {curr.symbol} {curr.code}
                                        </span>
                                        <span className="block text-xs text-muted-foreground">{curr.name}</span>
                                    </button>
                                );
                            })}
                        </div>
                        <Button type="submit" size="lg" className="w-full h-12">
                            Continue
                        </Button>
                    </div>
                )}

                {/* Step 4: starting budget */}
                {step === 3 && (
                    <div className="space-y-4">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">
                                Step 4 of {STEP_COUNT}
                            </p>
                            <h2 className="text-2xl font-bold font-merriweather">Where do you want to start?</h2>
                            <p className="text-sm text-muted-foreground mt-2">
                                Pick a starting budget. You can change every category later.
                            </p>
                        </div>
                        <div className="grid grid-cols-1 gap-3" role="radiogroup" aria-label="Starting budget">
                            {BUDGET_TEMPLATES.map(t => {
                                const selected = formData.startingBudget === t.id;
                                return (
                                    <button
                                        key={t.id}
                                        type="button"
                                        role="radio"
                                        aria-checked={selected}
                                        onClick={() => update('startingBudget', t.id)}
                                        className={`relative text-left rounded-2xl border p-4 transition-all ${
                                            selected
                                                ? 'border-primary bg-primary/10 ring-2 ring-primary/30'
                                                : 'border-border bg-background hover:border-primary/50'
                                        }`}
                                    >
                                        {selected && <Check className="absolute top-3 right-3 h-4 w-4 text-primary" />}
                                        <span className="block font-semibold">{t.label}</span>
                                        <span className="block text-xs text-muted-foreground">{t.description}</span>
                                    </button>
                                );
                            })}
                        </div>
                        <Button type="submit" size="lg" className="w-full h-12" disabled={loading}>
                            {loading ? 'Creating your account...' : 'Create account'}
                        </Button>
                    </div>
                )}
            </form>

            <div className="mt-5 text-center">
                <button onClick={onSignIn} className="text-sm text-primary hover:underline">
                    Already have an account? Sign in
                </button>
            </div>
        </div>
    );
};

export default SignUpWizard;

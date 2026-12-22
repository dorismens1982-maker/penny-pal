import { useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { BUDGET_TEMPLATES } from '@/utils/budgetTemplates';

// Runs once after a new user's first sign-in (their email is verified and
// they have a session). Creates the starter budget chosen at sign-up, then
// clears the flag so it never runs again.
export const StarterBudgetSetup = () => {
  const { user } = useAuth();
  const running = useRef(false);

  useEffect(() => {
    const choice = user?.user_metadata?.starting_budget as string | undefined;
    if (!user || !choice || running.current) return;
    running.current = true;

    (async () => {
      const template = BUDGET_TEMPLATES.find((t) => t.id === choice);
      const today = new Date();
      const month = today.getMonth() + 1;
      const year = today.getFullYear();

      // Only create it if this user has no budget for this month yet.
      const { data: existing } = await supabase
        .from('budgets')
        .select('id')
        .eq('user_id', user.id)
        .eq('month', month)
        .eq('year', year)
        .limit(1);

      if (!existing || existing.length === 0) {
        const rows = template?.rows ?? [];
        const total = rows.reduce((sum, r) => sum + r.limit, 0);
        const { data: budget } = await supabase
          .from('budgets')
          .insert({
            user_id: user.id,
            name: `${today.toLocaleString('en-GB', { month: 'long' })} budget`,
            period_type: 'monthly',
            month,
            year,
            total_limit: total,
          })
          .select('id')
          .single();

        if (budget && rows.length > 0) {
          await supabase.from('budget_categories').insert(
            rows.map((r) => ({ budget_id: budget.id, category: r.category, note: r.note || null, limit: r.limit })),
          );
        }
      }

      await supabase.auth.updateUser({ data: { starting_budget: null } });
    })();
  }, [user]);

  return null;
};

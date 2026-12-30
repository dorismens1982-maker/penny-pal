import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useMonthlySummaries } from './useMonthlySummaries';
import { useCategoryAnalytics } from './useCategoryAnalytics';
import { TOUR_COMPLETED_EVENT, TOUR_STORAGE_KEY } from './useTour';

export const useMonthlyRecap = () => {
    const { user } = useAuth();
    const { getLastMonthSummary, summaries } = useMonthlySummaries();
    const { getTopCategoryForMonth, loading: categoriesLoading } = useCategoryAnalytics();
    const [showRecap, setShowRecap] = useState(false);
    const [recapData, setRecapData] = useState<any>(null);
    const [tourCompleted, setTourCompleted] = useState(() => !!localStorage.getItem(TOUR_STORAGE_KEY));

    useEffect(() => {
        const handleTourCompleted = () => setTourCompleted(true);
        window.addEventListener(TOUR_COMPLETED_EVENT, handleTourCompleted);
        return () => window.removeEventListener(TOUR_COMPLETED_EVENT, handleTourCompleted);
    }, []);

    useEffect(() => {
        // Totals and categories load separately. Wait for both, otherwise the recap
        // can open without its "Biggest Drain" and "Best Discipline" rows.
        if (!user || summaries.length === 0 || categoriesLoading) return;

        // On a new device the welcome tour starts by itself. If the recap opens on top of it,
        // each one blocks taps on the other, so let the tour finish first.
        if (!tourCompleted) return;

        const checkRecap = async () => {
            const now = new Date();
            const currentMonthKey = `${now.getFullYear()}-${now.getMonth() + 1}`;
            const lastSeenRecap = localStorage.getItem(`penny_pal_recap_seen_${user.id}`);

            // Logic: If we haven't seen a recap for the CURRENT month, show the PREVIOUS month's data
            if (lastSeenRecap !== currentMonthKey) {

                // 1. Get Last Month's Data
                const lastMonthSummary = getLastMonthSummary();

                // Only show if there was actual activity last month
                if (lastMonthSummary && (lastMonthSummary.income > 0 || lastMonthSummary.expenses > 0)) {

                    // 2. Calculate Trends (Last Month vs 2 Months Ago)
                    const twoMonthsAgoDate = new Date();
                    twoMonthsAgoDate.setMonth(twoMonthsAgoDate.getMonth() - 2);
                    const twoMonthsAgoMonth = twoMonthsAgoDate.getMonth() + 1;
                    const twoMonthsAgoYear = twoMonthsAgoDate.getFullYear();

                    const twoMonthsAgoSummary = summaries.find(s => s.month === twoMonthsAgoMonth && s.year === twoMonthsAgoYear);

                    let spendingTrend = 0;
                    if (twoMonthsAgoSummary && twoMonthsAgoSummary.expenses > 0) {
                        spendingTrend = ((lastMonthSummary.expenses - twoMonthsAgoSummary.expenses) / twoMonthsAgoSummary.expenses) * 100;
                    }

                    // 3. Get Top Category
                    const topCategoryData = getTopCategoryForMonth(lastMonthSummary.month, lastMonthSummary.year);

                    setRecapData({
                        month: lastMonthSummary.month,
                        year: lastMonthSummary.year,
                        income: lastMonthSummary.income,
                        expenses: lastMonthSummary.expenses,
                        saved: lastMonthSummary.income - lastMonthSummary.expenses,
                        spendingTrend,
                        topCategory: topCategoryData?.topCategory,
                        topCategoryAmount: topCategoryData?.topCategoryAmount,
                        bottomCategory: topCategoryData?.bottomCategory,
                        bottomCategoryAmount: topCategoryData?.bottomCategoryAmount
                    });

                    setShowRecap(true);
                }
            }
        };

        checkRecap();
    }, [user, summaries, categoriesLoading, tourCompleted]);

    const closeRecap = () => {
        if (!user) return;
        const now = new Date();
        const currentMonthKey = `${now.getFullYear()}-${now.getMonth() + 1}`;
        localStorage.setItem(`penny_pal_recap_seen_${user.id}`, currentMonthKey);
        setShowRecap(false);
    };

    const manuallyTriggerRecap = () => {
        // Use REAL data from the last month's summary
        const lastMonthSummary = getLastMonthSummary();

        if (!lastMonthSummary) {
            // Fallback: If no data exists yet, show current month with zeros
            const now = new Date();
            setRecapData({
                month: now.getMonth() + 1,
                year: now.getFullYear(),
                income: 0,
                expenses: 0,
                saved: 0,
                spendingTrend: 0,
                topCategory: undefined,
                topCategoryAmount: undefined,
                bottomCategory: undefined,
                bottomCategoryAmount: undefined
            });
        } else {
            // Calculate spending trend
            const twoMonthsAgoDate = new Date();
            twoMonthsAgoDate.setMonth(twoMonthsAgoDate.getMonth() - 2);
            const twoMonthsAgoMonth = twoMonthsAgoDate.getMonth() + 1;
            const twoMonthsAgoYear = twoMonthsAgoDate.getFullYear();

            const twoMonthsAgoSummary = summaries.find(s => s.month === twoMonthsAgoMonth && s.year === twoMonthsAgoYear);

            let spendingTrend = 0;
            if (twoMonthsAgoSummary && twoMonthsAgoSummary.expenses > 0) {
                spendingTrend = ((lastMonthSummary.expenses - twoMonthsAgoSummary.expenses) / twoMonthsAgoSummary.expenses) * 100;
            }

            // Get category data
            const topCategoryData = getTopCategoryForMonth(lastMonthSummary.month, lastMonthSummary.year);

            setRecapData({
                month: lastMonthSummary.month,
                year: lastMonthSummary.year,
                income: lastMonthSummary.income,
                expenses: lastMonthSummary.expenses,
                saved: lastMonthSummary.income - lastMonthSummary.expenses,
                spendingTrend,
                topCategory: topCategoryData?.topCategory,
                topCategoryAmount: topCategoryData?.topCategoryAmount,
                bottomCategory: topCategoryData?.bottomCategory,
                bottomCategoryAmount: topCategoryData?.bottomCategoryAmount
            });
        }

        setShowRecap(true);
    };

    return { showRecap, recapData, closeRecap, manuallyTriggerRecap };
};

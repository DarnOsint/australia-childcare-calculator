(function () {
    'use strict';

    // ── 2025 CCS Rate Caps ──────────────────────────────────────────────
    const HOURLY_RATE_CAPS = {
        centre: 15.04,
        family: 13.73,
        oshc: 16.18
    };

    const CARE_TYPE_LABELS = {
        centre: 'Centre Based Day Care',
        family: 'Family Day Care',
        oshc: 'Outside School Hours Care'
    };

    // ── Income thresholds (2025) ────────────────────────────────────────
    const LOWER_INCOME = 83280;
    const UPPER_INCOME = 533280;
    const MAX_SUBSIDY = 90; // percent
    const MIN_SUBSIDY = 0;

    // ── Activity test: subsidised hours per fortnight ───────────────────
    // Based on the lower activity level of the two parents
    function getSubsidisedHours(parent1Hours, parent2Hours) {
        var lower = Math.min(parent1Hours, parent2Hours);

        if (lower < 8) return 0;
        if (lower <= 16) return 36;
        if (lower <= 48) return 72;
        return 100;
    }

    // ── CCS percentage based on family income ──────────────────────────
    function getCCSPercent(income) {
        if (income <= LOWER_INCOME) return MAX_SUBSIDY;
        if (income > UPPER_INCOME) return MIN_SUBSIDY;

        // Linear taper from 90% down to 0% between the two thresholds
        var range = UPPER_INCOME - LOWER_INCOME;
        var above = income - LOWER_INCOME;
        var percent = MAX_SUBSIDY - (above / range) * MAX_SUBSIDY;
        return Math.max(0, Math.round(percent * 100) / 100);
    }

    // ── Currency formatting ────────────────────────────────────────────
    function fmt(amount) {
        return '$' + amount.toLocaleString('en-AU', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    // ── Main calculation ───────────────────────────────────────────────
    function calculate(e) {
        e.preventDefault();

        var income = parseFloat(document.getElementById('familyIncome').value) || 0;
        var numChildren = parseInt(document.getElementById('numChildren').value, 10) || 1;
        var careType = document.getElementById('careType').value;
        var hoursPerFortnight = parseFloat(document.getElementById('hoursPerFortnight').value) || 0;
        var hourlyFee = parseFloat(document.getElementById('hourlyFee').value) || 0;
        var parent1 = parseFloat(document.getElementById('parent1Hours').value) || 0;
        var parent2 = parseFloat(document.getElementById('parent2Hours').value) || 0;

        var ccsPercent = getCCSPercent(income);
        var rateCap = HOURLY_RATE_CAPS[careType];
        var subsidisedHoursMax = getSubsidisedHours(parent1, parent2);

        // Subsidy applies to the lesser of the fee or the rate cap
        var applicableRate = Math.min(hourlyFee, rateCap);
        var subsidyPerHour = applicableRate * (ccsPercent / 100);
        var oopPerHour = hourlyFee - subsidyPerHour;

        // Hours actually subsidised (capped by activity test)
        var subsidisedHours = Math.min(hoursPerFortnight, subsidisedHoursMax);
        var unsubsidisedHours = hoursPerFortnight - subsidisedHours;

        // Fortnightly costs (per child)
        var fortnightlyFee = hoursPerFortnight * hourlyFee;
        var fortnightlySubsidy = subsidisedHours * subsidyPerHour;
        var fortnightlyOop = fortnightlyFee - fortnightlySubsidy;

        // Weekly & annual (per child)
        var weeklyFee = fortnightlyFee / 2;
        var weeklySubsidy = fortnightlySubsidy / 2;
        var weeklyOop = fortnightlyOop / 2;

        var annualFee = weeklyFee * 52;
        var annualSubsidy = weeklySubsidy * 52;
        var annualOop = weeklyOop * 52;

        // ── Populate results ───────────────────────────────────────────
        document.getElementById('ccsPercent').textContent = ccsPercent.toFixed(1) + '%';
        document.getElementById('rateCap').textContent = fmt(rateCap) + '/hr';
        document.getElementById('subsidisedHours').textContent = subsidisedHoursMax + ' hrs';
        document.getElementById('subsidyPerHour').textContent = fmt(subsidyPerHour);
        document.getElementById('oopPerHour').textContent = fmt(oopPerHour);

        document.getElementById('weeklyFee').textContent = fmt(weeklyFee);
        document.getElementById('weeklySubsidy').textContent = fmt(weeklySubsidy);
        document.getElementById('weeklyOop').textContent = fmt(weeklyOop);

        document.getElementById('fortnightlyFee').textContent = fmt(fortnightlyFee);
        document.getElementById('fortnightlySubsidy').textContent = fmt(fortnightlySubsidy);
        document.getElementById('fortnightlyOop').textContent = fmt(fortnightlyOop);

        document.getElementById('annualFee').textContent = fmt(annualFee);
        document.getElementById('annualSubsidy').textContent = fmt(annualSubsidy);
        document.getElementById('annualOop').textContent = fmt(annualOop);

        document.getElementById('results').classList.remove('hidden');
        document.getElementById('results').scrollIntoView({ behavior: 'smooth' });
    }

    document.getElementById('ccs-form').addEventListener('submit', calculate);
})();

function addMonths(dateStr, months) {
    const d = new Date(dateStr);
    d.setUTCMonth(d.getUTCMonth() + months);
    return d;
}

function formatDate(d) {
    return d.toISOString().slice(0,10);
}

function getVestingSchedule(grant) {
    const periodMonths = { monthly: 1, quarterly: 3, annual: 12} [grant.vesting_frequency];

    const cliffDate = addMonths(grant.grant_date,grant.cliff_months);
    const cliffUnits = Math.round(
        grant.total_units * (grant.cliff_months / grant.vesting_duration_months)
    );

    const events = [{ date: cliffDate, units: cliffUnits }];

    const remainingUnits = grant.total_units - cliffUnits;
    const remainingMonths = grant.vesting_duration_months - grant.cliff_months;
    const numPeriods = remainingMonths / periodMonths;
    const unitsPerPeriod = Math.floor(remainingUnits / numPeriods);
    let allocated = 0;

    for (let i = 1; i <= numPeriods; i++) {
        const isLast = i === numPeriods;
        const periodUnits = isLast ? remainingUnits - allocated : unitsPerPeriod;
        allocated += periodUnits;
        events.push({ date: addMonths(cliffDate, i * periodMonths), units: periodUnits });
    }

    return events;
}

function getVestedUnits(grant, asOfDate) {
    return getVestingSchedule(grant)
    .filter(event => event.date <= asOfDate)
    .reduce((sum, event) => sum + event.units, 0); 
}

module.exports = { getVestingSchedule, getVestedUnits, formatDate };
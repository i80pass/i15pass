// NWS warnings summary for /alerts (Dec 5, 2026, 11:43 PM run).
// nws: [{ town: { name }, alerts: array or null }]. A null alerts value
// means that town's api.weather.gov read failed. Before this helper,
// /alerts showed the failed town's note only when no other town had a
// warning: one town under a warning hid a failed read for another, so a
// missing Mesquite warning read the same as a quiet Mesquite. The
// unread towns are now named whenever any read failed, and the "no
// active alerts" line shows only when every read answered and none
// carried a warning.
export function nwsSummary(nws) {
  const list = nws || [];
  const withAlerts = list.filter((x) => Array.isArray(x.alerts) && x.alerts.length > 0);
  const unreadTowns = list.filter((x) => !Array.isArray(x.alerts)).map((x) => x.town.name);
  const showNone = list.length > 0 && unreadTowns.length === 0 && withAlerts.length === 0;
  return { withAlerts, unreadTowns, showNone };
}

// Live feed event stream: an unread stretch is named even when other
// stretches have events, so a partial stream never reads as complete.
export function unreadStretchNote(anyUnread, eventCount) {
  if (!anyUnread) return null;
  return eventCount > 0
    ? "The live feed for at least one stretch is not answering right now, so its events are missing from this list. Check that stretch's status above, and Nevada 511 or Caltrans QuickMap, before you drive."
    : "The live feed for at least one stretch is not answering right now, so events there cannot be shown. Check Nevada 511 or Caltrans QuickMap before you drive.";
}

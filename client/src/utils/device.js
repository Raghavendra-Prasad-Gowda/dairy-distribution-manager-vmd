/** "iPad · Safari": enough to know where to reproduce a crash, without sending the full user-agent string. */
export function describeDevice(userAgent = navigator.userAgent, touchPoints = navigator.maxTouchPoints) {
  const find = (rules) => rules.find(([pattern]) => pattern.test(userAgent))?.[1];
  // An iPad asking for the desktop site calls itself a Mac; only the touch screen gives it away.
  const device = /Macintosh/.test(userAgent) && touchPoints > 1 ? 'iPad' : find([
    [/iPad/, 'iPad'], [/iPhone/, 'iPhone'], [/Android.*Mobile/, 'Android phone'], [/Android/, 'Android tablet'],
    [/Macintosh/, 'Mac'], [/Windows/, 'Windows'], [/Linux/, 'Linux'],
  ]);
  const browser = find([
    [/Edg(e|A|iOS)?\//, 'Edge'], [/SamsungBrowser/, 'Samsung Internet'], [/Firefox|FxiOS/, 'Firefox'],
    [/Chrome|CriOS/, 'Chrome'], [/Safari/, 'Safari'],
  ]);
  return [device, browser].filter(Boolean).join(' · ') || 'Unknown device';
}

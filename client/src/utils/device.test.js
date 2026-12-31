import { describe, it, expect } from 'vitest';
import { describeDevice } from './device';

const mac = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15';

describe('describeDevice', () => {
  it.each([
    ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile Safari/604.1', 5, 'iPhone · Safari'],
    ['Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 CriOS/130.0 Mobile Safari/604.1', 5, 'iPad · Chrome'],
    ['Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/130.0 Mobile Safari/537.36', 5, 'Android phone · Chrome'],
    ['Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 SamsungBrowser/26.0 Chrome/122.0 Safari/537.36', 5, 'Android tablet · Samsung Internet'],
    ['Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 Chrome/130.0 Safari/537.36 Edg/130.0', 0, 'Windows · Edge'],
    ['Mozilla/5.0 (X11; Linux x86_64; rv:131.0) Gecko/20100101 Firefox/131.0', 0, 'Linux · Firefox'],
    [mac, 0, 'Mac · Safari'],
    [mac, 5, 'iPad · Safari'],
    ['', 0, 'Unknown device'],
  ])('%s (%i touch points) is %s', (ua, touch, expected) => {
    expect(describeDevice(ua, touch)).toBe(expected);
  });
});

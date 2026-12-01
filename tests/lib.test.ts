import { describe, expect, it } from 'vitest';
import { isAppPath, parseHashPath } from '../src/lib/router';
import { isConfiguredUrl } from '../src/lib/links';

describe('parseHashPath', () => {
  it('maps an empty or root hash to the home route', () => {
    expect(parseHashPath('')).toBe('/');
    expect(parseHashPath('#')).toBe('/');
    expect(parseHashPath('#/')).toBe('/');
  });

  it('strips trailing slashes and query strings', () => {
    expect(parseHashPath('#/technology/')).toBe('/technology');
    expect(parseHashPath('#/simulator?view=race')).toBe('/simulator');
  });
});

describe('isAppPath', () => {
  it('accepts only the seven known routes', () => {
    expect(isAppPath('/community')).toBe(true);
    expect(isAppPath('/unknown')).toBe(false);
  });
});

describe('isConfiguredUrl', () => {
  it('treats empty and non-https values as unconfigured', () => {
    expect(isConfiguredUrl('')).toBe(false);
    expect(isConfiguredUrl('   ')).toBe(false);
    expect(isConfiguredUrl('javascript:alert(1)')).toBe(false);
    expect(isConfiguredUrl('http://example.com')).toBe(false);
    expect(isConfiguredUrl('/relative/path')).toBe(false);
  });

  it('accepts absolute https URLs', () => {
    expect(isConfiguredUrl('https://www.youtube.com/@example')).toBe(true);
  });
});

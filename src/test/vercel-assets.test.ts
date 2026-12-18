import { describe, expect, it } from 'vitest';
import config from '../../vercel.json';
import desktop from '../assets/hero-natal-enviado-desktop.webp.asset.json';
import mobile from '../assets/hero-natal-enviado-mobile.webp.asset.json';
import desktopVideo from '../assets/hero-natal-video-desktop.mp4.asset.json';
import mobileVideo from '../assets/hero-natal-video-mobile.mp4.asset.json';

describe('Vercel media routing', () => {
  it('routes both hero assets to the media host before the HTML fallback', () => {
    const assetRule = config.rewrites[0];
    expect(assetRule.source).toBe('/__l5e/assets-v1/:path*');
    expect(config.rewrites[1].destination).toBe('/index.html');
    for (const asset of [desktop, mobile, desktopVideo, mobileVideo]) {
      const suffix = asset.url.replace('/__l5e/assets-v1/', '');
      const target = new URL(assetRule.destination.replace(':path*', suffix));
      expect(target.protocol).toBe('https:');
      expect(target.pathname).toBe(asset.url);
      expect(target.hostname).toBe('id-preview--0df70696-c39b-41c9-ac62-4ed7d70660db.lovable.app');
    }
  });
});